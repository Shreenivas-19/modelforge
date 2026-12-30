import test from 'node:test'
import assert from 'node:assert/strict'
import {seq,mm,dot,dist,eigen,sd,mean,regression,classify,roc,softmax,rng,leastSquares,transform,sq} from '../src/base.js'
import {dataset,split,prepare,csvRead,csvWrite} from '../src/data.js'
import {fit,predict} from '../src/engine.js'
import {labs,list} from '../src/catalog.js'
import {ols,linear,neighbors,impurity,spam,leaf,vote} from '../src/supervised.js'
import {forward,backprop,recurrent,bptt,conv,cnnForward,cnnUpdate} from '../src/deep.js'
import {qUpdate,land,updateAdam} from '../src/agents.js'
import {silhouette,lloyd} from '../src/cluster.js'
const near=(x,y,t=1e-7)=>assert.ok(Math.abs(x-y)<t,x+' ≠ '+y)
test('matrix arithmetic and distances',()=>{
 assert.deepEqual(mm([[1,2],[3,4]],[[2],[1]]),[[4],[10]])
 assert.equal(dot([2,3],[4,1]),11);assert.equal(dist([0,0],[3,4]),5);assert.equal(dist([0,0],[3,4],'Manhattan'),7)
})
test('symmetric eigensystem',()=>{
 const A=[[2,1],[1,2]],pairs=eigen(A)
 pairs.forEach(({value,vector},i)=>{near(value,i?1:3);A.forEach((a,j)=>near(dot(a,vector),value*vector[j]))})
})
test('least squares, exact line, polynomial and rank failure',()=>{
 const m=ols([[1],[2],[3]],[5,8,11]);near(linear(m,[5]),17)
 near(linear(ols([[-1],[0],[1]],[3,2,3],2),[2]),6)
 assert.throws(()=>leastSquares([[1,1],[1,1]],[1,1]))
})
test('classification and regression metrics',()=>{
 const r=regression([1,2],[2,1]);near(r.r2,-3);near(r.mse,1);near(r.mae,1)
 assert.equal(regression([2,2],[1,1]).r2,null)
 const a=classify([0,1,0,1],[1,1,0,1]);near(a.precision,2/3);near(a.recall,1);near(a.f1,.8);near(a.accuracy,.75)
 assert.equal(classify([0],[0]).precision,null);near(roc([1,0],[.4,.4]).auc,.5);near(roc([0,0,1,1],[.1,.4,.35,.8]).auc,.75)
 near(softmax([10000,10000])[1],.5)
})
test('preprocessing uses training data only',()=>{
 const f=csvRead('x,cat,y\n1,"A,A",2\n2,b,4\n3,b,6\n4,a,8\n5,,10\n6,b,12')
 const o={features:[0,1],target:2,type:'reg',pct:67,seed:4,categorical:[1],encode:'One-hot',scale:'Z-score'}
 const a=prepare(f,o);f.rows[a.split.te[0]]=['5000','novel','44']
 const b=prepare(f,o);assert.deepEqual(a.names,b.names)
 for(const i of a.split.tr)assert.deepEqual(a.x[i],b.x[i])
 near(mean(a.split.tr.map(i=>a.x[i][0])),0)
 assert.equal(csvRead(csvWrite(a)).rows.length,6)
 assert.throws(()=>csvRead('a,a\n2,3'));assert.throws(()=>csvRead('a,b\n1,"x'))
})
test('logic and class split',()=>{
 const a=fit('per',{key:'XOR'}),b=fit('per',{key:'AND'})
 assert.ok(a.frames.every(f=>f.train.accuracy<1));near(b.frames.at(-1).train.accuracy,1)
 near(impurity([1,1],'Entropy'),1);near(impurity([1,1],'Gini'),.5)
 assert.equal(vote([2,0,1,0,2],3),2);assert.ok(spam('claim cash prize').p[1]>.9)
})
test('SVM solves a symmetric margin problem',()=>{
 const d={title:'test',target:'y',x:[[-2],[-1],[1],[2],[.5],[-.5]],y:[0,0,1,1,1,0],classes:['a','b'],names:['x'],type:'class',split:{tr:[0,1,2,3],te:[4,5]}}
 const r=fit('svm',{data:d,scale:'None'}),m=r.frames.at(-1).model
 near(m.w[0],0);near(m.w[1],1);near(m.a[1],.5);near(m.a[2],.5)
})
test('first weight gradient in ANN matches finite differences',()=>{
 const m={W:[[[.1,.3]],[[.4,-.7]]],out:'Sigmoid',act:'Tanh'},loss=()=>-Math.log(forward(m,[.8]).o[0]),g=backprop(m,[.8],1)
 m.W[0][0][1]+=.000001;const hi=loss();m.W[0][0][1]-=.000002;near((hi-loss())/.000002,g[0][0][1])
})
test('CNN learned filter and local valid convolution',()=>{
 const x=seq(64,i=>(i+1)/64),m={filters:[seq(9,()=>.2)],pool:'Average',dense:seq(10,()=>.18)}
 near(conv(x,[1,0,0,0,0,0,0,0,0]).z[0],1/64)
 const loss=()=>-Math.log(cnnForward(m,x).p)
 m.filters[0][1]+=.000001;const hi=loss();m.filters[0][1]-=.000002;const g=(hi-loss())/.000002
 m.filters[0][1]=.2;cnnUpdate(m,x,1,.01);near((.2-m.filters[0][1])/.01,g)
})
test('recurrent BPTT matches finite differences',()=>{
 const m={w:[.3],U:[[.4]],V:[.6],b:[.2],bias:.01},x=[.2,-.1,.5],loss=()=>sq(recurrent(m,x).p-.3)/2
 const g=bptt(m,x,.3);m.U[0][0]+=.000001;let hi=loss();m.U[0][0]-=.000002;near((hi-loss())/.000002,g.U[0][0])
})
test('Q-learning uses no future value in a terminal cell',()=>{
 near(qUpdate(2,10,99,true,.5,.9),6);near(qUpdate(2,1,3,false,.5,.9),2.85)
 const board=seq(36,i=>i===0?'Start':i===35?'Goal':'Wall')
 assert.throws(()=>fit('q',{board}),/block/)
 const r=fit('q');assert.equal(r.frames.at(-1).model.policy.at(-1),r.goal)
})
test('loss gradients, Adam bias correction and divergence',()=>{
 for(let name of ['Bowl','Valley','Plateau','Ripples']){
  const f=x=>land(name,x,.5);near((f(.400001).loss-f(.399999).loss)/.000002,f(.4).g[0])
 }
 let a={m:[0],v:[0],delta:[]};updateAdam(a,[2],{rate:.1,beta1:.9,beta2:.999,epsilon:1e-8},1);near(a.delta[0],.1)
 assert.ok(fit('gd',{rate:2,surface:'Valley'}).warning)
})
test('centroid means and density groups',()=>{
 const X=[[0],[1],[9],[10]],m=lloyd(X,2,rng(4),'Random',[[0],[10]])
 near(m.loss,1);near(m.centers[0][0],.5);assert.ok(silhouette(X,m.z)>.85)
 const data={title:'test',target:'y',type:'reg',x:[...X,[20]],y:[1,2,3,4,5],names:['x']}
 assert.deepEqual(fit('db',{data,eps:1,min:2,scale:'None'}).frames.at(-1).model.z,[0,0,1,1,-1])
 for(const linkage of ['Single','Average','Complete'])assert.equal(fit('hier',{data,linkage}).merges.length,4)
})
for(const {id} of list)test(id+' runs reproducibly with valid history',()=>{
 const r=fit(id),b=fit(id),end=r.frames.at(-1)
 assert.ok(r.frames.length);assert.deepEqual(end,b.frames.at(-1))
 if(r.tr)assert.ok(r.tr.every(i=>!r.te.includes(i)))
 JSON.stringify(r.frames,(_,v)=>{if(typeof v==='number')assert.ok(Number.isFinite(v));return v})
 if(id==='linear'||id==='multi')near(end.train.loss,r.best.loss,.0001)
 if(['cnn','ann','rnn','logistic'].includes(id))assert.ok(end.train.loss<r.frames[0].train.loss)
 if(id==='pca'){near(end.model.retained,1);end.model.reconstructed.forEach((row,i)=>row.forEach((v,j)=>near(v,r.d.x[i][j])))}
 if(id==='tree')assert.ok(end.model.tree.l)
 if(id==='kmeans')assert.ok(r.frames.every((f,i)=>!i||f.model.loss<=r.frames[i-1].model.loss+1e-10))
})

import {extra} from '../src/inspect.js'
import {challenges} from '../src/challenges.js'
test('recurrent model inspection shows its own parameters',()=>{
 const r=fit('rnn',{epochs:1})
 for(let frame of r.frames)assert.match(extra(r,frame,{}).html,/Recurrent weights/)
})
const sol=[{epochs:30},{k:5},{epochs:50},{},{k:7},{rate:.12},{depth:4},{k:3},{eps:.2},{degree:2},{},{threshold:.6},{rate:.2,epochs:80},{epochs:100},{k:3},{epochs:10},{trees:9,features:2},{k:1},{epochs:18},{scale:'Z-score'}]
for(const task of challenges)test('challenge '+(task.i+1)+' has a working solution',()=>{
 const r=fit(task.id,{...task.start,...sol[task.i]})
 const [success,text]=task.judge(r,r.frames[r.stop??r.frames.length-1],{message:'win free cash'})
 assert.ok(success,text)
})
