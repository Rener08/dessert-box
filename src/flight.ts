import * as T from 'three'
import {cam,getCvRect,live,info} from './scene'
import type {FlightInfo,TrayItem} from './types'

const scene=new T.Scene(),camera=new T.OrthographicCamera(0,1,1,0,1,2000)
camera.position.z=1000
const sun=new T.DirectionalLight(0xfffaf0,2.4);sun.position.set(-3,6,6)
scene.add(sun,new T.HemisphereLight(0xffffff,0xffeeee,1.65))

const poolSize=12
const pool=Array.from({length:poolSize},()=>{
 const m=new T.Mesh()
 m.visible=false
 scene.add(m)
 return m
})

type ActiveFlight=FlightInfo&{time:number}
const flying=new Map<number,ActiveFlight>()
const tmpVec=new T.Vector3()
const tmpQuat=new T.Quaternion()
let slotRects:DOMRect[]=[]
let shrinking=-1, factor=1
export function shrinkTriple(k:number,scale:number){shrinking=k;factor=scale}
let currentTray:TrayItem[]=[]

export function origin(p:{b:{translation:()=>T.Vector3Like,rotation:()=>T.QuaternionLike}}){
 const rect=getCvRect()
 tmpVec.copy(p.b.translation()).project(cam)
 const q=new T.Quaternion().copy(cam.quaternion).invert().multiply(tmpQuat.copy(p.b.rotation()))
 return {x:rect.left+(tmpVec.x+1)*rect.width/2,y:rect.top+(1-tmpVec.y)*rect.height/2,q,scale:rect.height/(cam.top-cam.bottom)}
}

export function trayView(tray:TrayItem[],flight:FlightInfo|null=null,reset=false,measure=false){
 currentTray=tray
 if(reset)flying.clear()
 if(flight)flying.set(flight.id,{...flight,time:performance.now()})
 if(camera.right!==innerWidth||camera.top!==innerHeight){
  camera.right=innerWidth;camera.top=innerHeight;camera.updateProjectionMatrix()
 }
 const slots=document.getElementById('slots')!
 if(measure||reset||slotRects.length!==slots.children.length)slotRects=Array.from(slots.children,c=>c.getBoundingClientRect())
}

export function hasActiveFlight(){return flying.size>0}

export function renderOverlay(r:T.WebGLRenderer){
 if(camera.right!==innerWidth||camera.top!==innerHeight){
  camera.right=innerWidth;camera.top=innerHeight;camera.updateProjectionMatrix()
 }
 let used=0
 const show=(k:number,index:number,t=1,f:ActiveFlight|null=null)=>{
  const s=slotRects[index]
  if(!s||used>=poolSize)return
  const m=pool[used++]
  m.geometry=live[k].geometry
  m.material=live[k].material
  m.visible=true
  const x=s.left+s.width/2,y=s.top+s.height/2
  const target=s.width*.91/(Math.max(...info[k].size)*.1)
  m.rotation.set(['03','24','06','14','18'].includes(info[k].id)?1.05:.36,-.38,-.24)
  if(f){
   const arc=Math.sin(t*Math.PI),a=t*t*(3-2*t)
   m.position.set(f.x+(x-f.x)*a,innerHeight-f.y-(y-f.y)*a+arc*55,200)
   m.quaternion.copy(tmpQuat.copy(f.q).slerp(m.quaternion,a));m.rotateY(arc*.86)
   m.scale.setScalar((f.scale+(target-f.scale)*a)*(1+.18*arc))
  }else{
   m.position.set(x,innerHeight-y,0);m.scale.setScalar(target*(k===shrinking?factor:1))
  }
 }
 const now=performance.now()
 for(const [id,f] of flying){
  const t=Math.min(1,(now-f.time)/355),i=currentTray.findIndex(p=>p.id===id)
  if(t===1||(!f.matched&&i<0))flying.delete(id)
  else show(f.k,i<0?f.index:i,t,f)
 }
 currentTray.forEach((p,i)=>{if(!flying.has(p.id))show(p.k,i)})
 for(let i=used;i<poolSize;i++)pool[i].visible=false
 r.setViewport(0,0,innerWidth,innerHeight)
 r.setScissorTest(false)
 r.clearDepth()
 r.render(scene,camera)
}
