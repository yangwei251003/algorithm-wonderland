type Card={value:number;source:number}
type Step={probe:number;low:number;high:number;found:number;note:string}

export function compareSearch(raw:string,target:string){
 const parts=raw.trim().split(/[\s,，、]+/)
 const valid=(s:string)=>/^-?\d{1,3}$/.test(s)
 if(!parts.every(valid)||parts.length>16||!valid(target.trim()))
  throw Error('输入 1 至 16 个整数，目标填一个整数。每个数限 1 至 3 位，可带负号。')
 const cards=parts.map((v,source)=>({value:Number(v),source}))
 const goal=Number(target)
 let sortCost=0
 function merge(a:Card[]):Card[]{
  if(a.length<2)return a
  const m=a.length>>1,l=merge(a.slice(0,m)),r=merge(a.slice(m)),out:Card[]=[]
  let i=0,j=0
  while(i<l.length&&j<r.length){
   sortCost++
   out.push(l[i].value<=r[j].value?l[i++]:r[j++])
  }
  return out.concat(l.slice(i),r.slice(j))
 }
 const sorted=cards.every((c,i)=>!i||cards[i-1].value<=c.value)?cards:merge(cards)
 const linear:Step[]=[],binary:Step[]=[]
 for(const [i,c] of cards.entries()){
  const hit=c.value===goal
  linear.push({probe:i,low:i,high:cards.length-1,found:hit?i:-1,note:hit?'第一次相等，停止查找。':c.value+' ≠ '+goal+(i===cards.length-1?'，已查完。':'，继续向右。')})
  if(hit)break
 }
 let low=0,high=sorted.length-1,found=-1
 while(low<=high){
  const probe=(low+high)>>1,c=sorted[probe],v=c.value
  if(v===goal)found=c.source
  binary.push({probe,low,high,found,note:v===goal?'相等，记下候选，再检查左边有没有更早的。':
    v+(v<goal?' < ':' > ')+goal+(v<goal?'，舍弃中点及左侧。':'，舍弃中点及右侧。')})
  if(v<goal)low=probe+1
  else high=probe-1
 }
 return {cards,sorted,goal,sortCost,linear,binary}
}
