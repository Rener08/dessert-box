const {buildSync}=require('esbuild'),assert=require('node:assert/strict')
const src=buildSync({entryPoints:['rules.ts'],platform:'node',format:'cjs',bundle:true,write:false}).outputFiles[0].text
const mod={exports:{}};new Function('module','require',src)(mod,require)
const {insertIntoTray,removeFromTray,completeTripleInTray}=mod.exports

// 1. 正常插入与同款分组
let r=insertIntoTray([{id:1,k:0},{id:2,k:1}],{id:3,k:0},7)
assert.deepEqual(r.tray,[{id:1,k:0},{id:3,k:0},{id:2,k:1}])
assert.equal(r.matched,false);assert.equal(r.overflow,false)

// 2. 第七件成三先消再判，不溢出
const six=[{id:1,k:0},{id:2,k:0},{id:3,k:1},{id:4,k:2},{id:5,k:3},{id:6,k:4}]
r=insertIntoTray(six,{id:7,k:0},7)
assert.equal(r.matched,true);assert.equal(r.overflow,false);assert.equal(r.tray.length,4)

// 3. 第七件未消则溢出判负
const sixDistinct=[{id:1,k:0},{id:2,k:1},{id:3,k:2},{id:4,k:3},{id:5,k:4},{id:6,k:5}]
r=insertIntoTray(sixDistinct,{id:7,k:6},7)
assert.equal(r.matched,false);assert.equal(r.overflow,true);assert.equal(r.tray.length,7)

// 4. 移出与凑齐计算
const rem=removeFromTray([{id:1,k:0},{id:2,k:1}],0)
assert.deepEqual(rem.removed,{id:1,k:0});assert.deepEqual(rem.tray,[{id:2,k:1}])
const comp=completeTripleInTray([{id:1,k:0},{id:2,k:1},{id:3,k:0}],0)
assert.equal(comp.need,1);assert.deepEqual(comp.tray,[{id:2,k:1}])
console.log('rules tests passed')
