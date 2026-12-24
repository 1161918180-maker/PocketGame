'use strict'
const {chromium}=require('playwright'),{pathToFileURL}=require('node:url'),{resolve}=require('node:path'),fs=require('node:fs')
const assert=require('node:assert/strict')
;(async()=>{
const b=await chromium.launch({channel:'chrome'})
try{
const errors=[]
fs.mkdirSync('preview/island',{recursive:true})
for(const [width,height] of [[360,640],[390,844],[320,568],[1440,900]]){
  const mobile=width<650
  const page=await b.newPage({viewport:{width,height},offline:true,isMobile:mobile,hasTouch:mobile,deviceScaleFactor:width===360?2:1})
  page.on('pageerror',e=>{console.error(e);errors.push(e.message)})
  await page.addInitScript(()=>{
    let t=Number(sessionStorage.getItem('time'))||Math.floor(Date.now()/4200)*4200+800,seed=913,next
    Date.now=()=>t
    Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
    const original=window.requestAnimationFrame.bind(window)
    window.requestAnimationFrame=f=>{if(f.name==='frame'){next=f;return 0}return original(f)}
    window.advance=ms=>{
      for(let i=0;i<ms;i+=60){t+=Math.min(60,ms-i);if(next)next()}
      sessionStorage.setItem('time',String(t))
    }
  })
  await page.goto(pathToFileURL(resolve(width===390?'像素口袋掌机.html':mobile?'口袋街机手机版.html':'index.html')).href)
  const tick=t=>page.evaluate(n=>window.advance(n),t)
  const box=await page.locator('#view').boundingBox()
  const H=await page.locator('#view').evaluate(el=>el.height/3)
  assert.ok(box.width<=width+.1&&box.height<=height+.1)
  const tap=async(x,y)=>{
    const X=box.x+x*box.width/360,Y=box.y+y*box.height/H
    if(mobile)await page.touchscreen.tap(X,Y)
    else await page.mouse.click(X,Y)
    await tick(120)
  }
  const shot=name=>page.screenshot({path:'preview/island/'+name+'.png',scale:'css'})
  const data=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('pixel.local.profiles.v1')))
  const user=async()=>{const d=await data();return d.players[d.active]}
  await tick(200)
  await shot('home'+width)
  const homeTap=(x,y)=>tap(x/2,H*y/1280)
  const panel=(h,x,y)=>tap(x,(H-h)/2+y)
  const events=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('pocket.events.v2')))
  const saveShot=async name=>{await shot(name);if(width===360)await page.screenshot({path:'preview/island/'+name+'HD.png'})}
  const picker=()=>homeTap(617,1170)
  const choose=i=>panel(412,103+(i%2)*154,135+Math.floor(i/2)*168)
  const next=async()=>{
    const current=(await data()).mode||0
    await picker()
    assert.equal((await data()).mode||0,current)
    await choose((current+1)%3)
  }
  const start=async()=>{await homeTap(360,938);await tap(180,H*.465+51)}
  const leave=async()=>{await tap(325,25);await tick(2000)}
  if(width===360)await saveShot('bunny')
  await homeTap(362,640)
  if(width===360)await saveShot('route')
  await panel(514,124,131)
  await panel(514,312,25)
  assert.equal((await user()).levels[0],1)
  const initial=await user()
  await picker()
  if(width===360)await saveShot('picker')
  await choose(3) // Unreleased card is inert.
  await panel(412,310,32)
  assert.equal((await data()).mode||0,0)
  await picker();await choose(2)
  assert.equal((await data()).mode,2)
  await picker();await tap(124,22)
  assert.equal((await data()).mode,2)
  await picker();await choose(0)
  assert.deepEqual(await user(),initial)
  await next();assert.equal((await data()).mode,1)
  if(width===360)await saveShot('space')
  await next();assert.equal((await data()).mode,2)
  if(width===360)await saveShot('ocean')
  await next();assert.equal((await data()).mode,0)
  await homeTap(90,1170)
  await panel(510,142,274);await panel(510,155,364)
  if(width===360)await saveShot('wardrobe')
  await panel(510,180,470)
  await page.reload();await tick(200)
  assert.equal((await user()).kind,1);assert.equal((await user()).suit,2)
  if(width!==360){await page.close();continue}
  await homeTap(362,640);await panel(514,82,471)
  await tick(4300);await leave()
  assert.equal((await user()).power,10)
  assert.equal((await user()).stats[0].rounds,0)
  await homeTap(360,938);await saveShot('intro');await tap(180,H*.465+51)
  assert.equal((await user()).power,9)
  await tick(1300);await saveShot('run')
  await tick(15000)
  await saveShot('end')
  const center=Math.round(H*.465)
  assert.equal((await user()).stats[0].rounds,1)
  await tap(180,center+78);await saveShot('video')
  await tap(180,center+87)
  assert.equal((await user()).revives,0)
  await tap(180,center+78);await tap(180,center+25)
  assert.equal((await user()).revives,1)
  await tap(180,center+52);await tick(20000)
  assert.equal((await user()).stats[0].rounds,1)
  await leave();await next();await start()
  await tick(2300);await saveShot('fly')
  await tick(30000);await saveShot('flyend')
  console.log('space',JSON.stringify(await user()))
  if((await user()).max[1]>1){
    const before=(await user()).coins
    await tap(180,center+78);await tap(180,center+25)
    assert.equal((await user()).coins,before+20)
  }
  await leave();await next();await start();await tick(1300)
  await saveShot('fish')
  await tick(27000);await leave()
  await homeTap(266,1170);await saveShot('album');await panel(512,310,26)
  await homeTap(441,1170);await panel(395,180,126);await panel(395,180,339)
  assert.equal((await data()).maps.length,1)
  await saveShot('community')
  const old=await user()
  await panel(480,280,129);await tick(30000);await leave()
  assert.deepEqual(await user(),old)
  await page.evaluate(()=>{const k='pixel.local.profiles.v1',d=JSON.parse(localStorage.getItem(k));d.players[0].power=0;d.players[0].next=Date.now()+300000;localStorage.setItem(k,JSON.stringify(d))})
  await page.reload();await tick(200);await homeTap(210,57);await saveShot('power')
  await panel(416,180,280);await panel(262,180,147)
  assert.equal((await user()).power,3)
  // Reload with the first two collections complete. Catch three different bubble contents.
  const fixture=async state=>{
    await page.evaluate(state=>{
      const key='pixel.local.profiles.v1',d=JSON.parse(localStorage.getItem(key))
      d.mode=state.mode;Object.assign(d.players[0],state);localStorage.setItem(key,JSON.stringify(d))
    },state)
    await page.reload();await tick(220)
  }
  await fixture({mode:2,bag:[1,1,1,1,1,1,0,0,0],power:10,coins:100,bonus:0})
  await start()
  // Locate each tappable blue bubble on the real game canvas, ignoring the red hazards.
  for(let j=0;j<155;j++){
    if((await user()).max[2]>1)break
    const pt=await page.evaluate(()=>{
      const ctx=document.querySelector('canvas').getContext('2d')
      const img=ctx.getImageData(0,0,1080,1920).data
      function blue(x,y){const i=(Math.floor(y*3)*1080+Math.floor(x*3))*4;return img[i]===118&&img[i+1]===236&&img[i+2]===255}
      for(let y=143;y<625;y+=4)for(let x=30;x<332;x+=4)if(blue(x,y)){
        for(let d=46;d<=72;d+=2)if(blue(x+d,y)&&x+d<355)return [x+d/2,y]
      }
    })
    if(pt)await tap(...pt);else await tick(180)
  }
  await tick(550)
  assert.ok((await user()).bag.every(n=>n>0))
  assert.equal((await user()).max[2],2)
  await saveShot('clear')
  await tap(180,center+78);await tap(180,center+25)
  assert.equal((await user()).coins,140)
  assert.equal((await user()).bonus,1)
  assert((await user()).stars[2][0]>0)
  await tap(180,center+48);await tick(100)
  assert.equal((await user()).power,9)
  await tap(180,center+51);assert.equal((await user()).power,8)
  await leave();await homeTap(266,1170);await saveShot('fullalbum');await panel(512,310,26)
  await homeTap(90,1170);await panel(510,303,365);await panel(510,180,470)
  assert.equal((await user()).suit,5);await tick(2000)
  await homeTap(55,168);await panel(360,82,279);assert.equal((await user()).coins,40);await panel(360,310,26)
  await homeTap(362,640);await saveShot('progress');await panel(514,312,25)
  await homeTap(97,641);assert.equal((await user()).levels[2],1)
  await homeTap(628,641);assert.equal((await user()).levels[2],2)
  await fixture({mode:2,revives:0,last:0})
  await start();await tick(27000);await tap(180,center+78);await tap(180,center+25)
  assert.equal((await user()).revives,1)
  await tap(180,center+52);await tick(11000);await leave()
  await fixture({mode:1,revives:4,last:0,levels:[2,10,2],max:[2,10,2]})
  await start();await tick(20000);await tap(180,center+78);await tap(180,center+25)
  assert.equal((await user()).revives,5)
  await tap(180,center+52);await tick(35000);await leave()
  await tick(61000);const before=(await events()).filter(e=>e.event==='ad_entry').length
  await start();await tick(20000)
  assert.equal((await events()).filter(e=>e.event==='ad_entry').length,before)
  const grants=(await events()).filter(e=>e.event==='ad_reward')
  assert.equal(new Set(grants.map(g=>g.placement)).size,5)
  assert.equal(new Set(grants.map(g=>g.request)).size,grants.length)
  console.log('Verified all five reward placements, cap, nine collectibles, costume and shop')
  await page.close()
}
assert.deepEqual(errors,[])
console.log('Offline UI, mode switches, actor, ads, power, stats, custom practice and layouts passed')
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
