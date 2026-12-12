import {both,seq,rand,pick,limit,mix,marks,neighbor,gold,white,dim,panel,C} from './tools.js'
const arrows=['↖','↗','↙','↘']
function field(p,x,c,target,other=-1,labels=arrows){
  p.grid(x,455,474,2,labels,j=>j===target?c:j===other?'#774b51':panel,j=>j===target?'#271f30':white)
}
function rays(s){
  const next=both(()=>rand(4)),miss=[-1,-1],when=[-1,-1]
  s.press=(i,n)=>{
    if(s.t-when[i]<.3)return
    when[i]=s.t
    if(n===next[i]){s.add(i);next[i]=(next[i]+1+rand(3))%4;miss[i]=-1}
    else miss[i]=n
  }
  s.view=p=>both((i,x,c)=>field(p,x,c,next[i],miss[i],arrows.map((v,k)=>next[i]===k?'★':v)))
}
function footsteps(s){
  let a=mix(seq(4)).slice(0,2),start=0,steps=[0,0]
  s.press=(i,n)=>{
    if(s.t-start<a.length*.86)return
    steps[i]=n===a[steps[i]]?steps[i]+1:0
    if(steps[i]===a.length){
      s.add(i,a.length)
      steps=[0,0];start=s.t
      a=a.length===5?mix(seq(4)).slice(0,2):[...a,(a.at(-1)+1+rand(3))%4]
    }
  }
  s.view=p=>{
    const f=(s.t-start)/.86,j=Math.floor(f)
    both((i,x,c)=>{
      field(p,x,c,j<a.length&&f-j<.8?a[j]:-1)
      p.text(j<a.length?'Запомните · '+(j+1)+' / '+a.length:'Теперь вы · '+steps[i]+' / '+a.length,x,188,30,c)
    })
  }
}
function mirror(s){
  let k=rand(4),v=[-2,-2],hold=-1
  s.press=(i,n)=>{
    if(s.t<hold)return
    v[i]=n===(k^i)?s.t:-2
    if(v.every(z=>s.t-z<1)){
      both(j=>s.add(j));v=[-2,-2];hold=s.t+.55;k=(k+rand(3)+1)%4
      if(s.points[0]>=8)s.finish('Зеркальный дуэт!')
    }
  }
  s.tick=()=>{s.endText=s.points[0]+' совместных фигур из 8'}
  s.view=p=>both((i,x,c)=>{
    field(p,x,s.t-v[i]<1?gold:c,k^i)
    p.text(hold>s.t?'Синхронно!':s.t-v[i]<1?'Ждём пару':'Шаг в свет',x,188,28,c)
  })
}
function freeze(s){
  let go=true,until=3
  const last=[-1,-1],cool=[-1,-1]
  s.tick=()=>{
    if(s.t>=until){go=!go;until=s.t+(go?2.6:1.55)+Math.random()*1.7}
  }
  s.press=(i,n)=>{
    if(s.t<cool[i])return
    if(!go)s.add(i,-3)
    else if(last[i]!==n)s.add(i)
    last[i]=n;cool[i]=s.t+.3
  }
  s.view=p=>both((i,x,c)=>{
    field(p,x,go?c:'#f86e7c',last[i],-1,go?arrows:Array(4).fill('×'))
    p.text(go?'ТАНЦУЕМ':'СТОП',x,185,39,go?c:'#ff737f')
  })
}
function petals(s){
  let bed,pos
  function plant(){
    const a=mix([0,0,0,0,0,3,3,3,...Array(7).fill(1)])
    bed=both(()=>[0,...a]);pos=[0,0]
  }
  plant()
  s.press=(i,n)=>{
    const dest=neighbor(pos[i],n,4)
    if(dest<0)return
    pos[i]=dest
    s.add(i,bed[i][dest]);bed[i][dest]=0
    if(!bed[i].some(Boolean)){s.add(i,4);plant()}
  }
  s.view=p=>both((i,x,c)=>{
    p.grid(x,415,395,4,bed[i].map((v,k)=>k===pos[i]?'♛':v?'✿':''),k=>k===pos[i]?c:panel,k=>k===pos[i]?'#261633':bed[i][k]===3?gold:white)
    p.grid(x,675,85,4,['↑','→','↓','←'],()=>c,()=>'#241d31',false)
  })
}
function maze(s){
  const edges=seq(49,()=>[]),used=new Set()
  function drill(m){
    used.add(m)
    for(const d of mix(seq(4))){
      const n=neighbor(m,d,7)
      if(n<0||used.has(n))continue
      edges[m].push(n);edges[n].push(m);drill(n)
    }
  }
  drill(0)
  const dist=[]
  function distance(n,d){
    if(dist[n]!==undefined)return
    dist[n]=d;edges[n].forEach(m=>distance(m,d+1))
  }
  distance(48,0)
  const pos=[0,0],visited=both(()=>new Set([0]))
  s.press=(i,n)=>{
    const k=neighbor(pos[i],n,7)
    if(!edges[pos[i]].includes(k))return
    pos[i]=k;visited[i].add(k)
    s.points[i]=Math.max(s.points[i],dist[0]-dist[k])
    if(k===48)s.finish()
  }
  s.view=p=>both((i,x,c)=>{
    const ox=x-266,oy=183
    p.box(ox,oy,532,532,panel,c,0)
    seq(49,j=>{
      const a=ox+j%7*76,b=oy+Math.floor(j/7)*76
      if(!edges[j].includes(j+1))p.line(a+76,b,a+76,b+76,c,4)
      if(!edges[j].includes(j+7))p.line(a,b+76,a+76,b+76,c,4)
      if(visited[i].has(j))p.dot(a+38,b+38,6,c+'82')
      if(j===48)p.text('♛',a+38,b+38,43,gold)
      if(j===pos[i])p.dot(a+38,b+38,20,null,white,7)
    })
  })
}
function grove(s){
  const boards=both(()=>[0,2,0,0,0,0,2,0,0])
  s.press=(i,n)=>{
    let a=boards[i],next=[...a]
    for(let k=0;k<3;k++){
      const row=seq(3,m=>n%2?k*3+m:m*3+k)
      if(n===1||n===2)row.reverse()
      const cells=row.map(j=>a[j]).filter(Boolean)
      for(let j=0;j<cells.length-1;j++){
        if(cells[j]===cells[j+1]){cells[j]*=2;s.add(i,cells[j]);cells.splice(j+1,1)}
      }
      row.forEach((v,j)=>next[v]=cells[j]||0)
    }
    if(next.every((v,k)=>v===a[k]))return
    next[pick(seq(9).filter(k=>!next[k]))]=Math.random()>.8?4:2
    const stuck=next.every((v,k)=>v&&seq(4).every(d=>next[neighbor(k,d,3)]!==v))
    boards[i]=stuck?[0,2,0,0,0,0,2,0,0]:next
  }
  s.view=p=>both((i,x,c)=>{
    p.grid(x,442,518,3,boards[i].map(v=>v||''),k=>!boards[i][k]?panel:boards[i][k]>=32?gold:c,k=>boards[i][k]?'#271a29':dim)
  })
}
function twins(s){
  const cards=mix([...seq(6),...seq(6)])
  const taken=seq(12,()=>-1)
  let turn=0,seen=[],until=-1
  s.press=(i,n)=>{
    if(i!==turn||seen.includes(n)||taken[n]>=0||seen.length>1)return
    seen.push(n)
    if(seen.length===2)until=s.t+.94
  }
  s.tick=()=>{
    if(seen.length===2&&s.t>=until){
      if(cards[seen[0]]===cards[seen[1]]){s.add(turn);seen.forEach(k=>taken[k]=turn)}
      else turn=1-turn
      seen=[]
      if(!taken.includes(-1))s.finish()
    }
  }
  s.view=p=>{
    p.text('Ход · '+s.labels[turn],800,186,32,C[turn])
    p.grid(800,471,640,4,cards.map((v,k)=>seen.includes(k)||taken[k]>=0?marks[v]:k+1),k=>C[taken[k]]||(seen.includes(k)?gold:panel),k=>seen.includes(k)||taken[k]>=0?'#281d2e':dim)
  }
}
function terrace(s){
  function flip(a,n){
    const cells=[n,...seq(4,d=>neighbor(n,d,3))]
    return a.map((v,k)=>cells.includes(k)?!v:v)
  }
  function board(){return mix(seq(9)).slice(0,3+rand(3)).reduce(flip,Array(9).fill(true))}
  const first=board(),a=both(()=>first.slice())
  s.press=(i,n)=>{
    a[i]=flip(a[i],n)
    if(a[i].every(Boolean)){s.add(i);a[i]=board()}
  }
  s.view=p=>both((i,x,c)=>p.grid(x,441,525,3,a[i].map((v,k)=>v?'☼':k+1),k=>a[i][k]?gold:panel,k=>a[i][k]?'#6d3825':c))
}
function portrait(s){
  let first=seq(9),prev=-1
  function shift(a,n){
    const zero=a.indexOf(8),dest=neighbor(zero,n,3)
    if(dest===-1)return
    ;[a[dest],a[zero]]=[a[zero],a[dest]]
  }
  for(let k=0;k<21;k++){
    const n=pick(seq(4).filter(d=>neighbor(first.indexOf(8),d,3)>=0&&d!==prev))
    shift(first,n);prev=(n+2)%4
  }
  const a=both(()=>first.slice())
  function score(i){s.points[i]=a[i].filter((v,k)=>v===k&&v!==8).length}
  both(score)
  s.press=(i,n)=>{
    shift(a[i],n);score(i)
    if(s.points[i]===8)s.finish()
  }
  s.view=p=>both((i,x,c)=>a[i].forEach((v,k)=>{
    const left=x-264+k%3*176,y=180+Math.floor(k/3)*176
    if(v!==8)p.tile(left,y,172,v)
    p.box(left,y,v===8?172:43,v===8?172:43,v===8?panel:'#171625dc',v===k?gold:c,4)
    if(v!==8)p.text(v+1,left+22,y+21,26)
  }))
}
export default [rays,footsteps,mirror,freeze,petals,maze,grove,twins,terrace,portrait]
