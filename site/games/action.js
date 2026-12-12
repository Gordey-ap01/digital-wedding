import {both,seq,rand,pick,limit,C,gold,white,dim,panel} from './tools.js'

function car(p,x,y,c,speed,dist){
  if(speed>.04)seq(12,j=>{
    const u=(dist*.37+j*.381)%1
    const left=x-77-u*speed*240
    if(left<83)return
    p.text(j%2?'✦':'♥',left,y+24+(j%5-2)*19*u,26-16*u,j%2?gold:c)
  })
  p.line(x-80,y+54,x+80,y+54,'#11101f90',16)
  p.box(x-56,y-36,91,55,c,white,27)
  p.box(x-45,y-31,73,36,'#292438',null,20)
  p.line(x-5,y-32,x-5,y-5,c,5)
  p.line(x+10,y-25,x+16,y-17,'#ffffff8a',3)
  p.box(x-88,y-6,177,44,c,'#ffe9d0',20)
  p.line(x-84,y+17,x+87,y+17,'#fffbea',4)
  p.box(x+73,y+2,18,14,'#fff5b8',white,6)
  p.box(x-89,y+2,11,13,'#c94150',white,3)
  p.dot(x,y+15,19,'#fff4dc',c)
  p.text('♥',x,y+16,27,'#ad3c52')
  for(const d of [-52,52]){
    p.dot(x+d,y+35,24,'#0e111f',white,3)
    p.dot(x+d,y+35,13,c)
    p.dot(x+d+8*Math.cos(dist*4),y+35+8*Math.sin(dist*4),4,white)
  }
  for(let k=0;k<5;k++)p.dot(x+42+6*k,y-7-8*(k%2),7,[gold,white,'#f5788c'][k%3])
}
function engines(s){
  const pos=[0,0],v=[0,0],pulse=[0,0]
  s.press=i=>pulse[i]=s.t+.22
  s.tick=dt=>both(i=>{
    const power=pulse[i]>s.t?1:s.level[i]
    v[i]+=(power-v[i])*dt*5
    pos[i]+=v[i]*dt*4.85
    s.points[i]=Math.round(pos[i]*10)
    if(pos[i]>=100){s.points[i]=1000}
  })
  const advance=s.tick
  s.tick=dt=>{advance(dt);if(pos.some(x=>x>=100))s.finish()}
  s.view=p=>{
    both((i,x,c)=>{
      const y=315+272*i
      p.text(s.labels[i]+'   ·   '+s.points[i]+' м',370,y-102,32,c,540)
      p.bar(860,y-110,600,17,v[i],c)
      p.box(72,y-66,1455,160,'#29283c','#575469',20)
      p.line(96,y+58,1500,y+58,c+'45',3)
      for(let j=0;j<20;j++)p.line(96+j*70,y+78,124+j*70,y+78,'#ffffff3b',5)
      seq(8,j=>seq(2,k=>p.box(1416+k*20,y-66+j*20,20,20,(j+k)%2?white:'#10111e',null,0)))
      car(p,182+Math.min(100,pos[i])*11.73,y,c,v[i],pos[i])
    })
    p.text('ФИНИШ   /   1 000 М',800,727,22,gold)
  }
}
function candles(s){
  const last=[-1,-1],loud=[false,false]
  function blow(i){
    if(s.t-last[i]<.36||s.points[i]>=12)return
    s.add(i);last[i]=s.t;s.sound(550+35*s.points[i],.14)
    if(s.points[i]===12)s.finish()
  }
  s.press=blow
  s.tick=()=>both(i=>{
    if(s.level[i]>.47&&!loud[i]){loud[i]=true;blow(i)}
    if(s.level[i]<.23)loud[i]=false
  })
  s.view=p=>both((i,x,c)=>{
    p.box(x-264,511,528,130,c,'#fff3da',32)
    p.box(x-278,510,556,45,'#fff3da',null,20)
    p.text('♥    ♥    ♥',x,598,42,'#472838')
    seq(12,j=>{
      const a=x-231+j*42
      p.box(a-9,378,18,140,white,c,7)
      seq(5,k=>p.line(a-7,390+k*25,a+7,404+k*25,c,4))
      p.line(a,378,a,360,white,2)
      if(j>=s.points[i])p.flame(a,337+Math.sin(j+s.t*9)*5,gold)
      else p.text('✓',a,331,25,c)
    })
    p.text('Осталось '+(12-s.points[i]),x,242,42,c)
  })
}
function harmony(s){
  const level=[0,0],expires=[0,0]
  let good=0,bothOn=false,aim=.5
  s.press=(i,n)=>{level[i]=[.22,.5,.81][n];expires[i]=s.t+1.35}
  s.tick=dt=>{
    aim=[.5,.81,.22,.5,.22,.81][Math.floor(s.t/3)%6]
    both(i=>{if(expires[i]<s.t)level[i]=s.level[i]})
    bothOn=level.every(x=>Math.abs(x-aim)<.16)
    if(bothOn)good+=dt
    s.points=both(()=>Math.floor(good*10))
    if(good>=8)s.finish('Два голоса в гармонии!')
    else s.endText='Вместе '+good.toFixed(1)+' из 8 секунд'
  }
  s.view=p=>{
    p.text('Вместе   '+good.toFixed(1)+' / 8 с',800,221,43,gold)
    both((i,x,c)=>{
      p.box(x-114,301,228,360,panel,'#524956')
      p.bar(x-99,646-level[i]*331,198,Math.max(1,level[i]*331),1,c)
      p.box(x-131,646-aim*331-53,262,106,'#ffcc6f44',gold,12)
      p.text(['Тише','Ровно','Громче'][[.22,.5,.81].indexOf(aim)],x,707,32,c)
    })
    p.text('♥',800,479,bothOn?166:112,bothOn?gold:dim)
  }
}
function accent(s){
  let last=[-1,-1],seen=-1,loud=[false,false]
  function strike(i){
    const j=Math.round(s.t/1.5)
    if(j<=0||j===last[i])return
    last[i]=j
    const err=Math.abs(j*1.5-s.t)
    s.add(i,err<.16?3:err<.36?1:0)
  }
  s.press=strike
  s.tick=()=>{
    const k=Math.floor(s.t/1.5)
    if(k!==seen){seen=k;s.sound(600,.08)}
    both(i=>{
      if(!loud[i]&&s.level[i]>.45){loud[i]=true;strike(i)}
      if(s.level[i]<.21)loud[i]=false
    })
  }
  s.view=p=>{
    const phase=s.t/1.5%1
    p.text('Встретьте кольцо на границе',800,190,35,gold)
    both((i,x,c)=>{
      p.dot(x,465,104,'#ffffff07',white,5)
      p.dot(x,465,104+(1-phase)*122,null,gold,10)
      p.text(last[i]===Math.round(s.t/1.5)?'✓':'✧',x,467,90,c)
    })
  }
}
function flight(s){
  const lane=[.5,.5],until=[0,0],target=[.5,.5],gates=seq(19,()=>pick([.18,.5,.82]))
  let done=-1
  s.press=(i,n)=>{target[i]=[.18,.5,.82][n];until[i]=s.t+1.55}
  s.tick=dt=>{
    const k=Math.floor(s.t/2)-1
    both(i=>{
      lane[i]+=((until[i]>s.t?target[i]:s.level[i])-lane[i])*dt*6
      if(k>done&&Math.abs(lane[i]-gates[k])<.185)s.add(i)
    })
    done=k
  }
  s.view=p=>both((i,x,c)=>{
    p.box(x-339,212,678,476,panel,'#474659')
    for(let j=0;j<gates.length;j++){
      const left=x-240+((j+1)*2-s.t)*262
      if(left<x-330||left>x+305)continue
      const center=641-gates[j]*380
      p.box(left,216,25,Math.max(1,center-294),c,null,9)
      p.box(left,center+78,25,Math.max(1,605-center),c,null,9)
    }
    p.text('✈',x-240,641-lane[i]*380,75,gold)
    p.line(x-252,230,x-252,670,'#ffffff28',2)
  })
}
function stack(s){
  const base=()=>[{x:0,w:440}]
  const a=both(base)
  function block(i){
    const top=a[i].at(-1)
    return {x:Math.sin(s.t*(1.9+a[i].length*.12))*162,w:Math.min(315,top.w)}
  }
  s.press=i=>{
    const m=block(i), prev=a[i].at(-1)
    const l=Math.max(m.x-m.w/2,prev.x-prev.w/2),r=Math.min(m.x+m.w/2,prev.x+prev.w/2)
    if(r-l<15){a[i]=base();return}
    a[i].push({x:(l+r)/2,w:r-l})
    s.add(i,Math.abs(m.x-prev.x)<19?3:1)
    if(a[i].length===11){s.add(i,5);a[i]=base()}
  }
  s.view=p=>both((i,x,c)=>{
    a[i].forEach((b,j)=>p.box(x+b.x-b.w/2,661-39*j,b.w,36,j%2?c:white,null,9))
    const b=block(i)
    p.box(x+b.x-b.w/2,661-39*a[i].length-58,b.w,38,c,white,9)
    p.text('✿',x+b.x,661-39*a[i].length-82,34,gold)
    p.line(x-300,701,x+300,701,c,4)
  })
}
function toss(s){
  const shot=[null,null],basket=()=>Math.sin(s.t*1.85)*227
  s.press=i=>{if(shot[i]===null)shot[i]=s.t}
  s.tick=()=>both(i=>{
    if(shot[i]!==null&&s.t-shot[i]>=.92){
      if(Math.abs(basket())<93){s.add(i,Math.abs(basket())<30?3:1);s.sound(750,.18)}
      shot[i]=null
    }
  })
  s.view=p=>both((i,x,c)=>{
    const b=x+basket()
    p.box(b-94,609,188,82,c,white,28)
    p.text('♥',b,650,40,'#45212c')
    const t=shot[i]===null?0:(s.t-shot[i])/.92
    const x0=x-245+245*t,y=554-352*4*t*(1-t)+43*t
    p.line(x0,y+28,x0-18,y+66,'#89c18e',7)
    for(let j=0;j<3;j++)p.text('✿',x0+27*(j-1),y-(j%2)*18,55,j%2?gold:c)
    p.line(x,566,x,605,white,4)
    p.text('↑',x,535,38,white)
  })
}
function shower(s){
  const lane=[1,1], drops=seq(37,j=>({x:rand(3),time:j*.96+2,heart:rand(3)===0}))
  s.press=(i,n)=>lane[i]=n
  s.tick=()=>drops.forEach(d=>{
    if(!d.done&&s.t>=d.time){
      d.done=true
      both(i=>s.add(i,(d.x===lane[i])!==d.heart?2:-1))
    }
  })
  s.view=p=>both((i,x,c)=>{
    seq(3,j=>p.box(x-303+j*212,200,182,505,panel,'#413e54'))
    for(const d of drops){
      const dy=d.time-s.t
      if(dy>=0&&dy<=1.85)p.text(d.heart?'♥':'●',x+(d.x-1)*212,572-dy*182,59,d.heart?gold:'#a9ddff')
    }
    p.text('☂',x+(lane[i]-1)*212,621,117,c)
  })
}
function hockey(s){
  let y=[445,445],x=800,b=445,vx=480,vy=210
  s.press=(i,n)=>y[i]=limit(y[i]+(n?68:-68),280,610)
  s.tick=dt=>{
    x+=vx*dt;b+=vy*dt
    if(b<223||b>667){vy*=-1;b=limit(b,223,667)}
    if(x<167||x>1433){
      const side=Number(x>800)
      if(Math.abs(b-y[side])<=103){
        vx=-Math.sign(vx)*Math.min(880,Math.abs(vx)+28)
        vy=(b-y[side])*4.8
        x=side?1432:168
        s.sound(300,.09)
      }else{
        s.add(1-side)
        if(s.points[1-side]===5)s.finish()
        x=800;b=445;vx=side?480:-480;vy=pick([175,-240,280])
      }
    }
  }
  s.view=p=>{
    p.box(80,201,1440,488,panel,'#777288',50)
    p.line(800,201,800,689,'#716683',3)
    p.dot(800,445,115,null,'#716683',3)
    both((i,_,c)=>p.box(i?1451:126,y[i]-86,23,172,c))
    p.dot(x,b,21,null,gold,8)
  }
}
function pearls(s){
  const a=both(()=>seq(3,(_,j)=>j))
  function next(i,k){
    a[i][k]={ok:rand(5)<3,until:s.t+1+Math.random()*1.8}
  }
  both(i=>seq(3,j=>next(i,j)))
  s.press=(i,k)=>{
    const obj=a[i][k]
    if(obj.off)return
    s.add(i,obj.ok?1:-1)
    obj.off=true
  }
  s.tick=()=>both(i=>a[i].forEach((d,j)=>{if(s.t>=d.until)next(i,j)}))
  s.view=p=>both((i,x,c)=>a[i].forEach((d,j)=>{
    const cx=x+(j-1)*202,cy=303+(d.until-s.t)*101
    p.text(j+1,cx,680,35,c)
    if(d.off)return
    p.dot(cx,cy,81,c+'19',c,3)
    p.dot(cx-30,cy-43,12,white)
    if(d.ok)p.dot(cx,cy,35,white,gold)
  }))
}
export default [engines,candles,harmony,accent,flight,stack,toss,shower,hockey,pearls]
