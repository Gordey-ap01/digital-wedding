import {games} from './list.js'
import {both,limit} from './tools.js'
import action from './action.js'
import boards from './boards.js'
import duet from './duet.js'
import riddles from './riddles.js'
import party from './party.js'

export const programs=[...action,...boards,...duet,...riddles,...party]
export const facts=[
 ['Где они впервые встретились?',['В парке','На учёбе','В кафе','В поезде'],2],
 ['Куда они вместе ездили?',['На Байкал','К морю','В горы','В деревню'],1],
 ['Чем они увлеклись вдвоём?',['Танцами','Шахматами','Теннисом','Керамикой'],3],
 ['Какой питомец живёт у пары?',['Кот','Пёс','Попугай','Рыбка'],0],
 ['Первое совместное блюдо?',['Роллы','Пирог','Пицца','Паста'],2],
 ['Их любимое время года?',['Весна','Лето','Осень','Зима'],0]
]
export function session(id,config={}){
  config={facts,...config}
  const game=games[id-1]
  if(!game)throw Error('Номер игры')
  const sources=[new Map(),new Map()]
  const s={
    game,id,config,t:0,duration:game.time,points:[0,0],level:[0,0],labels:config.labels||['Персик','Мята'],
    keys:both(()=>[...game.keys]),hint:['',''],info:'',endText:'',final:false,flash:[-2,-2],
    tip:game.rule,press(){},tick(){},sound:(...args)=>config.sound?.(...args),
    add(i,v=1){this.points[i]=Math.max(0,this.points[i]+v);this.flash[i]=this.t},
    finish(text=''){this.final=true;if(text)this.endText=text},
    input(i,n,player='host',data){
      if(this.final||!(i===0||i===1)||typeof player!=='string')return
      if(n==='mic'){
        if(!game.mic||!Number.isFinite(data))return
        sources[i].set(player,[limit(data,0,1),this.t])
      }else if(n==='draw'){
        if(Array.isArray(data)&&data.length===3&&data.every(Number.isFinite))this.pen?.(i,data.map(v=>limit(v,0,1)),player)
      }else if(Number.isInteger(n)&&n>=0&&n<this.keys[i].length&&(!game.judge||player==='host'||(id===39&&this.keys[i].length===1))){
        this.press(i,n,player)
      }
    },
    step(delta){
      if(this.final||!Number.isFinite(delta)||delta<=0)return
      while(delta>1e-8&&!this.final){
        const dt=Math.min(.025,delta)
        this.t+=dt
        delta-=dt
        if(game.mic)both(i=>{
          let level=0
          for(const [key,[vol,time]] of sources[i]){
            if(this.t-time>.24)sources[i].delete(key)
            else level=Math.max(level,vol)
          }
          this.level[i]=level
        })
        this.tick(dt)
        if(this.t>=this.duration-1e-7)this.finish()
      }
    },
    winner(){
      if(game.joint)return this.endText||'Вместе до финала'
      if(this.points[0]===this.points[1])return 'Ничья!'
      return 'Победа · '+this.labels[Number(this.points[1]>this.points[0])]
    }
  }
  programs[id-1](s)
  return s
}
