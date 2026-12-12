// LAN integration · Gordey_ap01
import {once} from 'node:events'
import {hall} from '../scripts/hall.mjs'
import assert from 'node:assert/strict'
import WebSocket from 'ws'

const server=hall({bind:'127.0.0.1',port:0})
await once(server,'listening')
const origin='http://127.0.0.1:'+server.address().port
const clients=[]
function client(path){
  const c=new WebSocket(origin.replace('http','ws')+'/'+path,{origin})
  clients.push(c)
  return c
}
const read=async ws=>JSON.parse((await once(ws,'message',{signal:AbortSignal.timeout(3000)}))[0].toString())
try{
  const http=async path=>(await fetch(origin+'/'+path)).status
  for(const name of ['hall-info','games.html','guest.html','games/pad.css','games/connection.js','games/vendor/qr.mjs','game-study.html'])assert.equal(await http(name),200)
  for(const name of ['.env','scripts/hall.mjs','package.json','games/%2e%2e%2fhall-info'])assert.equal(await http(name),404,name)
  const host=client('control')
  const {room}=await read(host)
  assert.match(room,/^[a-f0-9]{32}$/)
  const a=client(room),b=client(room)
  await Promise.all([once(a,'open'),once(b,'open')])
  const reply=read(host)
  a.send('{"side":0}')
  const {from,data}=await reply
  assert.deepEqual(data,{side:0})
  let leak=false
  b.on('message',()=>{leak=true})
  const response=read(a)
  host.send(JSON.stringify({to:from,data:{hint:'private'}}))
  assert.deepEqual(await response,{hint:'private'})
  const leaving=read(host)
  a.close()
  assert.deepEqual(await leaving,{left:from})
  const ended=once(b,'close')
  host.close()
  await ended
  assert(!leak)
  console.log('Room routing, guest isolation and teardown passed.')
}finally{
  for(const c of clients)c.terminate()
  server.close()
}
