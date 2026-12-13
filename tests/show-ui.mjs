// Browser rehearsal. Two guests, live projector and 48 no-phone segments. Gordey_ap01
import {chromium} from 'playwright'
import {makeShow} from '../scripts/crowd.mjs'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {shows} from '../site/crowd/shows.js'
const test=!process.argv.includes('--online')
const app=await makeShow({test})
const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',headless:true})
const errors=[]
async function device(mobile){
  const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1420,height:925},isMobile:mobile,hasTouch:mobile})
  page.on('pageerror',err=>{errors.push(err.message);if(errors.length<4)console.log(err.stack)})
  page.on('response',r=>{if(r.status()>=400)console.log(r.status(),new URL(r.url()).pathname.slice(0,8))})
  page.setDefaultTimeout(15500)
  return page
}
async function shot(page,name){
  if(process.env.SHOTS)await page.screenshot({path:'.tmp/'+name+'.jpg',quality:87})
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name)
}
try{
  await mkdir('.tmp',{recursive:true})
  const host=await device(false),a=await device(true),b=await device(true)
  await host.goto(app.host+'/crowd.html')
  await host.waitForSelector('#tabs button')
  await host.evaluate(()=>document.fonts.ready)
  await shot(host,'big')
  await a.goto(app.host+'/crowd.html')
  await a.evaluate(()=>document.fonts.ready)
  await shot(a,'small')
  await host.click('#watch')
  await host.waitForFunction(()=>document.querySelector('#film').currentTime>.25)
  await host.evaluate(()=>document.querySelector('#film').pause())
  await host.click('nav a[href="#race"]')
  const popup=host.waitForEvent('popup')
  await host.click('#external')
  const projection=await popup
  if(!test)await host.click('#live')
  await host.waitForSelector('#url',{timeout:55000})
  const url=await host.getAttribute('#url','href')
  await host.waitForTimeout(300)
  await shot(projection,'project')
  const devices=[a,b]
  await Promise.all(devices.map(async(page,i)=>{
    await page.addInitScript(()=>{
      navigator.mediaDevices.getUserMedia=async()=>{
        const ctx=new AudioContext(),osc=ctx.createOscillator(),gain=ctx.createGain(),out=ctx.createMediaStreamDestination()
        await ctx.resume();osc.connect(gain);gain.connect(out);gain.gain.value=0;osc.start()
        window.loud=v=>gain.gain.value=v
        return out.stream
      }
    })
    await page.goto(url)
    await page.waitForFunction(()=>!document.querySelector('#mic').disabled)
    if(i===0)await shot(page,'join')
    await page.tap('#mic')
    await page.waitForSelector('#team')
    await page.evaluate(v=>window.loud(v),i?.01:.13)
  }))
  await host.waitForFunction(()=>!document.querySelector('#live').disabled)
  await shot(host,'host')
  await host.click('#live')
  await a.waitForFunction(()=>document.querySelector('#score').textContent.includes('Заезд'))
  await shot(a,'mobileRace')
  await host.waitForTimeout(2200)
  await shot(projection,'run')
  await a.waitForFunction(()=>document.querySelector('#action').textContent.includes('выиграли'),{},{timeout:27000})
  await shot(projection,'end')
  console.log('Verified mobile microphone signal through '+(test?'loopback':'HTTPS')+', winner and projection')
  await host.click('#live')
  await a.waitForSelector('#key')
  await a.tap('#key');await a.waitForSelector('#gas')
  await a.tap('#gas')
  await host.click('#close')
  await projection.close()
  await host.click('nav a[href="#main"]')
  assert.deepEqual(errors,[])
  assert.equal(shows.length,8)
  for(const g of shows)assert(g.items.length===6&&g.items.every(it=>it.cues.length===6))
  await host.evaluate(async()=>{
    for(const tab of document.querySelectorAll('#tabs button')){
      tab.click()
      for(const b of document.querySelectorAll('#shows button')){
        b.click()
        const scene=document.querySelector('#curtain')
        if(!scene.open)throw Error('Missing stage')
        document.querySelector('#start').click()
        await new Promise(ok=>requestAnimationFrame(ok))
        scene.close()
        await new Promise(ok=>requestAnimationFrame(ok))
      }
    }
  })
  await host.locator('#shows button').first().click()
  await host.click('#start')
  await host.waitForTimeout(3850)
  await shot(host,'round')
  assert.deepEqual(errors,[])
  console.log('MP4 and all 48 stage openings verified')
}finally{
  app.close()
  await browser.close()
}
