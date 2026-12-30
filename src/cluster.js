import {seq,zeros,sum,mean,columns,dot,dist,counts,unique,check,clamp,center,sq,argmin,eigen,mm,rng} from './base.js'
export const closest=(a,x)=>argmin(a.map(r=>dist(r,x)))
export function silhouette(X,z){
 const groups=unique(z.filter(v=>v>=0)),ix=seq(X.length).filter(i=>z[i]>=0)
 if(groups.length<2||groups.length>=ix.length)return null
 const by=groups.map(g=>ix.filter(i=>z[i]===g))
 return mean(ix.map(i=>{
  const k=groups.indexOf(z[i])
  if(by[k].length===1)return 0
  const d=by.map(g=>mean(g.filter(j=>j!==i).map(j=>dist(X[i],X[j])))),a=d[k],b=Math.min(...d.filter((_,j)=>j!==k))
  return (b-a)/(Math.max(a,b)||1)
 }))
}
export function lloyd(X,k,rand,init,start,emit,max=50){
 check(k<=X.length,'Reduce the cluster count.')
 const ix=rand.shuffle(seq(X.length))
 let centers=[X[ix.shift()]]
 while(centers.length<k){
  let j=0
  if(init==='K-Means++'){
   const weights=ix.map(i=>sq(dist(X[i],centers[closest(centers,X[i])])))
   let q=rand()*sum(weights)
   while(j<weights.length-1&&(q-=weights[j])>0)j++
  }
  centers.push(X[ix.splice(j,1)[0]])
 }
 if(start?.length===k)centers=start.map(r=>r.slice())
 let model,last=null
 for(let t=0;t<=max;t++){
  const z=X.map(x=>closest(centers,x)),sizes=counts(z,k),loss=sum(X.map((x,i)=>sq(dist(x,centers[z[i]]))))
  const done=last&&last.every((v,i)=>z[i]===v)
  model={kind:'kmeans',centers,z,sizes,loss,done:!!done}
  emit?.(model,done?'Assignments stopped changing.':t?'Move to the means and assign every point again.':'Assign points to their nearest initial centres.',{step:t})
  if(done)break
  last=z
  centers=centers.map((r,j)=>sizes[j]?center(X.filter((_,i)=>z[i]===j)):r)
 }
 return model
}
export function kmeans({X,c,add,rand,scale}){
 const model=lloyd(X,c.k,rand,c.init,c.centers,add,c.epochs)
 const elbow=seq(Math.min(8,X.length),i=>lloyd(X,i+1,rng(c.seed),c.init,null,null,c.epochs).loss)
 return {elbow,warning:(model.done?'':'Iteration cap reached. ')+(model.sizes.includes(0)?'An empty cluster kept its previous centre.':'')}
}
export function hierarchical({X,c,add}){
 const n=X.length
 check(n<=65,'Hierarchical clustering accepts up to 65 points. Reduce the sample count.')
 let nodes=seq(n,i=>({id:i,items:[i],h:0})),D=X.map(x=>X.map(y=>dist(x,y))),merges=[]
 function frame(h,merged=[]){
  let z=zeros(n);nodes.forEach((r,j)=>r.items.forEach(i=>z[i]=j))
  add({kind:'hier',z,h,merged,nodes:nodes.map(o=>o.id),D},merged.length?'Join the closest groups using '+c.linkage.toLowerCase()+' linkage.':'Start with one group per sample.',{step:n-nodes.length})
 }
 frame(0)
 while(nodes.length>1){
  let a,b,h=Infinity
  D.forEach((r,i)=>r.forEach((v,j)=>{if(i<j&&v<h){h=v;a=i;b=j}}))
  const l=nodes[a],r=nodes[b],items=l.items.concat(r.items),id=n+merges.length
  merges.push({id,l:l.id,r:r.id,h})
  const keep=seq(nodes.length).filter(i=>i!==a&&i!==b)
  const d=keep.map(i=>{const u=D[i][a],v=D[i][b];return c.linkage==='Single'?Math.min(u,v):c.linkage==='Complete'?Math.max(u,v):(u*l.items.length+v*r.items.length)/items.length})
  D=[...keep.map((i,p)=>[...keep.map(j=>D[i][j]),d[p]]),[...d,0]]
  nodes=[...keep.map(i=>nodes[i]),{id,h,items}]
  frame(h,items)
 }
 return {merges,order:nodes[0].items,stop:Math.max(0,n-c.k)}
}
export function dbscan({X,c,add}){
 const near=X.map(x=>seq(X.length).filter(j=>dist(x,X[j])<=c.eps)),core=near.map(a=>a.length>=c.min),z=X.map(()=>-2)
 let group=0,t=0
 function frame(i){add({kind:'db',z:z.slice(),i,core},core[i]?'Expand the queue from this core point.':z[i]===-1?'No core nearby yet. Mark as noise for now.':'This border point joins the cluster.',{step:++t})}
 for(let i=0;i<X.length;i++)if(z[i]===-2){
  if(!core[i]){z[i]=-1;frame(i);continue}
  const q=new Set([i])
  for(const j of q){
   if(z[j]>=0)continue
   z[j]=group
   if(core[j])near[j].forEach(v=>q.add(v))
   frame(j)
  }
  group++
 }
 return {near}
}
export function pca({X,c,add}){
 check(X[0].length>=2,'PCA needs at least two features.')
 const mu=center(X),Y=X.map(x=>x.map((v,i)=>v-mu[i]))
 const cov=mm(columns(Y),Y).map(r=>r.map(v=>v/(Y.length-1))),pairs=eigen(cov)
 const total=sum(pairs.map(p=>p.value))
 check(total>1e-12,'No variation. Try points with different coordinates.')
 const ratio=pairs.map(p=>p.value/total),axes=pairs.map(p=>p.vector)
 const scores=Y.map(x=>axes.map(a=>dot(x,a)))
 for(let k=0;k<=axes.length;k++){
  const reconstructed=scores.map(r=>mu.map((v,j)=>v+sum(r.slice(0,k).map((q,i)=>q*axes[i][j]))))
  add({kind:'pca',k,reconstructed,retained:sum(ratio.slice(0,k))},k?'Reconstruct using the first '+k+' principal direction'+(k===1?'':'s')+'.':'Centre each column and compute its covariance with the others.',{step:k})
 }
 return {mu,cov,pairs,ratio,scores,stop:Math.min(c.k,axes.length)}
}
