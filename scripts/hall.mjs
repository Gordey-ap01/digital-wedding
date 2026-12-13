// Isolated game relay. No filesystem writes, contact details, audio or guest media.
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {networkInterfaces} from 'node:os'
import {randomBytes} from 'node:crypto'
import {pathToFileURL} from 'node:url'
import {WebSocketServer, WebSocket} from 'ws'

const code=()=>randomBytes(16).toString('hex')
const types={html:'text/html',css:'text/css',js:'text/javascript',mjs:'text/javascript',webp:'image/webp',woff2:'font/woff2',svg:'image/svg+xml',json:'application/json'}
const local=req=>req.socket.remoteAddress==='127.0.0.1'&&['127.0.0.1','localhost'].includes(req.headers.host?.split(':')[0])
export function hall({port=49372,bind='0.0.0.0'}={}){
  const addresses=Object.values(networkInterfaces()).flat().filter(x=>x.family==='IPv4'&&!x.internal&&/^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(x.address)).map(x=>x.address)
  if(bind==='127.0.0.1'||!addresses.length)addresses.splice(0,addresses.length,'127.0.0.1')
  const validHost=req=>[...addresses,'127.0.0.1','localhost'].includes(req.headers.host?.split(':')[0])
  const server=createServer(async(req,res)=>{
    const reject=()=>res.writeHead(404).end()
    if(req.method!=='GET'||!validHost(req))return reject()
    const file=req.url.split('?')[0].slice(1)||'games.html'
    if(local(req)&&['crowd.html','crowd-study.html'].includes(file))return res.writeHead(302,{Location:'https://gordey-ap01.github.io/digital-wedding/'+file}).end()
    if(file==='hall-info'&&local(req))return res.writeHead(200,{'Content-Type':'application/json'}).end(JSON.stringify({addresses}))
    if(!/^(?:games\/(?:vendor\/)?|assets\/|data\/)?[a-zA-Z0-9_-]+\.[a-z0-9]+$/.test(file))return reject()
    if(!local(req)&&!/^guest\.html$|^base\.css$|^games\/pad\.css$|^games\/(controller|connection|input)\.js$|^assets\/(mark\.svg|[\w-]+\.woff2)$/.test(file))return reject()
    const mime=types[file.split('.').at(-1)]
    if(!mime)return reject()
    try{
      const data=await readFile(new URL('../site/'+file,import.meta.url))
      res.writeHead(200,{'Content-Type':mime,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'})
      res.end(data)
    }catch{reject()}
  })
  const relay=new WebSocketServer({noServer:true,maxPayload:16384})
  const rooms=new Map()
  server.on('upgrade',(req,socket,head)=>{
    if(!validHost(req)||req.headers.origin!=='http://'+req.headers.host)return socket.destroy()
    const path=req.url.slice(1)
    const host=path==='control'
    if(host?!local(req):!rooms.has(path))return socket.destroy()
    relay.handleUpgrade(req,socket,head,ws=>{
      if(host){
        const id=code(),players=new Map()
        rooms.set(id,{ws,players})
        ws.send(JSON.stringify({room:id,addresses}))
        ws.on('message',raw=>{
          try{
            const {to,data}=JSON.parse(raw.toString())
            const guest=players.get(to)
            if(guest?.readyState===WebSocket.OPEN)guest.send(JSON.stringify(data))
          }catch{ws.close()}
        })
        ws.on('close',()=>{rooms.delete(id);for(const g of players.values())g.close()})
      }else{
        const room=rooms.get(path)
        if(!room||room.players.size>=64)return ws.close()
        const id=code()
        room.players.set(id,ws)
        let count=0,stamp=Date.now()
        ws.on('message',raw=>{
          if(Date.now()-stamp>=1000){count=0;stamp=Date.now()}
          if(++count>100||raw.length>768)return
          try{
            const data=JSON.parse(raw.toString())
            room.ws.send(JSON.stringify({from:id,data}))
          }catch{ws.close()}
        })
        ws.on('close',()=>{room.players.delete(id);if(room.ws.readyState===1)room.ws.send(JSON.stringify({left:id}))})
      }
      ws.on('error',()=>ws.terminate())
    })
  })
  return server.listen(port,bind)
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const server=hall()
  server.on('listening',()=>console.log('LUMÉ · Gordey_ap01 · http://127.0.0.1:49372/games.html   |   Ctrl+C для остановки'))
  server.on('error',e=>{console.error(e.message);process.exitCode=1})
}
