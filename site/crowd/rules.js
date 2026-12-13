// Identical timing for the projector and the authoritative server · Gordey_ap01
export const teams=['ПЕРСИКИ','МЯТА']
export function phase(ms){
  if(ms<0)return ['lobby',0,0]
  if(ms<3000)return ['count',Math.ceil((3000-ms)/1000),0]
  if(ms>=22000)return ['end',0,3]
  const step=Math.floor((ms-3000)/7000), d=(ms-3000)%7000
  return d<5000?['race',Math.ceil((5000-d)/1000),step+1]:['rest',Math.ceil((7000-d)/1000),step+1]
}
export const result=([a,b])=>a===b?'НИЧЬЯ!':teams[+(b>a)]
export class Race{
  constructor(){this.reset()}
  reset(){
    this.ms=-1;this.pos=[0,0];this.power=[0,0];this.last=0;this.paused=false
  }
  start(now){
    this.reset();this.ms=0;this.last=now
  }
  advance(now,power){
    if(this.ms<0||this.ms>=22000)return
    let delta=Math.max(0,now-this.last)
    this.last=now
    if(this.paused)return
    while(delta>0&&this.ms<22000){
      const dt=Math.min(delta,25,22000-this.ms)
      const active=phase(this.ms+dt/2)[0]==='race'
      for(const i of [0,1]){
        this.power[i]=active?power[i]:0
        if(active)this.pos[i]+=this.power[i]*dt/15
      }
      this.ms+=dt
      delta-=dt
    }
    if(this.ms>=22000)this.power=[0,0]
  }
  snapshot(){
    const [stage,seconds,round]=phase(this.ms)
    return {stage,seconds,round,paused:this.paused,points:this.pos.map(Math.round),power:this.power.map(x=>Math.round(x*100))}
  }
}
