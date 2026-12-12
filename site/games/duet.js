import {both,seq,rand,pick,limit,mix,phrases,questionnaire,options,notes,gold,white,dim,panel,C,lines} from './tools.js'

function echo(s){
  let tune,starts,playing,done,now
  function newTune(length){
    tune=seq(length,()=>rand(4));starts=s.t;done=[0,0];playing=-1;now=-1
  }
  newTune(3)
  s.tick=()=>{
    const k=(s.t-starts)/.69
    if(Math.floor(k)>playing&&k<tune.length){
      playing=Math.floor(k);s.sound(notes[tune[playing]],.44)
    }
    now=k<tune.length&&k%1<.76?tune[Math.floor(k)]:-1
  }
  s.press=(i,n)=>{
    if(s.t-starts<tune.length*.69)return
    s.sound(notes[n],.25)
    done[i]=n===tune[done[i]]?done[i]+1:0
    if(done[i]===tune.length){s.add(i,tune.length);newTune(Math.min(7,tune.length+1))}
  }
  s.view=p=>{
    const listen=s.t-starts<tune.length*.69
    p.text(listen?'Слушайте':'Сыграйте по памяти',800,223,56,gold)
    seq(4,j=>{
      const x=385+j*277
      p.box(x-124,315,248,255,j===now?gold:white,null,23)
      p.text(s.keys[0][j],x,508,44,'#241625')
      if(j<3)p.box(x+104,315,62,132,'#151326',null,7)
    })
    both((i,x,c)=>p.text(done[i]+' / '+tune.length,x,665,40,c))
  }
}
function pitch(s){
  phrases(s,seq(9,()=>[pick(notes),rand(3)]),3.7,z=>{
    const [f,ans]=z.item
    let stage=0,chosen=[-1,-1]
    z.step=()=>{
      if(!stage&&z.age>.2){stage=1;s.sound(f,.42)}
      if(stage===1&&z.age>.9){stage=2;s.sound(f*[.75,1,1.33][ans],.5)}
    }
    s.press=(i,n)=>{
      if(stage!==2||z.lock||chosen[i]!==-1)return
      chosen[i]=n
      if(chosen.every(v=>v!==-1))z.timeout()
    }
    z.timeout=()=>{
      z.close(1.48)
      both(i=>{if(chosen[i]===ans)s.add(i)})
    }
    s.view=p=>{
      p.text('Вторая нота',800,206,39,dim)
      p.text(z.lock?s.keys[0][ans]:stage<2?'♪':'♪   ♫',800,351,100,gold)
      options(p,s.keys[0],z.lock?ans:-1,z.lock?chosen:[],573)
    }
  })
}
function drums(s){
  let phase=0,cycle=0,bpm=82,beat=-1
  const last=[-1,-1]
  s.tick=dt=>{
    phase+=dt*bpm/60
    if(phase>=8){phase-=8;cycle++;bpm=[82,112,92,125][cycle%4]}
    const b=Math.floor(phase)
    if(beat!==b&&b<4)s.sound(b?391:620,.12)
    beat=b
  }
  s.press=i=>{
    const k=cycle*8+Math.round(phase)
    if(last[i]===k)return
    last[i]=k
    const err=Math.abs(Math.round(phase)-phase)
    if(err<.22)s.add(i,phase<3.65?1:3)
  }
  s.view=p=>{
    p.text(bpm+'   BPM',800,239,62,gold)
    p.text(phase<4?'Вместе с метрономом':'А теперь самостоятельно',800,333,37)
    seq(8,j=>{
      const hit=phase<4&&j===beat
      p.dot(240+j*160,494,hit?67:55,hit?gold:panel,dim,2)
      p.text(j<4?j+1:'?',240+j*160,494,39,hit?'#221524':white)
    })
    p.text('Базовый удар +1     ·     Без подсказки +3',800,661,31,dim)
  }
}
function pairTune(s){
  const melody=[0,1,2,1,0,2,3,2,1,3,2,0]
  const beats=seq(36,k=>({team:[0,1,0,0,1,0,1,1][k%8],at:k*1.14+2.6,n:melody[k%melody.length]}))
  s.press=i=>{
    const b=beats.find(b=>b.team===i&&!b.hit&&Math.abs(b.at-s.t)<.35)
    if(!b)return
    b.hit=true;s.add(i);s.sound(notes[b.n],.35)
    if(s.points[0]+s.points[1]>=18)s.finish('Дуэт состоялся!')
  }
  s.tick=()=>{s.endText='Вместе сыграно '+(s.points[0]+s.points[1])+' из 18 нот'}
  s.view=p=>{
    p.text('Дуэт  ·  '+(s.points[0]+s.points[1])+' / 18',800,206,43,gold)
    both((i,x,c)=>{
      p.box(115,292+i*187,1370,140,panel)
      p.line(372,292+i*187,372,431+i*187,c,7)
      p.text(s.labels[i],218,361+i*187,26,c,172)
    })
    beats.forEach(b=>{
      const x=372+(b.at-s.t)*267
      if(x>=284&&x<=1423)p.text(b.hit?'✓':'♪',x,361+b.team*187,75,b.hit?gold:C[b.team])
    })
    p.text('Сыграйте, когда нота коснётся линии',800,697,32)
  }
}
function lotto(s){
  let deck,draw,card,used,start,last,called
  function setup(){
    deck=mix(seq(9));card=both(()=>mix(seq(9)));used=both(()=>[])
    s.keys=card.map(a=>a.map(v=>String(v+1)))
    start=s.t;last=-1;draw=-1;called=[]
  }
  setup()
  s.tick=()=>{
    const k=Math.floor((s.t-start)/2.05)
    if(k>8){setup();return}
    if(k!==last){
      last=k;draw=deck[k];called.push(draw)
      s.sound(220*Math.pow(2,draw/8),.54)
    }
  }
  s.press=(i,n)=>{
    if(!called.includes(card[i][n])||used[i].includes(n))return
    used[i].push(n)
    if(lines.some(l=>l.every(k=>used[i].includes(k)))){s.add(i);setup()}
  }
  s.view=p=>{
    p.text('♪   '+(draw+1),800,230,75,gold)
    both((i,x,c)=>p.grid(x,476,425,3,card[i].map(v=>v+1),k=>used[i].includes(k)?c:panel,k=>used[i].includes(k)?'#231e30':white))
    p.text('Прозвучали  '+called.map(k=>k+1).join('   '),800,733,27,dim)
  }
}
function hidden(s,deck,period,render,settle,wait=2.8){
  phrases(s,deck,period,z=>{
    const a=[null,null]
    s.hint=['','']
    z.timeout=()=>{
      z.close(wait)
      z.result=a.includes(null)?'Не успели оба':settle(a,z)
      s.hint=['','']
    }
    z.commit=(i,n)=>{
      if(a[i]!==null||z.lock)return
      a[i]=n;s.hint[i]='Ответ принят'
      if(!a.includes(null))z.timeout()
    }
    s.press=(i,n)=>z.commit(i,n)
    s.view=p=>{
      p.text('РАУНД  '+(z.round+1)+' / '+deck.length,800,195,26,gold)
      render(p,z,a)
      both((i,x,c)=>p.text(z.lock?(a[i]===null?'—':z.format?.(a[i],i)??s.keys[i][a[i]]):a[i]===null?'· · ·':'✓ Ответ принят',x,533,48,c,650))
      p.text(z.result||'Выбор откроется после двух ответов',800,677,32,z.lock?gold:dim,1460)
    }
    z.answers=a
    s.prepare?.(z)
  })
}
function shoe(s){
  const prompts=['Кто первым написал сообщение?','Кто проспит утренний самолёт?','Кто готовит завтрак по выходным?','Кто всегда помнит даты?','Кто предложит переезд к морю?','Кто потянет всех на танцпол?','Кто оставляет последнюю конфету?','Кто первым скажет «мир»?']
  s.keys=both(()=>s.labels.slice())
  hidden(s,prompts,6.6,(p,z)=>p.text(z.item,800,348,57,white,1460),(a,z)=>{
    const ok=a[0]===a[1]
    if(ok)both(i=>s.add(i))
    s.endText='Совпадений · '+s.points[0]+' из 8'
    return ok?'Вы совпали!':'У каждого своя версия'
  })
}
function trivia(s){
  questionnaire(s,s.config.facts.map(([q,a,k])=>[q,a,k,'Верно · '+a[k]]),10)
}
function trip(s){
  const rounds=['Сафари на рассвете','Прогулка на яхте','Неделя в горах','Выходные в Париже','Тихий остров']
  s.prepare=z=>{
    const v=[rand(5)*10,60+rand(5)*10]
    z.format=n=>n+' жетонов'
    const hint=i=>'Ваш выбор · '+v[i]
    s.hint=both(hint)
    s.press=(i,n)=>{
      if(z.lock||z.answers[i]!==null)return
      if(n===2)z.commit(i,v[i])
      else {v[i]=limit(v[i]+(n?10:-10),0,100);s.hint[i]=hint(i)}
    }
  }
  hidden(s,rounds,10,(p,z)=>{
    p.text(z.item,800,300,51)
    p.text(s.labels[0]+' · приключения     +     '+s.labels[1]+' · отдых',800,396,34,dim,1420)
  },a=>{
    const diff=Math.abs(100-a[0]-a[1])
    const score=Math.max(0,5-diff/10)
    both(i=>s.add(i,score))
    s.endText='Общий маршрут · '+s.points[0]+' из 25'
    return 'Сумма '+(a[0]+a[1])+' · '+(diff?'+'+score:'идеально! +5')
  })
}
function gifts(s){
  hidden(s,seq(7),6,(p,z)=>{
    p.text('✉      ✉',800,312,87,gold)
    p.text('Поделиться подарком или оставить себе?',800,414,39)
  },a=>{
    const inc=both(i=>a[0]===a[1]?a[0]?1:3:a[i]?4:0)
    both(i=>s.add(i,inc[i]))
    return inc.map((v,i)=>s.labels[i]+' +'+v).join('    ·    ')
  })
}
function symbols(s){
  const puzzles=[
    ['Маяк','Шкатулка','Снег','Поцелуй','☀ ☾ ❄ ♥'],
    ['Букет','Гитара','Дождь','Любовь','✿ ♪ ☂ ♥'],
    ['Дорога','Ночь','Полдень','Мечта','➜ ☾ ☀ ✧'],
    ['Кофе','Салют','Танец','Отпуск','☕ ✧ ♪ ✈'],
    ['Корона','Зима','Весна','Письмо','♛ ❄ ✿ ✉'],
    ['Солнце','Путешествие','Кольцо','Осень','☀ ✈ ◯ ☂']
  ]
  phrases(s,mix(puzzles),10,z=>{
    const from=z.round%2,to=1-from,words=mix(z.item.slice(0,4)),answer=rand(4)
    const icons=mix(z.item[4].split(' '))
    let sign='…',guess=-1
    s.hint[from]='Передайте слово «'+words[answer]+'»';s.hint[to]='Ждите подсказку'
    s.keys[from]=icons;s.keys[to]=words
    s.press=(i,n)=>{
      if(z.lock)return
      if(i===from&&sign==='…'){
        sign=icons[n];s.hint[to]='Символ · '+sign;s.hint[from]='Подсказка отправлена'
      }else if(i===to&&sign!=='…'){
        guess=n
        if(guess===answer)both(j=>s.add(j))
        z.timeout()
      }
    }
    z.timeout=()=>{z.close(2.8);s.endText='Разгадано · '+s.points[0]+' из 6';s.hint=['','']}
    s.view=p=>{
      p.text(s.labels[from]+' даёт знак   →   '+s.labels[to]+' угадывает',800,209,38)
      p.text(sign,800,335,105,gold)
      options(p,words,z.lock?answer:-1,z.lock?[guess]:[])
      p.text(z.lock?'Секрет · '+words[answer]:'Одно слово, один символ',800,701,34,dim)
    }
  })
}
export default [echo,pitch,drums,pairTune,lotto,shoe,trivia,trip,gifts,symbols]
