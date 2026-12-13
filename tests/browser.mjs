// End-to-end test for the operator, projector and guest devices · Gordey_ap01
import {chromium} from 'playwright'
import {hall} from '../scripts/hall.mjs'
import {once} from 'node:events'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {games} from '../site/games/list.js'

const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',headless:true,args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']})
const server=hall({bind:'127.0.0.1',port:0})
await once(server,'listening')
const url='http://127.0.0.1:'+server.address().port+'/'
const errors=[]
async function device(mobile=false){
  const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1460,height:940},isMobile:mobile,hasTouch:mobile})
  page.setDefaultTimeout(7500)
  page.on('pageerror',err=>{errors.push(err.message);if(errors.length<4)console.error(err.stack)})
  page.on('response',r=>{if(r.status()>=400){console.error(r.url(),r.status());errors.push(r.url())}})
  return page
}
async function shot(page,name){
  if(process.env.SHOTS)await page.screenshot({path:'.tmp/shot'+name+'.jpg',quality:85})
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,'overflow '+name)
}
try{
  await mkdir('.tmp',{recursive:true})
  const host=await device(),a=await device(true),b=await device(true)
  for(const [page,name] of [[host,'Study'],[b,'StudyMobile']]){
    await page.goto(url+'game-study.html')
    assert.equal(await page.locator('article').count(),64)
    await page.evaluate(()=>document.fonts.ready)
    await shot(page,name)
  }
  await host.goto(url+'games.html')
  await host.waitForSelector('.card')
  assert.equal(await host.locator('.card').count(),50)
  await host.evaluate(()=>document.fonts.ready)
  await shot(host,'Home')
  await a.goto(url+'games.html')
  await shot(a,'Mobile')
  await host.fill('#query','Моторы')
  assert.equal(await host.locator('.card').count(),1)
  await host.click('.favorite')
  await host.fill('#query','')
  await host.selectOption('#set','fav')
  assert.equal(await host.locator('.card').count(),1)
  await host.selectOption('#set','all')
  await host.click('.feature a[href="#game-1"]')
  await host.waitForSelector('#toggle')
  await host.waitForTimeout(300)
  await shot(host,'Game')
  await host.click('#studio .invite')
  await host.click('#lan')
  await host.waitForSelector('#qr')
  const link=await host.getAttribute('#url','href')
  assert.match(link,/#lan=/)
  const pending=host.waitForEvent('popup')
  await host.click('#projectQR')
  const output=await pending
  await output.waitForSelector('canvas')
  await output.waitForTimeout(200)
  await shot(output,'QR')
  await host.click('#toggle')
  for(const [i,page] of [a,b].entries()){
    await page.goto(link)
    await page.locator('#choose button').nth(i).tap()
    await page.waitForSelector('#device')
  }
  await host.waitForFunction(()=>document.querySelector('.crowd').textContent==='2')
  await a.evaluate(()=>{
    navigator.mediaDevices.getUserMedia=async()=>{
      const ctx=new AudioContext(),osc=ctx.createOscillator(),gain=ctx.createGain(),out=ctx.createMediaStreamDestination()
      await ctx.resume();osc.connect(gain);gain.connect(out);gain.gain.value=0;osc.start()
      window.loud=()=>{gain.gain.value=.25}
      return out.stream
    }
  })
  await a.tap('#listen')
  await a.waitForFunction(()=>document.querySelector('#levelInfo').textContent==='Передаётся только уровень громкости')
  await host.click('#toggle')
  await a.evaluate(()=>window.loud())
  await b.tap('#buttons button')
  await a.waitForFunction(()=>{const [x,y]=document.querySelector('#points').innerText.split(' : ').map(Number);return x>35&&x>y&&y>0})
  await shot(a,'Guest')
  await shot(output,'Race')
  await host.click('#finish')
  await a.waitForFunction(()=>document.querySelector('#secret').textContent.includes('Персик'))
  await shot(output,'Final')
  await host.evaluate(()=>{document.querySelector('#results').open=true;document.querySelector('#totals').click()})
  await host.waitForTimeout(140)
  await shot(output,'Totals')
  await host.evaluate(()=>{document.querySelector('#totals').click();document.querySelector('#results').open=false})
  console.log('Two guest tabs, projector, voice and taps passed.')
  for(const g of games.slice(1)){
    await host.evaluate(id=>location.hash='game-'+id,g.id)
    await host.waitForFunction(t=>document.querySelector('#gameTitle').textContent===t,g.title)
    await a.waitForFunction(t=>document.querySelector('#gameName').textContent===t,g.title)
    await host.evaluate(()=>document.querySelector('#toggle').click())
    await a.waitForFunction(()=>document.querySelector('#network').textContent.includes('Идёт игра'))
    if(g.id===11){
      await host.evaluate(()=>{document.querySelector('#tracker').open=true;document.querySelector('#capture').click()})
      await host.waitForFunction(()=>document.querySelector('#camera').videoWidth>0)
      await host.evaluate(()=>document.querySelector('#baseline').click())
    }
    if(g.id===47){
      await a.waitForSelector('#drawing')
      assert.equal(await b.isVisible('#drawing'),false)
      assert.equal(await a.locator('#buttons button').count(),0)
      const box=await a.locator('#drawing').boundingBox()
      await a.mouse.move(box.x+10,box.y+55);await a.mouse.down()
      await a.mouse.move(box.x+170,box.y+96,{steps:10});await a.mouse.up()
      await a.waitForTimeout(140)
    }
    if([11,20,27,42,47].includes(g.id))await shot(output,g.id)
    await host.evaluate(()=>{
      document.querySelectorAll('.team .pads button:first-child').forEach(el=>el.click())
    })
    await host.waitForTimeout(55)
    await host.evaluate(()=>document.querySelector('#finish').click())
    assert.equal(await host.locator('#history p').count(),g.id,g.title)
    if(errors.length)throw Error(g.title+': '+errors[0])
  }
  await host.click('#studio .invite')
  await host.click('#disconnect')
  await a.waitForSelector('#retry')
  await host.click('#close')
  assert.deepEqual(errors,[])
  console.log('50 game pages and outcomes verified.')
}finally{
  await browser.close()
  server.close()
}
