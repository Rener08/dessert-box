import * as T from 'three'
import {mergeVertices,mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {models,canvas} from '../assets'
import cfg from '../config.json'
export const info=cfg.assets.filter(a=>a.count)
const atlas=document.createElement('canvas');atlas.width=1024;atlas.height=512
const ctx=atlas.getContext('2d')!;ctx.drawImage(canvas,0,0)
const C=Math.cos,S=Math.sin,P=Math.PI,seq=(n,f)=>Array.from({length:n},(_,i)=>f(i))
let slots=new Map()
function paint(col,fn=null){
 if(slots.has(col))return slots.get(col)
 let id=slots.size,x=512+128*(id%4),y=Math.floor(id/4)*128
 ctx.save();ctx.translate(x,y);ctx.fillStyle=col;ctx.fillRect(0,0,128,128);if(fn)fn(ctx);ctx.restore()
 let map=(u,v)=>[(x+5+118*u)/1024,1-(y+5+118*v)/512];slots.set(col,map);return map}
function lines(col,cream,n,w,amp=0){return paint(col,c=>{c.strokeStyle=cream;c.lineWidth=w
for(let j=-1;j<=n+1;j++){c.beginPath();for(let i=0;i<=128;i++)c.lineTo(i,5+118*j/n+(amp?amp*S((i-5)*P/59):i-5));c.stroke()}})}
const swirl=paint('#ba74ce',c=>{c.strokeStyle='#ffebbd';c.lineWidth=13;c.lineCap='round';c.beginPath();for(let i=0;i<10.6;i+=.05)c.lineTo(64+4.7*i*C(i),64+4.7*i*S(i));c.stroke()})
const grid=paint('#ffb543',c=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++){let x=i*28+10,y=j*28+10;c.fillStyle='#c7680d';c.beginPath();c.roundRect(x,y,23,23,5);c.fill();c.fillStyle='#eb8e19';c.fillRect(x+3,y+4,17,16)}})
const candy=lines('#ef2765','#ffadda',4,14),pop=lines('#a823c6','#ffe7bd',3,18,9),wafer=lines('#79321b','#ffe2bf',5,4)
const cream='#ffe3ae',gold='#f69524',dark='#60210f'
const strawberry=paint('#fff1dc',c=>{c.fillStyle='#ff4851';c.beginPath();c.moveTo(26,94);c.bezierCurveTo(22,64,49,27,64,26);c.bezierCurveTo(83,28,109,78,101,94);c.closePath();c.fill();c.fillStyle='#ffd8aa';for(let i=0;i<4;i++)for(let j=0;j<=i;j++)c.fillRect(62+(j-i/2)*14,42+13*i,3,6)})
function finish(g,col,warp=null){
 let a=g.attributes.position,t=g.attributes.uv,colors=[]
 for(let j=0;j<a.count;j++){
 let x=a.getX(j),y=a.getY(j),z=a.getZ(j)
 if(warp)a.setXYZ(j,...warp(x,y,z,Math.atan2(z,x)))
 let uv=typeof col=='string'?[.492,.991]:col(x,y,z,t?.getX(j),t?.getY(j))
 let rgb=new T.Color(typeof col=='string'?col:'#ffffff')
 colors.push(...rgb.toArray());t.setXY(j,...uv)}
 if(warp)g.computeVertexNormals()
 g.clearGroups();g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 return g.index?g:mergeVertices(g)}
// white texel
ctx.fillStyle='white';ctx.fillRect(482,0,30,21)
function orb(col,x,y,z,w,h=w,d=w,n=20){return finish(new T.SphereGeometry(1,n,n/2).scale(w,h,d).translate(x,y,z),col)}
function box(col,w,h,d,b,x=0,y=0,z=0){return finish(new RoundedBoxGeometry(w,h,d,2,b).translate(x,y,z),col)}
function lat(col,rows,n=32,warp=null){return finish(new T.LatheGeometry(rows.map(a=>new T.Vector2(...a)),n),col,warp)}
function disk(col,r,h,b,y=0,warp=null,n=32){return lat(col,[[0,y-h],[r-b,y-h],[r-.25*b,y-h+.24*b],[r,y-h+b],[r,y+h-b],[r-.25*b,y+h-.24*b],[r-b,y+h],[0,y+h]],n,warp)}
function tube(col,pts,r){let line=new T.CatmullRomCurve3(pts.map(x=>new T.Vector3(...x)))
 const g=new T.TubeGeometry(line,Math.max(38,pts.length-1),r,12)
 const ix=Array.from(g.index.array),end=g.attributes.position.count-13
 for(let j=1;j<11;j++)ix.push(0,j,j+1,end,end+j+1,end+j)
 g.setIndex(ix);return finish(g,col)}
function lobes(n,r,t){return(x,y,z,a)=>{let q=1+r*C(n*a+y*t);return [x*q,y,z*q]}}
function twist(col,n,h){let pts=seq(74,i=>{let k=i/73,a=k*P*5,r=.69*(1-k);return [r*C(a),k*h,r*S(a)]})
 return lat(col,seq(26,i=>{let u=i/25;return [i===0||i===25?0:.9*(1-u**1.6)**.76*(.96+.05*C(15*u)),u*h]}),n,(x,y,z,a)=>{let u=y/h,q=1+.108*S(7*a-9*u);return [x*q+.18*u**4,y,z*q]})}
function cake(col,y,h){
 let s=new T.Shape();s.moveTo(-1.25,0);s.lineTo(.7,-.77);s.quadraticCurveTo(1.06,0,.7,.77);s.closePath()
 let g=new T.ExtrudeGeometry(s,{depth:h-.08,bevelThickness:.04,bevelSize:.042,bevelSegments:3}).rotateX(-P/2).translate(0,y-h/2+.04,0)
 g.deleteAttribute('normal');g.deleteAttribute('uv');g=mergeVertices(g);g.computeVertexNormals();g.setAttribute('uv',new T.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));return finish(g,col)}
function parts(i){
 switch(i){
 case '02':return [
 disk('#ffca59',.84,.052,.046,-.707),lat('#ffe292',[[0,-.73],[.76,-.73],[.9,-.715],[.98,-.66],[1,-.57],[.99,-.48],[.779,.48],[.75,.56],[.68,.608],[0,.61]],56),
 lat('#a52e09',[[0,.44],[.71,.44],[.774,.42],[.803,.445],[.813,.49],[.807,.545],[.775,.61],[.72,.657],[.61,.675],[0,.686]],96,(x,y,z,a)=>{
 const depth=(.5+.5*C(7*a+.62*S(3*a)))**3*(.398+.205*C(3*a))
 const d=(x*x+z*z<.01?0:depth)*Math.max(0,Math.min(1,(.61-y)/.16)),scale=1+.286*d
 return [x*scale,y-d,z*scale]})]
 case '18':return [box('#6a2d17',2.78,.29,1.43,.07),...seq(8,j=>box('#90431f',.636,.28,.636,.068,(j%4-1.5)*.68,.18,(j<4?-1:1)*.34))]
 case '24':return [box((x,y,z)=>grid(.5+x/2.14,.5+z/2.14),2,.42,2,.15),box('#ffe579',.48,.18,.48,.07,0,.258,0).rotateY(.42)]
 case '04':return [lat('#83cf74',[[0,-1.12],[.42,-1.12],[.54,-1.1],[.61,-1.035],[.64,-.94],[.834,-.2],[.86,-.13],[.846,-.07],[.79,-.025],[0,-.025]],90,lobes(18,.048,0)),
 disk('#c9f093',.54,.05,.047,-1.07),disk('#b5e954',.465,.062,.055,-1.094),orb('#db8540',0,-.038,0,.84,.21,.84),
 orb('#3cd3ed',0,.154,0,.75,.23,.75),
 tube('#3cd3ed',seq(84,i=>{let u=i/83,a=18*u;return [.594*(1-u)*C(a),.18+u*.88,.594*(1-u)*S(a)]}),.24),
 orb('#3cd3ed',.594,.18,0,.242),orb('#3cd3ed',0,1.05,0,.24,.264,.24)]
 case '06':{let pts=[[-.46,.26],[-.06,.43],[.12,.46],[.13,.39],[-.29,.016],[-.33,-.07],[-.22,-.1],[.33,.121],[.43,.091],[.35,-.018],[-.05,-.32],[-.12,-.425],[-.04,-.46],[.31,-.315]].map(([x,z])=>[x,.214,-z])
 return [disk('#b45d25',.9,.19,.143,0,(x,y,z,a)=>{let k=1-.18*S(5*a);return [x*k,y,z*k]},70),tube('#ffeddb',pts,.067),...pts.filter((_,j)=>!j||j===5).map(a=>orb('#ffeddb',...a,.066,.066,.066,10))]}
 case '07':{
 const g=disk('#ba74ce',1,.65,.112,0,null,56)
 for(let j=0;j<g.attributes.position.count;j++){
 const p=g.attributes.position
 if(Math.abs(p.getY(j))>.649){
 g.attributes.uv.setXY(j,...swirl(.5+p.getX(j)*.51,.5+p.getZ(j)*.51))
 g.attributes.color.setXYZ(j,1,1,1)
 }}
 const flat=g.toNonIndexed()
 for(let j=0;j<flat.attributes.position.count;j+=3){
 if([0,1,2].some(t=>Math.abs(flat.attributes.position.getY(j+t))<.649)){
 for(let t=0;t<3;t++){flat.attributes.uv.setXY(j+t,.492,.991);flat.attributes.color.setXYZ(j+t,...new T.Color('#b28be4').toArray())}
 }}
 return [mergeVertices(flat.rotateX(P/2))]}
 case '10':return [disk((x,y,z,u)=>wafer(u,.5+y/3),.46,1.38,.08),...[-1,1].map(s=>orb(cream,0,s*1.37,0,.356,.144,.356))]
 case '12':return [disk('#fff2d5',.946,.362,.28,0,lobes(9,.079,8),72),...[-1,1].map(s=>lat('#b96837',seq(15,j=>[j===14?0:.934*S(P*j/14),.499*s-.433*C(P*j/14)]),54,lobes(6,.083,s*2)))]
 case '13':return [...seq(5,j=>cake(j%2?cream:'#a61529',(j-2)*.251,.25)),cake('#fff0cd',.686,.124),twist(cream,32,.66).scale(.45,.7,.45).translate(.34,.74,0),...seq(6,j=>orb('#b82127',-.66+.155*j,.77,.06*C(j*3),.063,.06,.072,8))]
 case '14':return [finish(new T.TorusGeometry(.697,.313,14,40).rotateX(P/2),gold),finish(new T.TorusGeometry(.697,.338,14,48).rotateX(P/2),dark,(x,y,z,a)=>[x,y<-.00001?y*(.16+.49*(.5+.5*C(9*a))**4)+.044:y+.044,z])]
 case '16':return [orb((x,y,z,u,v)=>pop(u,v),0,.45,0,.87,.87,.87,32),disk('#ffe4c9',.096,1,.07,-.93)]
 case '08':return [disk(dark,.965,.177,.095),...[-1,1].flatMap(s=>[orb('#f54e84',0,.338*s,0,1,.31,1,28),disk('#fa6295',.969,.082,.068,s*.18,lobes(23,.022,0),69)])]
 case '09':return [orb(dark,0,0,0,1,1,1,26),...[-.62,-.2,.2,.62].map(z=>tube(cream,seq(20,j=>{let a=.19+2.76*j/19,r=Math.sqrt(1-z*z);return [r*C(a),r*S(a),z]}),.064))]
 case '11':return [box('#bd0036',1,1,1,.226),orb('#ffacba',-.21,.494,.13,.141,.018,.045),orb('#ffdee3',-.385,.447,.224,.034,.04,.039)]
 case '32':return [orb((x,y,z,u,v)=>candy(u,v),0,0,0,.77,.75,.75,26),...[-1,1].map(s=>lat('#ef2f70',[[0,0],[.26,.05],[.17,.22],[.406,.51],[.393,.55],[0,.55]],24,lobes(6,.124,7)).rotateZ(-s*P/2).translate(.606*s,0,0))]
 case '35':return [lat((x,y,z,u,v)=>strawberry(.5+x*.48,.73-y*.51),[[0,-.42],[.78,-.42],[.91,-.36],[.993,-.21],[.963,.132],[.88,.45],[.68,.72],[.42,.89],[.15,.973],[0,.984]],36)]
 case '42':return [lat('#fff1df',[[0,-.12],[.48,-.12],[.68,-.10],[.8,-.04],[.87,.05],[.91,.18],[.88,.32],[.79,.54],[.7,.74],[.57,.96],[.42,1.13],[.29,1.28],[.16,1.42],[.075,1.56],[0,1.62]],72,(x,y,z,a)=>{const u=(y+.12)/1.74,q=1+.115*S(8*a-8*u);return [x*q+.24*u**4,y,z*q]}),disk('#ffcfb9',.55,.085,.078,-.084)]
 }}
const axes=[[1,0,2],[1,0,2],[0,2,1],[0,2,1],[0,2,1],[0,2,1],[1,0,2],[0,2,1],[0,1,2],[1,0,2],[0,2,1],[0,2,1],[0,2,1],[1,0,2],[0,2,1],[0,2,1],[0,1,2],[0,1,2],[0,2,1],[0,2,1]]
export const geo=info.map((a,i)=>{
 let src={'01':1,'05':3,'03':0}[a.id],g
 if(src!=null){g=models[src];let v=g.attributes.uv;for(let j=0;j<v.count;j++)v.setX(j,v.getX(j)*.5);g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(v.count*3).fill(1),3))}
 else g=mergeGeometries(parts(a.id))
 g.normalizeNormals();g.center();g.computeBoundingBox();let d=g.boundingBox.getSize(new T.Vector3()).toArray();g.scale(...axes[i].map((k,j)=>a.size[k]/10/d[j]));return g})
export const tex=new T.CanvasTexture(atlas);tex.colorSpace=T.SRGBColorSpace
