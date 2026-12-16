import R from '@dimforge/rapier3d-compat'
import A from '../points.json'
declare const LAYOUTS:{order:number[],pose:number[]}[]
export type Piece={id:number,k:number,b:R.RigidBody,c:R.Collider,still:number,quiet?:number,active:boolean}
export const initialize=()=>R.init()
const halfWidths=A.map(a=>Math.max(...a.size)*.5)
const damping=A.map(a=>a.id==='02'?{linear:12,angular:14}:null)
export class Pile{
 w=new R.World({x:0,y:-33,z:0})
 pieces=new Set<Piece>()
 active=new Set<Piece>()
 hulls=A.map(a=>R.ColliderDesc.convexHull(Float32Array.from(a.id==='02'?[-.75,.75].flatMap(y=>Array.from({length:16},(_,j)=>{const r=y<0?.89:.68,t=j*Math.PI/8;return [r*Math.cos(t),y,r*Math.sin(t)]}).flat()):a.pts.map(v=>v/1000)))!.setFriction(.54).setRestitution(.085))
 constructor(seed:number,private lesson?:{order:number[],pose:number[]}){
  this.w.timestep=1/60;this.w.numSolverIterations=6
  const wall=(x:number,y:number,z:number,a:number,b:number,c:number)=>this.w.createCollider(R.ColliderDesc.cuboid(a,b,c).setTranslation(x,y,z))
  wall(0,-.3,0,6,.3,6.5)
  for(const d of [-1,1]){wall(5.3*d,8,0,.3,9,6.3);wall(0,8,6*d,6,9,.3)}
  const {order,pose}=lesson??LAYOUTS[seed]
  order.forEach((k,id)=>{
   let [x,y,z,i,j,l,w]=pose.slice(id*7,id*7+7).map(v=>v/10000)
   const b=this.w.createRigidBody(R.RigidBodyDesc.fixed().setTranslation(x,y,z).setRotation({x:i,y:j,z:l,w}).setLinearDamping(.52).setAngularDamping(1.1))
   const c=this.w.createCollider(this.hulls[k],b)
   const p:Piece={id,k,b,c,still:0,active:false};this.pieces.add(p)
   if(y>5.65){this.wake(p);b.setTranslation({x,y:y+1.3+(y-5.65)*.65,z},true)}
  })
 }
 // Park settled bodies as fixed colliders so a contact island cannot wake the whole box.
 wake(p:Piece){
  this.age=this.quietFrames=0
  if(!p.active){p.b.setBodyType(R.RigidBodyType.Dynamic,true);p.active=true;this.active.add(p)}
  p.quiet=0;p.b.setLinearDamping(.52);p.b.setAngularDamping(1.1);this.windows.delete(p);p.b.wakeUp();p.still=0
 }
 remove(p:Piece){
  const v=p.b.translation()
  this.pieces.delete(p);this.active.delete(p);this.w.removeRigidBody(p.b)
  if(this.lesson)return
  for(const q of this.pieces){
   const t=q.b.translation(),dy=t.y-v.y,dx=t.x-v.x,dz=t.z-v.z
   const radius=halfWidths[p.k]+halfWidths[q.k]+.22
   if(dy>=-1.65&&dx*dx+dz*dz+Math.min(dy,0)**2<radius**2){
    this.wake(q)
   }
  }
 }
 putBack(k:number,id:number){
  this.age=this.quietFrames=0
  const b=this.w.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(Math.random()*5-2.5,10,Math.random()*6-3).setAngularDamping(1.1).setLinearDamping(.52).setAngvel({x:2,y:3,z:1}).setCcdEnabled(true))
  const c=this.w.createCollider(this.hulls[k],b)
  const p:Piece={k,id,b,c,active:true,still:0};this.pieces.add(p);this.active.add(p)
 }
 shuffle(){
  const rnd=()=>Math.random()*2-1
  for(const p of this.pieces){
   this.wake(p)
   const t=p.b.translation()
   p.b.setLinvel({x:rnd()*5-t.x*.55,y:5+Math.random()*7+t.y*.55,z:rnd()*5-t.z*.55},true)
   p.b.setAngvel({x:rnd()*7,y:rnd()*7,z:rnd()*7},true)
  }
 }
 private hasSupport(p:Piece):boolean{
  // Collect first: avoid re-entering Rapier while iterating its narrow phase.
  const contacts:R.Collider[]=[]
  this.w.contactPairsWith(p.c,c=>contacts.push(c))
  let supported=false,touching=false
  for(const other of contacts){
   const parent=other.parent()
   if(parent&&!parent.isFixed())continue
   this.w.contactPair(p.c,other,(m,flipped)=>{
    // Normal points from the first collider to the second. Ignore vertical walls.
    for(let i=0;i<m.numContacts();i++)if(m.contactDist(i)<.012){
     touching=true
     if((flipped?1:-1)*m.normal().y>=.06)supported=true
     break
    }
   })
   if(supported)break
  }
  // A piece wedged between sides can rest by friction. Trust only engine sleep there.
  return supported||(touching&&p.b.isSleeping())
 }
 private age=0
 private quietFrames=0
 private windows=new WeakMap<Piece,{x:number,y:number,z:number,q:ReturnType<R.RigidBody["rotation"]>,n:number}>()
 step(){
  if(!this.active.size)return
  this.w.step()
  this.age++
  // End residual rolling as one group once the pile has finished dropping.
  let allSlowY=true
  const states=new Map<Piece,{lSq:number,aSq:number}>()
  for(const p of this.active){
   const lv=p.b.linvel(),av=p.b.angvel()
   if(Math.abs(lv.y)>1.05)allSlowY=false
   states.set(p,{lSq:lv.x*lv.x+lv.y*lv.y+lv.z*lv.z,aSq:av.x*av.x+av.y*av.y+av.z*av.z})
  }
  this.quietFrames=allSlowY?this.quietFrames+1:0
  const park=this.age>=100&&this.quietFrames>=22
  for(const p of this.active){
   const b=p.b,{lSq,aSq}=states.get(p)!
   const damper=damping[p.k]
   if(damper&&lSq<.42&&aSq<1.0){p.quiet=(p.quiet||0)+1;if(p.quiet>12){b.setLinearDamping(damper.linear);b.setAngularDamping(damper.angular)}}else{p.quiet=Math.max(0,(p.quiet||0)-3);b.setLinearDamping(park?4:.52);b.setAngularDamping(park?6:1.1)}
   if(lSq<.0064&&aSq<.0225)p.still++;else p.still=0
   // Detect bounded rocking without freezing bodies that are still sliding.
   const v=b.translation(),q=b.rotation()
   let a=this.windows.get(p)
   if(!a||Math.hypot(v.x-a.x,v.y-a.y,v.z-a.z)>.035||Math.abs(q.x*a.q.x+q.y*a.q.y+q.z*a.q.z+q.w*a.q.w)<.998){
    a={x:v.x,y:v.y,z:v.z,q,n:0};this.windows.set(p,a)
   }
   const wantFreeze=(park&&lSq<.16&&aSq<.6)||(p.quiet>24&&lSq<.18&&aSq<.42)||p.still>30||b.isSleeping()||++a.n>85
   if(wantFreeze&&this.hasSupport(p)){
    this.windows.delete(p)
    b.setLinvel({x:0,y:0,z:0},false);b.setAngvel({x:0,y:0,z:0},false)
    b.setBodyType(R.RigidBodyType.Fixed,false);p.active=false;this.active.delete(p)
   }
  }
 }
}
