// Guests send only short input events. PeerJS is loaded only for online rooms.
async function peer(){
  if(!window.Peer)await new Promise((ok,no)=>{
    const script=document.createElement('script')
    script.src='games/vendor/peerjs.min.js';script.onload=ok;script.onerror=no
    document.head.append(script)
  })
  return new window.Peer('lume-'+crypto.randomUUID(),{debug:0})
}
function channel(path){
  return new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/'+path)
}
export async function server(lan,events){
  if(lan){
    const ws=channel('control')
    ws.onmessage=e=>{
      const obj=JSON.parse(e.data)
      if(obj.room)events.ready(obj.addresses.map(ip=>'http://'+ip+':'+location.port+'/guest.html#lan='+obj.room))
      else if(obj.left)events.leave(obj.left)
      else events.receive(obj.from,obj.data)
    }
    ws.onclose=()=>events.fail('Локальный сервер недоступен')
    return {send(to,data){if(ws.readyState===1)ws.send(JSON.stringify({to,data}))},close(){ws.onclose=null;ws.close()}}
  }
  const p=await peer(),links=new Map()
  p.on('open',id=>{
    const url=new URL('guest.html',location.href)
    if(url.hostname==='127.0.0.1'||url.hostname==='localhost')url.href='https://gordey-ap01.github.io/digital-wedding/guest.html'
    events.ready([url.href+'#p='+id])
  })
  p.on('connection',conn=>{
    if(links.size>=16||links.has(conn.peer)){conn.close();return}
    links.set(conn.peer,conn)
    conn.on('data',data=>events.receive(conn.peer,data))
    conn.on('close',()=>{events.leave(conn.peer);links.delete(conn.peer)})
    conn.on('error',()=>conn.close())
  })
  p.on('error',err=>{if(!p.open)events.fail('Нет связи с PeerJS · '+err.type)})
  p.on('disconnected',()=>events.fail('Сервер подключения недоступен. Пересоздайте комнату.'))
  return {send(id,data){const c=links.get(id);if(c?.open)c.send(data)},close(){p.removeAllListeners();p.destroy()}}
}
export async function guest(events){
  const hash=new URLSearchParams(location.hash.slice(1))
  const id=hash.get('p'),lan=hash.get('lan')
  if(lan&&/^[a-f0-9]{32}$/.test(lan)){
    const c=channel(lan)
    c.onopen=events.open
    c.onmessage=e=>events.data(JSON.parse(e.data))
    c.onclose=events.fail
    return data=>{if(c.readyState===1)c.send(JSON.stringify(data))}
  }
  if(!/^lume-[0-9a-f-]{36}$/.test(id))throw Error('Нужна ссылка из комнаты ведущего')
  const p=await peer()
  let conn
  p.on('open',()=>{
    conn=p.connect(id,{reliable:true,serialization:'json'})
    conn.on('open',events.open)
    conn.on('data',events.data)
    conn.on('error',events.fail)
    conn.on('close',events.fail)
  })
  p.on('error',events.fail)
  return data=>{if(conn?.open)conn.send(data)}
}
