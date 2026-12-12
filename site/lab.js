import {$, $$} from './common.js'

const stage=$('canvas'), screen=stage.getContext('2d')
let base=null, tiles=[], demo=true, busy=false
const status=$('#status')
function surface(w,h){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  return c
}
function crop(image,w,h,center=.5){
  const a=image.videoWidth||image.naturalWidth||image.width
  const b=image.videoHeight||image.naturalHeight||image.height
  const ratio=Math.max(w/a,h/b)
  const c=surface(w,h)
  c.getContext('2d').drawImage(image,(w-a*ratio)*center,(h-b*ratio)*.5,a*ratio,b*ratio)
  return c
}
function shrink(image,w,h){
  const c=surface(w,h),ctx=c.getContext('2d')
  ctx.imageSmoothingQuality='high'
  ctx.drawImage(image,0,0,w,h)
  return ctx.getImageData(0,0,w,h).data
}
function tile(image){
  const c=crop(image,128,128)
  return {c,average:shrink(c,1,1)}
}
function draw(){
  $('#amount').textContent=$('#blend').value
  screen.fillStyle='#08070a'
  screen.fillRect(0,0,1920,1080)
  if(!base||!tiles.length){
    screen.font='44px manrope'
    screen.fillStyle='#f6cfa9'
    screen.fillText(base?'Добавьте кадры гостей':'Выберите основное фото',90,560)
    return
  }
  const cols=+$('#resolution').value, rows=cols*9/16, w=1920/cols
  const pixels=shrink(base,cols,rows)
  const uses=tiles.map(()=>0),prev=[]
  for(let i=0;i<cols*rows;i++){
    let best=Infinity,index=0
    tiles.forEach(({average},j)=>{
      const r=pixels[4*i]-average[0],g=pixels[4*i+1]-average[1],b=pixels[4*i+2]-average[2]
      const near=(i%cols && prev[i-1]===j)||prev[i-cols]===j
      const score=r*r+g*g+b*b+uses[j]*500+(near?45000:0)
      if(score<best){best=score;index=j}
    })
    uses[index]++
    prev.push(index)
    screen.drawImage(tiles[index].c,i%cols*w,Math.floor(i/cols)*w,w,w)
  }
  screen.globalAlpha=+$('#blend').value/100
  screen.drawImage(base,0,0)
  screen.globalAlpha=1
  screen.font='500 23px manrope'
  screen.shadowBlur=6
  screen.shadowColor='#08070c'
  screen.fillStyle='#fff9f0'
  screen.fillText('Gordey_ap01',1730,1045)
  screen.shadowBlur=0
}
function paint(extra=''){
  $('#strip').replaceChildren()
  tiles.forEach(({c},i)=>{
    const b=document.createElement('button'),img=document.createElement('img')
    img.src=c.toDataURL('image/jpeg',.65)
    img.alt='Убрать кадр '+(i+1)
    b.append(img)
    b.onclick=()=>{if(!busy)run(()=>{tiles.splice(i,1);paint()})}
    $('#strip').append(b)
  })
  status.textContent=(demo?'Пример. ':'')+'Кадров для плиток — '+tiles.length+'. '+(!base?'Выберите основу. ':'')+extra
  draw()
}
async function run(action){
  busy=true
  $('fieldset').disabled=true
  $('#download').disabled=$('#full').disabled=true
  try{await action()}catch{paint('Не удалось открыть файл. Выберите JPEG, PNG или WebP.')}
  finally{
    busy=false
    $('fieldset').disabled=false
    $('#download').disabled=$('#full').disabled=!base||!tiles.length
  }
}
function picture(src){
  const img=new Image()
  img.src=src
  return img.decode().then(()=>img)
}
async function example(){
  const imgs=await Promise.all(['presidium','welcome','screen','dance','mosaic'].map(x=>picture('assets/'+x+'.webp')))
  await document.fonts.ready
  base=crop(imgs[4],1920,1080)
  tiles=imgs.map(tile)
  demo=true
  $('#resolution').value='48'
  $('#blend').value=55
  paint()
}
function decodeVideo(src){
  const video=document.createElement('video')
  video.muted=true
  video.playsInline=true
  return new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(Error('timeout')),9000)
    video.onloadedmetadata=()=>{
      if(!Number.isFinite(video.duration))return reject(Error('duration'))
      video.currentTime=video.duration*.5
    }
    video.onseeked=()=>{clearTimeout(timer);resolve(tile(video))}
    video.onerror=()=>{clearTimeout(timer);reject(Error('codec'))}
    video.src=src
  }).finally(()=>{video.removeAttribute('src');video.load()})
}
$('#target').onchange=e=>run(async()=>{
  const file=e.target.files[0]
  e.target.value=''
  if(!file)return
  const url=URL.createObjectURL(file)
  try{base=crop(await picture(url),1920,1080);paint()}finally{URL.revokeObjectURL(url)}
})
$('#tiles').onchange=e=>run(async()=>{
  const files=[...e.target.files]
  e.target.value=''
  if(!files.length)return
  if(demo){tiles=[];demo=false}
  let skipped=0
  for(const [i,file] of files.entries()){
    if(tiles.length>=300){skipped+=files.length-i;break}
    status.textContent='Готовим кадр '+(i+1)+' из '+files.length
    const url=URL.createObjectURL(file)
    try{
      const data=file.type.startsWith('video/')?await decodeVideo(url):tile(await picture(url))
      tiles.push(data)
    }catch{skipped++}finally{URL.revokeObjectURL(url)}
  }
  paint(skipped?'Пропущено — '+skipped+'. Проверьте формат, кодек и лимит в 300 кадров.':'')
})
$('#resolution').onchange=$('#blend').oninput=draw
$('#example').onclick=()=>run(example)
$('#clean').onclick=()=>run(()=>{tiles=[];base=null;demo=false;paint()})
$('#full').onclick=async()=>{
  try{await stage.requestFullscreen()}catch{status.textContent='Полноэкранный режим недоступен. Сохраните JPEG и откройте на втором экране.'}
}
$('#download').onclick=()=>{
  const a=document.createElement('a')
  a.href=stage.toDataURL('image/jpeg',.96)
  a.download='LUME-Gordey_ap01.jpg'
  a.click()
}
run(example)
