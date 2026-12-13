// Self-contained guest, no library, no user account · Gordey_ap01
const q=s=>document.querySelector(s)
const names=['ПЕРСИКИ','МЯТА'],colors=['#ff9b83','#5beed7']
const keyName='lume:'+location.pathname
let id,ws,mode='',team=-1,snap={},volume=0,stop,epoch=0,waiting=false,live=false,retries=0,wake
try{id=sessionStorage.getItem(keyName)}catch{}
if(!id){
  id=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('')
  try{sessionStorage.setItem(keyName,id)}catch{}
}
function note(v){q('#note').textContent=v}
function emit(v){if(ws?.readyState===1)ws.send(JSON.stringify(v))}
function release(){
  epoch++;stop?.();stop=null;volume=0
  wake?.release().catch(()=>{});wake=null
}
function reset(){
  release();mode='';waiting=false;team=-1;snap={}
  q('#intro').hidden=false;q('#play').hidden=true
  q('#mic').disabled=q('#key').disabled=!live
  document.body.style.removeProperty('--accent')
  note('')
}
function paint(){
  const s=snap
  if(waiting){
    q('#intro').hidden=true;q('#play').hidden=true
    note('Заезд уже начался. Смотрите на экран. Участвовать можно в следующем заезде.');return
  }
  if(!mode||team===-1)return
  q('#intro').hidden=true;q('#play').hidden=false
  const over=s.stage==='end'
  document.body.style.setProperty('--accent',colors[team])
  q('#team').textContent='Вы за команду «'+names[team]+'»'
  const finish=over?(s.points[0]===s.points[1]?'Ничья!':s.points[team]>s.points[1-team]?'Вы выиграли!':'Победила '+(team?'команда «Персики»':'«Мята»')):''
  q('#action').textContent=!live?'Возвращаемся…':s.paused?'Пауза':({lobby:'Готово!',count:s.seconds,race:mode==='tap'?'Нажимай!':['','У-у-у!','О-о-о!','Ура!'][s.round],rest:'Вдох',end:finish})[s.stage]||'Готово!'
  q('#score').textContent=over?s.points.join(' : '):s.stage==='race'?'Заезд '+s.round+' / 3  ·  '+s.seconds+' с':s.stage==='rest'?'Передышка · '+s.seconds:'Смотрите на экран'
  q('#gas').hidden=mode!=='tap'||over
  q('#meter').hidden=over
  q('#signal').textContent=over?'Раунд окончен. Микрофон выключен.':mode==='tap'?'Нажимай несколько раз подряд в момент заезда.':'Говори или напевай рядом с телефоном. Можно негромко.'
  q('#switch').hidden=over||mode==='tap'
  if(over&&stop)release()
}
function connect(){
  if(!/^\/j\/[0-9a-f]{32}$/.test(location.pathname)){note('Откройте пульт по QR на экране ведущего.');return}
  ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+location.pathname.replace('/j/','/s/'))
  ws.onopen=()=>emit({join:id})
  ws.onmessage=e=>{
    const d=JSON.parse(e.data)
    if(d.joined){
      live=true;retries=0;waiting=d.wait;team=d.team
      if(mode&&!waiting)emit({mode})
      q('#mic').disabled=q('#key').disabled=false
      q('#status').textContent='В зале';note('')
    }
    if(d.reset)reset()
    if(d.wait){waiting=true;release()}
    if(d.mode)team=d.team
    if(d.stage)snap=d
    paint()
  }
  ws.onclose=e=>{
    live=false;q('#status').textContent='Связь прервалась'
    q('#mic').disabled=q('#key').disabled=true
    if(++retries>5||[4002,4003].includes(e.code)){
      release();q('#play').hidden=true;q('#intro').hidden=true
      note('Комната закрыта или мест нет. Проверьте связь и QR на экране.');q('#retry').hidden=false;return
    }
    paint();setTimeout(connect,900*retries)
  }
}
function ready(kind){
  mode=kind;emit({mode})
  const n=epoch
  navigator.wakeLock?.request('screen').then(lock=>{if(n===epoch)wake=lock;else lock.release()}).catch(()=>{})
  paint()
}
async function mic(){
  if(!navigator.mediaDevices?.getUserMedia){note('Для микрофона откройте ссылку в Safari или Chrome по HTTPS. Можно играть кнопкой.');return}
  release()
  const n=epoch
  let ctx,stream,interval
  const clean=()=>{clearInterval(interval);stream?.getTracks().forEach(t=>t.stop());if(ctx&&ctx.state!=='closed')ctx.close().catch(()=>{})}
  stop=clean
  q('#mic').disabled=true;note('Разрешите микрофон. Секунду тишины…')
  try{
    ctx=new AudioContext()
    const access=navigator.mediaDevices.getUserMedia({audio:{autoGainControl:false,noiseSuppression:false,echoCancellation:false}})
    await ctx.resume();stream=await access
    if(n!==epoch){clean();return}
    const input=ctx.createMediaStreamSource(stream),scope=ctx.createAnalyser()
    input.connect(scope);scope.fftSize=2048
    const values=new Float32Array(scope.fftSize)
    let noise=0,steps=0
    interval=setInterval(()=>{
      scope.getFloatTimeDomainData(values)
      const rms=Math.sqrt(values.reduce((sum,v)=>sum+v*v,0)/values.length)
      if(steps<12){
        noise+=rms/12;steps++
        if(steps===12){note('');ready('mic')}
        return
      }
      const val=Math.max(0,(rms-noise*1.35)/Math.max(noise*4,.08))
      volume=Math.min(1,Math.sqrt(val))
    },90)
    stream.getAudioTracks()[0].onended=()=>{if(epoch===n)tap('Микрофон недоступен. Теперь вы играете кнопкой.')}
  }catch{
    clean()
    if(n===epoch){note('Микрофон недоступен. Разрешите его в браузере или играйте кнопкой.');q('#mic').disabled=false}
  }
}
function tap(v=''){release();note(v);ready('tap')}
q('#key').onclick=q('#switch').onclick=()=>tap()
q('#mic').onclick=mic;q('#retry').onclick=()=>location.reload()
q('#gas').onpointerdown=()=>{volume=1}
q('#gas').onclick=()=>{volume=1}
setInterval(()=>{
  if(!mode||waiting||snap.stage==='end')return
  const value=Math.round(volume*100)
  q('#meter div').style.transform='scaleX('+volume+')'
  emit(value)
  if(mode==='tap')volume=Math.max(0,volume-.26)
},100)
window.onpagehide=()=>{release();ws?.close()}
window.onpageshow=e=>{if(e.persisted)location.reload()}
connect()
