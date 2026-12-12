import {both,seq,limit,C,white,gold,panel,dim} from './tools.js'

export function painter(canvas){
  const g=canvas.getContext('2d',{alpha:false})
  const temp=document.createElement('canvas'), tiny=temp.getContext('2d')
  const stars=seq(134,i=>[(i*7919)%1600,(i*211)%900,1+i%3*.42])
  const p={
    photo:null,qr:null,
    text(value,x,y,size=42,color=white,width=1490,serif=false){
      g.font=(serif?'italic 500 ':'650 ')+size+'px '+(serif?'cormorant, Georgia':'manrope, "Segoe UI Symbol"')+',sans-serif'
      g.textAlign='center'
      g.textBaseline='middle'
      g.fillStyle=color
      g.fillText(String(value),x,y,width)
    },
    box(x,y,w,h,fill,border,r=18){
      g.beginPath();g.roundRect(x,y,w,h,Math.max(0,Math.min(w/2,h/2,r)))
      if(fill){g.fillStyle=fill;g.fill()}
      if(border){g.lineWidth=2;g.strokeStyle=border;g.stroke()}
    },
    dot(x,y,r,fill,border,width=2){
      g.beginPath();g.arc(x,y,r,0,Math.PI*2)
      if(fill){g.fillStyle=fill;g.fill()}
      if(border){g.lineWidth=width;g.strokeStyle=border;g.stroke()}
    },
    flame(x,y,c){
      g.save();g.shadowBlur=26;g.shadowColor=c
      g.beginPath();g.moveTo(x,y-34);g.bezierCurveTo(x-51,y+41,x+52,y+41,x,y-34)
      g.fillStyle=c;g.fill();g.restore()
    },
    line(x,y,x1,y1,color,w){
      g.lineWidth=w;g.strokeStyle=color;g.lineCap='round'
      g.beginPath();g.moveTo(x,y);g.lineTo(x1,y1);g.stroke()
    },
    bar(x,y,w,h,progress,c){
      p.box(x,y,w,h,'#ffffff1c')
      if(progress>0)p.box(x,y,limit(progress,0,1)*w,h,c)
    },
    grid(x,y,width,cols,values,bg,fg,full=true){
      const size=full?width/cols:width
      const left=x-cols*size/2, top=y-Math.ceil(values.length/cols)*size/2
      values.forEach((v,k)=>{
        const a=left+k%cols*size,b=top+Math.floor(k/cols)*size
        p.box(a+5,b+5,size-10,size-10,bg(k),'#ffffff18',14)
        p.text(v,a+size/2,b+size/2,Math.min(83,size*.46),fg(k),size-22)
      })
    },
    tile(left,y,size,index){
      const img=p.photo
      if(!img?.naturalWidth)return
      const d=Math.min(img.naturalWidth,img.naturalHeight),x=(img.naturalWidth-d)*(img.dataset.cover? .91:.5)
      g.drawImage(img,x+index%3*d/3,(img.naturalHeight-d)/2+Math.floor(index/3)*d/3,d/3,d/3,left,y,size,size)
    },
    pixel(x,y,w,h,res){
      const img=p.photo
      if(!img?.naturalWidth)return
      temp.width=res;temp.height=res/2
      const ratio=Math.max(res/img.width,temp.height/img.height)
      tiny.drawImage(img,(res-img.width*ratio)/2,(temp.height-img.height*ratio)/2,img.width*ratio,img.height*ratio)
      g.imageSmoothingEnabled=false
      g.drawImage(temp,x,y,w,h)
      g.imageSmoothingEnabled=true
    },
    back(id,time){
      const theme=['#452336','#173247','#35305c','#214744','#432954','#4a263b','#483d29','#24365d','#1b3c4b','#422b58'][Math.floor((id-1)/5)]
      const bg=g.createRadialGradient(400,200,30,850,410,1040)
      bg.addColorStop(0,theme);bg.addColorStop(.7,'#171527');bg.addColorStop(1,'#0d0d1b')
      g.fillStyle=bg;g.fillRect(0,0,1600,900)
      stars.forEach(([x,y,r],j)=>p.dot(x,(y+time*(j%11+2))%900,r,'#ffd3ab42'))
      p.line(66,849,1534,849,'#ffffff24',1)
      p.text('L U M É     /     Gordey_ap01',800,876,20,dim)
    },
    totals(tally,clock){
      p.back(26,clock)
      const {names,wins,count,joint,last}=tally
      const result=wins[0]===wins[1]?(joint===count?'Это общая победа!':'Ничья!'):'Победа · '+names[Number(wins[1]>wins[0])]
      p.text('L U M É     /     И Т О Г И  В Е Ч Е Р А',800,86,33,gold)
      p.text(result,800,208,99,white,1380,true)
      both((i,x,c)=>{
        p.box(x-315,323,630,275,c+'19',c,38)
        p.text(names[i],x,393,47,c,553)
        p.text(wins[i],x,501,108,white)
      })
      p.text('Победы сторон   ·   Игр '+count+'   ·   Вместе '+joint+'   ·   Ничьих '+(count-wins[0]-wins[1]-joint),800,683,37,gold)
      p.text('Последний раунд   /   '+last.title+'     '+last.points.join(' : '),800,771,32,dim)
    },
    display(s,state,clock){
      p.back(s.id,clock)
      const title=s.game.title
      if(state==='join'&&p.qr){
        p.text('Подключайтесь',483,230,92,white,790,true)
        p.text('Наведите камеру телефона на QR-код',478,360,35,dim,773)
        p.text('Выберите сторону и следите за экраном',478,423,34,dim,793)
        p.text('Дальше · '+title,480,637,54,gold,770)
        g.imageSmoothingEnabled=false
        g.drawImage(p.qr,928,156,576,576)
        g.imageSmoothingEnabled=true
        return
      }
      p.text(title,800,65,46,white,640)
      p.text(s.game.genre.toUpperCase()+'     /     '+String(s.id).padStart(2,'0'),800,116,20,gold)
      both((i,x,c)=>{
        const x1=i?1371:229
        p.box(x1-168,29,336,94,c+'1c',c+'70',28)
        p.text(s.labels[i],x1-43,78,32,c,203)
        p.text(s.points[i],x1+101,78,s.t-s.flash[i]<.24?53:43,white,98)
      })
      p.line(63,149,1537,149,'#ffffff22',1)
      if(state==='end'){
        seq(75,j=>{
          const x=j*5557%1600,y=(j*133+clock*(31+j%40))%900
          if((x<335||x>1265)&&y>157&&y<820)p.line(x,y,x+8,y+12,[...C,gold][j%3],6)
        })
        if(s.id===50){
          p.text('Финальный титр',800,230,68,gold,1240,true)
          s.story.forEach((v,k)=>p.text(v,800,344+k*78,47,white))
        }else if(s.id===39){
          p.pixel(405,199,790,395,790);p.text(s.winner(),800,682,66,gold)
        }else{
          p.text(s.game.joint?'♥':'♛',800,287,125,gold)
          p.text(s.winner(),800,466,96,white,1330,true)
          p.text(s.points.join('     :     '),800,618,84,gold,1220)
          if(!s.game.joint&&s.endText)p.text(s.endText,800,737,39)
        }
        p.text('Ф И Н А Л',800,801,23,gold)
        return
      }
      s.view(p)
      if(state==='pause'){
        p.box(0,150,1600,605,'#100d1cdd',null,0)
        p.text('Антракт',800,449,115,gold,1350,true)
      }
      const left=Math.max(0,Math.ceil(s.duration-s.t))
      p.bar(72,754,1456,5,left/s.duration,gold)
      p.text(s.tip,729,804,30,white,1310)
      p.text(left+' с',1450,805,32,gold,132)
    }
  }
  return p
}
