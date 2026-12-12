export const C=['#ffa88b','#72dfdc'], gold='#ffda91', white='#fff6ed', dim='#c1bacb', panel='#252439'
export const both=f=>[f(0,410,C[0]),f(1,1190,C[1])]
export const seq=(n,f=i=>i)=>Array.from({length:n},(_,i)=>f(i))
export const pick=a=>a[Math.floor(Math.random()*a.length)]
export const rand=n=>Math.floor(Math.random()*n)
export const limit=(v,min,max)=>Math.max(min,Math.min(v,max))
export function mix(a){
  const b=[...a]
  for(let i=b.length-1;i>0;i--){
    const j=rand(i+1)
    ;[b[i],b[j]]=[b[j],b[i]]
  }
  return b
}
export const marks=['♥','✧','☼','♪','◆','✿','☂','✈','☕','☾','♣','●','★','♛','∞','⚓']
export const lines=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]]
export const dirs=[-1,0,1,0]
export function neighbor(index,n,w){
  const x=index%w+dirs[(n+3)%4],y=Math.floor(index/w)+dirs[n]
  return x<0||y<0||x>=w||y>=w?-1:y*w+x
}
export function phrases(s,deck,period,play){
  const state={round:0,age:0,lock:false,deck}
  function setup(){
    state.lock=false
    state.start=s.t
    state.age=0
    state.item=deck[state.round]
    play(state)
  }
  state.close=(seconds=2)=>{if(!state.lock){state.lock=true;state.end=s.t+seconds}}
  s.tick=dt=>{
    state.age=s.t-state.start
    if(!state.lock){
      state.step?.(dt)
      if(!state.lock&&state.age>=period)state.timeout?state.timeout():state.close()
    }
    if(state.lock&&s.t>=state.end){
      state.round++
      if(state.round===deck.length)s.finish()
      else setup()
    }
  }
  setup()
  return state
}
export function options(p,labels,correct=-1,answers=[],y=490){
  labels.forEach((v,n)=>{
    const x=labels.length===3?300+n*500:448+(n%2)*704
    const cy=y+(labels.length===3?0:Math.floor(n/2)*108)
    const w=labels.length===3?478:674
    p.box(x-w/2,cy-45,w,90,correct===n?'#365845':panel,correct===n?'#9ae6b1':'#514c65')
    p.text('ABCD'[n],x-w/2+45,cy,30,gold)
    p.text(v,x+5,cy,33,white,w-156)
    answers.forEach((a,i)=>{if(a===n)p.dot(x+w/2-34,cy-13+i*26,10,C[i])})
  })
}
export function questionnaire(s,items,period=7){
  phrases(s,items,period,z=>{
    const [question,labels,correct,clue,extra]=z.item
    let chosen=[-1,-1],first=true
    s.keys=both(()=>labels.map((v,n)=>'ABCD'[n]+' · '+v))
    s.press=(i,n)=>{
      if(z.lock||chosen[i]!==-1)return
      chosen[i]=n
      if(chosen.every(v=>v>=0))end()
    }
    const order=[]
    const respond=s.press
    s.press=(i,n)=>{
      if(!z.lock&&chosen[i]===-1)order.push(i)
      respond(i,n)
    }
    function end(){
      z.close(2.4)
      for(const i of order)if(chosen[i]===correct){s.add(i,first?3:2);first=false}
    }
    z.timeout=end
    s.view=p=>{
      p.text('ВОПРОС '+(z.round+1)+' / '+items.length,800,195,24,gold)
      p.text(question,800,extra?268:305,50,white,1460)
      if(extra)p.text(extra,800,363,65)
      options(p,labels,z.lock?correct:-1,z.lock?chosen:[])
      p.text(z.lock?clue:'Ответили '+chosen.filter(v=>v>=0).length+' из 2',800,706,31,z.lock?gold:dim,1390)
    }
  })
}
export const notes=[262,330,392,494]
