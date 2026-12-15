import * as T from 'three'
import {cam,cv,live,info} from './scene'
const view=new T.WebGLRenderer({alpha:true,antialias:true}),scene=new T.Scene(),camera=new T.OrthographicCamera(0,1,1,0,1,2000)
Object.assign(view.domElement.style,{position:'fixed',inset:'0',pointerEvents:'none',zIndex:2})
document.body.append(view.domElement)
camera.position.z=1000
const sun=new T.DirectionalLight(0xfffaf0,2.4);sun.position.set(-3,6,6)
scene.add(sun,new T.HemisphereLight(0xffffff,0xffeeee,1.65))
const items=new T.Group();scene.add(items)
const models=live.map(m=>new T.Mesh(m.geometry,m.material))
const flying=new Map()
let pending=0
export function origin(p){
 const rect=cv.getBoundingClientRect(),v=new T.Vector3().copy(p.b.translation()).project(cam)
 return {x:rect.left+(v.x+1)*rect.width/2,y:rect.top+(1-v.y)*rect.height/2,q:cam.quaternion.clone().invert().multiply(p.b.rotation()),scale:rect.height/(cam.top-cam.bottom)}
}
export function trayView(tray,flight=null,reset=false){
 if(reset)flying.clear()
 if(flight)flying.set(flight.id,{...flight,time:performance.now()})
 cancelAnimationFrame(pending)
 if(camera.right!==innerWidth||camera.top!==innerHeight){
  camera.right=innerWidth;camera.top=innerHeight;camera.updateProjectionMatrix()
  view.setPixelRatio(Math.min(1.5,devicePixelRatio));view.setSize(innerWidth,innerHeight)
 }
 const slots=document.getElementById('slots')!
 const rects=Array.from(slots.children,c=>c.getBoundingClientRect())
 function render(){
  items.clear()
  const show=(k,index,t=1,f=null)=>{
   const m=models[k].clone(),s=rects[index],x=s.left+s.width/2,y=s.top+s.height/2
   const target=s.width*.91/(Math.max(...info[k].size)*.1)
   m.rotation.set(['03','24','06','14','18'].includes(info[k].id)?1.05:.36,-.38,-.24)
   if(f){
    const arc=Math.sin(t*Math.PI),a=t*t*(3-2*t)
    m.position.set(f.x+(x-f.x)*a,innerHeight-f.y-(y-f.y)*a+arc*55,200)
    m.quaternion.copy(f.q.clone().slerp(m.quaternion,a));m.rotateY(arc*.86)
    m.scale.setScalar((f.scale+(target-f.scale)*a)*(1+.18*arc)*(f.matched?Math.min(1,(1-t)*5):1))
   }else{m.position.set(x,innerHeight-y,0);m.scale.setScalar(target)}
   items.add(m)
  }
  for(const [id,f] of flying){
   const t=Math.min(1,(performance.now()-f.time)/355),i=tray.findIndex(p=>p.id===id)
   if(t===1||(!f.matched&&i<0))flying.delete(id)
   else show(f.k,i<0?f.index:i,t,f)
  }
  tray.forEach((p,i)=>{if(!flying.has(p.id))show(p.k,i)})
  view.render(scene,camera)
  if(flying.size)pending=requestAnimationFrame(render)
 }
 render()
}
