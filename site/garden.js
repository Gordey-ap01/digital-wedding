// Procedural flowers rendered from curved petals. All motion is clock-driven.
const tau=2*Math.PI
const colors=[
  ['#ffd4a5','#ff977d','#bd5b8b','#321929'],
  ['#fcf6ef','#a5d6ef','#9874cb','#1c1938'],
  ['#fff0c1','#ffbc65','#c68849','#2e1a10']
]
const stars=Array.from({length:350},()=>[Math.random()*1920,Math.random()*1080,Math.random()*6,Math.random()*2+1])
function layer(count,offset,color,tint,glow){
  const c=document.createElement('canvas')
  c.width=c.height=900
  const p=c.getContext('2d')
  p.translate(450,450)
  p.rotate(offset)
  for(let i=0;i<count;i++){
    p.rotate(tau/count)
    p.save()
    p.scale(.95+Math.sin(i*42)*.12,.92+Math.cos(i*13)*.08)
    const fill=p.createLinearGradient(0,0,0,-410)
    fill.addColorStop(0,glow+'bc')
    fill.addColorStop(.24,color+'36')
    fill.addColorStop(.67,tint+'67')
    fill.addColorStop(.91,color+'b5')
    fill.addColorStop(1,glow+'dd')
    p.beginPath()
    p.moveTo(0,0)
    p.bezierCurveTo(-40,-140,-225,-222,-110,-351)
    p.bezierCurveTo(-60,-413,-32,-374,0,-389)
    p.bezierCurveTo(89,-441,178,-355,131,-251)
    p.bezierCurveTo(98,-158,19,-130,0,0)
    p.fillStyle=fill
    p.fill()
    p.lineWidth=2
    p.strokeStyle=glow+'ad'
    p.stroke()
    p.clip()
    for(let k=-15;k<16;k++){
      p.beginPath()
      p.moveTo(0,0)
      p.bezierCurveTo(50,-140,k*15-15,-210,k*9,-420)
      p.strokeStyle=k%3?glow+'2d':glow+'55'
      p.lineWidth=k%3?.7:1.55
      p.stroke()
    }
    p.restore()
  }
  return c
}

export function garden(ctx){
  let palette,layers
  function tint(n){
    palette=colors[n]
    layers=[layer(9,0,palette[1],palette[2],palette[0]),layer(8,.32,palette[0],palette[2],palette[1]),layer(6,.6,palette[1],palette[0],palette[0])]
  }
  tint(0)
  function bloom(x,y,size,delay,t){
    const u=Math.max(0,Math.min(1,(t-delay)/6))
    if(!u)return
    const radius=size*(1-Math.pow(1-u,3))
    ctx.save()
    ctx.translate(x,y)
    ctx.globalCompositeOperation='screen'
    layers.forEach((c,i)=>{
      const r=radius*(1-i*.26)*(.96+.04*Math.cos(t*.5+i))
      ctx.save()
      ctx.rotate(i*.3+delay+Math.sin(t*.16+i)*.16)
      ctx.globalAlpha=.9-i*.08
      ctx.drawImage(c,-r,-r,r*2,r*2)
      ctx.restore()
    })
    for(let i=0;i<80;i++){
      const angle=i*2.39996
      const r=radius*(i/80)*.2
      ctx.fillStyle=i%4?palette[0]:'#fff9e6'
      ctx.beginPath()
      ctx.arc(Math.cos(angle)*r,Math.sin(angle)*r,Math.max(1,radius*.008),0,tau)
      ctx.fill()
    }
    ctx.restore()
  }
  function draw(mode,t){
    const [cream,warm,pink,dark]=palette
    const bg=ctx.createRadialGradient(960,510,0,960,510,1050)
    bg.addColorStop(0,dark)
    bg.addColorStop(1,'#030207')
    ctx.fillStyle=bg
    ctx.fillRect(0,0,1920,1080)
    if(mode===2){
      bloom(50,890,380,1.3,t)
      bloom(1870,230,380,1.6,t)
      bloom(270,307,420,0,t)
      bloom(1650,786,420,.35,t)
      bloom(760,4,228,1,t)
      bloom(1070,1080,242,1.15,t)
    }
    ctx.save()
    ctx.globalCompositeOperation='screen'
    for(let i=0;i<14;i++){
      ctx.beginPath()
      ctx.strokeStyle=(i%3?warm:pink)+(i===0?'cc':'38')
      ctx.lineWidth=i===0?2.4:1.2
      const shift=Math.cos(.44*t+i*.1)*120
      ctx.moveTo(-2,690+shift+i*10)
      ctx.bezierCurveTo(450,1600-i*14,1390,380+i*32,1925,875+shift)
      ctx.stroke()
    }
    for(const [x,y,j,r] of stars){
      const py=(y+1080-t*(j+5)%1080)%1080
      ctx.fillStyle=j>3?cream:warm
      ctx.globalAlpha=(.56+Math.sin(t*.8+y)*.4)*(mode===3?.24:1)
      ctx.beginPath()
      ctx.arc(x+Math.sin(t*.24+j)*38,py,r,0,tau)
      ctx.fill()
    }
    ctx.restore()
    return cream
  }
  return {draw,tint}
}
