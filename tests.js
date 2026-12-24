'use strict'
const assert=require('node:assert/strict')
const {session}=require('./src/play')
const ads=require('./src/ads')
const tick=(g,t)=>{for(let i=0;i<t*120;i++)g.step(1/120)}
const runner=session(0,648,16,()=>.1)
runner.press(180,400)
tick(runner,.35)
assert.ok(runner.z>90)
runner.press(180,400)
tick(runner,.1)
const v=runner.v
runner.press(180,400)
assert.equal(runner.v,v)
tick(runner,5)
assert.equal(runner.phase,'end')
runner.revive()
assert.equal(runner.phase,'resume')
runner.phase='play';tick(runner,6);runner.revive()
assert.equal(runner.phase,'end')
const fly=session(1,648,16,()=>.1)
fly.press(0,300)
tick(fly,5)
assert.equal(fly.x,26);assert.ok(fly.score>=10);assert.equal(fly.lives,3)
fly.press(180,300);tick(fly,20)
assert.equal(fly.phase,'end')
fly.revive()
assert.equal(fly.lives,3)
const fish=session(2,648,16)
const b=fish.items.find(t=>!t.bad)
fish.press(b.x,b.y)
assert.equal(fish.score,2)
fish.items=[{x:70,y:111,bad:true,radius:20}]
fish.press(70,111)
assert.equal(fish.score,0)
tick(fish,20.1);assert.equal(fish.phase,'end')
fish.revive()
assert.equal(fish.left,10)
fish.phase='play';tick(fish,10.1)
assert.equal(fish.phase,'end')
console.log('Gameplay, scoring, limits and revives passed')
async function checkAds(){
  let close,error,shows=0,loads=0
  const ad={onClose:f=>{close=f},onError:f=>{error=f},show:async()=>{if(++shows===1)throw Error('not ready')},load:async()=>{loads++}}
  const api={createRewardedVideoAd:()=>ad}
  assert.equal(ads(api,''),null)
  const request=ads(api,'test')
  let result=request()
  assert.equal(await request(),'error')
  await new Promise(resolve=>setImmediate(resolve))
  assert.equal(loads,1);assert.equal(shows,2)
  close({isEnded:false});assert.equal(await result,'skipped')
  for(const [value,expected] of [[null,'skipped'],[{isEnded:true},'earned']]){
    result=request();await Promise.resolve();close(value);close({isEnded:true})
    assert.equal(await result,expected)
  }
  result=request();await Promise.resolve();error();assert.equal(await result,'error')
  console.log('Ad disabled, retry, cancellation, completion, error and duplicate events passed')
}
function checkRuntime(dir){
  const previousNow=Date.now,originalRandom=Math.random
  let time=10000,frame,down,move,up,hide,saved,seed=19,labels=[]
  const ctx=new Proxy({createLinearGradient(){return {addColorStop(){}}},fillText(s){labels.push(s)}},{get:(o,k)=>o[k]||(()=>{})})
  const width=390,height=844,h=Math.ceil(360*height/width),center=Math.round(h*.465)
  global.wx={
    createCanvas:()=>({getContext:()=>ctx}),
    getWindowInfo:()=>({windowWidth:width,windowHeight:height,pixelRatio:3,safeArea:{top:44}}),
    getMenuButtonBoundingClientRect:()=>({bottom:87}),
    getStorageSync:()=>saved,setStorageSync:(k,s)=>{saved=s},
    onTouchStart:f=>{down=f},onTouchMove:f=>{move=f},onTouchEnd:f=>{up=f},onTouchCancel:()=>{},onHide:f=>{hide=f}
  }
  global.requestAnimationFrame=f=>{frame=f}
  function advance(ms){
    for(let i=0;i<ms;i+=50){time+=50;frame()}
  }
  const event=(x,y)=>({touches:[{clientX:x*width/360,clientY:y*height/h}]})
  try{
    Date.now=()=>time
    Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
    require('./wechat/'+dir+'/game')
    assert.ok(labels.includes('开始挑战'))
    down(event(180,center+55));up();advance(100)
    down(event(185,500));move(event(190,495));up()
    hide();advance(100)
    assert.ok(labels.includes('游戏暂停'))
    down(event(180,center+48));up();advance(80000)
    assert.equal(saved.rounds,1)
    assert.ok(labels.includes('再来一局'))
    assert.ok(!labels.some(s=>s.includes('看广告')||s.includes('模拟广告')))
    down(event(180,center+48));up();advance(80000)
    assert.equal(saved.rounds,2)
    console.log(dir,'WeChat mock boot, touch, pause, records and restart passed')
  }finally{Date.now=previousNow;Math.random=originalRandom;delete global.wx;delete global.requestAnimationFrame}
}
checkAds().then(()=>['01-bunny','02-rocket','03-bubbles'].forEach(checkRuntime)).catch(e=>{console.error(e);process.exitCode=1})
