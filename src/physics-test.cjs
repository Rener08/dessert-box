const {buildSync}=require('esbuild'),assert=require('node:assert')
const layouts=[1,2].map(n=>{let d=require('../drop'+n+'.json');return {order:d.order,pose:d.frames.at(-1)}})
const src=buildSync({entryPoints:['physics.ts'],platform:'node',format:'cjs',bundle:true,packages:'external',define:{LAYOUTS:JSON.stringify(layouts)},write:false}).outputFiles[0].text
const mod={exports:{}};new Function('module','require',src)(mod,require)
const {initialize,Pile}=mod.exports
;(async()=>{
await initialize()
for(const flip of [0,1])for(const offset of [0,.03,.13]){
 const p=new Pile(0), pair=[...p.pieces].filter(x=>x.k===4).slice(0,2)
 for(const q of [...p.pieces])if(!pair.includes(q)){p.w.removeRigidBody(q.b);p.pieces.delete(q);p.active.delete(q)}
 pair.forEach((q,i)=>{
  p.wake(q);q.b.setTranslation({x:i*offset,y:1+i*2.35,z:0},true)
  q.b.setRotation({x:i^flip,y:0,z:0,w:1-(i^flip)},true)
 })
 for(let t=0;t<600;t++)p.step()
 console.log('pudding',flip,offset,p.active.size,pair.map(q=>q.b.translation().y))
 assert.equal(p.active.size,0)
 assert(pair[1].b.translation().y>1.9)
 const rest=pair.map(q=>q.b.translation())
 for(let t=0;t<120;t++)p.step()
 assert.deepEqual(pair.map(q=>q.b.translation()),rest)
 p.remove(pair[0])
 assert(pair[1].active,'upper pudding must wake when its base disappears')
 for(let t=0;t<240;t++)p.step()
 assert(pair[1].b.translation().y<1.2&&!pair[1].active)
 p.w.free()
}
for(let seed of [0,1]){
const p=new Pile(seed),run=n=>{for(let i=0;i<n;i++)p.step()}
const pos=()=>new Map([...p.pieces].map(q=>[q,q.b.translation()]))
assert.equal(p.pieces.size,240)
run(300);console.log('start active',p.active.size)
const a=pos(),target=[...p.pieces].filter(q=>a.get(q).y>3&&a.get(q).y<4.3).sort((q,r)=>Math.abs(a.get(q).x)-Math.abs(a.get(r).x))[0]
p.remove(target);let w=p.active.size;run(240)
let moved=0,far=0,falls=0
for(let [q,v] of pos()){
const u=a.get(q),o=a.get(target)
if(Math.hypot(v.x-u.x,v.y-u.y,v.z-u.z)>.01){moved++;if(Math.hypot(o.x-u.x,o.z-u.z)>4)far++}
if(u.y-v.y>.1)falls++
}
console.log({w,moved,far,falls,active:p.active.size})
assert(w<60&&!far)
assert.equal(p.active.size,0)
const poses=()=>[...p.pieces].map(q=>[q.b.translation(),q.b.rotation()])
const frozen=poses();run(120);assert.deepEqual(poses(),frozen)
if(!falls){
 // A bridged gap needn't collapse. Remove additional supporting pieces in the same column.
 for(let i=0;i<4&&!falls;i++){
 const base=pos(),under=[...p.pieces].filter(q=>base.get(q).y<3.6).sort((q,r)=>Math.hypot(base.get(q).x,base.get(q).z)-Math.hypot(base.get(r).x,base.get(r).z))[0]
 p.remove(under);run(240)
 for(let [q,v] of pos())if(base.get(q).y-v.y>.1)falls++
 p.putBack(under.k,under.id);run(240)
 }
}
assert(falls>0)
// Verify a dropped piece cannot freeze in mid-air before touching support
const airTest=new Pile(0)
for(const q of [...airTest.pieces]){airTest.w.removeRigidBody(q.b);airTest.pieces.delete(q);airTest.active.delete(q)}
airTest.putBack(0,999)
const airPiece=[...airTest.pieces][0]
airPiece.b.setTranslation({x:0,y:8,z:0},true);airPiece.b.setLinvel({x:0,y:0,z:0},true)
for(let t=0;t<12;t++)airTest.step()
assert.equal(airPiece.active,true)
for(let t=0;t<180;t++)airTest.step()
assert.equal(airPiece.active,false)
assert(airPiece.b.translation().y<1.5)
airTest.w.free()
p.putBack(target.k,target.id);run(140);p.shuffle();run(900)
console.log('after shuffle',p.active.size);assert.equal(p.active.size,0);const stable=poses();run(180);assert.deepEqual(poses(),stable)
for(let v of pos().values())assert(Math.abs(v.x)<5.1&&Math.abs(v.z)<5.8&&v.y>0&&v.y<11)
p.w.free()
}
})()
