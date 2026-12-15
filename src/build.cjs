const fs=require('fs')
process.chdir(__dirname)
const layouts=[1,2].map(n=>{const {order,frames}=require('../drop'+n+'.json');return {order,pose:frames.at(-1)}})
fs.mkdirSync('../dist',{recursive:true})
function build(name,entry,html,extraDefine={}){
 const js=require('esbuild').buildSync({entryPoints:[entry],bundle:true,minify:true,write:false,define:{GALLERY:String(entry==="gallery.ts"),...extraDefine}}).outputFiles[0].text
 fs.writeFileSync('../dist/'+name+'.html',html+'<script>'+js.replace(/<\/script/gi,'<\\/script')+'</script>')
}
build('图鉴','gallery.ts','<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>甜品图鉴</title><style>body{background:#fff1f4;text-align:center;color:#764655;font:14px system-ui}.paper{background:white}canvas{margin:auto;display:block}button{padding:10px;border:0;border-radius:16px;background:#fff9fa;color:inherit;margin:3px;cursor:pointer}.on,button:hover{background:#cb5477;color:white}nav{max-width:840px;margin:12px auto}</style><main><h2></h2>拖动旋转 · 滚轮或双指缩放 <button id=white>切换白模</button><button id=bg>切换背景</button></main><nav></nav>')
const html=fs.readFileSync('../ui/layout.html','utf8').replace('/*theme*/',fs.readFileSync('../ui/theme.css','utf8'))
build('甜品盒','play.ts',html,{LAYOUTS:JSON.stringify(layouts)})
fs.writeFileSync('../dist/UI预览.html',html.replace('</style>','#cv{background:linear-gradient(145deg,#ffe1ec,#ffefcb);border:10px solid white;height:92%;width:94%}</style>')+'<script>slots.innerHTML="<div class=slot></div>".repeat(7);hint.textContent="点击甜品，集齐三个相同的就能消除"</script>')
