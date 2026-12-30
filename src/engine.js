import {seq,mean,sum,sd,columns,clamp,check,dot,dist,unique,argmax,counts,rng,sigmoid,softmax,transform,scaler,classify,regression,roc} from './base.js'
import {validate,dataset,split} from './data.js'
import {cluster,labs,fields,schema,defaults,options} from './catalog.js'
import {linear,neighbors,vote,leaf,gaussScores,regress,binary,knn,trees,gaussian,svm,ols} from './supervised.js'
import {kmeans,hierarchical,dbscan,pca,silhouette} from './cluster.js'
import {ann,forward,cnn,rnn} from './deep.js'
import {optimize,qlearn} from './agents.js'
export const fits={linear:regress,multi:regress,poly:regress,logistic:binary,per:binary,knn,tree:trees,forest:trees,bayes:gaussian,svm,kmeans,hier:hierarchical,db:dbscan,pca,ann}
export function predict(m,x){
 switch(m.kind){
  case 'reg':return {v:linear(m,x)}
  case 'ann':{let {o}=forward(m,x)
   if(m.out==='Linear')return {v:o[0]}
   return {v:o.length===1?+(o[0]>=.5):argmax(o),p:o.length===1?[1-o[0],o[0]]:o}}
  case 'logistic':{const z=linear(m,x),p=sigmoid(z);return {v:+(p>=m.threshold),p:[1-p,p],z}}
  case 'svm':case 'per':{const z=linear(m,x);return {v:+(z>=0),z}}
  case 'knn':{let labels=neighbors(m,x).map(a=>a.y);return {v:vote(labels,m.n),p:counts(labels,m.n).map(n=>n/labels.length)}}
  case 'tree':{const t=leaf(m.tree,x);return {v:t.label,p:t.freq.map(v=>v/t.size)}}
  case 'forest':{const v=m.forest.map(t=>leaf(t,x).label),a=counts(v,m.n);return {v:argmax(a),p:a.map(n=>n/v.length)}}
  case 'bayes':{const p=softmax(gaussScores(m,x));return {v:argmax(p),p}}
 }
}
export function measure(m,X,y,k,reg){
 const out=X.map(x=>predict(m,x)),h=out.map(o=>o.v)
 check(h.every(Number.isFinite),'Updates became unstable. Lower the learning rate and use feature scaling.')
 if(reg){const v=regression(y,h);return {...v,loss:v.mse}}
 const v=classify(y,h,k)
 let loss=1-v.accuracy
 if(m.kind==='svm')loss=mean(out.map((o,i)=>Math.max(0,1-(2*y[i]-1)*o.z)))
 if(['logistic','ann','bayes'].includes(m.kind))loss=-mean(out.map((o,i)=>Math.log(Math.max(1e-15,o.p[y[i]]))))
 return {...v,loss}
}
export function config(id,input={}){
 check(Object.hasOwn(labs,id),'Unknown laboratory.')
 const c={...defaults(id),...input}
 for(const k of fields(id)){
  const [name,l,h,step]=schema(id,k),v=c[k]
  if(Array.isArray(l))check(l.includes(v),'Choose a supported '+name+'.')
  else check(Number.isFinite(v)&&v>=l&&v<=h&&(step!==1||Number.isInteger(v)),name+' must be '+l+' to '+h+'.')
 }
 if(id==='q'&&c.board)check(Array.isArray(c.board)&&c.board.every(v=>['Empty','Start','Wall','Goal','Penalty','Bonus'].includes(v)),'Unknown grid cell.')
 if(c.w)check(Array.isArray(c.w)&&c.w.every(v=>Number.isFinite(v)&&Math.abs(v)<1e8),'Check the initial weights.')
 return c
}
export function polynomialSweep(d,tr,te,seed=42){
 const indices=rng(seed).shuffle(tr)
 const rows=[]
 for(let j=1;j<=Math.min(9,tr.length-1);j++){
  function run(a,b){
   const scale=scaler(a.map(i=>d.x[i]),'Z-score'),X=d.x.map(x=>transform(x,scale))
   const m=ols(a.map(i=>X[i]),a.map(i=>d.y[i]),j)
   const err=ids=>mean(ids.map(i=>(d.y[i]-linear(m,X[i]))**2))
   return {m,scale,train:err(a),test:err(b)}
  }
  try{
   const r=run(tr,te)
   try{r.cv=mean(seq(5,t=>run(indices.filter((_,i)=>i%5!==t),indices.filter((_,i)=>i%5===t)).test))}
   catch{r.cv=null}
   rows.push({...r,j})
  }catch{break}
 }
 return rows
}
export function fit(id,input={},report=()=>{}){
 const start=performance.now(),c=config(id,input)
 if(!labs[id].key){
  const r=id==='q'?qlearn(c):id==='cnn'?cnn(c):id==='rnn'?rnn(c):optimize(id,c)
  return {id,c,...r,ms:performance.now()-start}
 }
 check(c.data||options(id).includes(c.key),'Choose a compatible dataset.')
 const d=validate(c.data||dataset(c.key,c.n,c.noise,c.seed)),unsup=cluster(id),reg=d.type==='reg',k=d.classes?.length||0
 if(!unsup){
  check(id==='ann'||reg===['linear','multi','poly'].includes(id),'Select a compatible target type in Dataset Studio.')
  if(reg&&id!=='ann')check(id==='multi'?d.names.length>=2:d.names.length===1,'Use one input for simple or polynomial regression and at least two for multiple regression.')
  if(['per','svm','logistic'].includes(id))check(k===2,'This lab needs two classes.')
  if(id==='forest')check(c.features<=d.names.length,'Select no more features than the dataset contains.')
 }else if(d.source==='Local CSV'&&d.scaling!=='None')check(false,'Choose None for CSV scaling before clustering, then scale inside this lab.')
 const {tr,te}=split(d,c.split,c.seed,unsup)
 const scale=scaler(tr.map(i=>d.x[i]),c.scale),all=d.x.map(x=>transform(x,scale)),X=tr.map(i=>all[i]),y=tr.map(i=>d.y[i])
 if(!reg&&!unsup)check(unique(y).length===k,'Every class needs a training example. Add rows or change dataset.')
 if(id==='kmeans'&&c.centers)check(Array.isArray(c.centers)&&c.centers.length===c.k&&c.centers.every(row=>Array.isArray(row)&&row.length===X[0].length&&row.every(v=>Number.isFinite(v)&&Math.abs(v)<=1e10)),'Reset starting centres.')
 if(id==='pca')check(c.k<=X[0].length,'Select at most one component per input feature.')
 if(id==='ann')check(!c.h3||c.h2,'Enable layer 2 before using layer 3.')
 if(id==='hier')check(c.k<=X.length,'Reduce the requested cluster count.')
 const frames=[],rand=rng(c.seed),Xt=te.map(i=>all[i]),yt=te.map(i=>d.y[i])
 function add(model,caption,info={}){
  const f={model,caption,...info}
  if(!unsup){
   f.train=measure(model,X,y,k,reg)
   if(te.length)f.test=measure(model,Xt,yt,k,reg)
  }
  frames.push(f)
  if(frames.length%12===0)report(frames.length)
 }
 const extra=fits[id]({id,X,y,k,reg,c,scale,rand,add})||{}
 const frame=frames[extra.stop??frames.length-1]
 if(frame.model.z&&Array.isArray(frame.model.z))extra.silhouette=silhouette(X,frame.model.z)
 if(extra.single&&te.length)extra.baseline=measure(extra.single,Xt,yt,k,reg)
 if(extra.solution)extra.best=measure(extra.solution,X,y,k,reg)
 if(id==='poly'&&d.source!=='Local CSV')extra.sweep=polynomialSweep(d,tr,te,c.seed)
 const ms=performance.now()-start
 let predictionMs=0
 if(!unsup&&te.length){
  let t=performance.now(),out
  for(let r=0;r<12;r++)out=Xt.map(x=>predict(frame.model,x))
  predictionMs=(performance.now()-t)/12
  if(k===2&&(out[0].p||id==='svm'))extra.roc=roc(yt,out.map(o=>o.p?.[1]??o.z))
 }
 return {id,c,d,tr,te,scale,task:unsup?'cluster':reg?'reg':'class',frames,...extra,ms,predictionMs}
}
