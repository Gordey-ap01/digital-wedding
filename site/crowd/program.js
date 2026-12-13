import {studio,ink,lemon,mint,paper,rose,clamp,sin,cos,tau} from './art.js'
import {shows} from './shows.js'

export function program(q,full,audio,tone){
  const scene=q('#curtain'),screen=q('#curtain canvas'),start=q('#start')
  const g=screen.getContext('2d',{alpha:false})
  const {text,box,oval,line,club,goose,spark,confetti,heart}=studio(g)
  const id=n=>String(n).padStart(2,'0')
  let index=0,genre=0,game,play=false,sec=0,last=0,beat=-1,ready=false
  const tabs=shows.map(({group},i)=>{
    const b=document.createElement('button')
    b.onclick=()=>select(i)
    b.textContent=group
    q('#tabs').append(b)
    return b
  })
  function select(n){
    tabs.forEach((v,j)=>v.className=n===j?'':'ghost')
    q('#shows').replaceChildren(...shows[n].items.map((item,k)=>{
      const b=document.createElement('button'),num=3+n*6+k
      b.innerHTML=`<b>${id(num)} &nbsp; / &nbsp; 30 с &nbsp; ▶</b><strong>${item.title}</strong><span>${item.intro}</span>`
      b.onclick=()=>{
        q('#film').pause()
        index=num;genre=n;game=item;beat=-1;sec=0;ready=false
        start.textContent='Пуск'
        q('#intro').textContent=game.intro
        scene.showModal()
        frame(performance.now())
      }
      return b
    }))
  }
  select(0)
  function change(){
    if(!scene.open)return
    audio()
    if(sec>=30){sec=0;beat=-1}
    ready=true
    play=!play
    start.textContent=play?'Пауза':'Продолжить'
    last=performance.now()
  }
  function finish(){play=false;start.textContent='Повторить'}
  scene.onclose=()=>{play=false}
  start.onclick=change
  q('#exit').onclick=()=>scene.close()
  q('#big').onclick=()=>full(screen)
  window.addEventListener('keydown',e=>{
    if(!scene.open||e.repeat||e.code!=='Space')return
    e.preventDefault();change()
  })
  document.addEventListener('visibilitychange',()=>{
    if(play&&document.hidden){play=false;start.textContent='Продолжить'}
  })
  screen.onclick=change
  const patterns=[[1,1,1,1],[1,1,0,1],[1,0,1,0],[0,0,1,1],[1,1,0,0],[1,1,1,1]]
  function label(msg,x,y,c=lemon,w=740){
    box(x-w/2,y-51,w,102,22,c,ink,5)
    text(msg,x,y,49,ink,w-56)
  }
  function headline(msg,y=375,c=paper,x=800,w=1450){
    const words=msg.split(' ')
    if(msg.length>16&&words.length>1){
      let a=words.slice(0,1).join(' '),j=1
      while(j<words.length-1&&a.length<msg.length*.44)a+=' '+words[j++]
      text(a,x,y-63,105,c,w,ink)
      text(words.slice(j).join(' '),x,y+63,105,c,w,ink)
    }else text(msg,x,y,111,c,w,ink)
  }
  function frame(now){
    if(!scene.open)return
    requestAnimationFrame(frame)
    if(play){
      sec+=Math.min(.23,(now-last)/1000)
      if(sec>=30)finish()
    }
    last=now
    const t=sec,b=Math.floor(t*2),phase=t*2-b
    const n=Math.max(0,Math.min(5,Math.floor((t-3)/4))),u=t-3-n*4
    const v=game.cues[n],jump=Math.max(0,cos(t*tau))
    const negative=[false,true,false,true,true,true][n]
    const color=genre===6?(negative?rose:mint):n%2?mint:lemon
    club(t,genre===6?(negative?1:2):(genre+n)%4)
    if(play&&beat!==b){
      beat=b
      const step=b-6
      const note=[261.63,329.63,392,493.88,523.25,659.25,587.33,493.88][(b+genre+index)%8]
      if(step<0){if(b%2===0)tone(440,.36)}
      else if(step<48){
        const hit=genre!==3||patterns[n][step%4]
        if(hit){
          tone(note,.23)
          tone(step%4?164.81:98,.42)
          if(step%8===0)tone(784,.4,.06)
        }
        if(genre===2&&step%8===5){tone(1250,.09);tone(950,.1,.09)}
      }else if(step===48)[392,494,587,784].forEach((a,i)=>tone(a,.72,i*.18))
    }
    text('LUMÉ    /    Gordey_ap01',233,848,21,paper,372)
    text(id(index)+'     /     '+shows[genre].group.toUpperCase(),1326,848,21,paper,440)
    if(!ready||t<3){
      headline(game.title.toUpperCase(),291,lemon)
      text(shows[genre].help,800,522,44,paper,1430)
      if(ready)label(String(Math.ceil(3-t)),800,675,mint,166)
      else text('ПОКАЖИТЕ, ЧТО ГОТОВЫ!',800,680,43,mint)
      return
    }
    if(t>=27){
      confetti(t)
      headline(['ТЕПЕРЬ ВСЕ СВОИ!','ОБА КРЫЛА В СБОРЕ!','СНЯТО!','РИТМ ЕСТЬ!','СВЕРИМСЯ С ПАРОЙ!','ДОКАТИЛОСЬ!','ВЫ ЧУДЕСНЫ!','БРАВО, ЗАЛ!'][genre],321,lemon)
      heart(800,595,111+9*jump,rose)
      return
    }
    text(game.title.toUpperCase(),800,85,42,paper,1200)
    if(genre===0){
      headline(v.toUpperCase(),398,lemon,573,1043)
      label(['МАШЕМ','ДАЙ ПЯТЬ','ЗДОРОВАЕМСЯ','ПОКАЖИТЕ БЕЗ СЛОВ','ПРОГНОЗ РУКАМИ','УЛЫБКА ИЛИ ХЛОПОК'][index-3],570,647,mint,910)
      goose(1304,508,1.02,t,'wave',jump)
    }else if(genre===1){
      const team=n<4?n%2:2
      for(let j=0;j<2;j++){
        const c=j?mint:rose
        if(team===j||team===2)box(j?1492:0,175,108,503,24,c)
        label(j?'ПРАВО':'ЛЕВО',j?1140:460,215,team===j||team===2?c:'#938eaf',434)
      }
      headline(v.toUpperCase(),458,lemon,800,1290)
      text(team===2?'ТЕПЕРЬ ВСЕ!':team?'ПРАВАЯ СТОРОНА':'ЛЕВАЯ СТОРОНА',800,674,40)
    }else if(genre===2){
      const snap=u>=2.5
      box(65,147,1470,568,27,null,snap?lemon:paper,snap?14:4)
      headline(v.toUpperCase(),357,paper,800,1360)
      label(snap?'СНЯТО!':String(Math.ceil(2.5-u)),800,586,snap?lemon:mint,453)
      if(snap)for(let k=0;k<8;k++)spark(147+k*184,177+(k%2)*501,34+14*jump,lemon,t)
    }else if(genre===3){
      headline(v.toUpperCase(),319,lemon)
      for(let k=0;k<4;k++){
        const active=Math.floor(u*2)%4===k,on=patterns[n][k]
        oval(353+k*298,596,active?94:73,active?94:73,on?active?lemon:mint:ink,active?paper:'#afa5db',5)
        text(on?k+1:'–',353+k*298,596,60,on?ink:paper)
      }
    }else if(genre===4){
      const [a,c]=v.split('~')
      const who=index===29
      if(who)headline(a+' '+c,363,lemon)
      for(let j=0;j<2;j++){
        const x=427+j*746
        if(!who)text(j?c:a,x,363,81,j?mint:lemon,683)
        label((j+1)+(who?(j?' · ЗА ВТОРОГО':' · ЗА ПЕРВОГО'):(j?' · ДВЕ ЛАДОНИ':' · ЛАДОНЬ')),x,567,j?mint:lemon,682)
      }
      text(u>2.65?'ОТВЕТ ПАРЫ':'ГОЛОСУЕТ ЗАЛ',800,690,36)
    }else if(genre===5){
      headline(v.toUpperCase(),291,lemon)
      for(let k=0;k<3;k++){
        const current=Math.min(2,Math.floor(u*.8))
        const on=n===5||(n%2?2-current:current)===k
        const x=324+476*k
        box(x-209,464,418,196,35,on?lemon:'#161233',on?paper:'#a046ed')
        text(['ЛЕВО','ЦЕНТР','ПРАВО'][k],x,564,on?54:39,on?ink:paper,373)
      }
    }else if(genre===6){
      const [cue,answer]=v.split('~')
      label(negative?'НАОБОРОТ':'ПОВТОРИ',800,233,color)
      headline(cue.toUpperCase(),456)
      text(u>2.6?'ОТВЕТ    /    '+(negative?answer:cue):'?',800,651,55,color,1400)
    }else{
      headline(v.toUpperCase(),341,lemon)
      for(let k=0;k<36;k++){
        const r=15+68*Math.abs(sin(k*1.35+t*6))*jump
        box(171+k*36,574-r,20,r*2,9,k%3?mint:rose)
      }
      text('ОЗВУЧИВАЕМ ВСЕ ВМЕСТЕ',800,701,40)
    }
    for(let i=0;i<6;i++)box(68+i*247,772,235,12,6,n===i?lemon:n>i?mint:'#5d5680')
    if(!play){box(0,0,1600,900,0,'#100d2090');label('ПАУЗА',800,450)}
  }
}
