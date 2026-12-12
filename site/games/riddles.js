import {both,seq,rand,pick,limit,mix,phrases,questionnaire,options,marks,neighbor,gold,white,dim,panel,C} from './tools.js'

function anagrams(s){
  const words=['КОЛЬЦО','УЛЫБКА','СВЕЧИ','НЕВЕСТА','ЖЕНИХ','КАРЕТА','ДРУЗЬЯ','ТАНЕЦ','БУКЕТ','ФАТА','ПИСЬМО','СЕМЬЯ','ЗАМОК','ЗВЕЗДА','РУЧЕЙ','ПОДАРОК']
  phrases(s,mix(words),10,z=>{
    const letters=mix(z.item)
    if(letters.join('')===z.item)letters.push(letters.shift())
    const v=[[],[]]
    s.keys=both(()=>[...letters,'Сброс'])
    s.press=(i,n)=>{
      if(z.lock)return
      if(n===letters.length){v[i]=[];return}
      if(v[i].includes(n))return
      v[i].push(n)
      if(v[i].map(j=>letters[j]).join('')===z.item){s.add(i);z.close(1.7)}
    }
    s.view=p=>{
      p.text(z.lock?z.item:letters.join('  '),800,291,80,gold)
      both((i,x,c)=>{
        p.text(v[i].map(j=>letters[j]).join(' ')||'· · ·',x,487,58,c,665)
        p.text(v[i].length===letters.length&&v[i].map(j=>letters[j]).join('')!==z.item?'Сбросьте и попробуйте снова':letters.map((v2,k)=>v[i].includes(k)?'·':v2).join('   '),x,606,30,dim,670)
      })
    }
  })
}
function clues(s){
  const deck=[
    ['🌙 🍯',['Осенний бал','Лунный свет','Медовый месяц','Сладкий стол'],2],
    ['🔑 ❤️',['Связка ключей','Ключ к сердцу','Тайное письмо','Ценный подарок'],1],
    ['☔ 💃 🕺',['Танец под дождём','Вместе в кино','Вечер дома','Пикник в парке'],0],
    ['⭐ ✋',['Новый год','Дай пять','Гадание','Достать звезду'],3],
    ['✉️ 🕊️',['Птица счастья','Голубиная почта','Тёплый ветер','Бумажный кораблик'],1],
    ['🔔 💍',['Гости приехали','Последний звонок','Свадебный звон','Железная дорога'],2],
    ['📖 💞',['Любовная история','Семейный ужин','Красная книга','Читальный зал'],0],
    ['🍎 👁️',['Вкусный десерт','Фруктовый сад','Яблочный сок','Беречь как зеницу ока'],3]
  ]
  questionnaire(s,mix(deck).map(([v,a,k])=>['Какое выражение загадано?',a,k,a[k],v]),5)
}
function chain(s){
  const bank='АРКА АНАНАС АТЛАС АПРЕЛЬ БУКЕТ БАНТ БУСЫ ВЕТЕР ВЕСНА ГОРЫ ГРОМ ДОМ ДРУГ ДАТА ЕЛЬ ЖЕМЧУГ ЗАЛ ЗИМА ИСКРА ИМЯ КОФЕ КОТ КАРТА ЛЕТО ЛУНА МЕЧТА МИР МАЯК НОЧЬ НЕБО ОБЛАКО ОКНО ОСТРОВ ПАРА ПОДАРОК РЕКА РОМАН РОЗА САД СОЛНЦЕ СЮРПРИЗ ТАНЕЦ ТОРТ ТЕПЛО УТРО УЗОР ФОНАРЬ ХОР ЦВЕТОК ЧАЙ ШАР ЯХТА ЯБЛОКО'.split(' ')
  const pool=bank.filter(w=>bank.some(k=>k[0]===w.at(-1)))
  const data=both(()=>({word:'БУКЕТ',run:0}))
  function assign(i){
    const ref=data[i].word.at(-1),correct=pick(pool.filter(v=>v[0]===ref))
    if(!correct){data[i].word='ПАРА';return assign(i)}
    s.keys[i]=mix([correct,...mix(pool.filter(v=>v[0]!==ref)).slice(0,2)])
  }
  both(assign)
  s.press=(i,n)=>{
    const a=data[i],word=s.keys[i][n]
    if(word[0]===a.word.at(-1)){a.run++;a.word=word}
    else {a.run=0;a.word=pick(['САД','АРКА','ВЕТЕР'])}
    s.points[i]=Math.max(s.points[i],a.run)
    assign(i)
  }
  s.view=p=>both((i,x,c)=>{
    p.text('Серия · '+data[i].run,x,216,32,c)
    p.text(data[i].word,x,319,56,gold)
    s.keys[i].forEach((w,j)=>{
      p.box(x-264,396+j*99,528,80,panel)
      p.text(w,x,436+j*99,34)
    })
  })
}
function odd(s){
  const data=[
    ['Роза Пион Лилия Корица','Корица — пряность, остальные цветы'],
    ['Танго Вальс Румба Валторна','Валторна — музыкальный инструмент'],
    ['Январь Июль Июнь Пятница','Пятница — день недели'],
    ['Байкал Ладога Балхаш Амур','Амур — река, остальные озёра'],
    ['Серебро Золото Платина Алмаз','Алмаз — минерал, остальные металлы'],
    ['Малина Клубника Вишня Тюльпан','Тюльпан не используют в ягодном варенье'],
    ['Токио Париж Рим Венеция','Венеция не столица страны'],
    ['Лента Фата Шляпа Ваза','Ваза не головной убор и не украшение волос'],
    ['Сова Ласточка Голубь Стрекоза','Стрекоза — насекомое'],
    ['Дождь Снег Град Облако','Облако не осадки']
  ]
  questionnaire(s,mix(data).map(([row,ex])=>{
    const a=row.split(' '),items=mix(a)
    return ['Что здесь лишнее?',items,items.indexOf(a[3]),ex]
  }),4.2)
}
function search(s){
  const path=[0,1,2,3,7,6,5,4,8,9,10,11,15,14,13,12]
  phrases(s,mix(['КОЛЬЦО','РАДУГА','ПОДАРОК','НЕВЕСТА','БУКЕТ','ТЕПЛО','СЕМЬЯ','ЖЕНИХ','ДРУЖБА','МУЗЫКА','СВЕЧА']),9,z=>{
    const order=Math.random()>.5?path.slice():path.slice().reverse()
    const offset=rand(17-z.item.length),a=seq(16,()=>pick('АПВОРЛМЕКС'))
    const route=order.slice(offset,offset+z.item.length)
    route.forEach((v,k)=>a[v]=z.item[k])
    const selected=[[],[]]
    s.keys=both(()=>a.map((v,k)=>k+1+' '+v))
    s.press=(i,n)=>{
      if(z.lock)return
      const cells=selected[i]
      if(cells.includes(n)||cells.length&&!seq(4,d=>neighbor(cells.at(-1),d,4)).includes(n)||a[n]!==z.item[cells.length]){selected[i]=[];return}
      cells.push(n)
      if(cells.length===z.item.length){s.add(i);z.close(1.5)}
    }
    s.view=p=>{
      p.text(z.item,800,208,49,gold)
      both((i,x,c)=>p.grid(x,487,462,4,a,j=>(z.lock?route:selected[i]).includes(j)?c:panel,j=>(z.lock?route:selected[i]).includes(j)?'#261831':white))
    }
  })
}
function count(s){
  phrases(s,seq(7,()=>4+rand(10)),5.6,z=>{
    const board=mix(seq(24,k=>k<z.item?'♥':pick(['✿','☀','◆','✧'])))
    const v=[8,8],done=[false,false]
    s.press=(i,n)=>{
      if(z.lock||done[i]||z.age<2.1)return
      if(n===2)done[i]=true
      else v[i]=limit(v[i]+(n?1:-1),0,24)
      if(done.every(Boolean))z.timeout()
    }
    z.timeout=()=>{
      both(i=>{if(done[i])s.add(i,Math.max(0,2-Math.abs(v[i]-z.item)))})
      z.close(2)
    }
    z.step=()=>both(i=>s.hint[i]=z.age<2.1?'Смотрите на экран':(done[i]?'Принято · ':'Ваш ответ · ')+v[i])
    s.view=p=>{
      p.text(z.lock?'Правильно · '+z.item:z.age<2.1?'Считайте сердца':'Сколько их было?',800,209,46,gold)
      if(z.age<2.1||z.lock)board.forEach((v,j)=>p.text(v,300+j%6*200,297+Math.floor(j/6)*92,63,C[j%2]))
      else p.text('♥',800,432,185,gold)
      both((i,x,c)=>p.text((done[i]?'✓ ':'')+v[i],x,676,48,c))
    }
  })
}
function shell(s){
  phrases(s,seq(8,()=>rand(3)),6,z=>{
    const pairs=seq(5,()=>mix(seq(3)).slice(0,2))
    let order=[0,1,2],step=0,chosen=[-1,-1]
    z.step=()=>{
      while(step<5&&z.age>=1+(step+1)*.52){
        const [a,b]=pairs[step++]
        ;[order[a],order[b]]=[order[b],order[a]]
      }
    }
    z.timeout=()=>{both(i=>{if(order[chosen[i]]===z.item)s.add(i)});z.close(1.1)}
    s.press=(i,n)=>{
      if(z.lock||step<5||chosen[i]>=0)return
      chosen[i]=n
      if(!chosen.includes(-1))z.timeout()
    }
    s.view=p=>{
      p.text(z.lock?'Вот оно!':step===5?'Где кольцо?':'Следите за шкатулкой',800,224,45,gold)
      const u=limit((z.age-1)/.52-step,0,1)
      order.forEach((v,k)=>{
        const pair=pairs[step]||[]
        let x=370+k*430,y=450
        if(pair.includes(k)){
          x+=430*(pair[1-pair.indexOf(k)]-k)*(.5-.5*Math.cos(Math.PI*u))
          y+=Math.sin(Math.PI*u)*(pair[0]===k?-128:128)
        }
        p.box(x-140,y-68,280,152,'#75445c',gold,24)
        p.box(x-155,y-90,310,48,'#995573',gold,16)
        p.box(x-20,y-90,40,173,gold)
        if((z.age<1||z.lock)&&v===z.item){p.dot(x,y,59,'#1b1421');p.dot(x,y,32,null,gold,10)}
        p.text(k+1,370+k*430,672,39,dim)
      })
    }
  })
}
function contrast(s){
  let a,b,d,blocked=[0,0]
  function next(){
    a=seq(9,()=>pick(marks.slice(0,8)));d=rand(9)
    b=a.slice();b[d]=pick(marks.slice(0,8).filter(v=>v!==a[d]))
  }
  next()
  s.press=(i,n)=>{
    if(s.t<blocked[i])return
    if(n===d){s.add(i);next();blocked=both(()=>s.t+.35)}
    else blocked[i]=s.t+1
  }
  s.view=p=>both((i,x,c)=>{
    p.grid(x,444,488,3,i?b:a,()=>panel,()=>gold)
    p.text(s.t<blocked[i]?'Пауза':'Нумерация 1 – 9',x,723,25,c)
  })
}
function picture(s){
  let buzzer=-1,remain=0,level=0,refused=-1
  s.keys=both(()=>['Знаю!'])
  s.press=(i,n)=>{
    if(s.t>=s.duration-3)return
    if(buzzer<0){
      if(i===refused)return
      buzzer=i;remain=8;s.keys[i]=['Верно','Мимо']
    }else if(i===buzzer){
      if(n===0){s.add(i,Math.max(1,10-level));s.finish('Снимок раскрыт');return}
      refused=i;buzzer=-1;s.keys=both(()=>['Знаю!'])
    }
  }
  s.tick=dt=>{
    if(buzzer>=0){
      remain-=dt
      if(remain<=0)s.press(buzzer,1)
    }else level=Math.min(10,Math.floor(s.t/4))
    if(s.t>=s.duration-3){level=10;buzzer=-1;s.keys=[[],[]];s.endText='Время вышло'}
  }
  s.view=p=>{
    p.pixel(330,185,940,470,[6,9,12,16,24,30,45,65,90,140,940][level])
    p.text(s.t>=s.duration-3?'Время вышло':buzzer<0?'Узнали? Нажмите «Знаю!»':s.labels[buzzer]+' отвечает · '+Math.ceil(remain)+' с',800,712,36,buzzer<0?gold:C[buzzer])
  }
}
function missing(s){
  phrases(s,seq(8),6,z=>{
    const tray=mix(marks).slice(0,8),ans=rand(8),remaining=mix(tray.filter((_,k)=>k!==ans))
    const list=mix([tray[ans],...remaining.slice(0,3)]),k=list.indexOf(tray[ans])
    const guess=[-1,-1]
    s.keys=both(()=>list)
    s.press=(i,n)=>{
      if(z.lock||z.age<3||guess[i]!==-1)return
      guess[i]=n
      if(!guess.includes(-1))z.timeout()
    }
    z.timeout=()=>{both(i=>{if(guess[i]===k)s.add(i)});z.close(1.7)}
    s.view=p=>{
      p.text(z.age<3?'Запомните восемь предметов':'Какой предмет исчез?',800,221,43)
      const row=z.age<3?tray:remaining
      row.forEach((v,j)=>p.text(v,800+(j-(row.length-1)/2)*158,345,76,gold))
      if(z.age>=3)options(p,list,z.lock?k:-1,z.lock?guess:[],500)
    }
  })
}
export default [anagrams,clues,chain,odd,search,count,shell,contrast,picture,missing]
