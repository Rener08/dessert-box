// Run from project root. Test-only entry, no hooks in release builds.
const fs=require('node:fs'),{chromium}=require('playwright-core')
const layouts=[1,2].map(n=>{const {order,frames}=require('../drop'+n+'.json');return {order,pose:frames.at(-1)}})
const code=fs.readFileSync('src/play.ts','utf8').split('initialize().then')[0]+`
window.boot=performance.now()-window.t0
window.bench=async()=>{
 await initialize();lesson=false;start()
 const gl=r.getContext(),pixel=new Uint8Array(4)
 const sync=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
 const settleBench=()=>{let steps=0,t=performance.now();while(pile.active.size&&steps<600){pile.step();steps++}
 return [steps,performance.now()-t,pile.active.size]}
 const opening=settleBench()
 draw(true);sync()
 function sample(full){
 const times=[]
 for(let i=0;i<40;i++){
 const t=performance.now();draw(full);sync()
 if(i>=10)times.push(performance.now()-t)
 }
 times.sort((a,b)=>a-b)
 return [+((times[14]+times[15])/2).toFixed(2),+times[28].toFixed(2)]
 }
 const full=sample(true),reuse=sample(false)
 const triangles=live.reduce((v,m)=>v+m.geometry.index.count/3*m.count,0)
 let seed=13;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 pile.shuffle();const shuffle=settleBench()
 return {boot:window.boot,full,reuse,triangles,opening,shuffle}
}`
const js=require('esbuild').buildSync({stdin:{contents:code,loader:'ts',resolveDir:__dirname},bundle:true,define:{LAYOUTS:JSON.stringify(layouts)},write:false}).outputFiles[0].text
;(async()=>{const b=await chromium.launch({channel:'chrome'})
try{for(let i=0;i<3;i++){
const p=await b.newPage({viewport:{width:393,height:852},hasTouch:true})
p.on('pageerror',e=>console.error(e))
await p.setContent(fs.readFileSync('ui/layout.html','utf8').replace('/*theme*/',fs.readFileSync('ui/theme.css','utf8')))
await p.addScriptTag({content:'window.t0=performance.now();'+js})
console.log(JSON.stringify(await p.evaluate(()=>window.bench())))
await p.close()
}}finally{await b.close()}})()
