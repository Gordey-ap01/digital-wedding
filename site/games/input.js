export function controls(el,keys,onTap){
  const signature=JSON.stringify(keys)
  if(el.dataset.signature===signature)return
  el.dataset.signature=signature
  el.replaceChildren()
  el.style.setProperty('--across',keys.length===1?1:keys.length>=10?4:[3,5,6,9].includes(keys.length)&&keys.every(x=>x.length<12)?3:2)
  keys.forEach((v,n)=>{
    const b=document.createElement('button')
    b.type='button'
    b.textContent=v
    b.onclick=()=>onTap(n)
    el.append(b)
  })
}
export function sketch(node,send){
  const get=e=>{
    const box=node.getBoundingClientRect()
    return [(e.clientX-box.x)/box.width,(e.clientY-box.y)/box.height]
  }
  let last=0
  node.onpointerdown=e=>{
    node.setPointerCapture(e.pointerId)
    send([...get(e),0]);last=performance.now()
  }
  node.onpointermove=e=>{
    if(!node.hasPointerCapture(e.pointerId)||performance.now()-last<22)return
    last=performance.now()
    send([...get(e),1])
  }
}
export async function microphone(callback){
  if(!navigator.mediaDevices?.getUserMedia)throw Error('Для микрофона нужен HTTPS или localhost.')
  const context=new AudioContext()
  let stream
  try{
    await context.resume()
    stream=await navigator.mediaDevices.getUserMedia({audio:{autoGainControl:false,noiseSuppression:false,echoCancellation:false}})
  }catch{context.close();throw Error('Нет доступа к микрофону. Проверьте разрешение или используйте кнопки.')}
  const source=context.createMediaStreamSource(stream),analyser=context.createAnalyser()
  analyser.fftSize=2048
  const samples=new Float32Array(analyser.fftSize)
  source.connect(analyser)
  let n=0,base=0
  const timer=setInterval(()=>{
    analyser.getFloatTimeDomainData(samples)
    const rms=Math.sqrt(samples.reduce((a,x)=>a+x*x,0)/samples.length)
    if(n<18){base+=rms/18;n++;callback(0,true);return}
    const level=Math.min(1,Math.max(0,(rms-base*1.35)/Math.max(.115,base*4)))
    callback(Math.round(Math.sqrt(level)*100)/100,false)
  },60)
  return ()=>{clearInterval(timer);stream.getTracks().forEach(t=>t.stop());context.close()}
}
