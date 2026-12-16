import {firstVisit,finishLesson,lessonLayout,guide} from './tutorial'
type Forest = {
 tutorial:boolean; learn():void; enter():BoosterStock|null; canStart():boolean
 sync(items:BoosterStock):void; home():void; finish(win:boolean,count:number,seconds:number):void
}
const forest:Forest|undefined=window.parent===window?undefined:(window.parent as Window & {forest?:Forest}).forest
let lesson=forest?.tutorial??firstVisit()

import {music,begin,toggle,playTone} from "./music"
import {shrinkTriple,origin,trayView,hasActiveFlight,renderOverlay} from './flight'
import * as T from 'three'
import {cam,cv,live,scene,bin,r,info,resize,getCvRect} from './scene'
import {initialize,Pile,Piece} from './physics'
import cfg from '../config.json'
import {insertIntoTray,removeFromTray,completeTripleInTray} from './rules'
import type {BoosterId,BoosterStock,FlightInfo,GameStage,TrayItem} from './types'
const $=(id:string)=>document.getElementById(id)!
const slots=$('slots') as HTMLElement
let tray:TrayItem[]=[]
const meshes=new Map<T.Object3D,number>(live.map((m,i)=>[m,i])),groups=live.map(()=>[] as Piece[])
const obj=new T.Object3D(),ray=new T.Raycaster(),level=cfg.levels[1],limit=cfg.slots
const COLOR_NORMAL=new T.Color(1,1,1),COLOR_HOVER=new T.Color(1.28,1.25,1.16),pointerNdc=new T.Vector2()
const MAX_FRAME_DT=0.1,MAX_SUB_STEPS=2
let pile:Pile,seed=0,stage:GameStage='loading',mode:BoosterId|''='',remaining=level.seconds,cleared=0
let stock:BoosterStock={back:0,match:0,mix:0},mixing=0
let last=0,acc=0,dirty=true,steps=0,hover:Piece|null=null,click:{id:number,x:number,y:number,target:Piece|null}|null=null,sound=true,vibrate=true
const unlockEvents=['pointerdown','pointerup','click','keydown'] as const
function unlock(){if(begin())unlockEvents.forEach(ev=>window.removeEventListener(ev,unlock))}
unlockEvents.forEach(ev=>window.addEventListener(ev,unlock,{passive:true}))
function tone(f:number,d=.09,delay=0){if(sound)playTone(f,d,delay)}
let changed=true
function draw(full=changed){
 if(full){
 changed=false
 r.shadowMap.needsUpdate=true
 live.forEach((m,i)=>{m.count=0;groups[i].length=0})
 for(const p of pile.pieces){
  const m=live[p.k];obj.position.copy(p.b.translation());obj.quaternion.copy(p.b.rotation());obj.updateMatrix()
  m.setColorAt(m.count,p===hover?COLOR_HOVER:COLOR_NORMAL)
  m.setMatrixAt(m.count++,obj.matrix);groups[p.k].push(p)
 }
 for(const m of live){
  m.visible=m.count>0;if(!m.visible)continue
  m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;m.computeBoundingSphere()
 }
 }else if(dirty){
  for(const m of live){
   const group=groups[meshes.get(m)!]
   for(let j=0;j<m.count;j++)m.setColorAt(j,group[j]===hover?COLOR_HOVER:COLOR_NORMAL)
   if(m.instanceColor)m.instanceColor.needsUpdate=true
  }
 }
 const rect=getCvRect()
 r.setScissorTest(false);r.clear()
 r.setViewport(rect.left,innerHeight-rect.bottom,rect.width,rect.height)
 r.setScissor(rect.left,innerHeight-rect.bottom,rect.width,rect.height)
 r.setScissorTest(true)
 r.render(scene,cam)
 renderOverlay(r)
 dirty=false
}
function hit(x:number,y:number){
 const b=getCvRect()
 pointerNdc.set(2*(x-b.left)/b.width-1,1-2*(y-b.top)/b.height)
 ray.setFromCamera(pointerNdc,cam)
 const h=ray.intersectObjects([...live.filter(m=>m.visible),bin],true)[0]
 if(h&&meshes.has(h.object))return groups[meshes.get(h.object)!][h.instanceId!]
 // The tutorial pointer aims at the center, including the hole of a ring.
 if(lesson)for(const p of pile.pieces){
  if(info[p.k].id==='14'&&ray.ray.distanceToPoint(new T.Vector3().copy(p.b.translation()))<.45)return p
 }
 return null
}
function clock(){
 const n=Math.max(0,Math.ceil(remaining)),t=[Math.floor(n/60),n%60].map(x=>String(x).padStart(2,'0')).join(':')
 if($('time').textContent!==t)$('time').textContent=t
 $('time').style.color=n<=30?'#da3646':''
}
function ensureSlotNodes(count:number){
 while(slots.children.length<count){
  const s=document.createElement('div');s.className='slot';slots.append(s)
 }
 while(slots.children.length>count)slots.lastElementChild?.remove()
}
function ui(flight:FlightInfo|null=null){
 $('count').textContent=Math.min(limit,tray.length)+' / '+limit
 slots.style.gridTemplateColumns=tray.length>limit?'repeat('+tray.length+',1fr)':''
 slots.className=(!match&&(mode?'select ':'')+(tray.length>limit?'full overflow':tray.length===limit?'full':''))||''
 const total=Math.max(limit,tray.length)
 ensureSlotNodes(total)
 for(let i=0;i<total;i++){
  const p=tray[i],s=slots.children[i] as HTMLElement
  if(p){
   s.className='slot filled';s.title=info[p.k].name
   s.onclick=()=>{if(match||!ready())return
    if(mode==='back'){
     const res=removeFromTray(tray,i);tray=res.tray
     if(res.removed)pile.putBack(res.removed.k,res.removed.id)
     changed=true;stock.back--;forest?.sync(stock);mode='';dirty=true;tone(330);ui()
    }else if(mode==='match')complete(p.k)
   }
  }else{
   s.className='slot';s.title='';s.onclick=null
  }
 }
 trayView(tray,flight,stage==='opening')
 for(const id of ['back','match','mix'] as BoosterId[]){
  ;($(id) as HTMLButtonElement).disabled=lesson||!!match||stage!=='play'||mixing>0||(id==='back'&&!tray.length&&!!stock[id])
  $(id).classList.toggle('chosen',mode===id);$(id).querySelector('b')!.textContent=String(stock[id]||'+')
 }
 $('hint').classList.toggle('urgent',!!mode||tray.length===limit-1)
 $('hint').textContent=stage==='opening'?'甜品落盒中…':match?'甜品入盘中…':mixing?'正在打乱…':mode==='back'?'点暂存盘中的一件放回盒内 · 再按取消':mode==='match'?'点盒中或暂存盘中的甜品 · 再按取消':tray.length===limit-1?'只剩一格，第七件必须消除！':'点击甜品，集齐三个相同的就能消除'
 clock()
 if(lesson&&stage==='play'){
  $('hint').classList.add('urgent')
  guide(pile.pieces,tray,cleared,!!match)
 }
}
function effect(k:number){
 const center=tray.findIndex(p=>p.k===k)+1
 const {left,top,width}=slots.children[center].getBoundingClientRect()
 const x=left+width/2,y=top
  const a=document.createElement('div');a.className='pop';a.textContent=tray.length===7?'漂亮解围！':nowCombo()?'连消漂亮！':'✦  +3'
  document.body.append(a);a.style.left=x-30+'px';a.style.top=y-25+'px'
  a.animate([{transform:'translateY(0)'},{transform:'translateY(-64px)',opacity:0}],{duration:680}).onfinish=()=>a.remove()
}
function nowCombo(){return performance.now()-lastMatch<3500}
let lastMatch=-Infinity,combo=0
let match:{k:number,next:TrayItem[],landed?:number,popped?:number}|null=null
const queued:Piece[]=[]
function animateMatch(now:number){
 if(!match||stage!=='play'||hasActiveFlight())return
 // An actual full-size landing frame precedes the hold, even on slow devices.
 match.landed??=now
 if(now-match.landed<75)return
 if(match.popped===undefined){
  match.popped=now
  effect(match.k)
  feedback(3)
 }
 const t=Math.min(1,(now-match.popped)/145)
 shrinkTriple(match.k,1-t*t)
 dirty=true
 if(t<1)return
 tray=match.next;match=null;shrinkTriple(-1,1);ui()
 if(!pile.pieces.size&&!tray.length){dialog('win');return}
 while(queued.length&&!match&&stage==='play')pick(queued.shift()!)
}
function stageTriple(k:number,next:TrayItem[],incoming:FlightInfo[]){
 const first=tray.findIndex(p=>p.k===k)
 let index=first<0?tray.length:first+tray.filter(p=>p.k===k).length
 match={k,next}
 for(const f of incoming)tray.splice(index++,0,{id:f.id,k})
 mode='';hover=null;changed=dirty=true
 ui()
 for(const f of incoming)trayView(tray,f)
}
function feedback(n:number){
 cleared+=n
 if(n){
  const now=performance.now()
  combo=now-lastMatch<3500?Math.min(4,combo+1):0
  lastMatch=now
  const rate=2**(combo/12)
  tone(660*rate);tone(830*rate,.14,.07);tone(990*rate,.2,.14)
 }else tone(440)
 if(vibrate)navigator.vibrate?.(n?22:9)

}
function pick(p:Piece|null){
 if(!p||!pile.pieces.has(p)||!ready()||mode==='back')return
 if(match){if(!queued.includes(p))queued.push(p);return}
 if(mode==='match')return complete(p.k)
 // Six different singles would leave no possible triple on the seventh pick.
 if(lesson&&tray.length===5&&new Set(tray.map(t=>t.k)).size===5&&!tray.some(t=>t.k===p.k)){
  $('hint').textContent='先选盘里已有的甜品，留出消除的位置'
  hover=null;dirty=true;return
 }
 const from=origin(p)
 pile.remove(p)
 const res=insertIntoTray(tray,{id:p.id,k:p.k},limit)
 const f={...from,id:p.id,k:p.k,index:res.insertIndex,matched:res.matched}
 if(res.matched)return stageTriple(p.k,res.tray,[f])
 tray=res.tray;changed=dirty=true;hover=null;feedback(0);ui(f)
 if(res.overflow)dialog('overflow')
}
function complete(k:number){
 const {tray:nextTray,need}=completeTripleInTray(tray,k)
 const a=[...pile.pieces].filter(p=>p.k===k).sort((a,b)=>b.b.translation().y-a.b.translation().y).slice(0,need)
 if(a.length<need)return
 const flights=a.map(p=>({...origin(p),k,id:p.id,index:tray.length,matched:true}))
 a.forEach(p=>pile.remove(p))
 stock.match--;forest?.sync(stock);stageTriple(k,nextTray,flights)
}
function ready(){advance(performance.now());return stage==='play'&&!mixing}
for(const id of ['back','match','mix'] as BoosterId[])$(id).onclick=()=>{
 if(!ready())return
 if(!stock[id])return offer(id)
 if(id==='mix'){mode='';mixing=75;stock.mix--;forest?.sync(stock);pile.shuffle();tone(240,.32)}
 else mode=mode===id?'':id
 ui()
}
let adTimer:ReturnType<typeof setInterval>|undefined
function offer(id:BoosterId){
 mode=''
 dialog('ad')
 const names={back:'移出',match:'凑齐',mix:'打乱'}
 $('title').textContent=names[id]+' +1'
 $('desc').textContent='看完 5 秒模拟广告，增加一次道具。中途关闭不发放。'
 $('again').hidden=true;$('go').textContent='取消';$('watch').hidden=false
 $('watch').onclick=()=>{
  $('watch').hidden=true;$('go').textContent='关闭'
  let elapsed=0,stamp=performance.now()
  $('title').textContent='模拟广告 · '+names[id]
  $('desc').textContent='甜品时光 · 还剩 5 秒'
  adTimer=setInterval(()=>{
   const now=performance.now()
   if(!document.hidden)elapsed+=Math.min(150,now-stamp)
   stamp=now
   $('desc').textContent='甜品时光 · 还剩 '+Math.ceil((5000-elapsed)/1000)+' 秒'
   if(elapsed>=5000&&stage==='ad'){
    clearInterval(adTimer);stock[id]++;forest?.sync(stock);tone(840);$('go').click()
   }
  },100)
 }
}
function dialog(type:Exclude<GameStage,'loading'|'opening'|'play'>){
 $('watch').hidden=true
 if(!pile)return
 music(false);stage=type;click=null;hover=null;dirty=true
 const won=type==='win',over=type==='overflow',ended=won||over||type==='timeout'
 if(forest&&ended&&!lesson){forest.finish(won,cleared/3,remaining);return}
 $('lobby').hidden=!forest||type==='ad'
 $('title').textContent=({ad:'',win:'甜品盒清空啦！',overflow:'暂存盘满了',timeout:'时间到了',paused:'休息一下',help:'玩法说明',restart:'重新开始？'})[type]
 $('desc').textContent=type==='help'?'8 分钟内清空 240 件甜品。点最上方可见的甜品，三个同款自动消除。第七件放入后没有消除就会失败。移出可放回一件，凑齐可指定同款，打乱可翻动整盒。每种初始一次，用完点 + 看模拟广告补一次。':type==='restart'?'当前进度将清空，换一盒甜品。':(over?'第七件没能凑成三个。':'')+'已消除 '+cleared+' 件 · '+cleared/3+' 组'
 $('prefs').hidden=type!=='paused';$('go').hidden=ended;$('go').textContent=type==='restart'?'取消':'继续'
 $('again').hidden=type==='help';$('again').textContent=ended?'再来一局':'重新开始'
 $('guide').hidden=true
 if(lesson&&won){
  finishLesson()
  $('title').textContent='第一关通过！'
  $('desc').textContent='第二关有 8 分钟。暂存盘只有 7 格，第 7 件放下后要能消除。'
  $('again').textContent='进入第二关'
 }
 if(forest){
  if(type==='restart')$('desc').textContent='本局进度将清空，重新开局再扣一次挑战机会。'
  if(type==='paused'&&!lesson)$('again').hidden=!forest.canStart()
  if(lesson&&won){forest.learn();$('again').textContent='进入第二关 · 消耗 1 次';$('again').hidden=!forest.canStart()}
 }
 $('veil').hidden=false
}
const key='dessert-box.preferences.v1'
const prefs={music:true,audio:true,buzz:true}
type Pref=keyof typeof prefs
function setPref(id:Pref,label:string,save=true){
 const el=$(id);el.querySelector('span')!.textContent=label
 prefs[id]=label.endsWith('开')
 el.setAttribute('aria-pressed',String(prefs[id]))
 if(save)try{localStorage.setItem(key,JSON.stringify(prefs))}catch{/* storage may be disabled */}
}
try{
 const stored=JSON.parse(localStorage.getItem(key)||'{}')
 for(const id of ['music','audio','buzz'] as const)if(stored?.[id]===false){
  setPref(id,({music:'音乐',audio:'音效',buzz:'震动'})[id]+' 关',false)
 }
}catch{/* use defaults */}
if(!prefs.music)toggle()
sound=prefs.audio;vibrate=prefs.buzz
$("music").onclick=()=>{setPref('music',toggle()?"音乐 开":"音乐 关")}
$('audio').onclick=()=>{sound=!sound;setPref('audio','音效 '+(sound?'开':'关'));unlock();tone(550)}
$('buzz').onclick=()=>{vibrate=!vibrate;setPref('buzz','震动 '+(vibrate?'开':'关'))}
function pause(t:'paused'){if(stage==='play'){advance(performance.now());if(stage==='play')dialog(t)}}
$('pause').onclick=()=>pause('paused')
$('go').onclick=()=>{clearInterval(adTimer);$('watch').hidden=true;$('veil').hidden=true;stage="play";music(true);last=performance.now();ui()}
function challenge(){
 finishLesson();forest?.learn();lesson=false;seed=forest?Math.floor(Math.random()*2):0;start()
}
$('skip').onclick=()=>{if(lesson&&stage==='play'&&!match)challenge()}
$('lobby').onclick=()=>{music(false);forest?.home()}
$('again').onclick=()=>{
 if(forest&&!lesson&&stage==='paused')return dialog('restart')
 if(lesson&&stage==='win')return challenge()
 if(!lesson)seed=1-seed
 start()
}
document.onvisibilitychange=()=>{if(document.hidden)pause('paused')}
window.onkeydown=e=>{if(e.key==='Escape'){if(!$('veil').hidden&&!$('go').hidden)$('go').click();else if(mode){mode='';ui()}else pause('paused')}}
cv.onpointerdown=e=>{
 if(!ready()||!e.isPrimary||e.button!==0)return
 cv.setPointerCapture(e.pointerId)
 const target=hit(e.clientX,e.clientY)
 hover=target;dirty=true
 click={id:e.pointerId,x:e.clientX,y:e.clientY,target}
}
cv.onpointercancel=()=>{click=null;hover=null;dirty=true}
cv.onpointerup=e=>{
 if(click?.id!==e.pointerId)return
 const a=click;click=null
 if(Math.hypot(a.x-e.clientX,a.y-e.clientY)<16)pick(a.target??hit(e.clientX,e.clientY))
 else{hover=null;dirty=true}
}
let displaySecond=-1
let pointer:[number,number]|null=null
cv.onpointermove=e=>{if(e.pointerType==='mouse'&&stage==='play')pointer=[e.clientX,e.clientY]}
cv.onpointerleave=()=>{pointer=null;hover=null;dirty=true}
function start(){
 if(forest&&!lesson&&!pile)seed=Math.floor(Math.random()*2)
 match=null;queued.length=0;shrinkTriple(-1,1);document.querySelectorAll(".pop").forEach(n=>n.remove())
 combo=0;lastMatch=-Infinity
 pile?.w.free();pile=new Pile(seed,lesson?lessonLayout():undefined);steps=0;acc=0;mode='';mixing=0;remaining=lesson?cfg.levels[0].seconds:level.seconds;cleared=0
 if(forest&&!lesson){
  const balance=forest.enter()
  if(!balance)return
  stock=balance
 }else stock={back:cfg.boosters.return,match:cfg.boosters.complete,mix:cfg.boosters.shuffle}
 tray.length=0;hover=null;click=null;stage='opening';pointer=null;last=performance.now();$('veil').hidden=true
 document.body.classList.toggle('lesson',lesson)
 $('guide').hidden=true;$('lessonBar').hidden=!lesson
 if(forest&&lesson){
  $('skip').hidden=!forest.canStart()
  $('skip').textContent='跳过教学，进入第二关（消耗 1 次）'
 }
 resize();draw(true);ui()
 document.getElementById('loading')?.remove()
 document.querySelector('main')?.removeAttribute('inert')
}
function advance(now:number){
 const rawDt=Math.max(0,(now-last)/1000);last=Math.max(now,last)
 const dt=Math.min(rawDt,MAX_FRAME_DT)
 if(stage==='play'){
  remaining-=dt
  if(remaining<=0&&!(match&&!pile.pieces.size&&!match.next.length)){clock();dialog('timeout');return}
 }
 if(stage!=='play'&&stage!=='opening')return
 acc+=Math.min(dt,1/30)
 let subSteps=0
 while(acc>=1/60&&subSteps<MAX_SUB_STEPS){
  acc-=1/60;subSteps++
  if(pile.active.size){pile.step();changed=dirty=true}
  steps++
  if(mixing&&!--mixing)ui()
  if(stage==='opening'&&steps>=(lesson?1:56)){stage="play";music(true);ui();if(document.hidden)dialog('paused')}
 }
 if(subSteps===MAX_SUB_STEPS)acc=0
}
function tick(now:number){
 advance(now)
 if(pointer){
  const p=hit(pointer[0],pointer[1]);pointer=null
  if(hover!==p){hover=p;dirty=true}
 }
 animateMatch(now)
 if(dirty||hasActiveFlight())draw()
 if(stage==='play'&&Math.ceil(remaining)!==displaySecond){displaySecond=Math.ceil(remaining);clock()}
 requestAnimationFrame(tick)
}
let pending=false
function layout(){
 if(pending)return
 pending=true
 requestAnimationFrame(()=>{
  pending=false;resize();trayView(tray,null,false,true);dirty=true
  if(lesson&&stage==='play')guide(pile.pieces,tray,cleared,!!match)
 })
}
const observer=new ResizeObserver(layout)
observer.observe(cv);observer.observe(slots)
window.addEventListener('resize',layout)
window.addEventListener('scroll',layout,true)
window.visualViewport?.addEventListener('resize',layout)
window.visualViewport?.addEventListener('scroll',layout)
initialize().then(()=>{start();requestAnimationFrame(tick)}).catch(err=>{document.getElementById('retry')?.removeAttribute('hidden');$('hint').textContent='加载失败，请刷新页面';console.error(err)})
