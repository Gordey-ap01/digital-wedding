export const $ = (s, el = document) => el.querySelector(s)
export const $$ = (s, el = document) => [...el.querySelectorAll(s)]
export const money = n => new Intl.NumberFormat('ru-RU', {maximumFractionDigits:0}).format(n) + ' ₽'
export const pad = i => String(i).padStart(2,'0')
export const packs = [
  ['Первый свет',39000,'Встреча и общий экран', 'Световое приветствие, фотографии гостей в карусели, один блок видеопоздравлений и финальный портрет.'],
  ['Цветущий сад',79000,'Президиум и истории гостей', 'Всё из «Первого света», четыре сцены на президиуме под вашу музыку, оформление тостов и игра на экране.'],
  ['Весь зал',129000,'Полная программа с танцполом', 'Всё из «Цветущего сада», проекция на пол для первого танца, две игры и синхронный финал во всех зонах.']
]
export const save = (name, data, type='text/plain') => {
  const url = URL.createObjectURL(new Blob([data], {type:type+';charset=utf-8'}))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(()=> URL.revokeObjectURL(url),2000)
}
export const icons = {
  arrow:'<path d="M3 12h18m-7-7 7 7-7 7"/>',
  left:'<path d="M21 12H3m7-7-7 7 7 7"/>',
  up:'<path d="M5 19 19 5M6 5h13v13"/>',
  down:'<path d="M12 3v18m-7-7 7 7 7-7"/>',
  play:'<path d="M6 3.8q0-1.6 1.4-.8L21 11.2q1.4.8 0 1.6L7.4 21q-1.4.8-1.4-.8z" fill="currentColor" stroke="none"/>',
  pause:'<path stroke-width="4" d="M8 5v14m8-14v14"/>',
  x:'<path d="m5 5 14 14m0-14L5 19"/>',
  menu:'<path d="M2 8h20M2 16h20"/>',
  spark:'<path d="M12 1c1 8 3 10 11 11-8 1-10 3-11 11C11 15 9 13 1 12 9 11 11 9 12 1Z" stroke="none" fill="currentColor"/>',
  refresh:'<path d="M21 10a9 9 0 1 0-2 8M21 3v7h-7"/>',
  download:'<path d="M12 2v14m-6-6 6 6 6-6M3 16v5h18v-5"/>'
}
export const svg = name => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`

const home = document.body.classList.contains('home')
$('header').innerHTML = `<div class="wrap head">
<a class="brand" href="index.html" aria-label="Lumé · презентация"><img src="assets/mark.svg" alt="">LUMÉ</a>
<nav id="menu">${home ?
  '<a href="#top" class="current">Презентация</a><a href="#scenes">Сцены вечера</a><a href="crowd.html">Весь зал</a><a href="#packages">Пакеты</a><a href="tech.html">Техгид '+svg('up')+'</a>' :
  '<a href="index.html">Презентация</a><a href="crowd.html">Весь зал</a><a href="stage.html">Проектор</a><a href="tech.html">Техгид</a><a href="crowd-study.html">Исследование</a>'}
</nav>
<a class="btn outline topcta" href="${home?'#estimate':'tech.html#business'}">${home?'Рассчитать стоимость':'Экономика'} ${svg(home?'up':'down')}</a>
<button class="navtoggle" aria-expanded="false" aria-controls="menu" aria-label="Меню">${svg('menu')}</button>
</div>`
if(!home)$$('nav a').find(a=>a.pathname===location.pathname)?.classList.add('current')
const menu = $('.navtoggle')
function toggle(on){
  menu.setAttribute('aria-expanded',on)
  menu.innerHTML=svg(on?'x':'menu')
  $('header').classList.toggle('open',on)
}
menu.onclick=()=>toggle(menu.getAttribute('aria-expanded')==='false')
$('nav').onclick=()=>toggle(false)
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)})
$$('[data-icon]').forEach(node=>node.innerHTML=svg(node.dataset.icon))

