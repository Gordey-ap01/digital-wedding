// Game logic, timing, input restrictions and repeatable simulations · Gordey_ap01
import assert from 'node:assert/strict'
import {games,genres} from '../site/games/list.js'
import {session,programs} from '../site/games/engine.js'
import glyphs from '../site/games/glyphs.js'
import {readFileSync} from 'node:fs'

assert.equal(games.length,50)
assert.equal(programs.length,50)
assert.equal(new Set(games.map(g=>g.title)).size,50)
assert.equal(genres.length,10)
assert.equal((readFileSync(new URL('../site/game-study.html',import.meta.url),'utf8').match(/<article>/g)||[]).length,64)
let seed=748382
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
const view=new Proxy({}, {get:(_,key)=>(...args)=>{
  for(const a of args)if(typeof a==='number')assert(Number.isFinite(a),String(key))
  if(key==='text')assert.notEqual(args[0],undefined)
  if(key==='grid')args[4].forEach((_,n)=>{args[5](n);args[6](n)})
}})
for(const g of games){
  assert(glyphs[g.icon],g.title)
  assert(g.keys.length&&g.rule&&g.tip&&g.time>10,g.title)
  for(let mode=0;mode<5;mode++){
    const s=session(g.id)
    s.view(view)
    for(let k=0;k<g.time*10+2&&!s.final;k++){
      if(mode)for(let i=0;i<2;i++){
        const user=mode<3?'host':'player'+i
        const send=(n,d)=>s.input(i,n,user,d)
        send('mic',Math.random())
        send('draw',[Math.random(),Math.random(),k%7?1:0])
        if(Math.random()<mode*.19)send(Math.floor(Math.random()*s.keys[i].length))
        send(-1);send(99);send('mic',NaN);send('draw',[Infinity])
      }
      s.step(.1)
      if(!s.final&&k%3===0)s.view(view)
      assert(s.points.every(n=>Number.isSafeInteger(n)&&n>=0),g.title)
    }
    assert(s.final&&s.winner(),g.title)
    const result=[...s.points]
    s.input(1,0);s.step(4)
    assert.deepEqual(result,s.points)
  }
}
const race=session(1)
for(let k=0;k<240&&!race.final;k++){
  race.input(0,'mic','a',.6)
  race.input(1,'mic','b',k<50?1:0)
  race.step(.1)
}
assert(race.points[0]>race.points[1]&&race.winner().includes('Персик'))
const clap=session(2)
for(let j=0;j<12;j++){clap.input(0,0);clap.input(0,0);clap.step(.5)}
assert.deepEqual(clap.points,[12,0])
const joined=session(13)
for(let n=0;n<8;n++){
  for(let k=0;k<4;k++){joined.input(0,k);joined.input(1,k^1)}
  joined.step(.65)
}
assert(joined.final&&joined.points[0]===8)
const custom=session(27,{facts:[['Q',['a','b','c','d'],3]]})
custom.input(0,3);custom.input(1,3)
assert.deepEqual(custom.points,[3,2])
const row=session(42)
for(const [i,n] of [[1,2],[0,0],[1,4],[0,1],[1,5],[0,2]])row.input(i,n)
assert.deepEqual(row.points,[1,0])
const img=session(39)
img.input(1,0,'guest');img.input(1,0,'guest')
assert(!img.final)
img.input(1,0)
assert(img.final&&img.points[1]===10)
const show=session(49)
for(const n of [0,1,2])show.input(0,n,'guest')
assert(!show.final)
for(const n of [0,1,2])show.input(0,n)
assert(show.final&&show.points[0]===13)
const story=session(50)
for(let j=0;j<5;j++){
  story.input(0,1,'same')
  story.input(0,2,'same')
  story.input(1,0,'another')
  story.advance()
  story.step(3)
}
assert(story.final&&story.story.length===5&&story.story[0].includes('лета'))
assert.deepEqual(story.points,[5,5])
console.log('50 games, 250 full simulations, input, scoring and winner checks passed.')
