import {music,begin,toggle} from "./music"
import {origin,trayView} from './flight'
import * as T from 'three'
import {cam,cv,live,scene,bin,r,info,resize} from './scene'
import {initialize,Pile,Piece} from './physics'
import cfg from '../config.json'
const $=(id:string)=>document.getElementById(id) as any
const slots=$('slots'),tray:{id:number,k:number}[]=[]
const meshes=new Map(live.map((m,i)=>[m,i])),groups=live.map(()=>[] as Piece[])
const obj=new T.Object3D(),ray=new T.Raycaster(),level=cfg.levels[1],limit=cfg.slots
let pile:Pile,seed=0,stage='loading',mode='',remaining=level.seconds,cleared=0,stock={},mixing=0
let last=0,acc=0,dirty=true,steps=0,hover:Piece|null=null,click=null,sound=true,vibrate=true,audio:AudioContext
function unlock(){begin();if(sound&&window.AudioContext){audio??=new AudioContext();if(audio.state==='suspended')audio.resume().catch(()=>{})}}
window.addEventListener('pointerdown',unlock)
function tone(f:number,d=.09,delay=0){
 if(!audio||!sound)return
 const a=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+delay
 a.frequency.setValueAtTime(f,t);a.frequency.exponentialRampToValueAtTime(f*1.2,t+d)
 g.gain.setValueAtTime(.045,t);g.gain.exponentialRampToValueAtTime(.0001,t+d)
 a.connect(g).connect(audio.destination);a.start(t);a.stop(t+d)
}
function draw(){
 live.forEach((m,i)=>{m.count=0;groups[i].length=0})
 for(const p of pile.pieces){
  const m=live[p.k];obj.position.copy(p.b.translation());obj.quaternion.copy(p.b.rotation());obj.updateMatrix()
  m.setColorAt(m.count,p===hover?new T.Color(1.28,1.25,1.16):new T.Color(1,1,1))
  m.setMatrixAt(m.count++,obj.matrix);groups[p.k].push(p)
 }
 for(const m of live){m.visible=!!m.count;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;m.boundingSphere=null}
 r.render(scene,cam);dirty=false
}
function hit(x:number,y:number){
 const b=cv.getBoundingClientRect()
 ray.setFromCamera(new T.Vector2(2*(x-b.left)/b.width-1,1-2*(y-b.top)/b.height),cam)
 const h=ray.intersectObjects([...live.filter(m=>m.visible),bin],true)[0]
 return h&&meshes.has(h.object)?groups[meshes.get(h.object)!][h.instanceId!]:null
}
function clock(){
 const n=Math.max(0,Math.ceil(remaining)),t=[Math.floor(n/60),n%60].map(x=>String(x).padStart(2,'0')).join(':')
 if($('time').textContent!==t)$('time').textContent=t
 $('time').style.color=n<=30?'#da3646':''
}
function ui(flight=null){

 $('count').textContent=tray.length+' / '+limit
 slots.className=(mode?'select ':'')+(tray.length>limit?'full overflow':tray.length===limit?'full':'')
 slots.replaceChildren()
 for(let i=0;i<Math.max(limit,tray.length);i++){
  const p=tray[i],s=document.createElement('div');s.className='slot'
  if(p){
   s.classList.add('filled');s.title=info[p.k].name
   s.onclick=()=>{if(!ready())return
    if(mode==='back'){
     tray.splice(i,1);pile.putBack(p.k,p.id);stock.back--;mode='';dirty=true;tone(330);ui()
    }else if(mode==='match')complete(p.k)
   }
  }
  slots.append(s)
 }
 trayView(tray,flight,stage==='opening')
 for(const id of ['back','match','mix']){
  $(id).disabled=stage!=='play'||mixing>0||(id==='back'&&!tray.length&&!!stock[id])
  $(id).classList.toggle('chosen',mode===id);$(id).querySelector('b').textContent=stock[id]||'+'
 }
 $('hint').textContent=stage==='opening'?'甜品落盒中…':mixing?'正在打乱…':mode==='back'?'点暂存盘中的一件放回盒内 · 再按取消':mode==='match'?'点盒中或暂存盘中的甜品 · 再按取消':tray.length===limit-1?'只剩一格，第七件必须消除！':'点击甜品，集齐三个相同的就能消除'
 clock()
}
function effect(k:number,x:number,y:number,matched:boolean,index:number){
 if(matched){
  const a=document.createElement('div');a.className='pop';a.textContent='✦  +3'
  document.body.append(a);a.style.left=x-30+'px';a.style.top=y-25+'px'
  a.animate([{transform:'translateY(0)'},{transform:'translateY(-64px)',opacity:0}],{duration:680}).onfinish=()=>a.remove()
 }
}
function settle(n:number,flight){
 cleared+=n;mode='';hover=null;dirty=true
 tone(n?660:440);if(n){tone(830,.14,.07);tone(990,.2,.14)}
 if(vibrate)navigator.vibrate?.(n?22:9)
 ui(flight)
 if(!pile.pieces.size&&!tray.length)dialog('win')
 else if(tray.length>=limit)dialog('overflow')
}
function pick(p:Piece,x:number,y:number){
 if(!p||!pile.pieces.has(p)||!ready()||mode==='back')return
 if(mode==='match')return complete(p.k,x,y)
 const from=origin(p)
 pile.remove(p)
 let i=tray.findIndex(a=>a.k===p.k)
 if(i<0)i=tray.length;else while(tray[i]?.k===p.k)i++
 tray.splice(i,0,{id:p.id,k:p.k})
 const matched=tray.filter(a=>a.k===p.k).length===3
 if(matched)tray.splice(i-2,3)
 settle(matched?3:0,{...from,id:p.id,k:p.k,index:i,matched});effect(p.k,x,y,matched,i)
}
function complete(k:number,x?:number,y?:number){
 const need=3-tray.filter(a=>a.k===k).length
 const a=[...pile.pieces].filter(p=>p.k===k).sort((a,b)=>b.b.translation().y-a.b.translation().y).slice(0,need)
 if(a.length<need)return
 const from=origin(a[0])
 a.forEach(p=>pile.remove(p))
 for(let i=tray.length-1;i>=0;i--)if(tray[i].k===k)tray.splice(i,1)
 stock.match--;settle(3,{...from,k,id:a[0].id,index:tray.length,matched:true})
 const b=cv.getBoundingClientRect();effect(k,x??b.left+b.width/2,y??b.top+b.height/2,true,tray.length)
}
function ready(){advance(performance.now());return stage==='play'&&!mixing}
for(const id of ['back','match','mix'])$(id).onclick=()=>{
 if(!ready())return
 if(!stock[id])return offer(id)
 if(id==='mix'){mode='';mixing=75;stock.mix--;pile.shuffle();tone(240,.32)}
 else mode=mode===id?'':id
 ui()
}
let adTimer
function offer(id){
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
    clearInterval(adTimer);stock[id]++;tone(840);$('go').click()
   }
  },100)
 }
}
function dialog(type:string){
 $('watch').hidden=true
 if(!pile)return
 music(false);stage=type;click=null;hover=null;dirty=true
 const won=type==='win',over=type==='overflow',ended=won||over||type==='timeout'
 $('title').textContent=({win:'甜品盒清空啦！',overflow:'暂存盘满了',timeout:'时间到了',paused:'休息一下',help:'玩法说明',restart:'重新开始？'})[type]
 $('desc').textContent=type==='help'?'8 分钟内清空 240 件甜品。点最上方可见的甜品，三个同款自动消除。第七件放入后没有消除就会失败。移出可放回一件，凑齐可指定同款，打乱可翻动整盒。每种初始一次，用完点 + 看模拟广告补一次。':type==='restart'?'当前进度将清空，换一盒甜品。':(over?'第七件没能凑成三个。':'')+'已消除 '+cleared+' 件 · '+cleared/3+' 组'
 $('prefs').hidden=type!=='paused';$('go').hidden=ended;$('go').textContent=type==='restart'?'取消':'继续'
 $('again').hidden=type==='help';$('again').textContent=ended?'再来一局':'重新开始'
 $('veil').hidden=false
}
function setPref(id,label){
 const el=$(id);el.querySelector('span').textContent=label
 el.setAttribute('aria-pressed',String(label.endsWith('开')))
}
$("music").onclick=()=>{setPref('music',toggle()?"音乐 开":"音乐 关")}
$('audio').onclick=()=>{sound=!sound;setPref('audio','音效 '+(sound?'开':'关'));unlock();tone(550)}
$('buzz').onclick=()=>{vibrate=!vibrate;setPref('buzz','震动 '+(vibrate?'开':'关'))}
function pause(t){if(stage==='play'){advance(performance.now());if(stage==='play')dialog(t)}}
$('pause').onclick=()=>pause('paused')
$('go').onclick=()=>{clearInterval(adTimer);$('watch').hidden=true;$('veil').hidden=true;stage="play";music(true);last=performance.now();ui()}
$('again').onclick=()=>{seed=1-seed;start()}
document.onvisibilitychange=()=>{if(document.hidden)pause('paused')}
window.onkeydown=e=>{if(e.key==='Escape'){if(!$('veil').hidden&&!$('go').hidden)$('go').click();else if(mode){mode='';ui()}else pause('paused')}}
cv.onpointerdown=e=>{if(!ready()||!e.isPrimary||e.button!==0)return;cv.setPointerCapture(e.pointerId);click={id:e.pointerId,x:e.clientX,y:e.clientY}}
cv.onpointercancel=()=>{click=null}
cv.onpointerup=e=>{
 if(click?.id!==e.pointerId)return
 const a=click;click=null
 if(Math.hypot(a.x-e.clientX,a.y-e.clientY)<14)pick(hit(e.clientX,e.clientY),e.clientX,e.clientY)
}
let displaySecond=-1
let pointer
cv.onpointermove=e=>{if(e.pointerType==='mouse'&&stage==='play')pointer=[e.clientX,e.clientY]}
cv.onpointerleave=()=>{pointer=null;hover=null;dirty=true}
function start(){
 pile?.w.free();pile=new Pile(seed);steps=0;acc=0;mode='';mixing=0;remaining=level.seconds;cleared=0
 stock={back:cfg.boosters.return,match:cfg.boosters.complete,mix:cfg.boosters.shuffle}
 tray.length=0;hover=null;click=null;stage='opening';pointer=null;last=performance.now();$('veil').hidden=true
 resize();draw();ui()
}
function advance(now:number){
 const dt=Math.max(0,(now-last)/1000);last=Math.max(now,last)
 if(stage==='play'){
  remaining-=dt
  if(remaining<=0){clock();dialog('timeout');return}
 }
 if(stage!=='play'&&stage!=='opening')return
 acc+=Math.min(dt,.083)
 while(acc>=1/60){
  acc-=1/60
  if(pile.active.size){pile.step();dirty=true}
  steps++
  if(mixing&&!--mixing)ui()
  if(stage==='opening'&&steps>=56){stage="play";music(true);ui();if(document.hidden)dialog('paused')}
 }
}
function tick(now){
 advance(now)
 if(pointer){
  const p=hit(pointer[0],pointer[1]);pointer=null
  if(hover!==p){hover=p;dirty=true}
 }
 if(dirty)draw()
 if(stage==='play'&&Math.ceil(remaining)!==displaySecond){displaySecond=Math.ceil(remaining);clock()}
 requestAnimationFrame(tick)
}
window.onresize=()=>{resize();trayView(tray);dirty=true}
initialize().then(()=>{start();requestAnimationFrame(tick)}).catch(err=>{$('hint').textContent='加载失败，请刷新页面';console.error(err)})
