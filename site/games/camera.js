import {$} from '../common.js'

// Sample a downscaled frame and compare each zone with an empty-floor baseline.
export function floorCamera(read,tap){
  const video=$('#camera'),preview=$('#zones'),p=preview.getContext('2d',{willReadFrequently:true})
  const status=$('#camStatus')
  let timer=0,ref=null,held=[],stream,epoch=0
  function stop(){
    epoch++
    stream?.getTracks().forEach(t=>t.stop())
    stream=null;video.srcObject=null;ref=null;held=[]
    clearInterval(timer)
    p.clearRect(0,0,320,180)
    status.textContent=''
    $('#capture').disabled=false
  }
  function sample(){
    p.drawImage(video,0,0,320,180)
    return p.getImageData(0,0,320,180).data
  }
  function frame(){
    if(!video.videoWidth)return
    const data=sample(),strip=read().id===15
    for(let i=0;i<8;i++){
      const side=i>>2,idx=i%4,w=strip?40:80,h=strip?180:90
      const x=side*160+(strip?idx:idx%2)*w,y=strip?0:Math.floor(idx/2)*h
      let sum=0,count=0
      if(ref)for(let a=x+4;a<x+w-4;a+=3)for(let b=y+4;b<y+h-4;b+=3){
        const j=(320*b+a)*4
        const delta=Math.abs(data[j]-ref[j])+Math.abs(data[j+1]-ref[j+1])+Math.abs(data[j+2]-ref[j+2])
        if(delta>140)sum++
        count++
      }
      const ratio=sum/(count||1),cut=+$('#threshold').value/100
      if(ratio>cut&&!held[i]){held[i]=true;tap(side,idx)}
      if(ratio<cut*.56)held[i]=false
      p.fillStyle=held[i]?'#ffcd7277':'#10132633';p.fillRect(x,y,w,h)
      p.strokeStyle='#ffddb7';p.strokeRect(x,y,w,h)
      p.fillStyle='white';p.font='bold 20px sans-serif'
      p.fillText(read().keys[side][idx],x+10,y+28)
    }
  }
  $('#capture').onclick=async()=>{
    stop()
    const before=epoch
    $('#capture').disabled=true
    try{
      const media=await navigator.mediaDevices.getUserMedia({video:true})
      if(before!==epoch){media.getTracks().forEach(t=>t.stop());return}
      stream=media;video.srcObject=stream
      await video.play()
      if(before!==epoch)return
      status.textContent='Уберите людей из кадра и нажмите «Пустой пол».'
      timer=setInterval(frame,90)
    }catch{stop();status.textContent='Нет доступа к камере. Используйте кнопки.'}
  }
  $('#baseline').onclick=()=>{
    if(!video.videoWidth)return
    ref=sample();held=[];status.textContent='Пол откалиброван. Светлый контур показывает зоны.'
  }
  $('#camOff').onclick=stop
  return stop
}
