import {$,$$} from '../common.js'
import {server} from './connection.js'
import qr from './vendor/qr.mjs'

export function room(read,input,project){
  const dialog=$('#connect'),people=new Map(),status=$('#connectionStatus')
  let room=null,urls=[],attempt=0,deadline=0
  function report(){
    $$('.crowd').forEach(el=>el.textContent=people.size)
    $('#players').textContent=[0,1].map(i=>read().labels[i]+' '+[...people.values()].filter(p=>p.side===i).length).join(' · ')
  }
  function captain(id,side){
    for(const [key,p] of people)if(p.side===side)return key===id
    return false
  }
  function packet(id,side){
    const {s,state,serial,labels}=read()
    const base={labels,status:state,side,title:s?.game.title||'Игры LUMÉ',rule:s?.tip||'Ждём выбора ведущего',id:s?.id,round:serial,keys:[],hint:'',score:''}
    if(!s||side<0)return base
    const cap=captain(id,side),g=s.game
    const spectator=g.private&&!cap
    const host=g.judge&&!(s.id===39&&s.keys[side].length===1)
    const hidden=host||spectator
    base.score=s.points.join(' : ')
    base.keys=hidden?[]:s.keys[side]
    base.hint=state==='end'?s.winner():spectator?'Сейчас играет капитан':s.hint[side]||(host?'Результат отмечает ведущий':'')
    base.draw=s.artist===side&&cap
    base.mic=g.mic&&state!=='end'
    return base
  }
  function update(){
    if(!room)return
    for(const [id,p] of people){
      const data=packet(id,p.side)
      const json=JSON.stringify(data)
      if(p.last===json)continue
      room.send(id,data);p.last=json
    }
  }
  function receive(id,m){
    if(!m||typeof m!=='object'||typeof id!=='string')return
    const {s,state,serial}=read()
    let player=people.get(id)
    if([-1,0,1].includes(m.side)){
      if(player?.side>=0&&state==='run')return
      if(!player){player={};people.set(id,player)}
      player.side=m.side;player.last=''
      report();update();return
    }
    if(!player||state!=='run'||player.side<0||m.id!==s.id||m.round!==serial)return
    const side=player.side
    if(s.game.private&&!captain(id,side))return
    if(m.n==='draw'&&!captain(id,side))return
    const now=performance.now()
    const key=typeof m.n==='number'?'tap':'sensor'
    if(now-(player[key]||0)<(key==='tap'?65:12))return
    player[key]=now
    input(side,m.n,'guest:'+id,m.v)
  }
  function select(index){
    const link=urls[index]
    $('#url').href=link
    const code=qr(0,'M')
    code.addData(link)
    code.make()
    $('#qr').src=code.createDataURL(10,40)
    $('#copy').textContent='Копировать ссылку'
  }
  function disconnect(msg=''){
    attempt++;clearTimeout(deadline)
    room?.close();room=null;people.clear();report()
    $('#qrPanel').hidden=$('#disconnect').hidden=true
    $('#startRoom').hidden=false
    status.textContent=msg
    project(null)
  }
  async function connect(lan){
    const token=++attempt
    $('#startRoom').hidden=true
    $('#disconnect').hidden=false
    status.textContent='Создаём комнату…'
    const fail=msg=>{if(token===attempt)disconnect(msg+' · Можно продолжить с пультами на компьютере.')}
    deadline=setTimeout(()=>fail('Нет ответа сервера'),15000)
    try{
      const relay=await server(lan,{
        fail,receive,
        leave(id){people.delete(id);report();update()},
        ready(list){
          if(token!==attempt)return
          clearTimeout(deadline)
          urls=list
          $('#qrPanel').hidden=false
          $('#ipLabel').hidden=list.length<2
          $('#ip').replaceChildren(...list.map((url,i)=>new Option(new URL(url).hostname,String(i))))
          select(0)
          status.textContent=lan?'Подключитесь к одной сети. Проверьте адрес своего Wi-Fi. На HTTP работают кнопки. Для голоса открывается отдельное защищённое окно через интернет.':'Комната открыта. Проиграйте тестовый раунд.'
          if(lan&&list[0].includes('127.0.0.1'))status.textContent='Только проверка на этом компьютере. Нет адреса локальной сети.'
          report()
        }
      })
      if(token===attempt)room=relay
      else relay.close()
    }catch{fail('Не удалось создать комнату')}
  }
  $('#ip').onchange=e=>select(+e.target.value)
  $('#copy').onclick=async()=>{
    try{await navigator.clipboard.writeText($('#url').href);$('#copy').textContent='Скопировано'}
    catch{status.textContent=$('#url').href}
  }
  $('#disconnect').onclick=()=>disconnect()
  $('#close').onclick=()=>dialog.close()
  $('#online').onclick=()=>connect(false)
  $('#lan').onclick=()=>connect(true)
  $('#projectQR').onclick=()=>{dialog.close();project($('#qr'))}
  $$('.invite').forEach(b=>b.onclick=()=>dialog.showModal())
  if(['localhost','127.0.0.1'].includes(location.hostname))fetch('hall-info').then(r=>r.json()).then(data=>{
    if(data.addresses){$('#lan').hidden=false;$('#lanHelp').textContent='В локальном режиме телефоны и компьютер должны находиться в одной сети. QR доступен до закрытия страницы.'}
  }).catch(()=>{})
  return {update,report}
}
