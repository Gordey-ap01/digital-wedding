// Offline deterministic film render · Gordey_ap01
import {createCanvas,GlobalFonts} from '../.tmp/studio/node_modules/@napi-rs/canvas/index.js'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {writeFileSync} from 'node:fs'
import {studio,ink,lemon,rose,paper,mint,PI,tau,cos,sin,clamp} from '../site/crowd/art.js'
GlobalFonts.registerFromPath('site/crowd/cyr.woff2','Festival')
GlobalFonts.registerFromPath('site/crowd/lat.woff2','Festival')
const movie=process.argv.includes('--movie')
const width=movie?1920:960,height=width*9/16, fps=25
const canvas=createCanvas(width,height),g=canvas.getContext('2d')
g.scale(width/1600,width/1600)
const {at,box,oval,line,poly,spark,heart,text,grad,club,goose,limo,confetti}=studio(g)
function ribbon(s,x,y,size,c=lemon,w=655,r=-.05){
  at(x,y,1,r,()=>{
    box(-w/2,-size*.78,w,size*1.56,16,c,ink,7)
    text(s,0,3,size,ink,w-47)
  })
}
function cake(x,y,n,t){
  at(x,y,1,0,()=>{
    box(-239,-10,478,30,12,paper,ink)
    line([[0,15],[0,59]],paper,24)
    oval(0,63,131,16,paper,ink)
    for(let i=0;i<Math.floor(n);i++){
      const w=402-24*i,span=n-i-1,d=-74-70*i-310*(1-clamp(span*6))**2
      at(6*i*sin(t*4),d,1,.033*sin(i+t*2),()=>{
        box(-w/2,0,w,66,12,i%2?rose:lemon,ink)
        box(-w/2-2,0,w+4,24,10,paper,ink)
        for(let j=25;j<w-15;j+=44)heart(-w/2+j,44,12,ink)
      })
    }
  })
}
function bouquet(x,y,s,r,broccoli){
  at(x,y,s,r,()=>{
    poly([[-64,0],[64,0],[19,137],[-19,137]],'#70d880',ink)
    for(let j=0;j<7;j++){
      const a=j*tau/7
      oval(cos(a)*63,sin(a)*52,42,37,broccoli?'#48be6e':j%2?rose:'#ffa7ce',ink,4)
      if(!broccoli)oval(cos(a)*63,sin(a)*52,16,15,lemon)
    }
    oval(0,0,51,48,broccoli?'#258444':paper,ink)
    if(broccoli)for(let k=0;k<37;k++)oval(37*sin(k*7),37*cos(k*8),6,5,'#88df89')
    else heart(0,0,31,rose)
    box(-39,86,78,22,6,broccoli?'#307947':lemon,ink)
  })
}
function frame(t){
  const scene=Math.floor(t/8),age=t%8,beat=t*2,b=beat%1
  const bounce=sin(t*tau),jump=Math.max(0,cos(t*PI+PI)*1.24-.24),snap=Math.pow(Math.max(0,cos(t*tau)),4)
  club(t,[0,2,1,3,0,1,2,0][scene])
  const x=1060
  function shade(dx=0){oval(x+dx,785,190-jump*47,22,'#140822a6')}
  function words(lines,tag,foot){
    const u=clamp(age*4)
    at(382-900*(1-u)**3,430,1+.013*cos(t*tau),-.047,()=>{
      ribbon(tag,0,-184,40,mint,554,.02)
      lines.forEach((v,j)=>text(v,0,-48+j*113,105,j?lemon:paper,681,ink))
      if(foot)text(foot,0,198,33,paper,657,ink)
    })
  }
  if(scene===0){
    shade(33)
    const s=1.38+Math.sin(beat*PI)*.035
    goose(1136,527,s,t,age<4?'dance':'wave',1)
    if(age<4)words(['ГУСЬ НА','СВАДЬБЕ'],'РАЗМИНКА','Со стороны невесты')
    else words(['ПОВТОРЯЙ','ЗА МНОЙ!'],'ВЕСЬ ЗАЛ','Можно даже сидя')
    if(age>5)ribbon(String(Math.ceil(8-age)),1370,209,94,lemon,155,.085)
  }
  if(scene===1){
    const wind=clamp((age-3)*.35)
    words(['МАШЕМ','РУКАМИ!'],'01    /    ВЕТЕР','Сильнее, фата ещё здесь!')
    shade(75)
    for(let j=0;j<24;j++){
      const a=1550-((t*(450+700*wind)+j*317)%1500)
      line([[a,142+26*j],[a+80+48*sin(j*2),142+26*j]],'#bcfff346',5)
    }
    goose(1130,539+8*bounce,1.21,t,'wave',wind,-.06-.22*wind)
    const u=Math.max(0,age-5.3)
    at(1090-90*wind+u*151,221+11*bounce-135*sin(u*3.1),1.2,u*5-.18,()=>{
      for(let j=-4;j<=4;j++)oval(j*29,10+Math.abs(j)*8,38,33,j%2?'#e6842a':'#ffd248',ink,5)
    })
    if(u>.3)ribbon('ПАРИК!',1160,687,52,rose,403,.09)
  }
  if(scene===2){
    words(['ХЛОП!','ЕЩЁ ХЛОП!'],'02    /    ТОРТ','Хлопок добавляет этаж')
    goose(918,550,1.13,t,'clap',snap,.08*sin(t*PI))
    const n=age<1?0:age<5?Math.floor(age):Math.min(9,5+Math.floor((age-5)*2))
    cake(1320,712,n+age%(age<5?1:.5),t)
    if(age>6.1)ribbon('Я НА ДИЕТЕ',929,147,44,lemon,459,.073)
    if(snap>.3)spark(923,499,100*snap,lemon,.1*t)
  }
  if(scene===3){
    words(['ЛОВИ','БУКЕТ!'],'03    /    РУКИ ВВЕРХ','Три броска. Всем хватит!')
    shade(32)
    const f=age%2,u=clamp((f-.07)*1.08)
    goose(1128,578,1.03,t,'catch',jump,.06*bounce)
    if(age>=2){
      const veg=age>=6
      bouquet(1640-536*u,85+156*u-100*sin(u*PI)+clamp((f-1)*2)*118,veg?1.12+.55*u:.8+u*.36,-tau*u,veg)
      if(veg&&f>1.09)ribbon('БРОККОЛИ?!',1142,604,53,mint,513,.068)
    }
  }
  if(scene===4){
    words(['ПРЫГ!','И ЕЩЁ!'],'04    /    КОРТЕЖ','Сидя подними ладони')
    const f=age%2,hop=age<2?.36*jump:jump
    shade(55)
    goose(1114,607-203*hop,.97+.05*hop,t,'jump',hop,.12*sin(t*PI))
    if(age>2){
      const e=age>=6?410:0
      limo(1114+(f-1)*(e?970:777),682,1,e,t*13,age<4?rose:mint)
      if(e&&f>.51)ribbon('ЛИМУЗИН?!',1266,176,49,lemon,437,.061)
    }
  }
  if(scene===5){
    const passport=age>4,f=age%4,freeze=f>=2
    words(freeze?['ДЕРЖИ','ПОЗУ!']:['ЗАМРИ!','СНИМАЮ!'],'05    /    ФОТО',passport?'Лицо как на паспорт':'Твоя лучшая поза')
    if(freeze){
      const sc=1+.09*(1-clamp((f-2)*4))
      at(1123,441,sc,passport?.05:-.075,()=>{
        box(-306,-346,612,701,5,paper,ink)
        box(-282,-317,564,571,3,passport?'#b9dcff':'#ffb48e')
        g.save();g.beginPath();g.rect(-281,-316,562,570);g.clip()
        goose(0,129,1.48,1.2,passport?'passport':'freeze')
        g.restore()
        text(passport?'ПРИНЯТ В СЕМЬЮ':'ШЕДЕВР!',0,306,39,ink,529)
      })
      if(f<2.17){g.fillStyle='rgba(255,251,238,'+(.68*(1-(f-2)/.17))+')';g.fillRect(0,0,1600,900)}
    }else{
      goose(1100,513,1.26,t,passport?'passport':'dance')
      ribbon(String(Math.ceil(2-f)),1392,147,72,mint,137,.05)
    }
  }
  if(scene===6){
    const j=Math.floor(age/2),mess=['ЕЩЁ РАЗ','МАШЕМ!','ХЛОП!','ПРЫГ!'][j]
    words(['ВСЕ',mess],'06    /    УСКОРЯЕМСЯ','Раз, два, три, четыре!')
    for(let k=0;k<3;k++){
      const v=j===2?snap:Math.max(0,bounce)
      goose(826+288*k,601-(j===3?v*150:30*sin(t*tau+k)),.74,t,['dance','wave','clap','jump'][j],v,.16*sin(t*tau+k),k%2)
    }
    if(j===2)for(let k=0;k<3;k++)spark(826+288*k,564,76*snap,lemon)
  }
  if(scene===7){
    for(let i=-1;i<=1;i++)goose(800+i*492,age<4?626:598,1-.16*Math.abs(i),t,age<4?'clap':'dance',snap,.15*bounce,i!==0)
    confetti(t,115)
    text(age<4?'ЗА МОЛОДЫХ!':'ВСЕ НА ТАНЦПОЛ!',800,182,115+6*bounce,lemon,1482,ink)
    if(age>4)ribbon('ГУСЬ ОСТАЁТСЯ',800,355,36,mint,492,.04)
  }
  if(scene<7){
    for(let i=0;i<8;i++)oval(655+i*42,841,age>=i?11:7,age>=i?11:7,age>=i?lemon:'#766f9f')
  }
  text('LUMÉ    /    Gordey_ap01',225,850,20,paper,341)
  text('ВЕСЬ ЗАЛ',1436,850,20,paper,232)
}
if(!movie){
  for(const t of [2.4,10.6,22.17,31.33,35,39,46.56,58]){frame(t);writeFileSync('.tmp/film'+t+'.jpg',canvas.toBuffer('image/jpeg',91))}
}else{
  const child=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',width+'x'+height,'-r',String(fps),'-i','pipe:0','-i','.tmp/dance.wav','-c:v','libx264','-preset','veryfast','-crf','19','-threads','6','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-movflags','+faststart','-metadata','artist=Gordey_ap01','site/crowd/goose.mp4'],{stdio:['pipe','ignore','inherit'],windowsHide:true})
  const done=once(child,'exit')
  for(let n=0;n<fps*64;n++){
    frame(n/fps)
    if(!child.stdin.write(Buffer.from(canvas.data())))await once(child.stdin,'drain')
  }
  child.stdin.end()
  const [code]=await done
  if(code)throw Error('ffmpeg '+code)
}
