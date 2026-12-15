import * as T from 'three'

// Two dimpled faces share the outer crust. Heights are in local model units.
export function waffle(crumb:(u:number,v:number)=>number[],compact=false){
 const tint=new T.Color()
 const xyz:number[]=[],rgb:number[]=[],ix:number[]=[],uv:number[]=[]
 const vertices=new Map<string,number>()
 function vert(x:number,y:number,z:number,col:number){
  const key=[x,y,z].map(n=>Math.round(n*1e5)).join()
  if(vertices.has(key))return vertices.get(key)!
  const id=xyz.length/3
  vertices.set(key,id);xyz.push(x,y,z);rgb.push(...tint.setHex(col).toArray());uv.push(...crumb(.5+x*.424+y*.24,.5+z*.424+y*.24))
  return id
 }
 function strip(a:number[],b:number[],reverse:boolean){
  for(let i=0;i<a.length;i++){
   const j=(i+1)%a.length
   const tris=[a[i],b[i],a[j],a[j],b[i],b[j]]
   ix.push(...(reverse?tris.reverse():tris))
  }
 }
 const border:[number,number][]=[]
 const profile=[
  [.31,.208,0xffbc59],[.268,.206,0xffbd55],[.245,.196,0xf8a33a],
  [.229,.176,0xe78a24],[.207,.099,0xc26412],[.19,.081,0xbd5910],
  [.16,.074,0xd87719],[.105,.074,0xe68b21]
 ]
 if(compact)profile.pop() // flat pocket floor
 for(const sign of [1,-1])for(const x of [-.62,0,.62])for(const z of [-.62,0,.62]){
  let prev:number[]=[]
  for(const [level,[r,h,c]] of profile.entries()){
   const ring=Array.from({length:16},(_,i)=>{
    const a=i*Math.PI/8,u=Math.cos(a),v=Math.sin(a)
    const d=level===0?Math.max(Math.abs(u),Math.abs(v)):(u**8+v**8)**.125
    let X=x+u*r/d,Z=z+v*r/d
    if(!level&&Math.max(Math.abs(X),Math.abs(Z))>.929){
     if(Math.min(Math.abs(X),Math.abs(Z))>.929){X*=.965;Z*=.965}
     if(sign===1)border.push([X,Z])
    }
    return vert(X,h*sign,Z,c)
   })
   if(prev.length)strip(prev,ring,sign<0)
   prev=ring
  }
  const center=vert(x,.075*sign,z,0xed9629)
  for(let i=0;i<16;i++){
   const j=(i+1)%16
   ix.push(center,prev[sign>0?j:i],prev[sign>0?i:j])
  }
 }
 const edge=border.sort(([x,z],[u,v])=>Math.atan2(z,x)-Math.atan2(v,u))
 let last:number[]=[]
 for(const [r,y,c] of [[.93,.208,0xffbc59],[.976,.19,0xffb448],[.998,.149,0xf29a30],[1,.06,0xe48721],[1,-.06,0xe48721],[.998,-.149,0xf29a30],[.976,-.19,0xffb448],[.93,-.208,0xffbc59]]){
  const ring=[...new Set(edge.map(([x,z])=>vert(x*r/.93,y,z*r/.93,c)))]
  if(last.length)strip(last,ring,true)
  last=ring
 }
 const g=new T.BufferGeometry()
 for(const [name,a,size] of [['position',xyz,3],['color',rgb,3],['uv',uv,2]] as const)g.setAttribute(name,new T.Float32BufferAttribute(a,size))
 g.setIndex(ix);g.computeVertexNormals()
 return g
}
