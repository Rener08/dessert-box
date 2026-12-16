const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({viewport:{width:1180,height:800}}),errors=[]
p.on('pageerror',e=>console.log(e.message)||errors.push(e.message))
const text=s=>p.innerText('#'+s), tap=async(x,y)=>{const a=await p.locator('#cv').boundingBox();const scale=Math.min(a.width/11.6,a.height/13.04)/55.86;await p.mouse.click(a.x+a.width/2+(x-366)*scale,a.y+a.height/2+(y-400)*scale)},click=s=>p.click('#'+s)
const ready=()=>p.waitForFunction(()=>document.querySelector('#hint').innerText.startsWith('点击'))
await p.goto(require('url').pathToFileURL(__dirname+'/../dist/甜品盒.html').href)
await p.waitForSelector('#guide svg')
assert.equal(await text('time'),'02:00')
await p.waitForFunction(()=>document.querySelector('#time').textContent==='01:59')
await click('pause')
const frozen=await text('time')
await p.waitForTimeout(1100)
assert.equal(await text('time'),frozen)
await click('again')
await p.waitForSelector('#guide svg')
assert.equal(await text('time'),'02:00')
for(let i=0;i<3;i++){
 const [x,y]=await p.locator('#guide').evaluate(e=>[parseFloat(e.style.left),parseFloat(e.style.top)])
 await p.mouse.click(x,y)
 await p.waitForFunction(n=>document.querySelectorAll('.filled').length===n,i+1)
}
await p.waitForFunction(()=>document.querySelector('#progress').textContent.includes('1 / 6'))
assert.equal(await p.locator('#guide').isVisible(),false)
const square=await p.locator('#cv').boundingBox()
const scale=Math.min(square.width/11.6,square.height/13.04)
const groups=[
 [[-3.6,-1.06],[-1.08,2.2],[3.62,-4.54]],
 [[-3.63,1.31],[1.14,-4.62],[1.26,4.57]],
 [[-1.22,-4.78],[-1.23,4.78],[1.23,2.46]],
 [[-1.39,-.1],[1.38,-2.25],[3.68,1.68]],
 [[-1.15,-2.53],[1.13,.1],[3.62,4.28]]
]
for(const [i,group] of groups.entries()){
 for(const [x,z] of group)await p.mouse.click(square.x+square.width/2+scale*x,square.y+square.height/2+scale*z*.9)
 await p.waitForFunction(n=>document.querySelector('#progress').textContent.includes(n+' / 6'),i+2,{timeout:5000})
}
await p.waitForSelector('#again:visible',{timeout:5000})
assert.equal(await text('title'),'第一关通过！')
await click('again')
await ready();await p.waitForTimeout(1800)
await p.screenshot({path:'../dist/sweet.jpg'})
for(const [x,y] of [[350,400],[424,366],[561,381]]){
 await tap(x,y)
 if(x===561){
  assert.equal(await p.locator('.filled').count(),3)
  await p.waitForTimeout(180)
  assert.equal(await p.locator('.pop').count(),0)
  await p.waitForSelector('.pop')
  await ready()
 }else await p.waitForTimeout(320)
 console.log(await p.locator('.filled').evaluateAll(a=>a.map(x=>x.title)),await text('count'))
}
assert.equal(await text('count'),'0 / 7')
await tap(342,157);await click('back');await p.click('.filled')
await click('match');await tap(340,162)
await click('mix');await ready()
await click('mix');await click('watch');await click('go');assert.equal(await p.innerText('#mix b'),'+')
await click('mix');await click('watch');await p.waitForTimeout(5400);assert.equal(await p.innerText('#mix b'),'1')
await click('pause');await p.locator('article').screenshot({path:'../dist/pause.png'});assert.equal(await p.locator('footer').count(),0);await click('music');assert.equal(await text('music'),'音乐 关');let time=await text('time');await p.waitForTimeout(1200);assert.equal(await text('time'),time)
await click('again');await ready()
await p.setViewportSize({width:390,height:844});await p.waitForTimeout(1300);await p.mouse.click(185,310);await p.waitForTimeout(450)
await p.screenshot({path:'../dist/sweetm.jpg'})
assert.equal(await p.evaluate(()=>document.body.scrollWidth),390);await p.setViewportSize({width:1180,height:800});await click('pause');await click('again');await ready()
const sequence=[[350,400],[424,366],[340,130],[285,620],[505,580],[214,397],[561,381],[262,180],[294,305],[219,300]]
for(let [i,[x,y]] of sequence.entries()){
 await tap(x,y);await p.waitForTimeout(140)
 console.log(i+1,await text('count'))
 if(i===5||i===8)assert.equal(await text('count'),'6 / 7')
 if(i===6){await ready();assert.equal(await text('count'),'4 / 7')}
}
assert.equal(await text('title'),'暂存盘满了')
await click('again');await ready()
await p.setViewportSize({width:375,height:530})
await click('match')
assert(await p.locator('#hint').isVisible())
assert.match(await text('hint'),/点盒中/)
await click('match')
for(let n=0;n<3;n++){
 await click('pause');await click('again');await ready()
 assert.equal(await text('count'),'0 / 7')
 assert.equal(await p.locator('canvas[data-engine]').count(),1)
}
await p.reload();await ready();await click('pause')
assert.equal(await text('music'),'音乐 关')
await p.goto(require('url').pathToFileURL(__dirname+'/../dist/图鉴.html').href)
assert.equal(await p.locator('nav button').count(),20);await click('white');await p.locator('nav button').nth(16).click()
assert.match(await p.innerText('h2'),/果冻/);assert.deepEqual(errors,[]);console.log('browser checks passed')
}finally{await b.close()}})()
