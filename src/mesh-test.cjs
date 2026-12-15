const {buildSync}=require('esbuild')
const bundle=GALLERY=>buildSync({stdin:{contents:"import {geo,info} from './desserts';window.data={geo,info}",resolveDir:__dirname},define:{GALLERY:String(GALLERY)},bundle:true,write:false}).outputFiles[0].text
;(async()=>{const b=await require('playwright-core').chromium.launch({channel:'chrome'})
try{for(const high of [false,true]){const js=bundle(high);const p=await b.newPage();await p.addScriptTag({content:js})
const errors=await p.evaluate(()=>data.geo.flatMap((g,i)=>{
 const edges=new Map(),a=g.attributes.position
 const keys=Array.from({length:a.count},(_,j)=>[a.getX(j),a.getY(j),a.getZ(j)].map(v=>Math.round(v*100000)).join(','))
 const ids=g.index.array
 for(let j=0;j<ids.length;j+=3){
 const t=[keys[ids[j]],keys[ids[j+1]],keys[ids[j+2]]]
 if(new Set(t).size<3)continue
 t.forEach((v,k)=>{let w=t[(k+1)%3],key=v<w?v+'_'+w:w+'_'+v;edges.set(key,(edges.get(key)||0)+(v<w?1:-1))})
 }
 const bad=[...edges.values()].filter(x=>x)
 return bad.length?[[data.info[i].name,bad.length]]:[]
}))
console.log(errors);if(errors.length)process.exitCode=1
await p.close()} }finally{await b.close()}})()
