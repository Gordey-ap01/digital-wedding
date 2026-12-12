import {$, $$} from './common.js'
import {convex,matrix} from './warp.js'
import {garden} from './garden.js'

const canvas=$('canvas'), ctx=canvas.getContext('2d',{alpha:false})
const flowers=garden(ctx)
const message=$('#message')
const rect=()=>[[0,0],[1,0],[1,1],[0,1]]
let corners=rect(), win, extra, output, mode=1, start=performance.now(), prev=0
let files=[], playing=null,photo=null,photoKey='',clock=0
const titles=['Чёрный кадр','Встреча','Сад','Тост','Карусель','Сетка','Игра']
const guestMode=7
const calibrate=$('#adjust')
const frame=$('#frame')
function warp(){
  for(const node of [canvas,extra]){
    if(!node||!node.clientWidth||!node.clientHeight)continue
    node.style.transform='matrix3d('+matrix(corners,node.clientWidth,node.clientHeight).join(',')+')'
  }
  $$('.pin').forEach((el,i)=>{
    el.style.left=corners[i][0]*100+'%'
    el.style.top=corners[i][1]*100+'%'
    el.hidden=!calibrate.checked
  })
}
function moveCorner(i,x,y){
  const next=corners.slice()
  const clamp=v=>Math.min(1,Math.max(0,v))
  next[i]=[clamp(x),clamp(y)]
  if(convex(next)){corners=next;warp()}
}
corners.forEach((_,i)=>{
  const pin=document.createElement('button')
  frame.append(pin)
  pin.className='pin'
  pin.setAttribute('aria-label','Угол '+(i+1))
  pin.onpointerdown=e=>pin.setPointerCapture(e.pointerId)
  pin.onpointermove=e=>{
    if(!pin.hasPointerCapture(e.pointerId))return
    const box=frame.getBoundingClientRect()
    moveCorner(i,(e.clientX-box.x)/box.width,(e.clientY-box.y)/box.height)
  }
  pin.onkeydown=e=>{
    const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
    if(!d)return
    e.preventDefault()
    moveCorner(i,corners[i][0]+d[0]*.002,corners[i][1]+d[1]*.002)
  }
})
new ResizeObserver(warp).observe(frame)
calibrate.onchange=warp
$('#resetWarp').onclick=()=>{corners=rect();warp()}
warp()
$('#open').onclick=()=>{
  if(win&&!win.closed){win.focus();return}
  win=window.open('','_blank','popup,width=1120,height=660')
  if(!win){message.textContent='Разрешите новое окно для этого сайта.';return}
  const doc=win.document
  doc.title='LUMÉ · Выход · Gordey_ap01'
  doc.body.style.cssText='background:black;display:grid;place-items:center;margin:0;height:100vh;overflow:hidden'
  const box=doc.createElement('div')
  box.style.cssText='width:min(100vw,177.7777778vh);aspect-ratio:16/9;overflow:hidden'
  extra=doc.createElement('canvas')
  extra.width=1920
  extra.height=1080
  extra.style.cssText='width:100%;height:100%;transform-origin:top left;cursor:none'
  box.append(extra)
  doc.body.append(box)
  output=extra.getContext('2d',{alpha:false})
  win.ondblclick=()=>doc.fullscreenElement?doc.exitFullscreen():doc.documentElement.requestFullscreen().catch(()=>{})
  win.onresize=warp
  win.onkeydown=key
  win.onpagehide=()=>{extra=output=win=null}
  warp()
  message.textContent='Перенесите окно на второй дисплей и дважды нажмите на картинку.'
}
window.onpagehide=()=>{if(win&&!win.closed)win.close()}

function stop(){
  if(playing){
    playing.pause()
    playing.onended=playing.onerror=null
    playing.removeAttribute('src')
    playing.load()
    playing=null
  }
  photoKey=''
  photo=null
  $$('#media button').forEach(b=>b.classList.remove('active'))
}
const pictures=()=>files.filter(x=>x.type==='image')
function select(n){
  if(n===4&&!pictures().length){message.textContent='Сначала добавьте одобренные фотографии.';return}
  stop()
  mode=n
  start=performance.now()
  message.textContent=n===guestMode?'Файл гостя':titles[n]
  $('#game').hidden=n!==6
  if(n===6)resetGame()
  $$('#shortcuts button').forEach((b,i)=>b.setAttribute('aria-pressed',mode===i+1))
  if(n===5){calibrate.checked=true;warp()}
}
$('#shortcuts').innerHTML=titles.slice(1).map((t,i)=>`<button aria-pressed="${i===0}">${i+1} · ${t}</button>`).join('')
$$('#shortcuts button').forEach((b,i)=>b.onclick=()=>select(i+1))
$('#blackout').onclick=()=>select(0)
function key(e){
  if(e.target.matches?.('input,select,textarea')||e.ctrlKey||e.altKey||e.metaKey||e.repeat)return
  if(/^[0-6]$/.test(e.key))select(+e.key)
  if(mode===6 && ['KeyA','KeyB'].includes(e.code))score(e.code==='KeyA'?0:1)
}
window.onkeydown=key
$('#theme').onchange=e=>flowers.tint(e.target.selectedIndex)
function showPhoto(item){
  if(item.url===photoKey)return
  photoKey=item.url
  photo=new Image()
  photo.onerror=()=>{if(photoKey===item.url)message.textContent='Не удалось открыть фото.'}
  photo.src=item.url
}
function guest(item,b){
  select(guestMode)
  b.classList.add('active')
  if(item.type==='image'){showPhoto(item);return}
  const m=playing=document.createElement(item.type)
  m.playsInline=true
  m.onended=()=>select(3)
  function bad(){
    if(m===playing){select(3);message.textContent='Файл не воспроизводится. Проверьте кодек в браузере.'}
  }
  m.onerror=bad
  m.src=item.url
  m.play().catch(bad)
}
$('#guest').onchange=e=>{
  const list=[...e.target.files]
  for(const file of list){
    if(files.length===100)break
    const type=file.type.split('/')[0]
    if(!['image','video','audio'].includes(type))continue
    const item={url:URL.createObjectURL(file),type}
    files.push(item)
    const b=document.createElement('button')
    b.textContent='▷ '+file.name
    b.onclick=()=>guest(item,b)
    $('#media').append(b)
  }
  message.textContent='В списке '+files.length+' из 100 возможных файлов.'
  e.target.value=''
}
$('#purge').onclick=()=>{
  select(0)
  files.forEach(x=>URL.revokeObjectURL(x.url))
  files=[]
  $('#media').replaceChildren()
  $('#guest').value=''
}
function line(text,font,y,color,maxWidth=1620,x=960){
  ctx.fillStyle=color
  ctx.font=font
  ctx.textAlign='center'
  ctx.fillText(text,x,y,maxWidth)
}
function grid(){
  ctx.strokeStyle='#878787'
  ctx.lineWidth=2
  ctx.beginPath()
  for(let i=1;i<16;i++){ctx.moveTo(i*120,0);ctx.lineTo(i*120,1080)}
  for(let i=1;i<9;i++){ctx.moveTo(0,i*120);ctx.lineTo(1920,i*120)}
  ctx.stroke()
  ctx.strokeStyle='#ffffff'
  ctx.lineWidth=5
  ctx.strokeRect(3,3,1914,1074)
  ctx.beginPath()
  ctx.moveTo(0,0);ctx.lineTo(1920,1080);ctx.moveTo(1920,0);ctx.lineTo(0,1080)
  ctx.moveTo(1200,540);ctx.arc(960,540,240,0,2*Math.PI)
  ctx.stroke()
  ctx.fillStyle='#111'
  ctx.fillRect(735,492,450,96)
  line('1920 × 1080','500 48px manrope',557,'white')
  rect().forEach(([x,y],i)=>line(String(i+1),'600 56px manrope',y?1054:72,'#ffd3a0',90,x?1760:160))
}
let gameStart=null, scores, positions, last
function resetGame(){
  gameStart=null
  scores=[0,0]
  positions=[[465,620],[1455,620]]
  last=[-1000,-1000]
  $('#startGame').textContent='Старт · 45 с'
  $('#aScore').disabled=$('#bScore').disabled=true
}
$('#startGame').onclick=()=>{
  resetGame()
  gameStart=performance.now()
  $('#startGame').textContent='Заново'
  $('#aScore').disabled=$('#bScore').disabled=false
}
function score(i){
  const now=performance.now()
  if(gameStart===null||now-gameStart>=45000||now-last[i]<1000)return
  last[i]=now
  scores[i]++
  const [x,y]=positions[i]
  const localX=x-i*960
  positions[i]=[i*960+(localX>480?210:580)+Math.random()*160,(y>630?410:740)+Math.random()*130]
}
$('#aScore').onclick=()=>score(0)
$('#bScore').onclick=()=>score(1)
function playField(time){
  const seconds=gameStart===null?45:Math.min(45,Math.max(0,Math.ceil((45000-time+gameStart)/1000)))
  const result=scores[0]===scores[1]?'Ничья':'Победа команды '+(scores[0]>scores[1]?'A':'B')
  line(seconds?'Ловцы звёзд':result,'500 98px cormorant',124,'#ffecda')
  line(seconds?seconds+' с':'Финал','600 52px manrope',235,'#fff')
  ctx.fillStyle='#ffdeb650'
  ctx.fillRect(959,320,2,670)
  positions.forEach(([x,y],i)=>{
    const color=i?'#bce3ff':'#ffd09b'
    line((i?'B':'A')+'   '+scores[i],'600 86px manrope',255,color,540,i?1455:465)
    if(!seconds)return
    ctx.save()
    ctx.translate(x,y)
    ctx.shadowColor=color
    ctx.shadowBlur=35
    ctx.fillStyle=color
    ctx.beginPath()
    for(let n=0;n<10;n++){
      const angle=Math.PI*n/5-Math.PI/2, r=n%2?54:120+Math.sin(time/460)*5
      ctx.lineTo(Math.cos(angle)*r,Math.sin(angle)*r)
    }
    ctx.closePath()
    ctx.fill()
    ctx.restore()
  })
  if(!seconds)$('#aScore').disabled=$('#bScore').disabled=true
}
function render(time){
  requestAnimationFrame(render)
  if(time-prev<31)return
  prev=time
  clock=Math.max(0,time-start)/1000
  ctx.fillStyle='black'
  ctx.fillRect(0,0,1920,1080)
  if(mode===5)grid()
  else if(mode>0){
    const color=flowers.draw(mode,clock)
    if(mode===4){
      const list=pictures()
      showPhoto(list[Math.floor(clock/6)%list.length])
    }
    if(mode===6)playField(time)
    else if(mode===4||mode===guestMode){
      const image=photo||playing
      const w=image?.naturalWidth||image?.videoWidth, h=image?.naturalHeight||image?.videoHeight
      if(w&&h){
        const scale=Math.min(1920/w,1080/h)
        const x=(1920-scale*w)/2,y=(1080-scale*h)/2
        ctx.save()
        if(playing?.tagName==='VIDEO'&&Math.abs(w/h-1)<.01){
          ctx.beginPath()
          ctx.arc(960,540,532,0,Math.PI*2)
          ctx.clip()
        }
        ctx.drawImage(image,x,y,scale*w,scale*h)
        ctx.restore()
      }else if(playing?.tagName==='AUDIO'){
        line('Голосовое поздравление','italic 500 110px cormorant',540,color)
        for(let i=0;i<54;i++){
          const length=12+75*(.5+.5*Math.sin(i*52+clock*3))
          ctx.fillRect(528+i*16,680-length/2,7,length)
        }
      }
    }else{
      const names=$('#names').value
      if(mode!==3)line(names,'italic 500 155px cormorant',565,color,mode===2?850:1580)
      if(mode===1)line($('#greet').value,'500 47px manrope',695,'#fff0dc')
    }
  }
  if(mode)line('Gordey_ap01','500 22px manrope',mode===5?1004:1044,'#ffe9d9cf',190,1810)
  if(output&&win&&!win.closed)output.drawImage(canvas,0,0)
}
document.fonts.load('italic 500 155px cormorant','Анна и Максим')
requestAnimationFrame(render)
