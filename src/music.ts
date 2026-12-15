// 32 bars at 112 bpm, scheduled in audio time. No external audio files.
let ctx:AudioContext,master:GainNode,next=0,step=0,enabled=true,running=false
const chords=[[60,64,67,71],[57,60,64,67],[53,57,60,64],[55,59,62,69]]
function note(n:number,t:number,d:number,v:number){
 const osc=ctx.createOscillator(),g=ctx.createGain()
 osc.frequency.value=440*2**((n-69)/12)
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.025);g.gain.exponentialRampToValueAtTime(.0001,t+d)
 osc.connect(g).connect(master);osc.start(t);osc.stop(t+d+.01)
}
export function music(play:boolean){
 running=play
 if(!ctx)return
 master.gain.setTargetAtTime(enabled&&running?.48:0,ctx.currentTime,.04)
 next=ctx.currentTime+.05
}
export function toggle(){enabled=!enabled;music(running);return enabled}
export function begin(){
 if(ctx){ctx.resume();return}
 if(!window.AudioContext)return
 ctx=new AudioContext();master=ctx.createGain();master.connect(ctx.destination);music(running)
 setInterval(()=>{
 if(!running||!enabled||ctx.state!=='running')return
 if(next<ctx.currentTime)next=ctx.currentTime+.03
 while(next<ctx.currentTime+.18){
 const bar=Math.floor(step/8),j=step%8,c=chords[(bar+Math.floor(bar/8))%4]
 if(!j)note(c[0]-12,next,1.6,.07)
 if(j%2===0)note(c[[0,2,1,2][j/2]],next,.85,.047)
 if([0,3,4,6].includes(j)&&!(bar%4===3&&j>3))note(c[(bar+Math.floor(bar/4)+[2,0,0,1,3,0,2,0][j])%4]+12,next,.6,.038)
 next+=30/112;step=(step+1)%256
 }
 },80)
}
