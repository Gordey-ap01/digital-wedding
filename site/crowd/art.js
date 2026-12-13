// Original shapes for the wedding stage · Gordey_ap01
export const ink='#14132e',lemon='#ffdd4b',rose='#ff4978',mint='#55edd7',paper='#fffbe9'
export const {sin,cos,PI}=Math,tau=PI*2
export const clamp=x=>Math.min(1,Math.max(0,x))
export function studio(g){
  function at(x,y,s,r,fn){
    g.save();g.translate(x,y);g.rotate(r);g.scale(s,s);fn();g.restore()
  }
  function fill(c,b,w){
    if(c){g.fillStyle=c;g.fill()}
    if(b){g.strokeStyle=b;g.lineWidth=w;g.stroke()}
  }
  function box(x,y,w,h,r,c,b,d=5){
    g.beginPath();g.roundRect(x,y,w,h,r);fill(c,b,d)
  }
  function oval(x,y,rx,ry,c,b,w=5,r=0){
    g.beginPath();g.ellipse(x,y,rx,ry,r,0,tau);fill(c,b,w)
  }
  function poly(a,c,b,w=5){
    g.beginPath()
    a.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();fill(c,b,w)
  }
  function line(a,c,w){
    g.beginPath()
    a.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y))
    g.lineJoin=g.lineCap='round';fill(null,c,w)
  }
  function grad(y,h,a,b){
    const c=g.createLinearGradient(0,y,0,y+h);c.addColorStop(0,a);c.addColorStop(1,b);return c
  }
  function text(v,x,y,size,c=paper,w=1500,stroke='',align='center'){
    g.font='900 '+size+'px Festival, sans-serif'
    g.textAlign=align;g.textBaseline='middle'
    if(stroke){g.lineJoin='round';g.lineWidth=size*.12;g.strokeStyle=stroke;g.strokeText(v,x,y,w)}
    g.fillStyle=c;g.fillText(v,x,y,w)
  }
  function spark(x,y,r,c,a=0){
    at(x,y,r,a,()=>poly([[0,-1],[.18,-.21],[.85,0],[.18,.21],[0,1],[-.18,.21],[-.85,0],[-.18,-.21]],c))
  }
  function heart(x,y,r,c,a=0){
    at(x,y,r,a,()=>{
      g.beginPath();g.moveTo(0,.92);g.bezierCurveTo(-2.2,-.55,-.66,-1.47,0,-.55);g.bezierCurveTo(.66,-1.47,2.2,-.55,0,.92);fill(c)
    })
  }
  function confetti(t,n=72){
    for(let i=0;i<n;i++)at((i*179+78*sin(t*2+i)+1700)%1700-50,(i*391+t*(139+i%7*29))%1000-60,1,t*3+i,()=>{
      box(-5,-12,10,24,3,[lemon,rose,paper,mint][i%4])
    })
  }
  function club(t,theme=0){
    const [a,b]=[['#2b167d','#070e34'],['#852056','#2b103b'],['#106c86','#0b1c48'],['#793bc0','#31146b']][theme%4]
    g.fillStyle=grad(0,840,a,b);g.fillRect(0,0,1600,900)
    for(let j=0;j<8;j++){
      const left=j%2===0,x=left?-60:1660,y=20+(j>>1)*65,d=650+180*cos(t*1.6+j)+j*62
      poly([[x,y],[left?d:1600-d,776],[left?d+138:1462-d,776]],j%3?'#ffc9fb0e':'#d9f9ff16')
    }
    for(let i=0;i<60;i++){
      const x=45+i*479%1540,y=45+i*221%680
      spark(x,y,6+4*sin(4*t+i),i%3?'#fff5fb71':'#fffbaab5',.2*sin(2*t))
    }
    box(0,733,1600,167,0,grad(730,170,'#100d34','#321a60'))
    for(let i=-13;i<=13;i++)line([[800+i*70,733],[800+i*147,911]],'#c183ff55',2)
    for(const y of [736,753,780,824,890])line([[0,y],[1600,y]],'#d89cff55',3)
    line([[0,733],[1600,733]],mint,4)
  }
  function wheel(x,y,r,t){
    at(x,y,r/28,t,()=>{
      oval(0,0,28,28,ink,paper,3)
      oval(0,0,17,17,'#737197')
      for(let j=0;j<6;j++)oval(10*cos(j*PI/3),10*sin(j*PI/3),3,3,paper)
      oval(0,0,6,6,lemon)
    })
  }
  function limo(x,y,s,extension,t,color=rose){
    at(x,y,s,0,()=>{
      const e=extension
      oval(0,29,133+e/2,13,'#0e07183b')
      box(-81-e/2,-65,158+e,63,29,color,ink,6)
      box(-73-e/2,-56,141+e,55,22,grad(-56,43,'#416187',ink),ink,4)
      for(let i=-e/2;i<=e/2;i+=70){
        line([[i-18,-53],[i-8,-10]],color,6);line([[i+10,-44],[i+23,-28]],'#ffffff88',4)
      }
      box(-125-e/2,-20,250+e,55,24,grad(-20,55,color,'#b52f65'),ink,5)
      box(-125-e/2,9,250+e,5,2,paper)
      box(105+e/2,-8,24,16,7,lemon,ink,3)
      wheel(-76-e/2,24,30,t);wheel(81+e/2,24,30,t)
      oval(0,5,27,27,paper,ink,3);heart(0,6,18,rose)
      for(let j=0;j<5;j++)oval(70+e/2+j*8,-23-j%2*9,8,[lemon,paper,rose][j%3])
    })
  }
  function goose(x,y,S,t,pose='dance',v=0,r=0,style=0){
    at(x,y,S,r,()=>{
      const bob=sin(t*tau*2),groove=sin(t*tau)
      const foot=pose==='jump'?v:0
      const white=grad(-190,380,'#ffffff','#dfe1fb')
      const orange='#ff9f1d', suit=style?rose:'#433294'
      for(const i of [-1,1]){
        const dy=pose==='dance'?Math.max(0,i*bob*24):42*foot
        at(i*56,148-dy,1,-i*(foot*.61+.03),()=>{
          line([[0,-61],[2,21]],ink,27);line([[0,-61],[2,21]],orange,16)
          oval(i*14,28,46,19,orange,ink,6)
          line([[-24,26],[4,25]],'#ffc96f',5)
        })
      }
      if(pose==='wave'){
        at(-120-40*v,-61,1,.6*v,()=>{
          poly([[65,-10],[-109,-65],[-78,-25],[-152,14],[57,53]],rose,ink,6)
          line([[-96,7],[64,9]],'#ffa6c4',7)
        })
      }
      at(0,bob*5,1,.04*groove,()=>{
        oval(0,32,144,135,ink,ink,5)
        oval(0,28,142,135,white,ink,6)
        oval(0,21,140,130,suit,ink,5)
        poly([[-88,-79],[0,124],[86,-78]],paper,ink,5)
        for(const i of [-1,1])poly([[i*83,-86],[i*112,-33],[i*75,-28],[i*91,-5],[0,124]],style?'#ff8baf':'#795fe2',ink,5)
        for(const dy of [29,57])oval(0,dy,7,7,ink)
        heart(88,19,17,lemon)
        const h=pose==='wave'?groove*.17:pose==='freeze'?-.34:pose==='passport'?0:groove*.085
        at(10*groove,-110,1,h,()=>{
          box(-65,-64,130,139,61,white,ink,6)
          oval(0,-62,114,106,white,ink,7)
          for(const d of [-1,1])oval(d*79,-39,19,12,'#ffb3a5')
          if(pose==='passport'){
            for(const i of [-1,1]){
              oval(i*44,-86,32,41,'#fff',ink,6)
              oval(i*45,-83,9,14,ink)
              line([[i*62,-140],[i*22,-132]],ink,6)
            }
          }else{
            for(const i of [-1,1])at(i*53,-86,1,-i*.09,()=>{
              box(-48,-34,96,72,28,grad(-37,70,'#412774','#0e0e2e'),ink,11)
              box(-48,-34,96,72,28,null,lemon,6)
              line([[-30,7],[-12,-17]],'#ffffffb3',8)
              line([[-12,14],[12,-17]],'#ffffff6e',5)
            })
            line([[-5,-90],[5,-90]],ink,9)
            spark(92,-111,12+6*bob,paper)
          }
          const q=pose==='passport'?0:Math.max(0,bob)*12
          oval(0,-13+q,48,18+q,'#be4d2a',ink,6)
          oval(0,-27,62,24,orange,ink,6)
          for(const d of [-1,1])oval(d*15,-36,3,4,'#a76425')
        })
        for(const i of [-1,1])poly([[0,-18],[i*49,-39],[i*49,6]],rose,ink,6)
        oval(0,-16,14,16,lemon,ink,4)
        for(const i of [-1,1]){
          let theta=-.32+.22*groove*i
          if(pose==='wave')theta=-2.48+.55*bob
          if(pose==='clap')theta=.38+1.23*v
          if(pose==='jump'||pose==='catch')theta=-.55-v*1.94
          if(pose==='freeze')theta=i>0?-2.25:.32
          if(pose==='passport')theta=.04
          at(i*119,-35,1,theta*i,()=>{
            oval(0,67,45,91,'#fdfcff',ink,6)
            for(let k=-1;k<=1;k++)line([[12*k,105],[16*k,130-Math.abs(k)*4]],'#b4b1d5',4)
          })
        }
      })
    })
  }
  return {at,box,oval,line,poly,spark,heart,text,grad,club,goose,limo,confetti}
}
