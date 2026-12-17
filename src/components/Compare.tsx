import {useEffect,useState} from 'react'
import {compareSearch} from '../algorithms/compare'
import {BfsPair,initial} from './BfsPair'
import {Link,Icon} from './Primitives'

const presets=[
 ['有序','2 5 8 13 21 34 55 89','55'],
 ['乱序重复','7 2 9 2 12 -3 5 11','2'],
 ['目标不存在','-9 -6 0 1 3 5 7 11','4'],
 ['逆序','9 8 7 6 5 4 3 2 1','1']
]
type Run=ReturnType<typeof compareSearch>
function Track({t,bin,at}:{t:Run;bin:boolean;at:number}){
 const steps=bin?t.binary:t.linear,cards=bin?t.sorted:t.cards
 const count=Math.min(at,steps.length),step=steps[count-1],done=count===steps.length
 return <section className="twinside">
  <div className="twinline"><h2>{bin?'二分查找':'顺序查找'}</h2><strong>已查 {count} 次</strong></div>
  <div className="twintrack">{cards.map((c,k)=>{
   const active=k===step?.probe,hit=c.source===step?.found
   const out=step&&(k<step.low||k>step.high)
   return <span key={c.source} className={(hit?'match':out?'ruled':'')+(active?' probe':'')}>
    <small>原 {c.source}</small><b>{c.value}</b><small>{active?'本次':hit?'候选':out?'排除':'　'}</small></span>
  })}</div>
  <p>{step?step.note:bin?'取当前区间的中点，偶数个时选左中点。':'从原数组最左端开始，按原顺序检查。'}</p>
  <strong>{done?(step.found<0?'已结束 · 没有找到':'已结束 · 原下标 '+step.found):'还在查找'}</strong>
 </section>
}
function useClock(end:number,ms:number){
 const [at,set]=useState(0),[running,run]=useState(false)
 const jump=(k:number)=>{run(false);set(k)}
 useEffect(()=>{
  if(!running)return
  if(at>=end){run(false);return}
  const tick=setTimeout(()=>set(k=>Math.min(k+1,end)),ms)
  return ()=>clearTimeout(tick)
 },[at,running,end,ms])
 return {at,jump,controls:<div className="twinline twinclock">
  <button onClick={()=>jump(0)}>重置</button>
  <button disabled={!at} onClick={()=>jump(at-1)} aria-label="上一步">←</button>
  <button className="go" onClick={()=>{if(at===end)set(0);run(!running)}}>{running?'暂停':at===end?'重播':'播放'}</button>
  <button disabled={at===end} onClick={()=>jump(at+1)} aria-label="下一步">→</button>
  <input type="range" min={0} max={end} aria-label="对照进度" value={at} onChange={e=>jump(+e.target.value)}/>
  <button onClick={()=>jump(end)}>看结尾</button><b>{at} / {end}</b>
 </div>}
}

function Find(){
 const [raw,input]=useState(presets[0][1]),[target,aim]=useState(presets[0][2])
 const [t,set]=useState(()=>compareSearch(raw,target)),[error,warn]=useState('')
 const end=Math.max(t.linear.length,t.binary.length),{at,jump,controls}=useClock(end,900)
 function start(s:string,v:string){
  jump(0);input(s);aim(v)
  try{set(compareSearch(s,v));warn('')}catch(e){warn((e as Error).message)}
 }
 return <>
  <form onSubmit={e=>{e.preventDefault();start(raw,target)}}>
   <label>整数序列<input value={raw} maxLength={100} onChange={e=>input(e.target.value)}/></label>
   <label>目标<input value={target} maxLength={6} onChange={e=>aim(e.target.value)}/></label>
   <button className="go">应用输入</button>
  </form>
  {error&&<p role="alert">{error} 下方保留上次有效实验。</p>}
  <div className="twinline">{presets.map(([n,s,v])=><button key={n} onClick={()=>start(s,v)}>{n}</button>)}</div>
  <p>正在找 <strong>{t.goal}</strong> 的首次出现，下标从 0 开始。{t.sortCost?'二分先做稳定归并排序，额外比较 '+t.sortCost+' 次。相等的数保留原先顺序。':'输入已有序，无需重新排序。'}</p>
  {controls}
  <div className="twinboards"><Track t={t} bin={false} at={at}/><Track t={t} bin at={at}/></div>
  <div className="twinread" role="status">{at===end?<><b>顺序查了 {t.linear.length} 次，二分查了 {t.binary.length} 次。</b>
   {t.sortCost?' 只查一次还要考虑排序。反复查询同一组数据时，排序只付一次。':' 换成数组开头的目标试试，顺序查找也可能先结束。'}</>:'每步各检查一个元素。白框是本次位置，先完成的一侧停在结果上。'}</div>
  <p>查找次数统计查看过的元素次数，排序单列键值比较次数，未计入有序性检查、内存与运行耗时。</p>
 </>
}
function Maze(){
 const [base,freeze]=useState(initial),[edit,change]=useState({...initial,walls:[...initial.walls,2]})
 const {at,jump,controls}=useClock(359,1000/30)
 const reset=(walls:number[],goal=24)=>{change({origin:0,goal,walls});jump(0)}
 return <>
  <div className="twinline"><button onClick={()=>reset([7,12,17,2])}>绕路</button><button onClick={()=>reset([1,5])}>封住出口</button><button onClick={()=>reset([],0)}>起终重合</button><button onClick={()=>{freeze(initial);reset(initial.walls)}}>恢复双图</button></div>
  <p>点 B 图的格子增删障碍，自动回到第 0 帧。锁定参照后，可以继续改 B 图。</p>
  {controls}
  <BfsPair base={base} edit={edit} frame={at} seek={jump} freeze={()=>{freeze(edit);jump(0)}} toggle={n=>reset(edit.walls.includes(n)?edit.walls.filter(x=>x!==n):[...edit.walls,n],edit.goal)}/>
 </>
}
export default function Compare({maze}:{maze:boolean}){
 return <main className="page twin twinstudy">
  <div className="twinline"><strong>算法奇境　/　对照实验</strong><Link to={maze?'/compare':'/compare/bfs'}>{maze?'查找对照':'BFS 双图'} <Icon name="ArrowRight" size={16}/></Link></div>
  <h1>{maze?'一堵墙，改变了哪一步？':'二分查找总是更快吗？'}</h1>
  {maze?<Maze/>:<Find/>}
  <Link to={maze?'/lab/bfs':'/lab/binary-search'}>回到{maze?'广度优先搜索':'二分查找'}原理实验 →</Link>
 </main>
}
