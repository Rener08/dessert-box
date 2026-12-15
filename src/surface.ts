import * as T from 'three'

// Smooth shared positions across UV seams without welding texture coordinates.
export function smooth(g:T.BufferGeometry){
 const p=g.attributes.position,ids=new Map<string,number>(),keys:number[]=[]
 const pos:number[]=[]
 for(let i=0;i<p.count;i++){
  const v=[p.getX(i),p.getY(i),p.getZ(i)]
  const key=v.map(n=>Math.round(n*1e5)).join()
  if(!ids.has(key)){ids.set(key,ids.size);pos.push(...v)}
  keys.push(ids.get(key)!)
 }
 const welded=new T.BufferGeometry()
 welded.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 welded.setIndex(Array.from(g.index!.array,i=>keys[i]))
 welded.computeVertexNormals()
 const n=welded.attributes.normal
 keys.forEach((k,i)=>g.attributes.normal.setXYZ(i,n.getX(k),n.getY(k),n.getZ(k)))
 return g
}

// One closed slab, with a continuous rounded valley at every break line.
export function chocolate(){
 const g=new T.BoxGeometry(4, .62,2,32,3,16),p=g.attributes.position
 const sample=(x:number,length:number)=>{
  const i=Math.round((x+length/2)*8),j=i%8
  return Math.floor(i/8)-length/2+[0,.045,.10,.155,.5,.845,.9,.955][j]
 }
 const height=(x:number)=>[0,.025,.145,.17,.17,.17,.145,.025][Math.round(x*8+16)%8]
 for(let i=0;i<p.count;i++){
  const u=p.getX(i),v=p.getZ(i),x=sample(u,4),z=sample(v,2),y=p.getY(i)
  const a=Math.max(-1.92,Math.min(1.92,x)),b=Math.max(-.92,Math.min(.92,z))
  const d=Math.hypot(x-a,z-b),k=d>.08?.08/d:1
  const inset=y<-.3?.018:0
  p.setXYZ(i,(a+(x-a)*k)*(1-inset/2),y*.48+(y>.30?Math.min(height(u),height(v)):0),(b+(z-b)*k)*(1-inset))
 }
 return smooth(g)
}
