import {guest} from './connection.js'
import {controls,microphone,sketch} from './input.js'
const $=s=>document.querySelector(s)
let send,side=-1,snap,stopMic,timer,failed=false,voiceTab=null,request=0
const retry=$('#retry')
function lost(message='Связь прервалась. Проверьте Wi-Fi или запросите новый QR.'){
  failed=true
  clearTimeout(timer)
  $('#network').textContent=message
  $('#device').hidden=$('#choose').hidden=true
  retry.hidden=false
  silence()
}
function silence(){
  request++
  stopMic?.()
  stopMic=null
  if(voiceTab&&!voiceTab.closed)voiceTab.close()
  voiceTab=null
  $('#listen').textContent='Включить микрофон'
  $('meter').value=0
}
function action(n,v){
  if(!failed&&snap?.status==='run')send({n,v,id:snap.id,round:snap.round})
}
function receive(s){
  if(failed||!s?.labels)return
  clearTimeout(timer)
  if(s.round!==snap?.round||s.status==='end'||s.status==='idle')silence()
  snap=s
  side=s.side
  $('#network').textContent='В зале · '+({idle:'Выбираем игру',run:'Идёт игра',ready:'Скоро начало',pause:'Пауза',end:'Финал',join:'Подключение'}[s.status]||'')
  $('#gameName').textContent=s.title
  $('#action').textContent=s.rule
  $('#choose').hidden=side!==-1
  $('#device').hidden=side===-1
  if(side===-1){
    document.querySelectorAll('#choose button').forEach((b,i)=>{
      b.textContent=s.labels[i]
      b.onclick=()=>send({side:i})
    })
    return
  }
  document.body.style.setProperty('--team',side?'#72dfdc':'#ffa88b')
  $('#side').textContent=s.labels[side]
  $('#points').textContent=s.score
  $('#secret').textContent=s.hint
  $('#mic').hidden=!s.mic
  $('#drawing').hidden=!s.draw||s.status!=='run'
  controls($('#buttons'),s.keys,n=>action(n))
  document.querySelectorAll('#buttons button').forEach(b=>b.disabled=s.status!=='run')
  $('#switch').hidden=s.status==='run'
}
$('#switch').onclick=()=>{silence();send({side:-1})}
sketch($('#drawing'),v=>action('draw',v))
retry.onclick=()=>location.reload()
window.addEventListener('pagehide',silence)
function volume(level,calibrating){
  $('meter').value=level
  $('#levelInfo').textContent=calibrating?'Секунда тишины для настройки':'Передаётся только уровень громкости'
  if(!calibrating)action('mic',level)
}
$('#listen').onclick=async()=>{
  if(stopMic||voiceTab&&!voiceTab.closed){silence();return}
  if(!isSecureContext){
    voiceTab=window.open('https://gordey-ap01.github.io/digital-wedding/mic.html#'+encodeURIComponent(location.origin),'_blank')
    $('#levelInfo').textContent=voiceTab?'Включите микрофон в защищённом окне. Оба окна должны оставаться открытыми.':'Открытие окна заблокировано. Используйте кнопки.'
    return
  }
  const token=++request
  $('#listen').disabled=true
  try{
    const stop=await microphone(volume)
    if(token!==request){stop();return}
    stopMic=stop;$('#listen').textContent='Выключить микрофон'
  }catch(e){$('#levelInfo').textContent=e.message}
  finally{$('#listen').disabled=false}
}
window.addEventListener('message',e=>{
  if(e.source!==voiceTab||e.origin!=='https://gordey-ap01.github.io'||!Number.isFinite(e.data?.volume))return
  volume(e.data.volume,false)
  if(snap)voiceTab.postMessage({title:snap.title,side:snap.labels[side],status:$('#network').textContent,score:snap.score},e.origin)
})
timer=setTimeout(()=>lost(),16000)
try{
  send=await guest({open:()=>send({side:-1}),data:receive,fail:()=>lost()})
}catch(e){lost(e.message)}
