// Small numerical routines. All random draws come from the experiment seed.
export const seq=(n,f=i=>i)=>Array.from({length:n},(_,i)=>f(i)), zeros=n=>seq(n,()=>0)
export const sum=a=>a.reduce((s,v)=>s+v,0),mean=a=>sum(a)/a.length
export const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0), sq=x=>x*x
export const clamp=(x,l,h)=>Math.max(l,Math.min(h,x))
export const dist=(a,b,metric='Euclidean')=>metric==='Manhattan'?sum(a.map((x,i)=>Math.abs(x-b[i]))):Math.sqrt(sum(a.map((x,i)=>sq(x-b[i]))))
export const columns=A=>A[0].map((_,i)=>A.map(r=>r[i]))
export const mm=(A,B)=>{const T=columns(B);return A.map(r=>T.map(c=>dot(r,c)))}
export const center=A=>columns(A).map(mean), sd=a=>{const m=mean(a);return Math.sqrt(mean(a.map(v=>sq(v-m))))}
export const argmax=a=>a.indexOf(Math.max(...a)), argmin=a=>a.indexOf(Math.min(...a))
export const unique=a=>[...new Set(a)], counts=(a,k)=>{const b=zeros(k);for(const v of a) if(v>=0)b[v]++;return b}
export const sigmoid=x=>1/(1+Math.exp(-clamp(x,-500,500)))
export function softmax(a){const m=Math.max(...a),e=a.map(x=>Math.exp(x-m)),z=sum(e);return e.map(v=>v/z)}
export function rng(seed=1){
 let a=seed|0
 const f=()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
 f.int=n=>Math.floor(f()*n)
 f.normal=()=>Math.sqrt(-2*Math.log(1-f()))*Math.cos(2*Math.PI*f())
 f.shuffle=arr=>{const b=[...arr];for(let i=b.length-1;i>0;i--){let j=f.int(i+1);[b[i],b[j]]=[b[j],b[i]]}return b}
 return f
}
export function check(ok,msg){if(!ok)throw new Error(msg)}
// Orthogonal Householder transforms solve R beta = Q' y, avoiding normal equations.
export function leastSquares(X,y){
 const n=X.length,p=X[0].length,A=X.map((r,i)=>[...r,y[i]])
 check(n>=p,'Use more training rows than coefficients.')
 for(let j=0;j<p;j++){
  const u=A.slice(j).map(r=>r[j]),l=Math.hypot(...u)
  check(l>1e-10,'Dependent columns or repeated inputs. Reduce the degree or choose distinct features.')
  u[0]+=u[0]>=0?l:-l
  const d=dot(u,u)
  for(let k=j;k<=p;k++){
   const scale=2*sum(u.map((v,i)=>v*A[j+i][k]))/d
   u.forEach((v,i)=>A[j+i][k]-=v*scale)
  }
 }
 const b=zeros(p)
 for(let i=p-1;i>=0;i--)b[i]=(A[i][p]-dot(b,A[i]))/A[i][i]
 return b
}
// Jacobi eigenpairs for a real symmetric matrix.
export function eigen(M){
 const n=M.length,A=M.map(r=>r.slice()),V=seq(n,i=>seq(n,j=>+(i===j)))
 for(let t=0;t<80*n*n;t++){
  let p=0,q=0,v=0
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(Math.abs(A[i][j])>v){v=Math.abs(A[i][j]);p=i;q=j}
  if(v<1e-12)break
  const angle=.5*Math.atan2(2*A[p][q],A[q][q]-A[p][p]),s=Math.sin(angle),c=Math.cos(angle)
  function rotate(row){const x=row[p],y=row[q];row[p]=c*x-s*y;row[q]=s*x+c*y}
  A.forEach(rotate);V.forEach(rotate)
  for(let k=0;k<n;k++){let x=A[p][k],y=A[q][k];A[p][k]=c*x-s*y;A[q][k]=s*x+c*y}
 }
 return columns(V).map((vector,i)=>({vector,value:Math.max(0,A[i][i])})).sort((a,b)=>b.value-a.value)
}
export function regression(y,h){
 const err=y.map((v,i)=>v-h[i]),mse=mean(err.map(sq)),ss=sd(y)**2
 return {mse,rmse:Math.sqrt(mse),mae:mean(err.map(Math.abs)),r2:ss?1-mse/ss:null}
}
export const ratio=(x,y)=>y?x/y:null
export function fromMatrix(matrix){
 const total=sum(matrix.flat()),cols=columns(matrix),tp=matrix.map((r,i)=>r[i])
 const per=matrix.map((r,i)=>({precision:ratio(tp[i],sum(cols[i])),recall:ratio(tp[i],sum(r)),f1:ratio(2*tp[i],sum(r)+sum(cols[i]))}))
 const macro=Object.fromEntries(['precision','recall','f1'].map(k=>[k,per.some(v=>v[k]==null)?null:mean(per.map(v=>v[k]))]))
 return {matrix,accuracy:ratio(sum(tp),total),per,macro,...(per.length===2?per[1]:macro)}
}
export function classify(y,h,k=2){
 const M=seq(k,()=>zeros(k))
 y.forEach((v,i)=>M[v][h[i]]++)
 return fromMatrix(M)
}
export function roc(y,s){
 const p=sum(y),n=y.length-p,curve=[[0,0]],ix=seq(y.length).sort((i,j)=>s[j]-s[i])
 if(!p||!n)return {auc:null,curve:[]}
 let t=0,f=0,auc=0
 ix.forEach((i,j)=>{if(y[i])t++;else f++
  if(s[i]!==s[ix[j+1]]){const [x,z]=curve.at(-1);auc+=(f/n-x)*(z+t/p)/2;curve.push([f/n,t/p])}
 })
 return {auc,curve}
}
export function transform(x,a){return x.map((v,i)=>(v-a.mu[i])/a.s[i])}
export function undo(x,a){return x.map((v,i)=>v*a.s[i]+a.mu[i])}
export function scaler(X,mode){
 const cols=columns(X),mu=cols.map(c=>mode==='Z-score'?mean(c):mode==='Min-max'?Math.min(...c):0)
 const s=cols.map((c,i)=>(mode==='Z-score'?sd(c):mode==='Min-max'?Math.max(...c)-mu[i]:1)||1)
 return {mu,s}
}
