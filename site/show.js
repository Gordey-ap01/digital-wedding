import {$, $$, svg, money, packs, pad, save} from './common.js'

const scenes = [
  ['presidium','Президиум','Цветы из света','На первом тосте по складкам ткани пробегает золотая нить. К концу речи за вашими спинами раскрывается сад.','Проекция повторяет линии декора и продолжается на передней части стола. Подберём цветы из вашего букета и оставим лица в мягком свете. Для выхода, тостов, танца и финала подготовим разные сцены.'],
  ['welcome','Встреча','Путь к вам','У входа загораются ваши инициалы. Светящиеся листья ведут гостей к залу, а из динамиков звучит приветствие друзей.','В сумерках можем начать встречу на фасаде. Внутри свет переходит на стены, потолок или пол коридора. Слова для гостей запишете вы и ваши друзья.'],
  ['screen','Общий экран','Голоса близких','Ведущий делает паузу. На экране появляется знакомое лицо и звучит поздравление от друга, который сейчас далеко.','Гости отправляют фото, голосовые и видеокружки через Telegram. После проверки снимки попадают в карусель. Ведущий выбирает момент для каждого поздравления.'],
  ['dance','Танцпол','Танец на воде','Первые аккорды, шаг навстречу — и по полу расходятся круги. После вашего танца гости присоединяются к игре.','В центр зала можно впустить золотых рыбок или рассыпать лепестки. В интерактивном режиме команды собирают световые узоры шагами. Если камера не подходит залу, ведущий запускает эффекты под музыку.'],
  ['mosaic','Мозаика','Один портрет','Из сотен маленьких мгновений складывается одно большое фото. В нём можно найти каждого, кто сегодня снимал.','Вы заранее выбираете портрет или символ свадьбы. К финалу соберём его из согласованных фото и кадров видеопоздравлений. Цифровую мозаику передадим вам после праздника.']
]
const order=[1,0,2,3,4]
const shot=i=>`assets/${scenes[i][0]}.webp`
const photos=scenes.map((s,i)=>`<img src="${shot(i)}" alt="${s[2]}">`)
$('.backdrop').insertAdjacentHTML('beforeend',photos.slice(1).join(''))
$('#thumbs').innerHTML=scenes.map((s,i)=>`<button class="thumb"><img src="${shot(i)}" alt="">${s[1]}</button>`).join('')
let selected=0
function select(i){
  selected=(i+scenes.length)%scenes.length
  $$('.thumb').forEach((btn,idx)=>btn.setAttribute('aria-pressed',idx===selected))
  $$('.backdrop img').forEach((img,idx)=>img.classList.toggle('focus',idx===selected))
  $('.hero').classList.toggle('other',selected!==0)
  $('#number').textContent=pad(selected+1)
}
$$('.thumb').forEach((btn,i)=>btn.onclick=()=>select(i))
$('#next').onclick=()=>select(selected+1)
$('#prev').onclick=()=>select(selected-1)
select(0)

$('.dust').innerHTML=Array.from({length:42},()=>`<b style="left:${Math.random()*95}%;top:${Math.random()*86+9}%;animation-delay:-${Math.random()*10}s;scale:${Math.random()+.2}"></b>`).join('')
$('#storyList').innerHTML=order.map((n,i)=>`<details><summary><span>${pad(i+1)}</span> ${['Встреча гостей','Мэппинг президиума','Экран поздравлений','Интерактивный пол','Финальная мозаика'][i]}</summary><p>${scenes[n][4]}</p></details>`).join('')
const details=$$('details')
function expand(i){
  details.forEach((d,j)=>d.open=j===i)
  $('#scenePicture').src=shot(order[i])
  $('#scenePicture').alt=scenes[order[i]][2]
}
details.forEach((d,i)=>$('summary',d).onclick=e=>{e.preventDefault();expand(i)})
expand(1)
$('.intro .textlink').onclick=()=>expand(order.indexOf(selected))

// The reel is timed locally so that it works without an external media service.
const film=$('#film'), duration=7200
$('.slides').innerHTML=photos.join('')
let pos=0, elapsed=0, start=0, running=false, raf
function paint(){
  const n=order[pos]
  $$('.slides img').forEach((img,i)=>img.classList.toggle('focus',i===n))
  $('.captions h2').textContent=scenes[n][2]
  $('.captions p').textContent=scenes[n][3]
  $('.progress').style.width=((pos+elapsed/duration)*20)+'%'
}
function tick(time){
  if(!running)return
  elapsed=Math.max(0,time-start)
  if(elapsed>=duration){
    if(pos===4){elapsed=duration;play(false);paint();return}
    skip(1)
  }
  $('.progress').style.width=((pos+elapsed/duration)*20)+'%'
  raf=requestAnimationFrame(tick)
}
function skip(d){
  pos=(pos+d+5)%5
  elapsed=0
  start=performance.now()
  paint()
}
function play(go){
  cancelAnimationFrame(raf)
  running=go
  $('#pause').innerHTML=svg(go?'pause':'play')
  $('#pause').setAttribute('aria-label',go?'Пауза':'Смотреть')
  if(go){
    if(elapsed>=duration)skip(1)
    start=performance.now()-elapsed
    raf=requestAnimationFrame(tick)
  }
}
$('#watch').onclick=()=>{film.showModal();pos=0;skip(0);play(true)}
$('.close').onclick=()=>film.close()
film.onclose=()=>play(false)
$('#before').onclick=()=>skip(-1)
$('#after').onclick=()=>skip(1)
$('#pause').onclick=()=>play(!running)
document.addEventListener('keydown',e=>{
  if(e.target.matches('input,select')||e.ctrlKey||e.altKey||e.metaKey)return
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    const d=e.key==='ArrowRight'?1:-1
    if(film.open)skip(d)
    else if(window.scrollY<$('.hero').clientHeight)select(selected+d)
  }
})
let x,y
$('.hero').addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true})
$('.hero').addEventListener('touchend',e=>{
  const dx=e.changedTouches[0].clientX-x
  if(Math.abs(dx)>60 && Math.abs(e.changedTouches[0].clientY-y)<50)select(selected-Math.sign(dx))
})

$('.packgrid').innerHTML=packs.map(([name,price,tag,desc])=>`<article><h3>${name}</h3><div class="price">от ${money(price)}</div><strong>${tag}</strong><p>${desc}</p><a class="btn outline" href="#estimate">Выбрать ${svg('down')}</a></article>`).join('')
const plan=$('#plan')
plan.innerHTML=packs.map(([name,price],i)=>`<option value="${i}">${name} · ${money(price)}</option>`).join('')
const extras=[['Дополнительный час',5000],['Заставка по детским фото',7000],['Проекция на фасаде в сумерках',18000]]
$('#extras').innerHTML=extras.map(([name,price],i)=>`<label><input type="checkbox" value="${i}">${name}<span>+ ${money(price)}</span></label>`).join('')
const chosen=()=>$$('#extras input:checked').map(el=>extras[el.value])
function estimate(){ $('#sum').value=money(chosen().reduce((s,x)=>s+x[1],packs[plan.value][1])) }
$$('.packgrid a').forEach((a,i)=>a.onclick=()=>{plan.value=i;estimate()})
$('#cost').onchange=estimate
$('#save').onclick=()=>{
  const [name,price,,desc]=packs[plan.value]
  save('LUME-свадьба.txt',['LUMÉ · Digital свадьба · Gordey_ap01','Комсомольск-на-Амуре',name+' · '+money(price),desc,...chosen().map(([n,p])=>n+' · '+money(p)),'Предварительно — '+$('#sum').value,$('.packages .note').textContent,'До подтверждения нужны дата, адрес, план зала и проверка доступных поверхностей. Фасад зависит от погоды и разрешения площадки.'].join('\n\n'))
}
estimate()

