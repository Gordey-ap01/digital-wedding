import {$, $$, packs, money, save} from './common.js'

const links=$$('aside a')
function current(){
  const index=Math.max(0,$$('.chapters section').findLastIndex(s=>s.getBoundingClientRect().top<=120))
  if(links[index].classList.contains('active'))return
  links.forEach((a,i)=>a.classList.toggle('active',i===index))
  const bar=$('aside')
  bar.scrollLeft=links[index].offsetLeft-bar.offsetWidth/2+links[index].offsetWidth/2
}
document.addEventListener('scroll',current,{passive:true})
current()

function inventory(n){
  $$('#inventory button').forEach(b=>b.setAttribute('aria-pressed',+b.textContent===n))
  $('.rightzone').hidden=n<4
  $('.spare').hidden=n<5
  $('#channels').textContent=`${n+2} аппаратов · ${Math.min(n+2,6)} независимых каналов показа. ${n===3?'Для потолка используйте S3 вместо входной зоны по заранее выбранной схеме.':n===4?'S4 ведёт отдельную потолочную петлю.':'S5 остаётся резервом для небольших поверхностей. На замену L1 его мощности может не хватить.'}`
}
$('#inventory').onclick=e=>{if(e.target.matches('button'))inventory(+e.target.textContent)}
inventory(3)
const fixed=n=>n.toLocaleString('ru-RU',{maximumFractionDigits:2})
function optics(){
  const [w,d,min,max]=$$('#optics input').map(x=>+x.value)
  const k=d/w
  $('#geometry').textContent=!$('#optics').checkValidity()||max<min?'Укажите положительные размеры и корректный диапазон.':
    `Дистанция ${fixed(w*min)}–${fixed(w*max)} м. Нужен коэффициент ${fixed(k)}. ${k>=min-1e-8 && k<=max+1e-8?'По ширине кадр помещается.':'Измените дистанцию, ширину или объектив.'}`
}
$('#optics').oninput=optics
optics()

const fields=[
  ['fee','Цена заказа, ₽',...packs.map(x=>x[1])],
  ['design','Подготовка контента, ₽',6000,12000,19000],
  ['staff','Операторы и модератор, ₽',8000,14000,23000],
  ['hands','Монтаж и демонтаж, ₽',3000,5000,10000],
  ['travel','Дорога и расходники, ₽',2500,4000,6000],
  ['rental','Аренда, включая подвес, ₽',0,0,18000],
  ['reserve','Обслуживание парка, ₽',2000,4500,7000],
  ['percent','Удержания с выручки, %',8,8,8],
  ['fixed','Расходы в месяц, ₽',10000,15000,18000],
  ['count','Свадеб в месяц',3,3,3],
  ['capital','Разовая закупка, ₽',18000,90000,140000]
]
const scenario=$('#scenario')
scenario.innerHTML=packs.map(([name],i)=>`<option value="${i}">${name}</option>`).join('')
scenario.value=1
const model=$('#economics')
function init(){
  model.innerHTML=fields.map(([id,label,...defaults])=>`<label>${label}<input id="${id}" type="number" min="${id==='fee'?1:0}" max="${id==='percent'?99.99:id==='count'?100:999999999}" step="${id==='percent'?'.01':1}" value="${defaults[scenario.value]}" required></label>`).join('')
  calculate()
}
let metrics=[]
function calculate(){
  const valid=model.checkValidity()
  $('#saveBudget').disabled=!valid
  if(!valid){$('#result').textContent='Проверьте значения. Суммы указываются в целых рублях, удержания от 0 до 99,99 %.';return}
  const [fee,design,staff,hands,travel,rent,reserve,pct,fixedCost,count,capital]=$$('input',model).map(x=>+x.value)
  const direct=design+staff+hands+travel+rent+reserve
  const contribution=fee*(1-pct/100)-direct
  const net=count*contribution-fixedCost
  metrics=[
    ['Затраты на вечер',money(direct)],['Удержания',money(fee*pct/100)],
    ['Вклад с заказа',money(contribution)],['Доля вклада',fixed(100*contribution/fee)+' %'],
    ['Остаток в месяц',money(net)],['Минимальный чек',count?money(Math.ceil((direct+fixedCost/count)/(1-pct/100))):'Нет заказов'],
    ['Заказов для покрытия затрат',contribution>0?Math.ceil(fixedCost/contribution)+' в месяц':'Убыточно'],
    ['Возврат закупки',!capital?'Нет закупки':net>0?Math.ceil(capital/net)+' мес.':'Не окупается']
  ]
  $('#result').innerHTML='<div class="metrics">'+metrics.map(([k,v])=>`<div>${k}<b>${v}</b></div>`).join('')+'</div><p class="note">'+(net>0?'Месяц с положительным остатком. Проверьте запас при отмене одного заказа.':'Увеличьте чек или пересмотрите расходы и загрузку.')+' При одном заказе меньше останется '+money(Math.max(0,count-1)*contribution-fixedCost)+'.</p>'
}
model.oninput=calculate
model.onsubmit=e=>e.preventDefault()
scenario.onchange=init
$('#resetBudget').onclick=init
$('#saveBudget').onclick=()=>{
  const text=fields.map(([id,label])=>label+' — '+$('#'+id).value)
  save('LUME-экономика.txt',['LUMÉ · Gordey_ap01 · Модель, не оферта',packs[scenario.value][0],...text,'',...metrics.map(m=>m.join(' — ')),$('#result p').textContent].join('\n'))
}
init()

const checks=[
'За 14 дней · Получить технические паспорта и согласовать с площадкой замеры, точки, питание и разрешённые зоны.',
'За 7 дней · Утвердить декор, права на музыку и материалы, тексты и план на случай плохой погоды.',
'За 2 дня · Проверить на стенде все выходы, сохранить версии и резервную копию. Согласовать команды с диджеем.',
'За 5 часов · Закрыть зону работ. Проверить опоры, подвес, страховки и трассы вместе с ответственными.',
'За 3 часа · Принять монтаж, сверить сетку и маски на финальном декоре, проверить доступ к световому пути.',
'За 90 минут · Проверить звук с ведущим, очередь модерации, тестовый кружок, портрет и режим без сети.',
'За 30 минут · Очистить тестовую очередь, проверить запасную линию, заставку, проходы и запуск приветствия.',
'За 20 минут до финала · Закрыть отбор, проверить мозаику с последнего стола, скопировать на резерв.',
'После · Сдать площадку, сверить комплектность, передать согласованный результат и исполнить график удаления.'
]
let checked=[]
try{checked=JSON.parse(localStorage.getItem('lume-checks'))||[]}catch{}
function checklist(){
  $('#checklist').innerHTML=checks.map((s,i)=>`<label class="inline"><input type="checkbox" ${checked[i]?'checked':''}>${s}</label>`).join('')
  progress()
}
function progress(){
  checked=$$('#checklist input').map(c=>c.checked)
  $('#done').textContent=`Выполнено ${checked.filter(Boolean).length} из ${checks.length}`
  try{localStorage.setItem('lume-checks',JSON.stringify(checked))}catch{}
}
$('#checklist').onchange=progress
$('#uncheck').onclick=()=>{checked=[];checklist()}
checklist()
import './pricing.js'
