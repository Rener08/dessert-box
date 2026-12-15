import {smooth,chocolate} from './surface'
import {waffle} from './waffle'
import * as T from 'three'
import {mergeVertices,mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {models,canvas} from '../assets'
import cfg from '../config.json'
// Build-time choice, so the game never retains a second set of meshes.
declare const GALLERY:boolean
const compact=typeof GALLERY==='undefined'||!GALLERY
const detail=(high:number,game:number)=>compact?game:high
export const info=cfg.assets.filter((a):a is typeof a & {size:number[],count:number}=>!!a.count&&!!a.size)
const atlas=document.createElement('canvas');atlas.width=1024;atlas.height=512
const ctx=atlas.getContext('2d')!;ctx.drawImage(canvas,0,0)
const C=Math.cos,S=Math.sin,P=Math.PI,seq=<V>(n:number,f:(i:number)=>V)=>Array.from({length:n},(_,i)=>f(i))
type MapUV=(u:number,v:number)=>[number,number]
type Tint=string|((x:number,y:number,z:number,u:number,v:number)=>number[])
type Warp=(x:number,y:number,z:number,angle:number)=>[number,number,number]
const slots=new Map<string,MapUV>()
function paint(col:string,fn?:(c:CanvasRenderingContext2D)=>void):MapUV{
 if(slots.has(col))return slots.get(col)!
 let id=slots.size,x=512+128*(id%4),y=Math.floor(id/4)*128
 ctx.save();ctx.translate(x,y);ctx.beginPath();ctx.rect(0,0,128,128);ctx.clip();ctx.fillStyle=col;ctx.fillRect(0,0,128,128);if(fn)fn(ctx);ctx.restore()
 const map:MapUV=(u,v)=>[(x+5+118*u)/1024,1-(y+5+118*v)/512];slots.set(col,map);return map}
function lines(col:string,cream:string,n:number,w:number,amp=0){return paint(col,c=>{c.strokeStyle=cream;c.lineWidth=w
for(let j=-1;j<=n+1;j++){c.beginPath();for(let i=0;i<=128;i++)c.lineTo(i,5+118*j/n+(amp?amp*S((i-5)*P/59):i-5));c.stroke()}})}
function pores(c:CanvasRenderingContext2D){
 let n=7
 for(let i=0;i<1900;i++){
  n=Math.imul(n,1664525)+1013904223>>>0
  c.fillStyle=i%3?'#62276c38':'#fff7fa42';c.fillRect(n%128,(n>>10)&127,.65+(n%5)*.24,1.2)
 }}
const sponge=paint('#b97cdb',pores)
const swirl=paint('#b97bdc',c=>{pores(c);c.strokeStyle='#ffebbd';c.lineWidth=13;c.lineCap='round';c.beginPath();for(let i=0;i<10.6;i+=.05)c.lineTo(64+4.7*i*C(i),64+4.7*i*S(i));c.stroke()})
// Reuse the former grid tile for a softly mottled baked crumb.
const crumb=paint('#fffefa',c=>{
 // putImageData ignores the atlas transform. Stage locally, then blit into the clipped tile.
 const tile=document.createElement('canvas')
 tile.width=tile.height=128
 const context=tile.getContext('2d')!,image=context.createImageData(128,128)
 let seed=24
 for(let i=0;i<image.data.length;i+=4){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  const f=seed/4294967296,a=f>.97?.32:f*.12
  image.data[i]=255-100*a
  image.data[i+1]=254-188*a
  image.data[i+2]=250-238*a
  image.data[i+3]=255
 }
 context.putImageData(image,0,0)
 c.drawImage(tile,0,0)
})
const candy=paint('#ef2765',c=>{c.fillStyle='#ffadda';for(let j=-6;j<9;j++){c.beginPath();for(let y=0;y<=128;y++)c.lineTo(5+j*29.5+y*.56,y);for(let y=128;y>=0;y--)c.lineTo(17+j*29.5+y*.56,y);c.fill()}}),pop=lines('#a823c6','#ffe7bd',3,18,9),wafer=paint('#79321b',c=>{c.strokeStyle='#ffe2bf';c.lineWidth=4;for(let j=-2;j<8;j++){c.beginPath();c.moveTo(0,4+j*23.6);c.lineTo(128,29.6+j*23.6);c.stroke()}})
const cream='#ffe3ae',gold='#f69524',dark='#60210f'
const strawberry=paint('#fff1e8',c=>{
 const g=c.createRadialGradient(64,84,2,64,79,40)
 g.addColorStop(0,'#ffeacb');g.addColorStop(.65,'#ff6057');g.addColorStop(1,'#d92645')
 c.fillStyle=g;c.strokeStyle='#ffbcba';c.lineWidth=8;c.beginPath();c.moveTo(31,99)
 c.bezierCurveTo(25,78,51,37,64,37);c.bezierCurveTo(77,37,103,78,97,99);c.closePath();c.stroke();c.fill()
 c.fillStyle='#ffde8f';for(let i=0;i<4;i++)for(let j=0;j<=i;j++){c.beginPath();c.ellipse(64+(j-i/2)*14,51+12*i,1.4,2.5,0,0,2*P);c.fill()}
})
function finish(g:T.BufferGeometry,col:Tint,warp:Warp|null=null){
 let a=g.attributes.position,t=g.attributes.uv,colors=[]
 const [cr,cg,cb]=(typeof col=='string'?new T.Color(col):new T.Color('#ffffff')).toArray()
 for(let j=0;j<a.count;j++){
 let x=a.getX(j),y=a.getY(j),z=a.getZ(j)
 if(warp)a.setXYZ(j,...warp(x,y,z,Math.atan2(z,x)))
 let uv=typeof col=='string'?[.492,.991]:col(x,y,z,t?.getX(j),t?.getY(j))
 colors.push(cr,cg,cb);t.setXY(j,uv[0],uv[1])}
 if(warp&&g.index)smooth(g)
 g.clearGroups();g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 return g.index?g:mergeVertices(g)}
// white texel
ctx.fillStyle='white';ctx.fillRect(482,0,30,21)
function orb(col:Tint,x:number,y:number,z:number,w:number,h=w,d=w,n=20){return finish(new T.SphereGeometry(1,n,compact&&n>=16?Math.ceil(n*.41):n/2).scale(w,h,d).translate(x,y,z),col)}
function lat(col:Tint,rows:number[][],n=32,warp:Warp|null=null){return finish(new T.LatheGeometry(rows.map(a=>new T.Vector2(...a)),n),col,warp)}
function disk(col:Tint,r:number,h:number,b:number,y=0,warp:Warp|null=null,n=detail(32,24)){return lat(col,[[0,y-h],[r-b,y-h],[r-.25*b,y-h+.24*b],[r,y-h+b],[r,y+h-b],[r-.25*b,y+h-.24*b],[r-b,y+h],[0,y+h]],n,warp)}
function tube(col:Tint,pts:number[][],r:number){let line=new T.CatmullRomCurve3(pts.map(x=>new T.Vector3(...x)))
 const steps=Math.max(detail(36,24),pts.length-1),g=new T.TubeGeometry(line,steps,r,8)
 const pos=g.attributes.position
 for(let i=0;i<=steps;i++){
 const a=line.getPointAt(i/steps),k=.89+.17*S(i/steps*8+.4)
 for(let j=0;j<=8;j++){
 const t=i*9+j,v=new T.Vector3().fromBufferAttribute(pos,t).sub(a).multiplyScalar(k).add(a)
 pos.setXYZ(t,v.x,v.y,v.z)
 }}
 const ix=Array.from(g.index!.array),end=g.attributes.position.count-9
 for(let j=1;j<7;j++)ix.push(0,j,j+1,end,end+j+1,end+j)
 g.setIndex(ix);return finish(g,col)}
function lobes(n:number,r:number,t:number):Warp{return(x,y,z,a)=>{let q=1+r*C(n*a+y*t);return [x*q,y,z*q]}}
function cake(col:Tint,y:number,h:number){
 let s=new T.Shape();s.moveTo(-1.25,0);s.lineTo(.7,-.77);s.quadraticCurveTo(1.06,0,.7,.77);s.closePath()
 let g:T.BufferGeometry=new T.ExtrudeGeometry(s,{depth:h-.08,bevelThickness:.04,bevelSize:.042,bevelSegments:3}).rotateX(-P/2).translate(0,y-h/2+.04,0)
 g.deleteAttribute('normal');g.deleteAttribute('uv');g=mergeVertices(g);g.computeVertexNormals();g.setAttribute('uv',new T.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));return finish(g,col)}
function parts(i:string):T.BufferGeometry[]{
 switch(i){
 case '02':return [
 lat('#ffdb79',[[0,-.73],[.84,-.73],[.95,-.717],[.994,-.665],[1,-.59],[.79,.43],[.748,.53],[.674,.59],[0,.59]],40),
 lat('#b33c0a',[[0,.4],[.75,.4],[.804,.39],[.831,.416],[.835,.46],[.817,.529],[.782,.594],[.72,.65],[.577,.676],[0,.692]],80,(x,y,z,a)=>{
 const drift=.5+.5*C(6*a+.65*S(3*a)+.42*S(5*a))
 const drop=(1-(1-drift**4)**2)**2*(.38+.18*C(2*a))
 const d=(x*x+z*z<.01?0:drop)*Math.max(0,Math.min(1,(.596-y)/.16))
 return [x*(1+.247*d),y-d,z*(1+.247*d)]})]
 case '18':return [finish(chocolate(),'#87401f')]
 case '24':return [waffle(crumb,compact)]
 case '04':return [lat('#85c939',[[0,-1.1],[.49,-1.1],[.57,-1.08],[.61,-1.03],[.83,-.18],[.85,-.108],[.826,-.059],[.77,-.049],[0,-.05]],96,lobes(16,.044,0)),
 orb('#d98834',0,-.044,0,.824,.205,.824,24),
 lat('#22cbe8',[[0,.034],[.61,.042],[.77,.112],[.805,.195],[.788,.283],[.71,.349],[.62,.366],[.676,.419],[.692,.492],[.65,.566],[.526,.632],[.46,.637],[.501,.699],[.477,.776],[.394,.842],[.267,.889],[.207,.925],[.148,1.005],[.101,1.09],[.061,1.15],[0,1.18]],36,(x,y,z,a)=>{
 const t=y/1.18,shift=.06*S(a+9*t)*Math.min(1,Math.hypot(x,z)*4)
 return [x+.16*t**5,y+shift,z]})]
 case '06':{const pts=seq(37,j=>{const u=j/36;return [-.36*C(3*P*u)+.19*(u-.5),.211,.92*(u-.5)+.04*S(6*P*u)] as [number,number,number]})
 return [disk('#b45d25',.9,.19,.143,0,(x,y,z,a)=>{let k=1-.18*S(5*a);return [x*k,y,z*k]},70),tube('#ffeddb',pts,.056),...pts.filter((_,j)=>!j||j===pts.length-1).map(a=>orb('#ffeddb',a[0],a[1],a[2],.05,.05,.05,12))]}
 case '07':{
 const g=disk((x,y,z,u)=>sponge(u,.5+y*.68),1,.65,.115,0,null,44)






 const flat=g.toNonIndexed()
 for(let j=0;j<flat.attributes.position.count;j+=3){
 const a=flat.attributes.position;if([0,1,2].every(t=>Math.abs(a.getY(j+t))>.649)){
 for(let t=0;t<3;t++)flat.attributes.uv.setXY(j+t,...swirl(.5+a.getX(j+t)*.51,.5+a.getZ(j+t)*.51))
 }}
 return [mergeVertices(flat.rotateX(P/2))]}
 case '10':return [disk((x,y,z,u)=>wafer(u,.5+y/3),.46,1.38,.08),...[-1,1].map(s=>orb(cream,0,s*1.37,0,.356,.144,.356,16))]
 case '12':return [disk('#fff2d5',.946,.362,.28,0,lobes(8,.067,5),detail(48,40)),...[-1,1].map(s=>lat('#d88835',seq(15,j=>[j===14?0:.934*S(P*j/14),.499*s-.433*C(P*j/14)]),36,lobes(6,.066,s*1.3)))]
 case '13':return [...seq(5,j=>cake(j%2?cream:'#a61529',(j-2)*.251,.25)),cake('#fff0cd',.686,.124),...seq(10,j=>orb('#b82127',-.63+.125*j,.752,(.055+.021*j)*C(j*4),.045+.014*S(j),.039,.05,detail(12,10)))]
 case '14':return [finish(new T.TorusGeometry(.697,.315,14,56).rotateX(P/2),gold),
 finish(new T.TorusGeometry(.697,.34,14,56).rotateX(P/2),'#571b10',(x,y,z,a)=>{
 const d=Math.hypot(x,z)-.697,t=Math.atan2(y,d)
 const drop=(.5+.5*C(8*a+.62*S(5*a)))**3
 const theta=t-(-.22+.62*drop)*Math.max(0,C(t))**2, thick=.285+.072*(.5+.5*Math.tanh((S(t)-.09)*5))
 const r=.697+thick*C(theta)
 return [r*C(a),thick*S(theta),r*S(a)]})]
 case '16':return [orb((x,y,z,u,v)=>pop(u,v),0,.45,0,.87,.87,.87,32),disk('#ffe4c9',.096,1,.07,-.93)]
 case '08':return [disk(dark,.965,.177,.095),...[-1,1].flatMap(s=>[orb('#f54e84',0,.338*s,0,1,.31,1,24),disk('#fa6295',.969,.082,.068,s*.18,lobes(12,.017,0),48)])]
 case '09':return [orb('#632316',0,0,0,1,1,1,detail(32,24)),...[-.48,0,.48].map(z=>tube('#fff1ce',seq(detail(30,23),j=>{let a=-.22+3.58*j/detail(29,22),b=z+.16*S(2.2*a+z+.3),r=Math.sqrt(1-b*b)*.98;return [r*C(a),r*S(a),b]}),.072))].map(g=>g.rotateX(.64))
 case '11':return [finish(new RoundedBoxGeometry(1,1,1,3,.114),'#c9002b',(x,y,z)=>[x*(1-y*.14),y,z*(1-y*.14)])]
 case '32':return [orb((x,y,z,u,v)=>candy(u,v),0,0,0,.77,.75,.75,24).rotateZ(P/2),...[-1,1].map(s=>lat('#fa5785',[[0,0],[.24,.06],[.135,.181],[.173,.24],[.365,.48],[.381,.524],[.343,.55],[0,.539]],detail(36,30),lobes(6,.17,9)).rotateZ(-s*P/2).translate(.606*s,0,0))]
 case '35':return [lat((x,y)=>strawberry(.5+x*.49,.64-y*.47),[[0,-.42],[.78,-.42],[.91,-.36],[.993,-.21],[.963,.132],[.88,.45],[.68,.72],[.42,.89],[.15,.973],[0,.984]],detail(40,32))]

 case '42':return [lat('#fff1df',[[0,-.12],[.48,-.12],[.68,-.10],[.8,-.04],[.87,.05],[.91,.18],[.88,.32],[.79,.54],[.7,.74],[.57,.96],[.42,1.13],[.29,1.28],[.16,1.42],[.075,1.56],[0,1.62]],detail(56,48),(x,y,z,a)=>{const u=(y+.12)/1.74,q=1+.085*S(8*a-7*u);return [x*q+.24*u**4,y,z*q]}),disk('#ffcfb9',.55,.085,.078,-.084)]
 default:throw new Error("Missing mesh "+i)
 }}
const axes:Record<string,number[]>={"01": [1, 0, 2], "05": [1, 0, 2], "18": [0, 2, 1], "24": [0, 2, 1], "02": [0, 2, 1], "03": [0, 2, 1], "04": [1, 0, 2], "06": [0, 2, 1], "07": [0, 1, 2], "10": [1, 0, 2], "12": [0, 2, 1], "13": [0, 2, 1], "14": [0, 2, 1], "16": [1, 0, 2], "08": [0, 2, 1], "09": [0, 2, 1], "11": [0, 1, 2], "32": [0, 1, 2], "35": [0, 2, 1], "42": [0, 2, 1]}
export const geo=info.map((a,i)=>{
 const imported:Record<string,number>={'01':1,'05':3,'03':0}
 const src=imported[a.id]
 let g:T.BufferGeometry
 if(src!=null){g=models[src];let v=g.attributes.uv;for(let j=0;j<v.count;j++)v.setX(j,v.getX(j)*.5);g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(v.count*3).fill(1),3))}
 else g=mergeGeometries(parts(a.id))
 // Remove pole triangles with identical points after normals have been computed.
 if(compact){
  const p=g.attributes.position,idx=g.index!.array,keep:number[]=[]
  const same=(i:number,j:number)=>p.getX(i)===p.getX(j)&&p.getY(i)===p.getY(j)&&p.getZ(i)===p.getZ(j)
  for(let t=0;t<idx.length;t+=3){
   const a=idx[t],b=idx[t+1],c=idx[t+2]
   if(!same(a,b)&&!same(b,c)&&!same(c,a))keep.push(a,b,c)
  }
  g.setIndex(keep)
 }
 g.normalizeNormals();g.center();g.computeBoundingBox();let d=g.boundingBox!.getSize(new T.Vector3()).toArray();const [x,y,z]=axes[a.id].map((k,j)=>a.size[k]/10/d[j]);g.scale(x,y,z);return g})
export const tex=new T.CanvasTexture(atlas);tex.colorSpace=T.SRGBColorSpace
