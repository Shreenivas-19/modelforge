import {seq,sum,mean,sq,clamp,rng,zeros,argmax,check} from './base.js'
export function land(name,x,y){
 if(name==='Valley')return {loss:.08*x*x+4*y*y,g:[.16*x,8*y]}
 if(name==='Plateau')return {loss:(x**4+y**4)/32,g:[x**3/8,y**3/8]}
 if(name==='Ripples')return {loss:.12*(x*x+y*y)+2-Math.cos(x*2)-Math.cos(y*2),g:[.24*x+2*Math.sin(x*2),.24*y+2*Math.sin(y*2)]}
 return {loss:(x*x+y*y)/2,g:[x,y]}
}
export function updateAdam(a,g,c,t){
 g.forEach((v,i)=>{
  a.m[i]=c.beta1*a.m[i]+(1-c.beta1)*v
  a.v[i]=c.beta2*a.v[i]+(1-c.beta2)*v*v
  a.delta[i]=c.rate*a.m[i]/(1-c.beta1**t)/(Math.sqrt(a.v[i]/(1-c.beta2**t))+c.epsilon)
 })
}
export function optimize(id,c){
 c={n:1,noise:0,...c}
 const rand=rng(c.seed),frames=[],samples=seq(c.n,()=>[rand.normal(),rand.normal()])
 const mu=[mean(samples.map(p=>p[0])),mean(samples.map(p=>p[1]))]
 samples.forEach(p=>p.forEach((v,j)=>p[j]=(v-mu[j])*c.noise))
 const names=id==='gd'?['Batch']:id==='sgd'?['Batch','SGD','Mini-batch']:['Batch','SGD','Adam']
 const points=names.map(name=>({name,x:c.x,y:c.y,loss:land(c.surface,c.x,c.y).loss,m:[0,0],v:[0,0],delta:[0,0],used:0,updates:0,ids:[]}))
 const snap=(step,caption)=>frames.push({model:{points:structuredClone(points)},step,caption,train:{loss:points.at(-1).loss}})
 snap(0,'All paths start from the same coordinates.')
 let order
 const all=seq(c.n)
 for(let t=1;t<=c.epochs;t++){
  if((t-1)%c.n===0)order=rand.shuffle(all)
  for(let a of points){
   if(a.diverged)continue
   // One epoch per frame for the batch-size comparison. Adam uses equal updates.
   const size=a.name==='Batch'?c.n:a.name==='Mini-batch'?Math.min(c.n,c.batch):1
   if(id==='sgd')a.trail=[]
   const ids=id==='sgd'?order: a.name==='Batch'?all:[order[(t-1)%c.n]]
   for(let b=0;b<ids.length;b+=size){
    a.ids=ids.slice(b,b+size);a.used+=a.ids.length;a.updates++
    const {g}=land(c.surface,a.x,a.y)
    a.g=g.map((v,j)=>v+mean(a.ids.map(i=>samples[i][j])))
    if(a.name==='Adam')updateAdam(a,a.g,c,a.updates)
    else a.delta=a.g.map(v=>c.rate*v)
    const x=a.x-a.delta[0],y=a.y-a.delta[1]
    if(!Number.isFinite(x+y)||Math.max(Math.abs(x),Math.abs(y))>1e4){a.diverged=true;break}
    a.x=x;a.y=y;a.loss=land(c.surface,x,y).loss
    if(a.trail)a.trail.push([x,y])
   }
  }
  snap(t,id==='sgd'?'Complete a pass over the same shuffled examples.':'Subtract each method’s update from its coordinates.')
  if(points.every(a=>a.diverged))break
 }
 return {task:'opt',frames,samples,warning:points.some(a=>a.diverged)?'Divergence detected. Affected paths stop before the next position exceeds 10,000. Reduce the learning rate.':''}
}
export const moves=['↑','→','↓','←']
export const qUpdate=(old,r,best,terminal,alpha,gamma)=>old+alpha*(r+(terminal?0:gamma*best)-old)
export function nextCell(i,a,n,board){
 const j=i+[-n,1,n,-1][a]
 if(j<0||j>=n*n||a===1&&i%n===n-1||a===3&&i%n===0||board[j]==='Wall')return i
 return j
}
export function route(Q,n,board,start,goal){
 const path=[start]
 while(path.length<=n*n){
  const i=path.at(-1),j=nextCell(i,argmax(Q[i]),n,board)
  if(path.includes(j))break
  path.push(j);if(j===goal)break
 }
 return path
}
export function qlearn(c){
 const n=c.size,board=c.board||seq(n*n,i=>i===0?'Start':i===n*n-1?'Goal':i%n===2&&i<n*(n-2)?'Wall':i===n*n-2?'Penalty':i===n*(n-2)?'Bonus':'Empty')
 check(board.length===n*n&&board.filter(v=>v==='Start').length===1&&board.filter(v=>v==='Goal').length===1,'The grid needs one start and one goal.')
 const Q=seq(n*n,()=>zeros(4)),rand=rng(c.seed),start=board.indexOf('Start'),goal=board.indexOf('Goal'),frames=[],returns=[]
 const reach=new Set([start])
 for(let i of reach)for(let a=0;a<4;a++)reach.add(nextCell(i,a,n,board))
 check(reach.has(goal),'Walls block the goal. Open a gap and train again.')
 const max=4*n*n
 function snap(step,info,caption){
  const policy=route(Q,n,board,start,goal)
  frames.push({model:{Q:Q.map(r=>r.slice()),policy,...info},step,caption})
 }
 snap(0,{pos:start,total:0},'All state–action estimates start at zero.')
 for(let e=1;e<=c.epochs;e++){
  let pos=start,total=0,info
  for(let t=1;t<=max;t++){
   const explore=rand()<c.explore,options=seq(4).filter(j=>Q[pos][j]===Math.max(...Q[pos]))
   const a=explore?rand.int(4):options[rand.int(options.length)],j=nextCell(pos,a,n,board),terminal=j===goal
   const r=terminal?c.reward:j===pos?-.2:board[j]==='Penalty'?c.penalty:board[j]==='Bonus'?c.bonus:-.1
   const old=Q[pos][a],best=Math.max(...Q[j]),val=qUpdate(old,r,best,terminal,c.rate,c.gamma)
   Q[pos][a]=val;total+=r
   info={from:pos,pos:j,old,best:terminal?0:best,a,val,r,total,t,explore,terminal}
   pos=j
   if(e===1||e===c.epochs||terminal||t===max)snap(e,info,(explore?'Explore':'Choose a highest-value action')+' '+moves[a]+(terminal?' · reached the goal':t===max?' · step cap reached':''))
   if(terminal)break
  }
  returns.push(total)
 }
 return {task:'agent',frames,board,start,goal,returns}
}
