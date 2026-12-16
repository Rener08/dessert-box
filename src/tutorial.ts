import {Euler,Quaternion,Vector3} from 'three'
import {cam,getCvRect,info} from './scene'
import type {Piece} from './physics'
import type {TrayItem} from './types'

const key='dessert-box.tutorial.v2'
export function firstVisit(){
 try{return localStorage.getItem(key)!=='done'}catch{return true}
}
export function finishLesson(){
 try{localStorage.setItem(key,'done')}catch{/* private browsing */}
}

// Hand-placed single layer. Project the actual piece center on resize.
const spots:[string,number,number,number][]=[
 ['01',-3.63,-4.04,.23],['06',-3.6,-1.06,-.22],['03',-3.63,1.31,.2],['01',-3.57,4.08,-.3],
 ['08',-1.22,-4.78,.18],['14',-1.15,-2.53,.31],['11',-1.39,-.1,-.26],['06',-1.08,2.2,.2],['08',-1.23,4.78,-.29],
 ['03',1.14,-4.62,.1],['11',1.38,-2.25,.32],['14',1.13,.1,-.14],['08',1.23,2.46,.36],['03',1.26,4.57,-.23],
 ['06',3.62,-4.54,.34],['01',3.54,-1.54,-.27],['11',3.68,1.68,.32],['14',3.62,4.28,.19]
]
export function lessonLayout(){
 const order:number[]=[],pose:number[]=[]
 for(const [id,x,z,angle] of spots){
  const q=new Quaternion().setFromEuler(new Euler(id==='01'?-Math.PI/2:id==='08'?.83:id==='11'?.32:0,angle,0,'YXZ'))
  order.push(info.findIndex(a=>a.id===id))
  pose.push(...[x,info[order[order.length-1]].size[2]/20+.03,z*.9-.16,...q.toArray()].map(v=>Math.round(v*10000)))
 }
 return {order,pose}
}
export function guide(pieces:Set<Piece>,tray:TrayItem[],cleared:number,busy:boolean){
 const hand=document.getElementById('guide')!
 const hint=document.getElementById('hint')!
 const progress=document.getElementById('progress')!
 progress.textContent='第一关 · 已消除 '+Math.floor(cleared/3)+' / '+spots.length/3+' 组'
 hand.hidden=true
 if(busy){hint.textContent='集齐 3 个，自动消除！';return}
 const remaining=[...pieces]
 const pair=tray.find(a=>tray.filter(b=>a.k===b.k).length===2)
 const k=pair?.k??tray.at(-1)?.k??remaining[0]?.k
 const target=remaining.find(a=>a.k===k)
 if(!target)return
 const n=tray.filter(p=>p.k===k).length
 if(cleared&&tray.length<5){
  hint.textContent=cleared===spots.length-3?'最后一组，清空甜品盒！':cleared===3?'轮到你啦，找 3 个一样的甜品':'暂存盘只有 7 格，优先凑齐一组'
  return
 }
 hint.textContent=n===0?'点一下彩虹冰棒，放进暂存盘':n===1?'再找 2 个'+info[k].name:'再点 1 个'+info[k].name+'，就能消除'
 const v=new Vector3().copy(target.b.translation()).project(cam),r=getCvRect()
 hand.style.left=r.left+(v.x+1)*r.width/2+'px'
 hand.style.top=r.top+(1-v.y)*r.height/2+'px'
 hand.hidden=false
}
