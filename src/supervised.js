import {seq,zeros,sum,mean,sd,columns,dot,dist,counts,unique,check,clamp,leastSquares,softmax,sigmoid,argmax,sq} from './base.js'
export const design=(x,deg=0)=>deg?[1,...seq(deg,i=>x[0]**(i+1))]:[1,...x]
export const linear=(m,x)=>dot(m.w,design(x,m.deg))
export function ols(X,y,deg=0){return {kind:'reg',deg,w:leastSquares(X.map(x=>design(x,deg)),y)}}
export function regress({X,y,c,add,id}){
 const deg=id==='poly'?c.degree:0
 const solution=ols(X,y,deg)
 if(id==='poly'||c.method==='Least squares'){add(solution,'Fit the coefficients by QR factorization.',{step:1});return {solution}}
 const A=X.map(x=>design(x)),w=c.w?.slice()??zeros(A[0].length)
 check(w.length===A[0].length&&w.every(Number.isFinite),'Check every coefficient.')
 add({kind:'reg',w:w.slice()},'Begin with the selected intercept and slopes.',{step:0})
 for(let t=1;t<=c.epochs;t++){
  const err=A.map((a,i)=>dot(w,a)-y[i])
  const grad=w.map((_,j)=>2*mean(A.map((a,i)=>err[i]*a[j])))
  const next=w.map((v,j)=>v-c.rate*grad[j])
  if(next.some(v=>!Number.isFinite(v)||Math.abs(v)>1e9))return {solution,warning:'The updates diverged. Lower the rate or scale the features. Showing the last bounded step.'}
  w.splice(0,w.length,...next)
  add({kind:'reg',w:w.slice()},'Subtract the loss gradient times the learning rate.',{grad,step:t})
 }
 return {solution}
}
export function binary({id,X,y,c,rand,add}){
 const A=X.map(r=>[1,...r]),w=c.w?.slice()??zeros(A[0].length)
 check(w.length===A[0].length&&w.every(Number.isFinite),'Check every weight.')
 const emit=(step,text,extra={})=>add({kind:id,w:w.slice(),threshold:c.threshold},text,{step,...extra})
 emit(0,'Start with the selected weights.')
 for(let t=1;t<=c.epochs;t++){
  if(id==='logistic'){
   const e=A.map((r,i)=>sigmoid(dot(w,r))-y[i])
   const grad=w.map((_,j)=>mean(A.map((r,i)=>e[i]*r[j])))
   grad.forEach((v,j)=>w[j]-=c.rate*v)
   emit(t,'Predict probabilities, then update weights using mean cross-entropy.',{grad})
  }else{
   let changes=0,last
   for(let i of rand.shuffle(seq(A.length))){
    const z=dot(w,A[i]),delta=c.rate*(y[i]-Number(z>=0))
    if(delta){const grad=A[i].map(v=>v*delta);last={row:i,z,delta:grad};grad.forEach((v,j)=>w[j]+=v);changes++}
   }
   emit(t,changes?'Correct each wrong answer in this pass.':'A full pass without mistakes. Training stops.',{changes,last})
   if(!changes)break
  }
 }
}
// Dual coordinate ascent in feasible pairs. Bias is unregularized.
// Each i takes the best feasible exact two-coordinate gain over all j.
export function svm({X,y,c,add,rand}){
 const n=X.length,D=X[0].length,u=y.map(v=>2*v-1),w=zeros(D),a=zeros(n),C=c.C
 const gap=X.map(r=>X.map(s=>sum(r.map((v,j)=>sq(v-s[j])))))
 let quiet=false
 for(let t=1;t<=c.epochs;t++){
  let gain=0
  for(const i of rand.shuffle(seq(n))){
   let best=0,z=0,bj=-1
   const e=u[i]-dot(w,X[i])
   for(let j=0;j<n;j++)if(i!==j){
    const q=e-u[j]+dot(w,X[j])
    const lo=Math.max(u[i]>0?-a[i]:a[i]-C,u[j]>0?a[j]-C:-a[j])
    const hi=Math.min(u[i]>0?C-a[i]:a[i],u[j]>0?a[j]:C-a[j])
    const h=gap[i][j],s=clamp(h>1e-16?q/h:q>0?hi:lo,lo,hi),v=q*s-.5*h*s*s
    if(v>best){best=v;z=s;bj=j}
   }
   if(best>1e-12){a[i]+=z*u[i];a[bj]-=z*u[bj];gain+=best;w.forEach((_,k)=>w[k]+=z*(X[i][k]-X[bj][k]))}
  }
  let lower=-Infinity,upper=Infinity,free=[]
  a.forEach((v,i)=>{
   const b=u[i]-dot(w,X[i])
   if(v>1e-7&&v<C-1e-7)free.push(b)
   else if((v<C/2)===(u[i]>0))lower=Math.max(lower,b)
   else upper=Math.min(upper,b)
  })
  const b=free.length?mean(free):(lower+upper)/2
  quiet=gain<1e-8
  add({kind:'svm',w:[b,...w],a:a.slice()},quiet?'Dual gain is below tolerance.':'Update a pair at a time while preserving the dual constraint.',{gain,step:t})
  if(quiet)break
 }
 return {warning:quiet?'':'Pass limit reached. The displayed separator is an approximation.'}
}
export function neighbors(m,x){return m.X.map((r,i)=>({i,d:dist(r,x,m.metric),y:m.y[i]})).sort((a,b)=>a.d-b.d||a.i-b.i).slice(0,m.k)}
export function vote(labels,k){
 const freq=counts(labels,k),max=Math.max(...freq)
 return labels.find(y=>freq[y]===max)
}
export function knn({X,y,k,c,add}){
 check(c.k<=X.length,'Choose K no larger than the training set.')
 for(let j=1;j<=c.k;j++)add({kind:'knn',X,y,k:j,n:k,metric:c.metric},'Include the nearest '+j+' training samples. Ties go to the closest tied class.',{step:j})
}
export function impurity(a,criterion){
 const total=sum(a)
 return sum(a.map(x=>{const p=x/total;return p?criterion==='Gini'?p*(1-p):-p*Math.log2(p):0}))
}
export function grow(X,y,k,c,rand,bag,forest=false){
 let counter=0
 function node(ix,depth){
  const size=ix.length,freq=counts(ix.map(i=>y[i]),k),imp=impurity(freq,c.criterion)
  const out={id:counter++,size,freq,imp,label:argmax(freq),depth}
  if(depth>=c.depth||size<c.min||imp<1e-12)return out
  let best=null,candidates=[]
  let fs=seq(X[0].length)
  if(forest)fs=rand.shuffle(fs).slice(0,c.features)
  for(let j of fs){
   let sorted=ix.slice().sort((a,b)=>X[a][j]-X[b][j]),l=zeros(k),r=freq.slice()
   for(let i=1;i<size;i++){
    const a=sorted[i-1],b=sorted[i];l[y[a]]++;r[y[a]]--
    if(X[a][j]===X[b][j])continue
    const cut=(X[a][j]+X[b][j])/2,gain=imp-(i*impurity(l,c.criterion)+(size-i)*impurity(r,c.criterion))/size
    const s={j,cut,gain}
    if(!best||gain>best.gain)best=s
    candidates.push(s)
   }
  }
  if(!best)return out
  Object.assign(out,best,{fs,candidates:candidates.sort((a,b)=>b.gain-a.gain).slice(0,8)})
  const test=i=>X[i][best.j]<=best.cut
  out.l=node(ix.filter(test),depth+1)
  out.r=node(ix.filter(i=>!test(i)),depth+1)
  return out
 }
 return node(bag,0)
}
export function leaf(t,x,path=[]){
 path.push(t)
 return t.l?leaf(x[t.j]<=t.cut?t.l:t.r,x,path):t
}
export function trees({id,X,y,k,c,rand,add}){
 const a=seq(X.length),full=grow(X,y,k,c,rand,a)
 if(id==='tree'){
  function prune(t,h){if(!t.l)return t
   if(t.depth>=h){const {l,r,...top}=t;return top}
   return {...t,l:prune(t.l,h),r:prune(t.r,h)}
  }
  for(let i=0;i<=c.depth;i++){const tree=prune(full,i)
   add({kind:id,tree},i?'Choose the split with the greatest impurity reduction.':'Count the classes at the root.',{step:i})
   if(!frontier(tree,i))break
  }
 }else{
  let forest=[]
  for(let j=1;j<=c.trees;j++){
   const bag=a.map(()=>rand.int(X.length)),tree=grow(X,y,k,c,rand,bag,true)
   forest.push(tree);add({kind:id,forest:forest.slice(),n:k},'Draw with replacement and grow tree '+j+' using random feature subsets.',{bag,step:j})
  }
  return {single:{kind:'tree',tree:full}}
 }
}
function frontier(t,i){return t.depth===i?!!t.fs:t.l&&(frontier(t.l,i)||frontier(t.r,i))}
export function gaussian({X,y,k,add}){
 const stats=seq(k,i=>{
  const rows=X.filter((_,j)=>y[j]===i),cols=columns(rows)
  return {p:rows.length/X.length,mu:cols.map(mean),v:cols.map(a=>Math.max(1e-8,sd(a)**2))}
 })
 for(let j=0;j<=X[0].length;j++)add({kind:'bayes',stats,j},j?'Add the log likelihood of feature '+j+' to the class scores.':'Begin with class proportions.',{step:j})
}
export function gaussScores(m,x){return m.stats.map(({p,mu,v})=>Math.log(p)-.5*sum(x.slice(0,m.j).map((z,i)=>Math.log(2*Math.PI*v[i])+sq(z-mu[i])/v[i])))}
export const messages=[['class starts at nine','send the notes please','meet me at college','your train is on time','please check the exam timetable','lunch with friends today','meet me after class','the project is due today'],['win cash now','free offer claim prize','win a free phone','claim your cash prize','exclusive offer click now','free cash click here','buy now win rewards','claim prize today']]
export function spam(text,smooth=1){
 const tokens=s=>s.toLowerCase().match(/[a-z0-9]+/g)||[],corpus=messages.map(a=>tokens(a.join(' '))),vocab=unique(corpus.flat()),q=tokens(text)
 const words=unique(q.filter(w=>vocab.includes(w))).map(w=>{
  const freq=corpus.map(a=>a.filter(v=>v===w).length),probs=freq.map((n,i)=>(n+smooth)/(corpus[i].length+smooth*vocab.length))
  return {w,freq,probs,n:q.filter(v=>v===w).length}
 })
 const scores=corpus.map((_,i)=>Math.log(messages[i].length/messages.flat().length)+sum(words.map(w=>w.n*Math.log(w.probs[i]))))
 return {words,scores,p:softmax(scores),ignored:q.filter(w=>!vocab.includes(w))}
}
