import {seq,zeros,rng,mean,dot,sum,sq,clamp,sigmoid,softmax,argmax,check,classify} from './base.js'
const act=(x,a)=>a==='ReLU'?Math.max(x,0):a==='Tanh'?Math.tanh(x):a==='Linear'?x:sigmoid(x)
const deriv=(y,a)=>a==='ReLU'?+(y>0):a==='Tanh'?1-y*y:a==='Linear'?1:y*(1-y)
const randomMatrix=(n,p,r,s)=>seq(n,()=>seq(p,()=>r.normal()*s))
export function forward(m,x){
 let a=x,A=[a],Z=[]
 m.W.forEach((L,i)=>{
  const z=L.map(w=>dot(w,[1,...a])),fn=i===m.W.length-1?m.out:m.act
  a=fn==='Softmax'?softmax(z):z.map(v=>act(v,fn))
  A.push(a);Z.push(z)
 })
 return {A,Z,o:a}
}
export function backprop(m,x,y){
 const {A,o}=forward(m,x)
 let delta=o.map((v,i)=>v-(o.length===1?y:+(i===y))),G=[]
 for(let i=m.W.length-1;i>=0;i--){
  G[i]=delta.map(d=>[d,...A[i].map(v=>d*v)])
  if(i)delta=A[i].map((v,j)=>deriv(v,m.act)*sum(m.W[i].map((r,k)=>r[j+1]*delta[k])))
 }
 return G
}
export function ann({X,y,k,c,rand,add,reg}){
 const out=reg?'Linear':k>2||c.output==='Softmax'?'Softmax':'Sigmoid'
 const widths=[X[0].length,...[c.h1,c.h2,c.h3].filter(Boolean),out==='Softmax'?k:1]
 const W=widths.slice(1).map((v,i)=>randomMatrix(v,widths[i]+1,rand,Math.sqrt(2/(v+widths[i]))))
 const m={kind:'ann',out,act:c.activation,W}
 add(structuredClone(m),'Initialize weights from the seed.',{step:0})
 const stride=Math.max(1,Math.ceil(c.epochs/80))
 for(let t=1;t<=c.epochs;t++){
  const ids=rand.shuffle(seq(y.length))
  let sample
  for(let b=0;b<ids.length;b+=c.batch){
   const rows=ids.slice(b,b+c.batch)
   let grad
   for(const i of rows){
    const G=backprop(m,X[i],y[i])
    if(!grad)grad=G
    else G.forEach((L,l)=>L.forEach((r,j)=>r.forEach((v,h)=>grad[l][j][h]+=v)))
   }
   sample={indices:rows,g:grad[0][0][1]/rows.length,old:W[0][0][1]}
   W.forEach((L,l)=>L.forEach((r,j)=>r.forEach((v,h)=>r[h]-=c.rate*clamp(grad[l][j][h]/rows.length,-10,10))))
  }
  if(t%stride===0||t===c.epochs)add(structuredClone(m),'Forward pass → output error → gradients → weight update.',{step:t,sample})
 }
 return {widths}
}
export const kernels={'Vertical':[-1,0,1,-1,0,1,-1,0,1],'Horizontal':[-1,-1,-1,0,0,0,1,1,1],'Outline':[-1,-1,-1,-1,8,-1,-1,-1,-1],'Sharpen':[0,-1,0,-1,5,-1,0,-1,0],'Blur':seq(9,()=>1/9)}
export const patterns={
 Cross:'00000000/00011000/00011000/01111110/01111110/00011000/00011000/00000000',
 Box:'00000000/01111110/01000010/01000010/01000010/01000010/01111110/00000000',
 Zero:'00011000/00100100/01000010/01000010/01000010/01000010/00100100/00011000',
 One:'00010000/00110000/01010000/00010000/00010000/00010000/00010000/01111100',
 Two:'00111000/01000100/00000100/00001000/00010000/00100000/01000000/01111110',
 Horizontal:'00000000/00000000/00000000/01111110/00000000/00000000/00000000/00000000',
 Vertical:'00010000/00010000/00010000/00010000/00010000/00010000/00010000/00010000'}
export const picture=name=>patterns[name].replaceAll('/','').split('').map(Number)
export const patch=(x,i)=>seq(9,j=>x[(Math.floor(i/6)+Math.floor(j/3))*8+i%6+j%3])
export function conv(x,w,pool='Max'){
 const z=seq(36,i=>dot(patch(x,i),w)),a=z.map(v=>Math.max(0,v))
 const groups=seq(9,i=>[0,1,6,7].map(j=>Math.floor(i/3)*12+i%3*2+j))
 const inds=groups.map(g=>g[argmax(g.map(j=>a[j]))])
 const f=groups.map((g,i)=>pool==='Max'?a[inds[i]]:mean(g.map(j=>a[j])))
 return {z,a,f,groups,inds}
}
export function cnnForward(m,x){
 const maps=m.filters.map(w=>conv(x,w,m.pool)),features=maps.flatMap(o=>o.f),p=sigmoid(dot(m.dense,[1,...features]))
 return {p,maps,features}
}
export function cnnUpdate(m,x,y,rate){
 const {p,maps,features}=cnnForward(m,x),delta=p-y
 m.filters.forEach((w,f)=>{
  const {z,groups,inds}=maps[f],g=zeros(9)
  groups.forEach((group,i)=>{
   const used=m.pool==='Max'?[inds[i]]:group
   used.forEach(j=>{if(z[j]>0)patch(x,j).forEach((v,q)=>g[q]+=v*delta*m.dense[1+9*f+i]/used.length)})
  })
  g.forEach((v,j)=>w[j]-=rate*clamp(v,-3,3))
 })
 ;[1,...features].forEach((v,i)=>m.dense[i]-=rate*clamp(delta*v,-3,3))
}
export function cnn(c){
 const rand=rng(c.seed)
 const data=seq(c.n,i=>{
  const y=i%2,a=1+rand.int(6),b=rand.int(3)
  const x=seq(64,j=>{
   const u=j%8,v=j>>3,r=y?u:v,s=y?v:u
   return clamp(+(r===a&&s>=b&&s<b+6)+rand.normal()*c.noise,0,1)
  })
  return {x,y}
 })
 const cut=Math.floor(c.split*c.n/100),tr=data.slice(0,cut),te=data.slice(cut)
 const m={kind:'cnn',filters:randomMatrix(3,9,rand,.33),dense:seq(28,()=>rand.normal()*.2),pool:c.pool}
 const frames=[]
 for(let t=0;t<=c.epochs;t++){
  if(t)for(let {x,y} of rand.shuffle(tr))cnnUpdate(m,x,y,c.rate)
  function score(rows){
   const p=rows.map(r=>cnnForward(m,r.x).p),y=rows.map(r=>r.y)
   return {...classify(y,p.map(s=>+(s>=.5))),loss:mean(p.map((s,i)=>-Math.log(Math.max(1e-14,y[i]?s:1-s))))}
  }
  frames.push({model:structuredClone(m),step:t,caption:t?'Update all three kernels and the dense output using backpropagation.':'Three seeded filters feed a sigmoid classifier.',train:score(tr),test:score(te)})
 }
 return {frames,task:'image',examples:te}
}
// Tanh state with a linear scalar readout. The final output predicts the target.
export function recurrent(m,x){
 const h=[zeros(m.U.length)],o=[]
 for(let v of x){
  h.push(m.U.map((r,i)=>Math.tanh(m.b[i]+m.w[i]*v+dot(r,h.at(-1)))))
  o.push(dot(m.V,h.at(-1))+m.bias)
 }
 return {h,o,p:o.at(-1)}
}
export function bptt(m,x,y){
 const {h,p}=recurrent(m,x),e=p-y,n=m.V.length
 let d=m.V.map(v=>v*e)
 const g={V:h.at(-1).map(v=>v*e),bias:e,U:seq(n,()=>zeros(n)),w:zeros(n),b:zeros(n)}
 for(let t=x.length;t>=1;t--){
  const z=d.map((v,i)=>v*(1-sq(h[t][i])))
  z.forEach((v,i)=>{
   g.b[i]+=v;g.w[i]+=v*x[t-1];h[t-1].forEach((s,j)=>g.U[i][j]+=v*s)
  })
  d=z.map((_,i)=>sum(z.map((v,j)=>v*m.U[j][i])))
 }
 return g
}
export function rnn(c){
 const r=rng(c.seed),n=c.hidden,L=c.length
 const m={kind:'rnn',U:randomMatrix(n,n,r,.73/Math.sqrt(n)),V:seq(n,()=>r.normal()*.35),w:seq(n,()=>r.normal()*.4),b:zeros(n),bias:0}
 const data=seq(c.n,()=>{
  let start=r()*1.2-.6,step=(r()-.5)/L,j=r.int(3),v=r.int(2)
  const a=seq(L+1,i=>c.sequence==='Counting'?start+i*step:c.sequence==='Alternating'?((v+i)%2?1:-1):c.sequence==='Symbols'?[-1,0,1][(i+j)%3]:r()*2-1)
  return {x:a.slice(0,L).map(u=>u+r.normal()*c.noise),y:c.sequence==='Remember first'?a[0]:a[L]}
 })
 const j=Math.floor(c.n*c.split/100),tr=data.slice(0,j),te=data.slice(j),frames=[]
 const score=a=>({loss:mean(a.map(({x,y})=>sq(recurrent(m,x).p-y)))})
 for(let t=0;t<=c.epochs;t++){
  if(t)for(let {x,y} of r.shuffle(tr)){
   const g=bptt(m,x,y),update=v=>c.rate*clamp(v,-1,1)
   for(let key of ['V','w','b'])g[key].forEach((v,i)=>m[key][i]-=update(v))
   g.U.forEach((row,i)=>row.forEach((v,j)=>m.U[i][j]-=update(v)));m.bias-=update(g.bias)
  }
  frames.push({model:structuredClone(m),step:t,caption:t?'Propagate the final error back through '+L+' shared steps.':'Initialize the hidden state to zero.',train:score(tr),test:score(te)})
 }
 return {task:'sequence',frames,examples:te}
}
