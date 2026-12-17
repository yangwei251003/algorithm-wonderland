import {useMemo} from 'react'
import {runSmokeBfs,frameEvent,type SmokeInput} from '../../media/remotion/smoke'
import './pair.css'

interface Props{base:SmokeInput;edit:SmokeInput;frame:number;freeze:()=>void;toggle?:(n:number)=>void;seek?:(frame:number)=>void}
export const initial:SmokeInput={origin:0,goal:24,walls:[7,12,17]}
export function BfsPair({base,edit,frame,freeze,toggle,seek}:Props){
 const a=useMemo(()=>runSmokeBfs(base),[base])
 const b=useMemo(()=>runSmokeBfs(edit),[edit])
 const first=useMemo(()=>{
  const p=a.events.findIndex((e,k)=>e.message!==b.events[k]?.message||e.current!==b.events[k]?.current||e.reached.length!==b.events[k]?.reached.length)
  return p<0&&a.events.length!==b.events.length?Math.min(a.events.length,b.events.length):p
 },[a,b])
 const events=[a,b].map(t=>frameEvent(t.events,frame,360))
 const diff=events[0].reached.filter(x=>!events[1].reached.includes(x)).length+events[1].reached.filter(x=>!events[0].reached.includes(x)).length
 return <div className="twin bfs-pair">
  <div className="twinline"><button onClick={freeze}>把 B 设为参照 A</button><span>第 {frame} 帧 · 仅一侧发现的格子 {diff} 个</span></div>
  {first<0?<p>两侧的访问记录相同。</p>:<div className="twinline">{seek&&<button onClick={()=>seek(Math.min(359,Math.ceil(first*360/b.events.length)))}>跳到 B 首处分歧</button>}<span>按事件顺序，第 {first+1} 条开始不同</span></div>}
  <div className="twinboards">{[base,edit].map((map,i)=>{
   const e=events[i],trace=i?b:a
   return <div key={i} className="twinside" data-event={e.index}>
    <div className="twinline"><strong>{i?'B · 修改后':'A · 参照'}</strong><span>已发现 {e.reached.length} 格</span></div>
    <div className="twingrid">{Array.from({length:25},(_,n)=>{
     const wall=map.walls.includes(n),end=n===map.goal,start=n===map.origin
     const content=start&&end?'起终':start?'起':end?'终':wall?'×':e.reached.includes(n)?e.reached.indexOf(n)+1:'·'
     const cls=[wall?'rock':e.path.includes(n)?'path':e.queue.includes(n)?'wait':e.reached.includes(n)?'seen':'',e.current===n?'now':''].join(' ')
     return i&&toggle?<button key={n} className={cls} disabled={start||end} aria-label={'格 '+n+(start?' 起点':'')+(end?' 终点':'')+(wall?' 障碍':'')} aria-pressed={wall} onClick={()=>toggle(n)}>{content}</button>:<span className={cls} key={n}>{content}</span>
    })}</div>
    <b>事件 {e.index+1} / {trace.events.length}</b>　{e.message}
    <div>队列　{e.queue.join(' → ')||'空'}</div>
    <div>路径　{e.path.join(' → ')||(e.index===trace.events.length-1?'不可达':'尚未回溯')}</div>
   </div>
  })}</div>
  <p>格子编号从左上角 0 开始，逐行至 24。图内数字是发现次序，× 是障碍。白框指示当前格，虚线标出队列，实色路径在回溯时出现。每张图将各自全部事件映射到 360 帧，因此同帧对应相同播放进度，事件编号可能不同。</p>
 </div>
}
