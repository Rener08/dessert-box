const home=document.querySelector('main'),box=document.querySelector('dialog')
const icon=n=>'<i style="background-position:'+n%3*50+'% '+Math.floor(n/3)*50+'%"></i>'
const names=['移出','打乱','凑齐','工蚁'],daily=[0,1,3,2,0,1,4],goals=[10,30,60],cards='星空冰棒 蜜桃布丁 薄荷甜筒 金箔巧克力 极光马卡龙 星环甜甜圈 皇冠蛋糕 七彩果冻 云朵泡芙'.split(' ')
let day=1,sign=0,last=0,ants=0,energy=3,stock=[1,1,1],groups=0,taken=[],owned=[],wish=0,miss=0,built=false,paid=0,skin=false,prizes=[],page=''
function btn(text,action,cls='gold',off=false){return '<button class="'+cls+'" onclick="'+action+'" '+(off?'disabled':'')+'>'+text+'</button>'}
function link(text,key,dot=false){return btn(text,"openPage('"+key+"')",dot?'dot':'')}
function ready(i){return groups>=goals[i]&&!taken.includes(i)}
function draw(){rollover();save();drawWithoutWrite()}
function drawWithoutWrite(){
home.innerHTML='<header>'+link(icon(4)+(skin?'★':'')+ants,'搬运站',built&&paid!==day)+link(icon(5)+energy+'/3','挑战机会')+link('⚙','设置')+'</header><h1>蚂蚁搬家</h1>'+
['签到','任务','图鉴','道具'].map((k,i)=>link(icon(i)+k,k,[last!==day,goals.some((_,j)=>ready(j)),goals.some((_,j)=>owned.length>=3*j+3&&!prizes.includes(j)),false][i]).replace('class="','style="top:'+(22+i%2*11)+'%;'+(i<2?'left':'right')+':2%" class="side ')).join('')+
link("树屋","搬运站",ants>=14&&!built).replace('class="','class="tree ')+btn(energy?'开始搬家' :'今日已完成',"openPage('"+(energy?(trained?'正式挑战':'搬运练习'):'挑战机会')+"')",'gold start')
}
function gift(n){if(n===3)ants++;else stock[n]++;return names[n]+' +1'}
function collect(){if(owned.length===9)return gift(2);let name=cards[wish];owned.push(wish);wish=cards.findIndex((_,i)=>!owned.includes(i));miss=0;return '收录了'+name}
let trained=false
const card=i=>icon(i).replace('<i ','<i class="card" ')
function detail(i,tool=false){
let key=tool?'道具':'图鉴'
let content=tool?icon(i+6)+'<p>背包剩余 '+stock[i]+' 件</p>'+['选择暂存盘里的一件甜品，把它送回盒子。','重新排列盒内的甜品，暂存盘保持原样。','选择暂存盘中的一种甜品，自动补齐三件并消除。'][i]+'<small>在正式挑战中使用，签到和任务可以补充。</small>':card(i)+(owned.includes(i)?'<p>已收录 · 甜品图鉴 '+(i+1)+'/9</p>':'<p>通关或累计三次挑战失败即可带回心愿卡。第七次签到也可获得。</p>'+btn(wish===i?'当前心愿':'设为心愿','wish='+i+";openPage('图鉴','心愿已更新')",'gold',wish===i))
box.innerHTML=chromeBar(tool?names[i]:cards[i],key)+content
}
function chromeBar(title,parent=''){return (parent?btn('‹',"openPage('"+parent+"')",'back'):'')+btn('×','box.close()','close')+'<h2>'+title+'</h2>'}
function openPage(k,msg=''){
page=k;draw();let h=''
switch(k){
case '签到':{
let x=last===day&&sign%7===0?7:sign%7
h='累计签到，漏签保留进度。第七天送心愿卡。<div class="grid">'+daily.map((n,i)=>'<div class="tile '+(i<x?'on':i===x?'pick':'')+'" '+(i===6?'style="grid-column:span 3"':'')+'>第'+(i+1)+'天'+icon([6,7,8,4,2][n])+(i<x?'已领取':names[n]|| (owned.length===9?'凑齐 ×1':cards[wish]))+'</div>').join('')+'</div>'+btn(last===day?'今日已领':'领取奖励',"last=day;sign++;openPage(page,"+(x===6?'collect()':'gift('+daily[x]+')')+")",'gold',last===day);break}
case '任务':h='今天已搬回 '+groups+' 组 · 未通关也累计<div class="grid">'+goals.map((g,i)=>'<div class="tile">'+g+' 组'+icon(i+6)+names[i]+' ×1<br>'+btn(taken.includes(i)?'已领':ready(i)?'领取':Math.min(groups,g)+'/'+g,'taken.push('+i+');openPage(page,gift('+i+'))','gold',!ready(i))+'</div>').join('')+'</div>';break
case '道具':h='点开道具，看看怎么用<div class="grid">'+stock.map((v,i)=>btn(icon(6+i)+names[i]+' ×'+v,'detail('+i+',true)','tile')).join('')+'</div><small>完成每日任务或签到可获得补给</small>';break
case '图鉴':h='甜品店 · 已收集 '+owned.length+'/9<div class="grid">'+cards.map((c,i)=>btn(card(i)+c+'<br>'+(owned.includes(i)?'已收录':wish===i?'★ 心愿':'未收录'),'detail('+i+')','tile '+(owned.includes(i)?'on':wish===i?'pick':''))).join('')+'</div>'+(wish<0?'本期已集齐！':'通关得心愿卡，连续未通关 '+miss+'/3 次也能领。')+'<p>集满奖励</p>'+['移出','打乱','星标'].map((n,i)=>btn(3*i+3+'张 '+(prizes.includes(i)?'已领':n),'prizes.push('+i+');openPage(page,'+(i===2?"(skin=true,'工蚁星标已点亮')":'gift('+i+')')+')','gold',owned.length<3*i+3||prizes.includes(i))).join('');break
case '搬运站':h=icon(4)+'<progress max=14 value='+ants+'></progress><p>工蚁队伍 · '+ants+' 只</p>集齐 14 只工蚁就能建补给站。<p>工蚁留在队里，每天送一次打乱。</p>'+btn(!built?(ants<14?'还差 '+(14-ants)+' 只':'建造补给站'):paid===day?'今日已领':'领取打乱',built?'paid=day;openPage(page,gift(1))':"built=true;openPage(page,'补给站建好了')",'gold',ants<14||paid===day);break
case '挑战机会':h=icon(5)+'<p>今天剩余 '+energy+'/3 次</p>每天补满三次。教学关不扣次数。';break

case '设置':
 h='进度保存在当前浏览器。每天按设备日期恢复三次挑战。<p>音乐、音效与震动可在局内暂停时调整。</p>'+btn('重温免费教学','launch(true)')
 break
case '搬运练习': h=icon(4)+'<p>第一次出发 · 免费教学</p>在 120 秒内把 18 件甜品搬回树屋。三个同款就能搬走，试试先找彩虹冰棒。<p></p>'+btn('开始练习','launch(true)');break
case '正式挑战': h=icon(5)+'<p>第二关 · 240 件甜品 · 8 分钟</p>放入第七件后没能三消，挑战就结束了。<p>今天还可挑战 '+energy+' 次</p><small>开局扣一次，退出不退，重开另扣一次。</small><small>通关得 1 只工蚁，剩余 1 分钟得 2 只，剩余 2 分钟得 3 只。</small>'+btn('开始挑战','launch(false)','gold',!energy);break
case '搬运成功':case '差一点就成功了':h=(msg.includes('收录了')?card(owned.at(-1)):icon(4))+'<p>'+msg+'</p><small>今天还可挑战 '+energy+' 次</small>'+btn('回到树屋','box.close()')+(energy?btn('再来一次',"openPage('正式挑战')",'tile'):'');msg='';break
}
box.innerHTML=chromeBar(k)+h+(msg?'<output>'+msg+'</output>':'')
if(!box.open)box.showModal()
}
const key='ant-forest.v1'
function today(){const d=new Date();return d.getFullYear()*10000+100*(d.getMonth()+1)+d.getDate()}
function rollover(){
 if(day!==today()){day=today();energy=3;groups=0;taken=[]}
}
function warn(){const n=document.querySelector('#notice');n.hidden=false;n.textContent='浏览器存储不可用，进度仅本次有效'}
function save(){
 try{localStorage.setItem(key,JSON.stringify({day,sign,last,ants,energy,stock,groups,taken,owned,wish,miss,built,paid,skin,prizes,trained}))}catch{warn()}
}
function restore(){
 try{
 const record=JSON.parse(localStorage.getItem(key)||'null')
 if(record)({day,sign,last,ants,energy,stock,groups,taken,owned,wish,miss,built,paid,skin,prizes,trained}=record)
 else trained=localStorage.getItem('dessert-box.tutorial.v2')==='done'
 }catch{warn()}
}
let frame=null,active=false
function launch(tutorial){
 if(frame)return
 restore();rollover()
 if(!tutorial&&!energy)return openPage('挑战机会')
 box.close()
 frame=document.createElement('iframe')
 frame.title='蚂蚁搬家关卡'
 home.inert=true
 window.forest.tutorial=tutorial
 frame.src='play.html'
 document.body.append(frame)
 frame.focus()
}
function leave(){
 frame?.remove();frame=null;active=false;home.inert=false;draw()
}
window.forest={
 tutorial:false,
 learn(){trained=true;save()},
 enter(){
  rollover()
  if(!energy){leave();openPage('挑战机会');return null}
  energy--;active=true;save()
  return {back:stock[0],mix:stock[1],match:stock[2]}
 },
 sync(items){if(active){stock=[items.back,items.mix,items.match];save()}},
 canStart(){rollover();return energy>0},
 home:leave,
 finish(win,count,seconds){
  if(!active)return
  rollover();groups+=count
  const n=win?1+Number(seconds>=60)+Number(seconds>=120):0
  ants+=n
  let msg='搬回 '+count+' 组'+(win?' · 工蚁 +'+n:'，已计入每日任务')
  if(owned.length<9&&(win||++miss>=3))msg+=' · '+collect()
  leave();openPage(win?'搬运成功':'差一点就成功了',msg)
 }
}
restore();draw()
setInterval(()=>{if(!frame&&day!==today()){box.close();draw()}},1000)
window.addEventListener('storage',e=>{if(e.key===key&&!frame){box.close();restore();drawWithoutWrite()}})
