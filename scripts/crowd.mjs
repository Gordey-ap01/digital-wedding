// Local producer and independent HTTPS-facing guest service · Gordey_ap01
import {Race} from '../site/crowd/rules.js'
import {createServer} from 'node:http'
import {readFileSync,createReadStream,existsSync,statSync} from 'node:fs'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {randomBytes} from 'node:crypto'
import {spawn} from 'node:child_process'
import {WebSocketServer} from 'ws'
const root=new URL('../site/',import.meta.url),file=path=>new URL(path,root)
const read=name=>readFileSync(file('crowd/'+name),'utf8')
const send=(c,data)=>{if(c.readyState===1&&c.bufferedAmount<32000)c.send(JSON.stringify(data))}
const both=f=>[f(0),f(1)]
const nonce=()=>randomBytes(16).toString('hex')
const addr='127.0.0.1'
function deny(res){res.writeHead(404).end()}
function assertHttps(value){
  const u=new URL(value)
  if(u.protocol!=='https:'||u.username||u.password||u.pathname!=='/'||u.search||u.hash)throw Error('SHOW_ORIGIN must be an HTTPS origin')
  return u.origin
}
export async function makeShow({controlPort=49381,guestPort=49382,publicURL='',test=false,limit=150}={}){
  let room=nonce()
  const guests=new Map(),hosts=new Set(),race=new Race()
  const fixed=publicURL?assertHttps(publicURL):''
  let guide='',url='',tunnel,attempt=0,stopped=false,roster=[0,0]
  const html=read('guest.html').replace('/*STYLE*/',read('guest.css')).replace('/*CODE*/',read('guest.js'))
  const audience=createServer((req,res)=>{
    res.setHeader('Cache-Control','no-store')
    res.setHeader('Referrer-Policy','no-referrer')
    res.setHeader('X-Content-Type-Options','nosniff')
    res.setHeader('Permissions-Policy','microphone=(self), camera=()')
    res.setHeader('Content-Security-Policy',"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self' wss:; frame-ancestors 'none'; base-uri 'none'")
    if(req.url==='/live'&&req.method==='GET')return res.writeHead(200).end('LUME')
    if(!url||req.method!=='GET'||req.url!=='/j/'+room)return deny(res)
    res.writeHead(200,{'Content-Type':'text/html;charset=utf-8'}).end(html)
  })
  const consoleApp=createServer((req,res)=>{
    const valid=addr+':'+consoleApp.address().port
    if(req.headers.host!==valid||req.method!=='GET')return deny(res)
    const name=req.url.split('?')[0].slice(1)||'crowd.html'
    if(!/^(crowd(-study)?\.html|games\/vendor\/qr\.mjs|crowd\/[\w.-]+\.(js|css|woff2|webp|mp4)|assets\/(mark\.svg|grandprix\.webp|manrope-[\w-]+\.woff2))$/.test(name))return deny(res)
    const path=file(name)
    if(!existsSync(path))return deny(res)
    const size=statSync(path).size
    const type={html:'text/html',mjs:'text/javascript',js:'text/javascript',css:'text/css',svg:'image/svg+xml',mp4:'video/mp4',woff2:'font/woff2',webp:'image/webp'}[name.split('.').at(-1)]
    res.setHeader('Content-Type',type)
    res.setHeader('X-Frame-Options','DENY')
    res.setHeader('Cache-Control','no-cache')
    let start=0,end=size-1
    const range=req.headers.range?.match(/^bytes=(\d+)-(\d*)$/)
    if(range){
      start=+range[1];end=Math.min(end,Number(range[2]||end))
      if(start>end)return res.writeHead(416).end()
      res.statusCode=206
      res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+size)
    }
    res.setHeader('Accept-Ranges','bytes');res.setHeader('Content-Length',end-start+1)
    createReadStream(path,{start,end}).on('error',()=>res.destroy()).pipe(res)
  })
  await new Promise((ok,no)=>consoleApp.once('error',no).listen(controlPort,addr,ok))
  try{await new Promise((ok,no)=>audience.once('error',no).listen(guestPort,addr,ok))}
  catch(e){consoleApp.close();throw e}
  const host='http://'+addr+':'+consoleApp.address().port,back='http://'+addr+':'+audience.address().port
  if(test)url=back
  const link=()=>url?url+'/j/'+room:''
  const controls=new WebSocketServer({noServer:true,maxPayload:256})
  const clients=new WebSocketServer({noServer:true,maxPayload:256})
  function info(){
    for(const ws of hosts)send(ws,{link:link(),guide})
  }
  function stopTunnel(){
    attempt++;tunnel?.kill();tunnel=null
    if(!test)url=''
  }
  function connect(){
    if(fixed){url=fixed;guide='Гостевой адрес организатора. Проверьте два телефона.';info();return}
    if(test||tunnel)return
    guide='Открываем временный HTTPS-адрес…';info()
    const n=++attempt
    // Only the isolated guest port is forwarded. The operator is loopback-only.
    const bin=fileURLToPath(new URL('../node_modules/hostc/dist/hostc.mjs',import.meta.url))
    const cp=spawn(process.execPath,[bin,back],{windowsHide:true,stdio:['ignore','pipe','pipe']})
    tunnel=cp
    function fail(){
      if(n!==attempt)return
      stopTunnel()
      guide='Нет связи с интернет-службой. Повторите подключение или запустите видео без телефонов.';info()
    }
    const timeout=setTimeout(fail,45000)
    const scan=async chunk=>{
      const domain=chunk.toString().match(/https:\/\/[a-z0-9-]+\.hostc\.app/i)?.[0]
      if(!domain||n!==attempt)return
      guide='Проверяем доступ для телефонов…';info()
      for(let k=0;k<14&&n===attempt;k++){
        try{
          const r=await fetch(domain+'/live',{signal:AbortSignal.timeout(2200)})
          if(await r.text()==='LUME'&&n===attempt){
            clearTimeout(timeout);url=domain;guide='Тестовый HTTPS-адрес открыт. Проверьте два телефона.';info();return
          }
        }catch{}
        await new Promise(ok=>setTimeout(ok,800))
      }
      fail()
    }
    cp.stdout.on('data',scan);cp.stderr.on('data',scan)
    cp.once('error',fail);cp.once('exit',()=>{clearTimeout(timeout);fail()})
  }
  function reset(){
    race.reset();roster=[0,0]
    for(const [key,p] of guests){
      if(!p.ws){guests.delete(key);continue}
      p.level=0;p.lock=false;p.mode='';p.team=-1
      send(p.ws,{reset:true})
    }
  }
  function stats(now,active){
    const count=[0,0],mic=[0,0],levels=[0,0],talk=[0,0]
    for(const p of guests.values()){
      if(!p.ws||!p.mode||active&&!p.lock)continue
      const team=p.team
      count[team]++;if(p.mode==='mic')mic[team]++
      if(now-p.when<500){levels[team]+=p.level;if(p.level>.09)talk[team]++}
    }
    return {count,mic,talk,mean:both(i=>levels[i]/Math.max(1,active?roster[i]:count[i]))}
  }
  function tick(){
    const now=performance.now(),playing=race.ms>=0
    const summary=stats(now,playing)
    race.advance(now,summary.mean)
    const state=race.snapshot()
    const frame={...state,count:summary.count}
    for(const h of hosts)send(h,{...frame,talk:summary.talk,mic:summary.mic,online:clients.clients.size,roster})
    const encoded=JSON.stringify(frame)
    for(const c of clients.clients){
      if(!c.p||c.bufferedAmount>16000||c.readyState!==1)continue
      if(c.frame===encoded&&now-c.last<1250)continue
      c.frame=encoded;c.last=now;c.send(encoded)
    }
  }
  const clock=setInterval(tick,100)
  const pulse=setInterval(()=>{
    for(const ws of clients.clients){
      if(ws.live===false)ws.terminate()
      else{ws.live=false;ws.ping()}
    }
  },8000)
  consoleApp.on('upgrade',(req,socket,head)=>{
    if(req.headers.origin!==host||req.url!=='/control'||'http://'+req.headers.host!==host)return socket.destroy()
    controls.handleUpgrade(req,socket,head,ws=>{
      ws.on('error',()=>ws.terminate())
      hosts.add(ws);info();tick()
      ws.on('close',()=>hosts.delete(ws))
      ws.on('message',raw=>{
        const cmd=raw.toString()
        if(cmd==='link')connect()
        if(cmd==='close'){
          reset();stopTunnel();guide='';room=nonce()
          for(const c of clients.clients)c.close(4003)
          guests.clear();info()
        }
        if(cmd==='reset')reset()
        if(cmd==='pause'&&race.ms>=0&&race.ms<22000){
          race.paused=!race.paused;race.last=performance.now()
        }
        if(cmd==='go'&&race.ms<0){
          roster=stats(performance.now(),false).count
          if(!roster.every(Boolean))return
          for(const p of guests.values()){
            p.lock=!!(p.mode&&p.ws);p.level=0
            if(p.ws&&!p.lock)send(p.ws,{wait:true})
          }
          race.start(performance.now())
        }
        tick()
      })
    })
  })
  audience.on('upgrade',(req,socket,head)=>{
    // hostc translates the public origin to the local target for upstream WS.
    if(!url||(req.headers.origin!==url&&!(tunnel&&req.headers.origin===back))||req.url!=='/s/'+room||clients.clients.size>=limit)return socket.destroy()
    clients.handleUpgrade(req,socket,head,ws=>{
      let count=0,time=0
      ws.on('error',()=>ws.terminate());ws.on('pong',()=>ws.live=true)
      const timeout=setTimeout(()=>{if(!ws.p)ws.close()},5000)
      ws.on('close',()=>{
        clearTimeout(timeout)
        if(ws.p?.ws!==ws)return
        ws.p.ws=null
        if(!ws.p.lock)guests.delete(ws.key)
      })
      ws.on('message',raw=>{
        const now=performance.now()
        if(now-time>1000){count=0;time=now}
        if(++count>28)return
        let m
        try{m=JSON.parse(raw.toString())}catch{return}
        if(!ws.p){
          const key=m?.join
          if(typeof key!=='string'||!/^[a-f0-9]{32}$/.test(key))return ws.close()
          const p=guests.get(key)||{team:-1,level:0,when:-500,mode:'',lock:false}
          p.ws?.close(4002)
          guests.set(key,p);ws.key=key;ws.p=p;p.ws=ws
          send(ws,{joined:true,team:p.team,wait:race.ms>=0&&!p.lock})
          return
        }
        const p=ws.p
        if(ws!==p.ws)return
        if(m?.mode==='mic'||m?.mode==='tap'){
          if(race.ms>=0&&!p.lock)return send(ws,{wait:true})
          if(p.team<0){
            const [a,b]=stats(now,false).count
            p.team=+(a>b)
          }
          p.mode=m.mode;p.level=0
          send(ws,{team:p.team,mode:p.mode})
        }
        if(p.mode&&Number.isInteger(m)&&m>=0&&m<=100){p.level=m/100;p.when=now}
      })
    })
  })
  return {host,back,link,close(){
    if(stopped)return
    stopped=true;clearInterval(clock);clearInterval(pulse);stopTunnel()
    for(const server of [clients,controls]){for(const c of server.clients)c.terminate();server.close()}
    audience.close();consoleApp.close();audience.closeAllConnections();consoleApp.closeAllConnections()
  }}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const app=await makeShow({publicURL:process.env.SHOW_ORIGIN||''})
  console.log('Gordey_ap01 | LUME | '+app.host+'/crowd.html | Ctrl+C')
  if(process.platform==='win32'&&process.argv.includes('--open'))spawn('explorer.exe',[app.host+'/crowd.html#race'],{windowsHide:true,stdio:'ignore'}).unref()
  for(const name of ['SIGINT','SIGTERM'])process.on(name,()=>app.close())
}
