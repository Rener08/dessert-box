import {material} from './materials'
import * as T from 'three'
import {geo,info,tex} from './desserts'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

const $=(id:string)=>document.getElementById(id) as HTMLElement
const cv=$( 'cv' )
const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,140)
const r=new T.WebGLRenderer({alpha:true,antialias:true})
r.autoClear=false
r.shadowMap.autoUpdate=false;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
Object.assign(r.domElement.style,{position:'fixed',inset:'0',width:'100%',height:'100%',pointerEvents:'none',zIndex:'2'})
document.body.append(r.domElement)

const isMobile=typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches
const shadowSize=isMobile?512:1024
let sun=new T.DirectionalLight(0xfff9f4,2.36);sun.position.set(-8,20,10);sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-11,right:11,top:12,bottom:-12,near:.2,far:45})
sun.shadow.mapSize.set(shadowSize,shadowSize);sun.shadow.radius=3;sun.shadow.bias=-.00035;sun.shadow.normalBias=.022
scene.add(sun,new T.HemisphereLight(0xfffaff,0xffe6ec,1.49))
let rim=new T.DirectionalLight(0xdffaff,1.09);rim.position.set(4,3,-4);scene.add(rim)

const live=geo.map((g,i)=>{let m=new T.InstancedMesh(g,material(info[i].id,tex),info[i].count);m.frustumCulled=false;m.castShadow=m.receiveShadow=true;scene.add(m);return m})
const bin=new T.Group(),walls=new T.Group();scene.add(bin);bin.add(walls)
function panel(parent:T.Object3D,w:number,h:number,d:number,x:number,y:number,z:number,col:number,b=.12){
 let m=new T.Mesh(new RoundedBoxGeometry(w,h,d,3,b),new T.MeshPhongMaterial({color:col,shininess:35}))
 m.position.set(x,y,z);m.receiveShadow=true;parent.add(m);return m
}
panel(bin,10.61,.36,12.01,0,-.18,0,0xffe4d7)
for(let s of [-1,1]){
 panel(walls,.31,7.65,12.02,5.155*s,3.64,0,0xffe2d8)
 panel(walls,10.1,7.65,.31,0,3.64,5.855*s,0xffe2d8)
 for(let [w,d,x,z] of [[.17,12.06,s*5.33,0],[10.6,.17,0,s*6.03]]){
  panel(walls,w,7.72,d,x,3.62,z,0xd884a2)
 }
}
let border=new T.Shape()
function rounded(path:T.Path|T.Shape,w:number,d:number,b:number){
 path.moveTo(-w+b,-d);path.lineTo(w-b,-d);path.quadraticCurveTo(w,-d,w,-d+b)
 path.lineTo(w,d-b);path.quadraticCurveTo(w,d,w-b,d)
 path.lineTo(-w+b,d);path.quadraticCurveTo(-w,d,-w,d-b)
 path.lineTo(-w,-d+b);path.quadraticCurveTo(-w,-d,-w+b,-d)
}
rounded(border,5.41,6.11,.66);let hole=new T.Path();rounded(hole,5.04,5.74,.38);border.holes.push(hole)
let edge=new T.Mesh(new T.ExtrudeGeometry(border,{depth:.18,bevelSize:.095,bevelThickness:.165,bevelSegments:7}).rotateX(-Math.PI/2),new T.MeshPhongMaterial({color:0xffafca,shininess:48,specular:0x9c7280}))
edge.position.y=7.495;walls.add(edge)
const inset=edge.clone()
inset.material=new T.MeshPhongMaterial({color:0xfff9ef,shininess:60})
inset.scale.set(.98,1,.983);inset.position.y=7.445;walls.add(inset)

let cvRect=cv.getBoundingClientRect()
export {cam,cv,live,scene,bin,r,info}
export function getCvRect(){return cvRect}
export function resize(){
 cvRect=cv.getBoundingClientRect()
 const a=cvRect.width/cvRect.height,h=Math.max(6.52,5.80/a)
 Object.assign(cam,{left:-h*a,right:h*a,top:h,bottom:-h})
 cam.position.set(0,44,1.9);cam.lookAt(0,4,0);cam.updateProjectionMatrix()
 r.setPixelRatio(Math.min(devicePixelRatio,1.65));r.setSize(innerWidth,innerHeight,false)
}
