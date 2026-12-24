'use strict'
const assert=require('node:assert/strict')
const db={},labels=[]
let now=1800000000000,next,down,hide,adClose,plays=0
const context=new Proxy({
  createLinearGradient(){return {addColorStop(){}}},
  fillText(s){labels.push(String(s))}
},{get:(t,k)=>t[k]||(()=>{})})
const original=Date.now
global.wx={
  createCanvas:()=>({getContext:()=>context}),
  createImage:()=>({width:720,height:1280,set src(v){this.onload()}}),
  getWindowInfo:()=>({windowWidth:360,windowHeight:780,pixelRatio:2,safeArea:{top:36}}),
  getMenuButtonBoundingClientRect:()=>({bottom:78}),
  getStorageSync:k=>db[k]||'',setStorageSync:(k,v)=>{db[k]=JSON.parse(JSON.stringify(v))},
  createRewardedVideoAd(){return {onClose(f){adClose=f},onError(){},async show(){plays++}}},
  onTouchStart:f=>down=f,onTouchMove(){},onTouchEnd(){},onTouchCancel(){},onHide:f=>hide=f
}
global.requestAnimationFrame=f=>{next=f}
function tick(n){
  for(let t=0;t<n;t+=50){now+=50;next()}
}
function tap(x,y){labels.length=0;down({touches:[{clientX:x,clientY:y}]});tick(150)}
const user=()=>db['pixel.local.profiles.v1'].players[0]
const flush=()=>new Promise(resolve=>setImmediate(resolve))
async function check(){
  Date.now=()=>now
  const dir='./wechat/pocket-arcade/'
  const conf=require(dir+'config.js')
  conf.rewardedVideoId=''
  conf.placements={RV04:'mock-power'}
  require(dir+'game.js')
  tick(150)
  tap(308,717);assert(labels.includes('选择小游戏'));assert.equal(user().power,10)
  tap(257,360);assert.equal(db['pixel.local.profiles.v1'].mode,1)
  tap(181,585);tap(180,414);assert.equal(user().power,9)
  hide();tick(100);assert(labels.includes('游戏暂停'))
  tap(325,106)
  for(let j=0;j<9;j++){tap(180,585);tap(180,414);tap(325,106)}
  assert.equal(user().power,0)
  tap(105,80);assert(labels.some(x=>x.includes('补充 3 格体力')))
  tap(175,504);tap(175,504);await flush();assert.equal(plays,1)
  adClose({isEnded:false});await flush();tick(120);assert.equal(user().power,0)
  tap(175,504);await flush();adClose({isEnded:true});adClose({isEnded:true});await flush()
  tick(120);assert.equal(user().power,3);assert.equal(user().claims,1)
  tick(300000);assert.equal(user().power,4)
  const trace=db['pocket.events.v2'].filter(e=>e.placement==='RV04')
  assert.equal(trace.filter(e=>e.event==='ad_reward').length,1)
  assert.equal(trace.filter(e=>e.event==='ad_show').length,2)
  console.log('Combined WeChat mock: capsule inset, mode switch, pause, stamina, cancel, duplicate callback, cooldown passed')
}
check().catch(err=>{console.error(err);process.exitCode=1}).finally(()=>{Date.now=original})
