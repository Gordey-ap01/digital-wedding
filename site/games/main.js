import {$,$$,svg,save,pad} from '../common.js'
import {games,genres} from './list.js'
import glyphs from './glyphs.js'
import {pick,C,both} from './tools.js'
import {facts,session} from './engine.js'
import {painter} from './paint.js'
import {controls,sketch,microphone} from './input.js'
import {room} from './room.js'
import {floorCamera} from './camera.js'

const canvas=$('.stageBox canvas'),p=painter(canvas)
const library=$('#library'),studio=$('#studio'),toggle=$('#toggle')
let genre='Все',filtered=[],favorites=[],playlist=[],selected=0
let s=null,state='idle',serial=0,audio=null,track,screen,ctx,lastTime=0,lastPaint=0
let labels=['Персик','Мята'],questions=facts,records=[],portrait=null,working=false,tally=null
try{favorites=JSON.parse(localStorage.getItem('lume-games')||'[]').filter(Number.isInteger)}catch{favorites=[]}
const sets={dinner:[18,25,26,27,28,30,31,32,34,36,37,38,39,40,41,43,48,50],couple:[1,2,3,7,9,13,20,24,26,28,29,30,47,50],loud:[1,2,4,5,8,11,14,23,46,48]}
const tones=[['#6a2330','#df623e'],['#332660','#b659bc'],['#163b53','#249f9d'],['#3b3c70','#618fed'],['#632656','#ec629c'],['#693b4d','#d5a064'],['#33404c','#479755'],['#37485b','#9077d6'],['#1b4964','#4092bb'],['#642f57','#b67851']]
const favorite=id=>favorites.includes(id)?'♥':'♡'
function changeFav(id){
  favorites=favorites.includes(id)?favorites.filter(n=>n!==id):[...favorites,id]
  try{localStorage.setItem('lume-games',JSON.stringify(favorites))}catch{}
  $('#fave').textContent=favorite(id);catalog()
}
function icon(name){
  const paths=glyphs[name].map(([tag,attr])=>`<${tag} ${Object.entries(attr).map(([k,v])=>k+'="'+v+'"').join(' ')}/>`)
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths.join('')}</svg>`
}
function catalog(){
  const set=$('#set').value,q=$('#query').value.toLowerCase().trim()
  filtered=games.filter(g=>(genre==='Все'||genre===g.genre)&&
    (set==='all'||(set==='fav'&&favorites.includes(g.id))||(set==='joint'&&g.joint)||sets[set]?.includes(g.id))&&
    [g.id,g.genre,g.title,g.rule,g.tip].join(' ').toLowerCase().includes(q))
  $('#found').textContent='Найдено · '+filtered.length+' из 50'
  $('#random').disabled=!filtered.length
  $('#cards').innerHTML=filtered.map(g=>{
    const i=g.id-1,[tone,mist]=tones[(i*3+Math.floor(i/5))%10]
    return `<article class="card" data-game="${g.id}" style="--angle:${i*19+34}deg;--tone:${tone};--mist:${mist}">
    <a href="#game-${g.id}"><div class="art"><b>${pad(g.id)}</b>${icon(g.icon)}<i style="left:19%;top:61%">✦</i><i style="right:22%;bottom:64%">✧</i></div>
    <div class="copy"><small>${g.genre} · ${g.time} с</small><h3>${g.title}</h3><p>${g.rule}</p>
    <div class="row"><span>${g.joint?'Вместе':g.judge?'С ведущим':'Две стороны'}</span>${svg('arrow')}</div></div></a>
    <button class="favorite" aria-label="Избранное · ${g.title}" aria-pressed="${favorites.includes(g.id)}">${favorite(g.id)}</button></article>`
  }).join('')||'<p>Нет подходящих игр. Измените поиск или программу.</p>'
}
$('#tags').innerHTML=['Все',...genres].map((t,i)=>`<button class="${i?'':'active'}">${t}</button>`).join('')
$('#tags').onclick=e=>{
  if(!e.target.matches('button'))return
  genre=e.target.textContent
  $$('#tags button').forEach(n=>n.classList.toggle('active',n===e.target));catalog()
}
$('#query').oninput=catalog
$('#set').onchange=catalog
$('#cards').onclick=e=>{
  const id=Number(e.target.closest('.card')?.dataset.game)
  if(e.target.closest('.favorite'))changeFav(id)
  else if(id)playlist=filtered.map(g=>g.id)
}
$('#fave').onclick=()=>changeFav(s.id)
$('#random').onclick=()=>{playlist=filtered.map(g=>g.id);location.hash='game-'+pick(filtered).id}
catalog()

function notice(text){$('.notice').textContent=text}
function sound(freq,len){
  if(!audio||!$('#sound').checked||state!=='run')return
  const osc=audio.createOscillator(),gain=audio.createGain(),now=audio.currentTime
  osc.frequency.value=freq
  gain.gain.setValueAtTime(.0001,now)
  gain.gain.exponentialRampToValueAtTime(.13,now+.017)
  gain.gain.exponentialRampToValueAtTime(.0001,now+len+.095)
  osc.connect(gain);gain.connect(audio.destination)
  osc.start();osc.stop(now+len+.1)
}
function handle(i,n,id='host',value){
  if(state!=='run'||!s)return
  s.input(i,n,id,value)
  if(s.final)end()
}
const net=room(()=>({s,state,serial,labels}),handle,qr=>{
  if(!qr){
    p.qr=null
    if(state==='join')change('pause')
    return
  }
  if(!s){location.hash='game-1';openGame(1)}
  if(s.final)openGame(s.id)
  p.qr=qr
  change('join')
  if(!screen||screen.closed)external()
})
const stopCam=floorCamera(()=>s,handle)
function silence(){
  working=false
  track?.();track=null
  $('#meter').value=0;$('#audioStatus').textContent=''
}
async function listen(i){
  silence()
  const sessionId=Symbol()
  working=sessionId
  $('#audioStatus').textContent='Запрашиваем разрешение…'
  try{
    const stop=await microphone((v,cal)=>{
      $('#meter').value=v
      $('#audioStatus').textContent=cal?'Секунда тишины':'Слушает · '+labels[i]
      if(!cal)handle(i,'mic','host',v)
    })
    if(working!==sessionId)stop()
    else track=stop
  }catch(e){$('#audioStatus').textContent=e.message}
}
$('#m0').onclick=()=>listen(0)
$('#m1').onclick=()=>listen(1)
$('#mute').onclick=silence

function summary(){
  const wins=both(i=>records.filter(r=>!r.joint&&r.points[i]>r.points[1-i]).length)
  $('#standings').textContent='Победы сторон · '+wins.join(' : ')+'   /   Всего игр · '+records.length
  $('#history').replaceChildren(...records.slice().reverse().map(r=>{
    const row=document.createElement('p');row.textContent=r.title+' · '+r.points.join(' : ')+' · '+r.result
    return row
  }))
  $('#export').disabled=!records.length
  $('#totals').disabled=!records.length
}
function hideTotals(){
  tally=null
  $('#totals').textContent='Итоги на проектор'
}
$('#totals').onclick=()=>{
  if(tally){hideTotals();return}
  if(!records.length)return
  if(state==='run')change('pause')
  tally={names:labels.slice(),wins:both(i=>records.filter(r=>!r.joint&&r.points[i]>r.points[1-i]).length),
    count:records.length,last:records.at(-1),joint:records.filter(r=>r.joint).length}
  $('#totals').textContent='Вернуться к игре'
}
$('#export').onclick=()=>save('LUME-игры.txt',['LUMÉ · Gordey_ap01',$('#standings').textContent,...records.map(r=>r.title+'\n'+r.names[0]+' '+r.points[0]+' : '+r.points[1]+' '+r.names[1]+'\n'+r.result)].join('\n\n'))
$('#resetScores').onclick=()=>{hideTotals();records=[];summary()}
summary()

function end(){
  if(!s||state==='end')return
  s.finish()
  if(s.id===50&&!s.story.length)s.endText='История прервана'
  records.push({title:s.game.title,names:s.labels.slice(),points:s.points.slice(),result:s.winner(),joint:s.game.joint})
  summary();silence();stopCam();change('end')
}
function change(next){
  hideTotals()
  state=next
  lastTime=performance.now()
  toggle.textContent=({run:'Пауза',pause:'Продолжить',join:'К игре',ready:'Начать игру',end:'Сыграть ещё'})[state]||'Начать'
  $('#finish').disabled=!['run','pause'].includes(state)
  sync()
  net.update()
}
function start(){
  if(!s)return
  if(state==='end'){openGame(s.id);return}
  if(state==='join'){change(s.t?'pause':'ready');return}
  if(state==='run'){change('pause');return}
  try{audio??=new AudioContext();audio.resume()}catch{notice('Звук недоступен. Используйте визуальные подсказки.')}
  change('run')
}
toggle.onclick=start
$('#finish').onclick=end
$('#clear').onclick=()=>openGame(s.id)
$('#advance').onclick=()=>{if(state==='run')s.advance?.()}

const photo=new Image()
photo.src='assets/grandprix.webp'
photo.dataset.cover='yes'
function loadPicture(){
  if(portrait){p.photo=portrait;return}
  const image=new Image()
  image.src='assets/'+pick(['dance','welcome','presidium','screen','mosaic'])+'.webp'
  p.photo=s.id===39?image:photo
}
$('#photo').onchange=async e=>{
  const file=e.target.files[0]
  if(!file)return
  const url=URL.createObjectURL(file),img=new Image()
  img.src=url
  try{
    await img.decode();portrait=img;loadPicture()
    $('#validation').textContent='Снимок выбран. Хранится до закрытия страницы.'
  }catch{$('#validation').textContent='Не удалось прочитать изображение.'}
  finally{URL.revokeObjectURL(url)}
}
$('#defaultPhoto').onclick=()=>{portrait=null;$('#photo').value='';loadPicture();$('#validation').textContent=''}
$('#facts').value=facts.map(([q,a,k])=>[q,...a,k+1].join('|')).join('\n')
$('#apply').onclick=()=>{
  const names=both(i=>$('#team'+i).value.trim())
  if(names.some(v=>!v)||names[0]===names[1]){$('#validation').textContent='Укажите два разных имени.';return}
  if(s.id===27){
    const rows=$('#facts').value.trim().split('\n').map(a=>a.split('|').map(v=>v.trim()))
    if(rows.length>12||rows.some(a=>a.length!==6||!a.every(Boolean)||!['1','2','3','4'].includes(a[5])||a[0].length>100||a.slice(1,5).some(x=>x.length>40))){
      $('#validation').textContent='Нужно 1–12 вопросов до 100 знаков. Для каждого укажите четыре варианта до 40 знаков и номер ответа.';return
    }
    questions=rows.map(a=>[a[0],a.slice(1,5),+a[5]-1])
  }
  labels=names
  openGame(s.id)
  $('#validation').textContent='Изменения применены.'
}
function openGame(id){
  silence();stopCam()
  selected=id;serial++
  s=session(id,{labels,facts:questions,sound})
  if(id===27)s.duration=Math.ceil(questions.length*12.5+1)
  library.hidden=true;studio.hidden=false;document.body.classList.add('playing')
  const g=s.game
  if(!playlist.includes(id)||playlist.length<2)playlist=games.map(x=>x.id)
  loadPicture()
  $('#gameTitle').textContent=g.title;$('#category').textContent=g.genre+' · '+s.duration+' с'
  $('#rule').textContent=g.rule
  $('#tips').textContent=g.tip
  $('#fave').textContent=favorite(id)
  $('#gameNo').textContent=pad(id)+' / 50'
  $('#voiceSettings').hidden=!g.mic;$('#tracker').hidden=!g.floor
  $('#customPic').hidden=![20,39].includes(id)
  $('#customFacts').hidden=id!==27
  $('#settings').open=[20,27,39].includes(id)
  $('#validation').textContent=''
  $('#advance').hidden=id!==50
  notice(g.private?'Для секретных ответов оставьте пульт ведущего вне поля зрения игроков.':g.judge?'Ведущий оценивает ответы кнопками под сценой.':'')
  document.title=g.title+' · LUMÉ · Игры'
  change('ready');net.report()
}
function navigate(){
  const id=Number(location.hash.match(/^#game-(\d{1,2})$/)?.[1])
  if(games[id-1]){
    if(selected!==id||!s)openGame(id)
    window.scrollTo({top:0,behavior:'instant'})
  }else{
    if(s){silence();stopCam();s=null;state='idle';net.update()}
    selected=0;studio.hidden=true;library.hidden=false;document.body.classList.remove('playing')
    document.title='50 игр на свадьбу · LUMÉ'
    if(location.hash==='#collection')$('#collection').scrollIntoView({behavior:'instant'})
    if(ctx&&screen&&!screen.closed){ctx.fillStyle='#0c0b16';ctx.fillRect(0,0,1600,900);ctx.fillStyle='#ffdbab';ctx.font='52px Georgia';ctx.textAlign='center';ctx.fillText('LUMÉ  ·  Gordey_ap01',800,450)}
  }
}
function move(delta){location.hash='game-'+playlist[(playlist.indexOf(s.id)+delta+playlist.length)%playlist.length]}
$('#before').onclick=()=>move(-1);$('#after').onclick=()=>move(1)
both((i,_,c)=>{
  const panel=document.createElement('div')
  panel.className='team';panel.style.setProperty('--team',c)
  panel.innerHTML='<div class="row"><strong></strong><small></small></div><div class="pads"></div>'
  $('#panels').append(panel)
})
const panels=$$('.team')
function sync(){
  if(!s)return
  both(i=>{
    const panel=panels[i]
    $('strong',panel).textContent=labels[i]
    $('small',panel).textContent=state==='end'?'':s.hint[i]
    controls($('.pads',panel),s.keys[i],n=>handle(i,n))
    $$('button',panel).forEach(b=>b.disabled=state!=='run')
  })
  $('#drawBox').hidden=s.id!==47||state!=='run'
  $('#advance').disabled=state!=='run'
  net.update()
}
sketch($('#drawBox'),v=>handle(s.artist,'draw','host',v))
function keyboard(e){
  if(!s||e.repeat||e.ctrlKey||e.altKey||e.metaKey||e.target.matches?.('input,textarea,select')||$('#connect').open)return
  if(e.code==='Space'){e.preventDefault();start();return}
  const pos=['KeyQ','KeyW','KeyE','KeyR','KeyU','KeyI','KeyO','KeyP'].indexOf(e.code)
  if(pos>=0)handle(Math.floor(pos/4),pos%4)
}
window.addEventListener('keydown',keyboard)
window.addEventListener('hashchange',navigate)
function external(){
  if(screen&&!screen.closed){screen.focus();return}
  screen=window.open('','_blank','popup,width=1120,height=660')
  if(!screen){notice('Разрешите новое окно для проектора.');return}
  const doc=screen.document
  doc.title='LUMÉ · Игры · Gordey_ap01'
  doc.body.style.cssText='background:black;display:grid;place-items:center;margin:0;height:100dvh;overflow:hidden'
  const out=doc.createElement('canvas')
  out.width=1600;out.height=900;out.style.cssText='width:min(100vw,177.7777778vh);height:auto;cursor:none'
  doc.body.append(out)
  ctx=out.getContext('2d',{alpha:false})
  screen.ondblclick=()=>doc.fullscreenElement?doc.exitFullscreen():doc.documentElement.requestFullscreen().catch(()=>{})
  screen.onkeydown=keyboard
  screen.onpagehide=()=>{ctx=null;screen=null}
}
$('#output').onclick=external
$('#full').onclick=()=>canvas.requestFullscreen?.().catch(()=>notice('Используйте окно проектора.'))
window.addEventListener('pagehide',()=>{silence();stopCam();if(screen&&!screen.closed)screen.close()})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='run')change('pause')})
navigate()
function frame(now){
  requestAnimationFrame(frame)
  if(!s||now-lastPaint<29)return
  const dt=Math.max(0,(now-lastTime)/1000)
  lastTime=now;lastPaint=now
  if(state==='run'){
    s.step(Math.min(dt,.35))
    if(s.final)end()
  }
  if(tally)p.totals(tally,now/1000)
  else p.display(s,state,now/1000)
  if(ctx&&screen&&!screen.closed)ctx.drawImage(canvas,0,0)
}
setInterval(sync,95)
requestAnimationFrame(frame)
