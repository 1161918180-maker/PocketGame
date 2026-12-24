'use strict'
const {session}=require('./src/play')
const course=require('./src/course')
const assert=require('node:assert/strict')
function simulate(id,n,active=true,height=640,step=1/90){
  const plan=course(id,n),g=session(id,height,61,Math.random,plan)
  g.phase='play'
  let wave=0,doubled=false
  for(let i=0;i<120/step&&g.phase==='play';i++){
    if(active){
      if(id===0){
        const high=g.items.find(b=>!b.bad&&!b.marker&&b.x>g.x-15&&b.y<g.y-160)
        const spike=g.items.find(b=>b.bad&&b.x>g.x-24)
        if(!g.jumps&&spike&&spike.x-g.x<plan.speed*.37){
          g.press(0,0);wave=g.age;doubled=false
        }
        if(high&&high.x-g.x<plan.speed*.24&&g.jumps===1&&!doubled&&g.age-wave>.19){
          g.press(0,0);doubled=true
        }
      }
      if(id===1){
        const next=g.items.find(b=>!b.bad&&!b.marker&&b.y<=g.y+32)
        if(next&&next.y>g.y-plan.speed*.49)g.press(next.x,0)
      }
      if(id===2&&i%Math.round(.19/step)===0){
        const next=g.items.find(b=>!b.bad&&b.y<height-30)
        if(next)g.press(next.x,next.y)
      }
    }
    g.step(step)
  }
  return g
}
for(let id=0;id<3;id++)for(let n=1;n<=15;n++){
  const g=simulate(id,n)
  assert(g.won&&g.stars>0,'not clearable '+id+'/'+n)
  assert(g.age>12&&g.age<65,'duration '+id+'/'+n)
  for(const h of [610,780,878]){
    const long=simulate(id,n,true,h)
    assert(long.won,'viewport '+h+' '+id+'/'+n)
  }
  const idle=simulate(id,n,false)
  assert(!idle.won&&idle.phase==='end','idle '+id+'/'+n)
}
for(let id=0;id<3;id++){
  const plan=course(id,5),g=session(id,640,61,Math.random,plan)
  g.phase='play';g.score=9999;g.step(.01)
  assert.equal(g.won,false)
  g.phase='pause'
  const saved=JSON.stringify(g)
  g.step(.2);assert.equal(JSON.stringify(g),saved)
  g.phase='end';g.revive();assert(g.used)
  assert.equal(g.phase,'resume')
  g.phase='end';g.revive();assert.equal(g.phase,'end')
  if(id!==2){
    const missed=session(id,640,61,Math.random,plan)
    missed.done=plan.count;missed.picked=plan.need-2;missed.phase='play'
    plan.check(missed);assert.equal(missed.phase,'end');assert(!missed.won)
    missed.revive();assert(missed.limit>=plan.count+2)
    missed.phase='play';missed.picked=plan.need
    plan.check(missed);assert(missed.won&&missed.stars===1)
  }
}
const reef=course(2,15),bubble=session(2,640,61,Math.random,reef)
bubble.phase='play'
for(let i=0;i<90;i++)bubble.step(1/90)
const armor=bubble.items.find(b=>b.armor)
assert(armor);bubble.press(armor.x,armor.y);assert.equal(bubble.picked,0)
bubble.press(armor.x,armor.y);assert.equal(bubble.picked,1)
console.log('45 stages cleared at 4 heights, idle failure, score bypass, pause, revive, extra waves and armor passed')
