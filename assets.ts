import {smooth} from './src/surface'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'
const PI=Math.PI,canvas=document.createElement('canvas')
canvas.width=canvas.height=512
const c=canvas.getContext('2d')!
function fill(col:string,x:number,y:number,w:number,h:number){c.fillStyle=col;c.fillRect(x,y,w,h)}
function circle(x:number,y:number,r:number,col:string){c.beginPath();c.arc(x,y,r,0,2*PI);c.fillStyle=col;c.fill()}
let seed=37
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
fill('#ff8509',0,0,256,256)
circle(128,128,107,'#ffb021');circle(128,128,101,'#ffefb9')
for(let i=0;i<8;i++){
 c.save();c.translate(128,128);c.rotate(i*PI/4)
 c.beginPath();c.moveTo(17,-4);c.lineTo(78,-29);c.quadraticCurveTo(95,-35,94,0);c.quadraticCurveTo(95,35,78,29);c.lineTo(17,4);c.quadraticCurveTo(8,0,17,-4)
 let grad=c.createLinearGradient(10,0,94,0);grad.addColorStop(0,'#ffb120');grad.addColorStop(1,'#ff7800');c.fillStyle=grad;c.fill()
 for(let j=0;j<20;j++){let x=28+rand()*57;fill('#ffe87099',x,(rand()-.5)*x*.52,1+rand()*4,1.5)}
 c.restore()
}
;['#f62854','#ff8314','#ffce20','#82cd18','#12b6ed','#952ade'].forEach((co,i)=>fill(co,256,i*42+2,256,43))
fill('#e1a76c',256,0,32,256)
for(let j=0;j<28;j++)fill('#b2703744',256+rand()*31,rand()*155,1,80)
fill('#ffda71',0,256,256,256)
c.beginPath();c.moveTo(0,256);c.lineTo(256,256)
for(let x=256;x>=0;x--){let y=321;for(let [pos,w,len] of [[32,8,53],[76,8,88],[112,6,43],[145,8,79],[184,7,36],[219,9,100]])y+=len*Math.exp(-(((x-pos)/w)**4));c.lineTo(x,y)}
c.closePath();c.strokeStyle='#d8842b';c.lineWidth=6;c.stroke();c.fillStyle='#b63608';c.fill()
fill('#ffda71',0,493,256,19)
fill('#cd7223',256,256,256,256)
c.save();c.beginPath();c.rect(256,256,256,148);c.clip()
for(let [o,w,col] of [[2,6,'#a75017'],[0,5,'#f5a23c'],[-1,1.6,'#ffce70']] as [number,number,string][])for(let d of [-1,1])for(let j=-6;j<16;j++){
 c.beginPath();c.moveTo(264+24*j+o,256);c.lineTo(264+24*j+o+148*d,404);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
c.restore()
fill('#ff82a4',256,404,256,108)
for(let i=0;i<87;i++)circle(269+rand()*229,413+rand()*88,rand()*3+.6,'#df365e')
fill('#ff82a4',256,404,12,108)
export {canvas}
type UV=(x:number,y:number,z:number,u:number,v:number)=>number[]
function uv(g:T.BufferGeometry,fn:UV){
 let a=g.attributes.position,t=g.attributes.uv
 for(let j=0;j<a.count;j++){let [x,y]=fn(a.getX(j),a.getY(j),a.getZ(j),t.getX(j),t.getY(j));t.setXY(j,x/512,1-y/512)}
 return g
}
function lathe(rows:number[][],n:number,fn:UV){return uv(new T.LatheGeometry(rows.map(([r,h])=>new T.Vector2(r,h)),n),fn)}
function rounded(w:number,h:number,d:number,r:number,y:number,fn:UV){
 let g=new RoundedBoxGeometry(w,h,d,2,r).translate(0,y,0);g.clearGroups();return mergeVertices(uv(g,fn))}
function join(...gs:T.BufferGeometry[]){return mergeGeometries(gs)}
const orange=lathe([[0,-.186],[.92,-.186],[.977,-.166],[1,-.117],[1,.117],[.977,.166],[.92,.186],[0,.186]],32,(x,y,z)=>[128+x*120,128+z*120])
const popsicle=join(rounded(1.29,2.12,.72,.29,.34,(x,y)=>[380+x*99,128-(y-.34)*114]),rounded(.265,.98,.135,.067,-1.09,(x,y)=>[272+x*65,130-(y+1.09)*225]))
const flan=lathe([[0,-.77],[.91,-.77],[.97,-.754],[1,-.70],[.997,-.634],[.76,.513],[.731,.644],[.68,.712],[.615,.745],[0,.75]],36,(x,y,z,u)=>[8+240*u,269+(.75-y)*153])
let cone=lathe([[0,-1.47],[.052,-1.46],[.094,-1.4],[.728,.29],[.725,.36],[0,.36]],24,(x,y,z,u)=>[264+240*u,267+(.36-y)*69])
const scoop=lathe([[0,.22],[.61,.22],[.78,.246],[.851,.31],[.887,.405],[.898,.535],[.896,.70],[.854,.95],[.735,1.2],[.552,1.402],[.298,1.54],[0,1.584]],48,(x,y,z,u,v)=>[264+240*u,412+90*(1-v)])
const a=scoop.attributes.position
for(let i=0;i<a.count;i++){
 const x=a.getX(i),z=a.getZ(i),y=a.getY(i),t=Math.atan2(z,x)
 const f=(.5+.5*Math.cos(10*t+.48*Math.sin(t*3)))*Math.max(0,1-Math.abs(y-.31)*3)*Math.min(1,Math.hypot(x,z)*2)
 a.setXYZ(i,x*(1+.07*f),y-.112*f,z*(1+.07*f))
}
export const models=[orange,popsicle,flan,join(cone,smooth(scoop))]
