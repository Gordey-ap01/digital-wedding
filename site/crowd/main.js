import QR from '../games/vendor/qr.mjs'
import {Race,teams,result} from './rules.js'
import {studio,paper,ink,mint,lemon,rose,clamp,sin,cos} from './art.js'
import {program} from './program.js'
const q=s=>document.querySelector(s)
const video=q('#film'),watch=q('#watch')
const where='https://gordey-ap01.github.io/digital-wedding/'
const local=location.hostname==='127.0.0.1'&&location.port==='49381'
async function full(node){
  if(node.requestFullscreen)await node.requestFullscreen().catch(()=>{})
  else node.webkitEnterFullscreen?.()
}
q('#cinema').onclick=()=>{video.play();if(!external||external.closed)full(video)}
watch.onclick=()=>video.play()
video.onplay=()=>{watch.hidden=true;video.controls=true}
video.onended=()=>{watch.hidden=false;video.controls=false}
const screen=q('#screen'),g=screen.getContext('2d',{alpha:false})
const {text,box,oval,line,club,goose,limo,confetti,heart,spark}=studio(g)
const live=q('#live'),help=q('#guide'),mode=q('#mode')
let poster,external,canvas,ws,state,connected=false,inviting=false,retry
let trial=new Race(),started=false,stamp=0,prev='',sfx
const colors=['#ff947b',mint]
function options(){
  q('#main').hidden=location.hash==='#race'
  q('#race').hidden=!q('#main').hidden
  if(q('#main').hidden){video.pause();scrollTo(0,0)}
  if(location.hash==='#main')scrollTo(0,0)
}
window.onhashchange=options
options()
q('#desk').hidden=!local;q('#demo').hidden=local;q('#install').hidden=local
q('#contacts').hidden=!local
q('#large').onclick=()=>full(screen)
function tone(f,secs=.16,offset=0){
  if(!sfx||sfx.state!=='running')return
  const o=sfx.createOscillator(),v=sfx.createGain(),now=sfx.currentTime+offset
  o.frequency.value=f;v.gain.setValueAtTime(.12,now);v.gain.exponentialRampToValueAtTime(.0001,now+secs)
  o.connect(v);v.connect(sfx.destination);o.start(now);o.stop(now+secs)
}
function audio(){
  try{sfx??=new AudioContext();sfx.resume()}catch{}
}
function updateButtons(){
  live.disabled=!connected||inviting
  live.textContent=!connected?'Подключаемся…':inviting?'Открываем зал…':!poster?'Подключить зал':state?.stage==='lobby'?'Старт':state?.stage==='end'?'Ещё раз':state?.paused?'Продолжить':'Пауза'
  if(poster&&state?.stage==='lobby'&&!state.count.every(Boolean)){live.disabled=true;live.textContent='Ждём обе команды'}
  q('#abort').hidden=!poster||state?.stage==='lobby'
  q('#close').hidden=!poster&&!inviting
  if(state)mode.textContent='В комнате '+state.online+'   ·   Микрофоны '+state.mic.join(' / ')+'   ·   Подают сигнал '+state.talk.join(' / ')
}
function server(){
  ws=new WebSocket('ws://'+location.host+'/control')
  ws.onopen=()=>{connected=true;updateButtons()}
  ws.onmessage=e=>{
    const d=JSON.parse(e.data)
    if(d.stage)state=d
    if('link' in d){
      poster=null
      inviting=!d.link&&/Открываем|Проверяем/.test(d.guide)
      help.textContent=d.guide||'Игра считает среднее по каждому цвету. По одному телефону на желающего.'
      q('#url').hidden=!d.link
      if(d.link){
        q('#url').href=d.link
        const qr=QR(0,'M');qr.addData(d.link);qr.make()
        const image=new Image()
        image.onload=()=>{poster=image;updateButtons()}
        image.src=qr.createDataURL(10,40)
      }
    }
    updateButtons()
  }
  ws.onclose=()=>{
    connected=false;poster=null;state=null;updateButtons()
    help.textContent='Сервер остановлен. Откройте START-SHOW.cmd.'
    retry=setTimeout(server,2500)
  }
}
if(local)server()
else mode.textContent='ДЕМОНСТРАЦИЯ   /   БЕЗ ГОСТЕЙ'
live.onclick=()=>{
  if(!connected)return
  audio()
  if(!poster){ws.send('link');return}
  ws.send(state.stage==='lobby'?'go':state.stage==='end'?'reset':'pause')
}
q('#abort').onclick=()=>ws?.send('reset')
q('#close').onclick=()=>ws?.send('close')
q('#simulate').onclick=()=>{
  audio()
  trial.start(performance.now());started=true;q('#simulate').textContent='Начать заново'
}
q('#mirror').onclick=q('#external').onclick=()=>{
  if(external&&!external.closed){external.focus();return}
  external=window.open('','_blank','popup,width=1120,height=660')
  if(!external){help.textContent='Разрешите всплывающее окно в браузере ведущего.';return}
  const doc=external.document
  doc.title='Гонка · Gordey_ap01'
  doc.body.style.cssText='background:black;display:grid;place-items:center;margin:0;height:100dvh;overflow:hidden'
  const out=doc.createElement('canvas')
  out.width=1600;out.height=900;out.style.cssText='width:min(100vw,177.7777778vh);height:auto;cursor:none'
  doc.body.append(out)
  canvas=out.getContext('2d')
  const standby=studio(canvas)
  standby.club(0)
  standby.text('LUMÉ',800,402,161,lemon)
  standby.text('Gordey_ap01',800,573,38,paper)
  external.ondblclick=()=>doc.fullscreenElement?doc.exitFullscreen():full(doc.documentElement)
}
window.onpagehide=()=>{if(external&&!external.closed)external.close()}
function podium(s,t){
  const [a,b]=s.points,win=Number(b>a),draw=a===b
  confetti(t,124)
  text(draw?'ПОРОВНУ':'ПОБЕДА!',800,148,72,paper)
  text(result(s.points),800,291,123,draw?lemon:colors[win],1400,ink)
  if(draw)heart(800,488,100,lemon)
  else limo(800,503,2.1,0,t*4,colors[win])
  text(teams[0]+'   '+a+'     /     '+b+'   '+teams[1],800,708,58,paper,1455,ink)
}
function stage(s,t){
  club(t,s?.stage==='end'?3:0)
  text('LUMÉ    /    Gordey_ap01',246,851,20,paper,428)
  text(!local?'ДЕМОНСТРАЦИЯ':'МОТОРЫ ЛЮБВИ',1362,851,22,lemon,395)
  if(!s||s.stage==='lobby'){
    if(poster){
      g.imageSmoothingEnabled=false;g.drawImage(poster,881,104,638,638);g.imageSmoothingEnabled=true
      text('ЗАВЕДИ',442,153,95,paper,750,ink)
      text('ВЕСЬ ЗАЛ!',442,268,98,lemon,773,ink)
      text('1. Открой камеру и наведи на QR',442,395,37,paper,745)
      text('2. Включи микрофон',442,461,39,paper,710)
      text('3. Запомни свой цвет',442,528,39,paper,690)
      colors.forEach((c,i)=>{
        const x=232+395*i
        limo(x,658,1.05,0,t,c)
        text(teams[i]+'  '+s.count[i],x,768,38,c,365,ink)
      })
    }else{
      text('МОТОРЫ',800,160,103,paper)
      text('ЛЮБВИ',800,284,124,lemon,1270,ink)
      for(let i=0;i<2;i++){
        const x=406+i*790
        goose(x,534,.64,t,'wave',.36)
        limo(x,626,1.84,0,t,colors[i])
      }
      text(local?'ПРИГОТОВЬТЕ ТЕЛЕФОНЫ':'ДЕМО    /    ДВЕ КОМАНДЫ',800,782,38,paper,1100)
    }
  }else if(s.stage==='end')podium(s,t)
  else{
    const msg=s.stage==='count'?'ПРИГОТОВЬТЕСЬ':s.stage==='rest'?'ПЕРЕДЫШКА':['','У-У-У!','О-О-О!','УРА!'][s.round]
    text(s.paused?'ПАУЗА':msg,793,118,99,lemon,1093,ink)
    oval(1453,122,77,77,lemon,ink,8)
    text(s.seconds,1453,127,81,ink)
    text(s.round?s.round+' / 3':'СТАРТ',128,122,45,paper,198)
    colors.forEach((c,i)=>{
      const y=375+284*i
      box(65,y-120,1470,238,32,'#16142ce6',c,4)
      text(teams[i],269,y-67,39,c,368)
      text(s.points[i]+' М',1358,y-68,44,paper,290)
      box(506,y-81,663,22,11,'#ffffff2c')
      const w=s.power[i]*6.63
      if(w>1)box(506,y-81,w,22,11,c)
      line([[99,y+82],[1496,y+82]],'#c5b9ef',4)
      for(let j=0;j<9;j++)for(let k=0;k<2;k++)box(1445+17*k,y-49+j*17,17,17,0,(j+k)%2?paper:ink)
      const x=223+s.points[i]*1.126
      if(s.power[i]&&!s.paused)for(let k=0;k<11;k++){
        const u=(t*2+k*.31)%1,z=x-110-u*300
        if(z>92)spark(z,y+37+u*(k-5)*8,6+10*(1-u),k%2?lemon:c,t*2)
      }
      limo(x,y+21,1,0,s.points[i]*.12,c)
    })
  }
}
function draw(now){
  requestAnimationFrame(draw)
  if(q('#race').hidden&&(!external||external.closed)||now-stamp<30)return
  stamp=now
  if(q('#race').hidden){
    if(q('#curtain').open)canvas.drawImage(q('#curtain canvas'),0,0)
    else if(video.readyState>=2&&video.currentTime>0)canvas.drawImage(video,0,0,1600,900)
    return
  }
  if(!local){
    const t=now/1000
    if(started)trial.advance(now,[.67+.26*sin(t*2.9),.61+.28*cos(t*2.1)])
    state=trial.snapshot()
  }
  const cue=state?.stage+String(state?.stage==='count'?state.seconds:'')
  if(cue!==prev){
    prev=cue
    if(state?.stage==='count')tone(445)
    if(state?.stage==='race')tone(889,.32)
    if(state?.stage==='end')[392,494,587,784].forEach((v,i)=>tone(v,.57,i*.18))
  }
  stage(state,now/1000)
  if(canvas&&external&&!external.closed)canvas.drawImage(screen,0,0)
}
requestAnimationFrame(draw)
program(q,full,audio,tone)
