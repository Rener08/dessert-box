import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {geo,info,tex} from './desserts'
import {material} from './materials'
const r=new T.WebGLRenderer({antialias:true,alpha:true}),cam=new T.PerspectiveCamera(36,1,.1,50),s=new T.Scene()
document.querySelector('main')!.prepend(r.domElement)
const controls=new OrbitControls(cam,r.domElement)
controls.enablePan=false;controls.minDistance=1;controls.maxDistance=12
const key=new T.DirectionalLight(0xfff8ee,2.3);key.position.set(-4,6,5)
s.add(key,new T.HemisphereLight(0xffffff,0xffdeeb,1.6))
const ms=info.map((a,i)=>new T.Mesh(geo[i],material(a.id,tex))),white=new T.MeshStandardMaterial({roughness:.46})
let active=0,plain=false
const draw=()=>r.render(s,cam)
function select(i:number){
 s.remove(ms[active]);active=i;s.add(ms[i]);cam.position.set(1.6,2.3,5).multiplyScalar(Math.max(...info[i].size)/22);controls.update()
 document.querySelector('h2')!.textContent=info[i].name+' · '+info[i].size.join(' × ')
 document.querySelectorAll('nav button').forEach((b,j)=>b.classList.toggle('on',j===i));draw()
}
info.forEach((a,i)=>{let b=document.createElement('button');b.textContent=a.id+' '+a.name;b.onclick=()=>select(i);document.querySelector('nav')!.append(b)})
;(document.querySelector('#white') as HTMLElement).onclick=()=>{plain=!plain;ms.forEach((m,i)=>m.material=plain?white:m.userData.mat);draw()}
ms.forEach(m=>m.userData.mat=m.material)
;(document.querySelector('#bg') as HTMLElement).onclick=()=>document.body.classList.toggle('paper')
controls.addEventListener('change',draw)
window.onresize=()=>{let w=Math.min(innerWidth*.92,innerHeight*.54);r.setPixelRatio(Math.min(devicePixelRatio,2));r.setSize(w,w);draw()}
select(4);window.dispatchEvent(new Event('resize'))
