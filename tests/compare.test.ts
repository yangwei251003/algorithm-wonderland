import {test} from 'node:test'
import assert from 'node:assert/strict'
import {compareSearch} from '../src/algorithms/compare'
import {runSmokeBfs,frameEvent} from '../media/remotion/smoke'
test('两种查找都返回最早的原下标，含重复、负数、未命中与单元素',()=>{
 for(let n=1;n<=16;n++)for(let k=0;k<32;k++)for(let goal=-5;goal<=5;goal++){
  const a=Array.from({length:n},(_,i)=>(k*23+i*i+i*k)%9-4)
  const t=compareSearch(a.join('，'),String(goal))
  for(const path of [t.linear,t.binary])assert.equal(path.at(-1)?.found,a.indexOf(goal))
  assert.equal(t.sortCost===0,a.every((v,i)=>!i||v>=a[i-1]))
 }
 assert.equal(compareSearch('2 1','2').sortCost,1)
 for(const s of ['','1.1','1e2','9 '.repeat(17),'1000','1,'])assert.throws(()=>compareSearch(s,'0'))
})
test('单图与并排同步使用相同帧映射，覆盖封路与零步',()=>{
 for(const [goal,walls,distance] of [[24,[7,12,17],8],[24,[1,5],-1],[0,[],0]] as const){
  const r=runSmokeBfs({origin:0,goal,walls:[...walls]})
  assert.equal(r.distance,distance)
  const seen=new Set()
  for(let f=0;f<360;f++)seen.add(frameEvent(r.events,f,360).index)
  assert.equal(seen.size,r.events.length)
  assert.deepEqual(frameEvent(r.events,359,360).path,r.path)
 }
})
