// Authoritative race, transport and timing checks · Gordey_ap01
import {makeShow} from '../scripts/crowd.mjs'
import {Race,phase,result} from '../site/crowd/rules.js'
import {once} from 'node:events'
import WebSocket from 'ws'
import assert from 'node:assert/strict'
import {setTimeout as delay} from 'node:timers/promises'
import {randomBytes} from 'node:crypto'
assert.equal(phase(2999)[0],'count')
assert.equal(phase(8000)[0],'rest')
const physics=new Race();physics.start(0)
physics.advance(22000,[1,.25])
assert.deepEqual(physics.snapshot().points,[1000,250])
assert.equal(result([12,12]),'НИЧЬЯ!')
const show=await makeShow({controlPort:0,guestPort:0,test:true})
const sockets=[]
const until=async (check,time=3500)=>{
  const t=performance.now()
  while(!check()){
    assert(performance.now()-t<time,'Timeout waiting for '+check)
    await delay(25)
  }
}
async function ws(url){
  const c=new WebSocket(url.replace('http','ws'),{origin:new URL(url).origin})
  sockets.push(c)
  c.on('message',raw=>Object.assign(c,JSON.parse(raw)))
  await once(c,'open');return c
}
let timer
try{
  assert.equal((await fetch(show.back+'/crowd.html')).status,404)
  assert.equal((await fetch(show.back+'/control')).status,404)
  const html=await (await fetch(show.link())).text()
  assert.match(html,/getUserMedia/)
  assert(!html.includes('/*CODE*/'))
  const pc=await ws(show.host+'/control')
  const join=async()=>{
    const c=await ws(show.link().replace('/j/','/s/'))
    c.send(JSON.stringify({join:randomBytes(16).toString('hex')}))
    c.send('{"mode":"mic"}')
    return c
  }
  const players=await Promise.all(Array.from({length:120},join))
  await until(()=>pc.mic?.every(i=>i===60))
  pc.send('go')
  await until(()=>pc.stage==='count')
  pc.send('pause');await until(()=>pc.paused)
  const late=await join()
  await until(()=>late.wait)
  late.send('{"go":true}')
  assert(pc.paused)
  pc.send('pause')
  timer=setInterval(()=>players.forEach(c=>c.send(c.team?'25':'75')),100)
  await until(()=>pc.stage==='race',4800)
  await until(()=>pc.points[0]>28)
  assert(pc.points[0]>pc.points[1]*2)
  assert.deepEqual(pc.talk,[60,60])
  await until(()=>pc.stage==='end',24000)
  assert.deepEqual(pc.points,[750,250])
  console.log('120 clients, paused countdown, late guest waiting, server finish',pc.points)
  pc.send('reset')
  await until(()=>pc.stage==='lobby'&&pc.count.every(i=>i===0))
}finally{
  clearInterval(timer)
  for(const s of sockets)s.terminate()
  show.close()
}
