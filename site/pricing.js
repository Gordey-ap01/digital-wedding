import {$, $$, save, money} from './common.js'

const date = iso=>iso ? new Date(iso).toLocaleString('ru-RU',{dateStyle:'short',timeStyle:'short',timeZone:'Asia/Vladivostok'}) : 'нет даты'
const local=['127.0.0.1','localhost'].includes(location.hostname)
const esc = value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const link = (url,text)=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(text)} ↗</a>`
const recent = row=>row.ok && Date.now()-Date.parse(row.checked)<12*3600*1000
const present = row=>recent(row) && row.stock==='В наличии'
const stamp = row=>`<small class="${recent(row)?'':'old'}">${!row.ok?'Сбой проверки · ':!recent(row)?'Устарело · ':''}${row.checked?'Данные на '+date(row.checked)+' ВЛД':'Нет данных'}</small>`
const query = id=>$(id).value.trim()
const read = async(url, opts={})=>{
  const r=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(14000),...opts})
  if(!r.ok)throw Error('HTTP '+r.status)
  return r.json()
}
const city = ()=>query('#city') || 'Россия'
let items=[],cart={},apps=[],role='Все'
function shops(){
  const term=query('#q')||query('#cat')||'стойка для проектора'
  const text=term+' '+city()
  const encode=encodeURIComponent
  $('#shops').innerHTML=[
    link('https://market.yandex.ru/search?text='+encode(text),'Маркет'),
    link('https://www.ozon.ru/search/?text='+encode(text),'Ozon'),
    link('https://www.farpost.ru/'+(isKms()?'komsomolsk-na-amure/':'')+'?query='+encode(text),'FarPost'),
    link('https://yandex.ru/search/?text='+encode('аренда проекционного оборудования '+text),'Искать прокат')
  ].join('')
}
function isKms(){return /комсомольск[ -]на[ -]амуре/i.test(city())}
function matchingItems(){
  const cat=query('#cat'), q=query('#q').toLowerCase(), cap=query('#cap')
  return items.filter(row=>{
    if(row.type==='Аренда'&&!isKms())return false
    return (!cat||cat===row.type) && (!cap||row.price<=Number(cap)) && (!$('#available').checked || present(row))
      && [row.name,row.note,row.seller,row.type].join(' ').toLowerCase().includes(q)
  }).sort((a,b)=>(a.price??Infinity)-(b.price??Infinity))
}
function render(){
  const results=matchingItems()
  shops()
  $('#found').textContent='Предложений — '+results.length+' из '+items.length
  $('#items').innerHTML=results.map(row=>`<article class="offer">
  <div><div class="meta">${esc(row.type)} · ${esc(row.seller)}</div>
  <h4>${esc(row.name)}</h4><p>${esc(row.note)}</p>${stamp(row)}
  ${link(row.url,row.type==='Аренда'?'Условия площадки':'Карточка товара')}</div>
  <div class="offer-side"><strong>${row.price?money(row.price):'Уточнить'}</strong>
  <small class="${present(row)?'good':'old'}">${recent(row)?esc(row.stock):'Наличие не проверено'}</small>
  <label>${row.type==='Аренда'?'Суток':'Штук'}<input type="number" min="0" max="99" data-id="${row.id}" value="${cart[row.id]||0}" ${!row.price || row.stock==='Нет в наличии'?'disabled':''} aria-label="${esc(row.seller+' '+row.name)}"></label></div>
  </article>`).join('') || '<p>По этим условиям предложений нет. Измените фильтры или перейдите к поиску у продавцов.</p>'
  total()
}
function total(){
  let rent=0,buy=0
  const lines=[]
  for(const row of items){
    const qty=cart[row.id]||0
    if(!qty || !row.price)continue
    const price=qty*row.price
    if(row.type==='Аренда')rent+=price
    else buy+=price
    lines.push(`${row.name} · ${row.seller} — ${qty} × ${money(row.price)} = ${money(price)}${recent(row)?'':' (устарело)'}`)
  }
  $('#picked').textContent=lines.join(' / ') || 'Задайте количество в карточках выше.'
  $('#budget').textContent='Покупка '+money(buy)+' · Аренда '+money(rent)
  $('#saveCart').disabled=$('#transfer').disabled=!lines.length
  return {rent,buy,lines}
}
function defaults(){
  $('#q').value=$('#cap').value=$('#cat').value=''
  $('#available').checked=false
}
$('#items').addEventListener('input',e=>{
  const el=e.target
  if(!el.dataset.id)return
  const qty=Math.min(99,Math.max(0,Math.floor(+el.value)))
  if(el.value && +el.value!==qty)el.value=qty
  cart[el.dataset.id]=qty
  total()
})
$('.filters').addEventListener('input',()=>{
  if(!isKms())delete cart.hotel
  render()
})
$('#reset').onclick=()=>{defaults();render()}
$('#kit').onclick=()=>{
  defaults()
  $('#available').checked=true
  const missing=[]
  for(const name of ['PL · тренога с площадкой','Трап с крышкой','Digis DSM-CH20-AOC']){
    const row=matchingItems().find(item=>item.name===name)
    if(!row){missing.push(name);continue}
    if(!items.some(r=>r.name===name&&cart[r.id]))cart[row.id]=1
  }
  render()
  if(missing.length)$('#picked').textContent+=' Нет свежих предложений — '+missing.join(', ')+'.'
  $('#picked').closest('.panel').scrollIntoView({block:'center'})
}
$('#clearCart').onclick=()=>{cart={};render()}
$('#saveCart').onclick=()=>{
  const {lines}=total()
  const links=items.filter(x=>cart[x.id]).map(x=>[x.name,x.seller,x.url,date(x.checked)+' ВЛД',recent(x)?x.stock:'Перепроверить цену и наличие',x.note].join(' · '))
  save('LUME-закупка.txt',['LUMÉ / Gordey_ap01 · '+city(),...lines,$('#budget').textContent,'Цены без доставки и работ. Совместимость требует отдельной проверки.',...links].join('\n\n'))
}
$('#transfer').onclick=()=>{
  const {buy,rent}=total()
  $('#capital').value=buy
  $('#rental').value=rent
  $('#economics').dispatchEvent(new Event('input'))
  location.hash='business'
}
async function prices(refresh=false){
  const btn=$('#fetchPrice'), msg=$('#offerState')
  btn.disabled=true
  try{
    const direct=local && refresh && await fetch('/api/studio').then(r=>r.ok&&r.headers.get('Content-Type')?.includes('application/json')).catch(()=>false)
    msg.textContent=direct?'Проверяем продавцов…':'Запрашиваем опубликованные данные…'
    const rows=direct ? await read('/api/offers',{method:'POST',headers:{'X-Studio':'refresh'},signal:AbortSignal.timeout(130000)}) : await read('data/offers.json?t='+Date.now())
    if(!Array.isArray(rows)||!rows.length)throw Error()
    items=rows
    for(const row of items)if(row.stock==='Нет в наличии')delete cart[row.id]
    const prev=query('#cat')
    $('#cat').innerHTML='<option value="">Все предложения</option>'+[...new Set(items.map(x=>x.type))].map(x=>`<option>${esc(x)}</option>`).join('')
    $('#cat').value=prev
    render()
    const attempts=items.map(x=>x.attempt).sort()
    msg.textContent=`Последний опрос ${date(attempts.at(-1))} ВЛД. Свежих цен — ${items.filter(recent).length} из ${items.length}. ${direct?'Локальная проверка.':'Публикация каждые 6 ч.'}`
  }catch{msg.textContent='Не удалось обновить цены. Проверьте соединение и повторите запрос.';shops()}
  finally{btn.disabled=false}
}
$('#fetchPrice').onclick=()=>prices(true)
const firstPrices=prices()

function renderApps(){
  const roles=['Все',...new Set(apps.map(x=>x.type))]
  $('#roles').innerHTML=roles.map(t=>`<button aria-pressed="${t===role}">${esc(t)}</button>`).join('')
  $('#apps').innerHTML=apps.filter(x=>role==='Все'||x.type===role).map(x=>{
    const url='https://github.com/'+x.repo
    return `<article class="app"><div><div class="meta">${esc(x.type)}</div><h4>${esc(x.name)}</h4><p>${esc(x.note)}</p>
    ${stamp(x)}${link(url,'Исходный код')} &nbsp; ${link(url+'/releases/latest','Релиз')}</div>
    <div class="offer-side"><strong>${esc(x.version||'Нет релиза')}</strong><small>${x.released?'Вышел '+date(x.released).split(',')[0]:''}</small></div></article>`
  }).join('')
}
$('#roles').onclick=e=>{if(e.target.matches('button')){role=e.target.textContent;renderApps()}}
async function releases(live){
  const btn=$('#getSoft'), msg=$('#softState')
  btn.disabled=true
  msg.textContent=live?'Запрашиваем релизы…':'Читаем список…'
  try{
    if(!apps.length)apps=await read('data/software.json')
    if(live){
      await Promise.all(apps.map(async x=>{
        try{
          const data=await read('https://api.github.com/repos/'+x.repo+'/releases/latest')
          if(!data.tag_name)throw Error()
          Object.assign(x,{version:data.tag_name,released:data.published_at,ok:true,checked:new Date().toISOString()})
        }catch{x.ok=false}
      }))
    }
    renderApps()
    msg.textContent=(live?'Ответ GitHub':'Автопроверка')+' · свежие данные по '+apps.filter(recent).length+' из '+apps.length+' проектов.'+(apps.some(x=>!x.ok)?' При сбое показана сохранённая версия.':'')
  }catch{msg.textContent='Список недоступен. Повторите проверку позже.'}
  finally{btn.disabled=false}
}
$('#getSoft').onclick=()=>releases(true)
const firstReleases=releases(false)

// Both lists expand above the finance section. Keep direct URLs on their
// requested chapter while the initial fonts, images and data arrive.
let align=true
for(const name of ['wheel','touchstart','pointerdown','keydown']){
  window.addEventListener(name,()=>{align=false},{once:true,passive:true})
}
const loaded=document.readyState==='complete'?Promise.resolve():new Promise(resolve=>window.addEventListener('load',resolve,{once:true}))
function alignChapter(){
  const section=document.getElementById(location.hash.slice(1))
  if(align && section?.matches('section'))section.scrollIntoView({behavior:'instant'})
}
for(const promise of [firstPrices,firstReleases,loaded,document.fonts.ready]){
  promise.then(()=>requestAnimationFrame(alignChapter))
}

$('#discover').onclick=async()=>{
  const box=$('#githubResults'), btn=$('#discover')
  const term=query('#discovery')+' archived:false fork:false stars:>4 pushed:>'+new Date(Date.now()-365*86400000).toISOString().slice(0,10)
  const q=encodeURIComponent(term)
  const fallback=link('https://github.com/search?type=repositories&q='+q,'Открыть поиск на GitHub')
  btn.disabled=true
  box.textContent='Ищем активные репозитории…'
  try{
    const data=await read('https://api.github.com/search/repositories?q='+q+'&sort=updated&per_page=30')
    const list=data.items.filter(x=>x.license?.spdx_id && x.license.spdx_id!=='NOASSERTION').slice(0,6)
    box.innerHTML=(list.map(x=>`<p>${link('https://github.com/'+x.full_name,x.full_name)} · ${esc(x.license.spdx_id)} · ${x.stargazers_count} ★ · ${date(x.pushed_at).split(',')[0]}</p>`).join('') || '<p>Нет подходящих проектов с указанной лицензией.</p>')+fallback
  }catch{box.innerHTML='Не удалось получить ответ API. '+fallback}
  finally{btn.disabled=false}
}
