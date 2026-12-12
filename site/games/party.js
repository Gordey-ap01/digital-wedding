import {both,seq,rand,pick,limit,mix,phrases,options,gold,white,dim,panel,C,lines} from './tools.js'

function floor(s){
  const init=()=>({lo:1,hi:99,v:50,msg:'Какой этаж?'})
  let a=both(init),secret=1+rand(99)
  s.press=(i,n)=>{
    const d=a[i]
    if(n===4){
      if(secret===d.v){
        s.add(i);s.sound(770,.27);a=both(init);secret=1+rand(99)
      }else if(d.v<secret){d.lo=d.v+1;d.msg='Выше ↑';d.v=d.lo}
      else {d.hi=d.v-1;d.msg='Ниже ↓';d.v=d.hi}
    }else d.v=limit(d.v+[-10,-1,1,10][n],d.lo,d.hi)
  }
  s.tick=()=>both(i=>s.hint[i]=a[i].v+' · '+a[i].msg)
  s.view=p=>both((i,x,c)=>{
    const d=a[i]
    p.text('ОТ '+d.lo+' ДО '+d.hi,x,240,32,c)
    p.box(x-200,305,400,252,panel,c,30)
    p.text(d.v,x,433,158,c)
    p.text(d.msg,x,646,42)
  })
}
function row(s){
  let a=Array(16).fill(-1),turn=0,win=[],until=0,start=0
  s.press=(i,n)=>{
    if(i!==turn||a[n]!==-1||until)return
    a[n]=i
    for(const [dx,dy] of [[1,0],[0,1],[1,1],[-1,1]]){
      for(let j=0;j<16;j++){
        const end=j%4+2*dx
        if(end<0||end>3||Math.floor(j/4)+2*dy>3)continue
        const l=seq(3,k=>j+k*(4*dy+dx))
        if(l.every(v=>a[v]===i)){win=l;until=s.t+1.6;s.add(i);return}
      }
    }
    turn=1-turn
    if(!a.includes(-1))until=s.t+1.6
  }
  s.tick=()=>{
    if(until&&s.t>=until){start=1-start;turn=start;a.fill(-1);win=[];until=0}
  }
  s.view=p=>{
    p.text(until?(win.length?'Есть линия!':'Ровно'):'Ход · '+s.labels[turn],800,186,37,C[turn])
    p.grid(800,479,496,4,a.map((v,k)=>v<0?k+1:v?'✿':'♥'),k=>win.includes(k)?gold:C[a[k]]||panel,k=>a[k]<0?dim:'#2c2334')
  }
}
function vault(s){
  let answer,guess,log
  const init=()=>{answer=mix(seq(4)).slice(0,3);guess=[[],[]];log=[[],[]]}
  init()
  s.press=(i,n)=>{
    const a=guess[i]
    if(n===4){a.pop();return}
    if(a.includes(n))return
    a.push(n)
    if(a.length===3){
      const hit=a.filter((v,k)=>v===answer[k]).length
      const part=a.filter(v=>answer.includes(v)).length-hit
      if(hit===3){s.add(i);init();s.sound(820,.2)}
      else {log[i].unshift({v:a.map(k=>k+1).join('   '),hit,part});guess[i]=[]}
    }
  }
  s.view=p=>both((i,x,c)=>{
    p.text(guess[i].map(n=>n+1).join('   ')+'   _'.repeat(3-guess[i].length),x,231,51,c)
    log[i].slice(0,5).forEach(({v,hit,part},k)=>{
      const y=330+k*74
      p.box(x-258,y-31,516,63,panel)
      p.text(v,x-102,y,33)
      seq(3,j=>p.dot(x+58+j*48,y,12,j<hit?gold:j<hit+part?white:'#514755'))
    })
    p.text('Золото · точно     Белый · не на месте',x,707,26,dim)
  })
}
function last(s){
  let left=17,total=17,turn=0,pause=0,round=0
  s.press=(i,n)=>{
    if(pause||turn!==i||n+1>left)return
    left-=n+1
    if(left===0){pause=s.t+2;s.add(i)}
    else turn=1-turn
  }
  s.tick=()=>{
    if(pause&&s.t>=pause){
      pause=0;turn=++round%2;total=left=12+rand(11)
    }
  }
  s.view=p=>{
    p.text((pause?'Звезда · ':'Ход · ')+s.labels[turn],800,187,39,C[turn])
    seq(total,j=>{
      const a=j*Math.PI*2/total
      p.dot(800+316*Math.cos(a),466+211*Math.sin(a),26,j<left?gold:panel)
    })
    p.text(left,800,467,137,white)
  }
}
function bank(s){
  const pile=[0,0],info=['Достаньте жемчуг','Достаньте жемчуг'],cool=[0,0]
  s.press=(i,k)=>{
    if(s.t<cool[i])return
    cool[i]=s.t+.35
    if(k){
      if(!pile[i])return
      s.add(i,pile[i]);info[i]='В копилку +'+pile[i];pile[i]=0
    }else{
      const amount=pick([0,2,3,4,5,10])
      pile[i]=amount?pile[i]+amount:0;info[i]=amount?'Улов +'+amount:'Волна!'
    }
  }
  s.view=p=>both((i,x,c)=>{
    p.text(info[i],x,236,36,c)
    p.dot(x,450,143,c+'33',c,4)
    p.text(pile[i],x,450,108,gold)
    p.text('На руках',x,662,32,dim)
  })
}
function acts(s,draw){
  let team=-1,card,paths=[],owner=null,lock=0
  const words=mix((draw?'Первый танец|Кольца|Кораблик|Букет|Чемодан|Зонт|Салют|Сердце|Бабочка|Поезд|Маяк|Луна|Подарок|Каравай|Мост|Лебедь|Бокал|Гитара|Лимузин|Мороженое':'Опоздать на поезд|Бросать букет|Впервые увидеть море|Ловить такси|Раскрыть зонт на ветру|Испечь пирог|Позировать фотографу|Забыть текст песни|Вести оркестр|Надевать тесные туфли|Учиться вальсу|Украшать торт|Нести спящего кота|Вручить подарок|Искать кольцо в карманах|Заказать кофе жестами|Залетела бабочка|Надуть шарик|Провожать закат|Приручить пылесос').split('|'))
  let index=0
  function next(){
    card=words[index++%words.length];paths=[];owner=null
    s.hint=['Ждите своей очереди','Ждите своей очереди'];s.hint[team]='Секрет · '+card
    s.artist=draw?team:-1
    lock=s.t+.4
  }
  s.tick=()=>{
    const now=Number(s.t>=s.duration/2)
    if(now!==team){team=now;next()}
  }
  s.tick()
  s.press=(i,n)=>{
    if(i!==team||s.t<lock)return
    if(!n)s.add(i)
    next()
  }
  if(draw)s.pen=(i,[x,y,down],client)=>{
    if(i!==team||paths.length>3000||owner&&client!==owner&&client!=='host')return
    if(!owner)owner=client
    paths.push([x,y,down])
  }
  s.view=p=>{
    p.text('Ход · '+s.labels[team]+'    /    '+Math.ceil((team+1)*s.duration/2-s.t)+' с',800,192,34,C[team])
    if(draw){
      p.box(244,239,1112,480,'#ffefe0',null,14)
      paths.forEach(([x,y,d],k)=>{
        const prev=paths[k-1]
        if(prev&&d)p.line(257+1086*prev[0],250+456*prev[1],257+1086*x,250+456*y,'#492538',8)
      })
    }else{
      p.text('Угадайте сцену',800,355,85,gold,1320,true)
      p.text('•    •    •',800,493,67,C[team])
      p.text('Ни единого слова!',800,599,40)
    }
  }
}
function toast(s){
  const words=[mix(['маяк','чайник','компас','полёт','сюрприз','альбом']),mix(['сияние','шёпот','вальс','уют','смех','пикник']),mix(['вместе','тепло','искренне','навсегда','радостно','спонтанно'])]
  const used=both(()=>[]),active=()=>Number(s.t>=s.duration/2)
  s.tick=()=>{s.keys=both(i=>words.map(a=>a[i]))}
  s.tick()
  s.press=(i,n)=>{
    if(i!==active()||used[i].includes(n))return
    used[i].push(n);s.add(i,used[i].length===3?2:1)
  }
  s.view=p=>{
    const i=active()
    p.text('Тост · '+s.labels[i]+'    /    '+Math.ceil((i+1)*s.duration/2-s.t)+' с',800,259,40,C[i])
    words.forEach((v,k)=>{
      const x=315+485*k
      p.box(x-222,362,444,175,used[i].includes(k)?C[i]:panel)
      p.text(v[i],x,450,51,used[i].includes(k)?'#241d2a':white,392,true)
      if(used[i].includes(k))p.text('✓',x,623,56,C[i])
    })
  }
}
function hunt(s){
  const cards=both(()=>mix(['Бант','Две улыбки','Рука в руке','Букет','Галстук','Три цвета','Отражение','Десерт','Свеча']))
  const taken=both(()=>[])
  s.keys=cards
  s.press=(i,n)=>{
    if(taken[i].includes(n))return
    taken[i].push(n);s.add(i)
    if(lines.some(l=>l.every(v=>taken[i].includes(v)))){s.add(i,10);s.finish('Собрана линия!')}
  }
  s.view=p=>both((i,x,c)=>cards[i].forEach((v,n)=>{
    const a=x-223+n%3*223,y=285+Math.floor(n/3)*164,on=taken[i].includes(n)
    p.box(a-105,y-76,210,152,on?c:panel)
    p.text(on?'✓':n+1,a,y-29,29,on?'#2d2130':gold)
    p.text(v,a,y+21,28,on?'#2d2130':white,186)
  }))
}
function story(s){
  s.story=[]
  const chapters=[
    ['Начало','Однажды на рассвете','В последнюю ночь лета','В день первого снега'],
    ['Место','у старого маяка','на крыше большого города','в тишине зимнего сада'],
    ['Встреча','они нашли карту сокровищ','они встретили рыжего кота','они услышали свою песню'],
    ['Решение','и отправились за мечтой.','и открыли маленькое кафе.','и устроили бал для друзей.'],
    ['Финал','Так начался их лучший год.','А дальше — целая жизнь!','Остальное расскажут дети.']
  ]
  phrases(s,chapters,14,z=>{
    const votes=new Map(),count=[0,0,0],words=z.item.slice(1)
    s.keys=both(()=>words)
    s.press=(i,n,client)=>{
      const key=client==='host'?'host'+i:client
      if(z.lock||votes.has(key))return
      votes.set(key,n);count[n]++;s.add(i)
    }
    const leading=()=>[...votes.values()].find(n=>count[n]===Math.max(...count))??0
    z.timeout=()=>{
      s.story.push(words[leading()])
      s.endText=s.story.join(' ');z.close(2.5)
    }
    s.advance=()=>{if(!z.lock)z.timeout()}
    s.view=p=>{
      p.text('ГЛАВА '+(z.round+1)+'   /   '+z.item[0],800,204,36,gold)
      p.text(s.story.slice(z.lock?-2:-1)[0]||'Два сердца, один фильм',800,286,49,white,1450,true)
      words.forEach((v,j)=>{
        const y=406+102*j,win=z.lock&&j===leading()
        p.box(200,y-42,1200,83,win?'#604633':panel,win?gold:null)
        p.text(v,766,y,35,white,966)
        p.text(count[j],1320,y,38,gold)
      })
      p.text('Голосов · '+votes.size,800,707,28,dim)
    }
  })
}
export default [floor,row,vault,last,bank,s=>acts(s,false),s=>acts(s,true),toast,hunt,story]
