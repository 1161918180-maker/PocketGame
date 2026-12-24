'use strict'
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
;(async()=>{
require('node:fs').mkdirSync('preview/classic',{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
const page=await browser.newPage({viewport:{width:1400,height:900}})
const errors=[]
page.on('pageerror',e=>{console.log(e);errors.push(e.message)})
const mockTime=()=>{
  let t=Date.now(),seed=913
  Date.now=()=>t
  Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
  const original=window.requestAnimationFrame.bind(window)
  let next
  window.requestAnimationFrame=f=>{
    if(f.name==='frame'){next=f;return 0}
    return original(f)
  }
  window.advance=ms=>{
    for(let i=0;i<ms;i+=70){
      t+=Math.min(70,ms-i)
      if(next)next()
    }
  }
}
await page.addInitScript(mockTime)
const advance=ms=>page.evaluate(dt=>window.advance(dt),ms)
await page.goto(pathToFileURL(path.resolve('经典三游戏.html')).href)
assert.equal(await page.locator('.card').count(),3)
await page.click('#random')
assert.ok(await page.locator('#screen').isVisible())
await page.click('#game button')
await page.goto(pathToFileURL(path.resolve('经典三游戏.html')).href)
await page.reload()
await page.screenshot({path:'preview/classic/lobby.png'})
assert.equal(await page.locator('.card').count(),3)
await page.click('#stats');await page.click('#details button')
await page.click('#help');await page.click('#details button')
const screen=page.locator('#screen')
async function tap(x,y){
  const b=await screen.boundingBox()
  await page.mouse.click(b.x+x*b.width/360,b.y+y*b.height/648)
  await advance(50)
}
for(let i=0;i<3;i++){
  await page.locator('.play').nth(i).click()
  await advance(80)
  if(i===0)await screen.screenshot({path:'preview/classic/ready.png'})
  await tap(170,350)
  await advance(1200)
  await tap(165,399)
  await advance(200)
  await screen.screenshot({path:'preview/classic/game'+i+'.png'})
  if(i===2)await tap(158,274)
  await tap(322,37)
  await advance(100)
  await tap(180,346)
  await advance(i===1?45000:21000)
  await screen.screenshot({path:'preview/classic/end'+i+'.png'})
  const stats=async()=>page.evaluate(id=>JSON.parse(localStorage.getItem('pocket_'+id)),i)
  assert.equal((await stats()).rounds,1)
  if(i===2)assert.ok((await stats()).best>0)
  await tap(180,378)
  await tap(180,385)
  await tap(180,378)
  await tap(180,325)
  await tap(180,351)
  await advance(i===1?47000:14000)
  assert.equal((await stats()).rounds,1)
  await tap(180,346)
  await advance(i===1?46000:21000)
  assert.equal((await stats()).rounds,2)
  console.log(i,await stats())
  await page.click('#game button')
}
await page.setViewportSize({width:390,height:844})
await page.screenshot({path:'preview/classic/mobile.png'})
await page.click('#random')
await advance(100)
assert.ok(await screen.isVisible())
await page.click('#game button')
assert.deepEqual(errors,[])
for(const [width,height] of [[320,568],[390,844],[430,932]]){
  const phone=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,offline:true,deviceScaleFactor:2})
  phone.on('pageerror',e=>errors.push(e.message))
  await phone.addInitScript(mockTime)
  await phone.goto(pathToFileURL(path.resolve('经典三游戏.html')).href)
  assert.equal(await phone.locator('.play').count(),3)
  assert.ok(await phone.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  const clock=ms=>phone.evaluate(t=>window.advance(t),ms)
  const canvas=phone.locator('#screen')
  if(width===390)await phone.screenshot({path:'preview/classic/phone.png',scale:'css'})
  for(let i=0;i<3;i++){
    await phone.locator('.play').nth(i).tap()
    await clock(80)
    const box=await canvas.boundingBox()
    assert.ok(box.y>=0&&box.y+box.height<=height+1&&box.width>=width*.92,JSON.stringify(box))
    const h=await canvas.evaluate(c=>c.height/2),mid=Math.round(h*.465)
    const tap=async(x,y)=>{await phone.touchscreen.tap(box.x+x*box.width/360,box.y+y*box.height/h);await clock(60)}
    await tap(180,mid+50)
    await clock(900)
    await tap(160,351)
    if(i===1){
      const client=await phone.context().newCDPSession(phone)
      for(const [type,x] of [['touchStart',150],['touchMove',230],['touchEnd',230]]){
        await client.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y:height-100}]})
        await clock(80)
      }
      await client.detach()
    }
    if(width===390)await phone.screenshot({path:'preview/classic/phone'+i+'.png',scale:'css'})
    await tap(320,37)
    await clock(60000)
    const rounds=()=>phone.evaluate(n=>JSON.parse(localStorage.getItem('pocket_'+n))?.rounds||0,i)
    assert.equal(await rounds(),0)
    await tap(180,mid+48)
    await clock(60000)
    assert.equal(await rounds(),1)
    await tap(180,mid+18)
    await clock(60000)
    assert.equal(await rounds(),2)
    await phone.locator('#game .close').tap()
    await phone.waitForSelector('#game',{state:'hidden'})
  }
  await phone.close()
  console.log('offline touch, pause, restart passed',width,height)
}
assert.deepEqual(errors,[])
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
