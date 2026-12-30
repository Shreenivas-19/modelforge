import {seq,mean,clamp,dist,transform,undo,unique,columns} from './base.js'
import {predict} from './engine.js'
import {neighbors} from './supervised.js'
import {land} from './agents.js'
import {fmt,state,palette} from './ui.js'
export const canvas=(id='plot',alt='Data plot',cls='plot')=>`<canvas class="canvas ${cls}" id="${id}" role="img" aria-label="${alt}" tabindex="0"></canvas>`
export function surface(el){
 const w=el.clientWidth||300,h=el.clientHeight||180,s=state.quality==='Low'?1:Math.min(devicePixelRatio,2)
 el.width=w*s;el.height=h*s
 const ctx=el.getContext('2d'),css=getComputedStyle(document.body),colors=palette()
 ctx.setTransform(s,0,0,s,0,0)
 const color=k=>css.getPropertyValue('--'+k).trim()
 const txt=color('txt'),mut=color('mute'),grid=color('line'),bg=color('plot')
 function line(pts,c=mut,b=1,dashed=false){
  ctx.beginPath();ctx.strokeStyle=c;ctx.lineWidth=b
  if(dashed)ctx.setLineDash([4,4])
  pts.forEach(([x,y])=>ctx.lineTo(x,y));ctx.stroke();ctx.setLineDash([])
 }
 function point(x,y,c=colors[0],r=4,shape=0,hollow=false){
  ctx.beginPath();ctx.strokeStyle=hollow?c:bg;ctx.fillStyle=hollow?bg:c;ctx.lineWidth=hollow?2:1
  if(shape===1)ctx.rect(x-r,y-r,2*r,2*r)
  else if(shape===2){ctx.moveTo(x,y-r*1.3);ctx.lineTo(x-r*1.22,y+r);ctx.lineTo(x+r*1.22,y+r);ctx.closePath()}
  else ctx.arc(x,y,r,0,2*Math.PI)
  ctx.fill();ctx.stroke()
 }
 function text(x,y,s,c=mut,align='center',size=12){
  ctx.fillStyle=c;ctx.font=size+'px Mono,monospace';ctx.textAlign=align;ctx.fillText(String(s),x,y)
 }
 return {ctx,w,h,colors,txt,mut,grid,bg,line,point,text}
}
export function bounds(a,pad=.1){
 if(!a.length)return [-3,3]
 const l=Math.min(...a),r=Math.max(...a),d=(r-l)*pad||Math.max(1,Math.abs(r)*.15)
 return [l-d,r+d]
}
export function axes(el,xx,yy,xlabel='',ylabel=''){
 const a=surface(el),{ctx,w,h,text,grid,line}=a
 const left=54,right=w-16,top=27,bottom=h-32
 const X=x=>left+(right-left)*(x-xx[0])/(xx[1]-xx[0]),Y=y=>bottom-(bottom-top)*(y-yy[0])/(yy[1]-yy[0])
 const ix=u=>xx[0]+(u-left)/(right-left)*(xx[1]-xx[0]),iy=v=>yy[0]+(v-bottom)/(top-bottom)*(yy[1]-yy[0])
 let n=w<420?3:6
 for(let j=0;j<=n;j++){
  const u=left+(right-left)*j/n;line([[u,top],[u,bottom]],grid)
  text(u,bottom+18,fmt(ix(u),1),a.mut,j===n?'right':'center')
 }
 for(let j=0;j<=4;j++){
  const v=top+(bottom-top)*j/4;line([[left,v],[right,v]],grid)
  text(left-6,v+4,fmt(iy(v),2),a.mut,'right',11)
 }
 text(left,17,ylabel.slice(0,22),a.mut,'left');text(right,17,xlabel.slice(0,22),a.mut,'right')
 ctx.save();ctx.beginPath();ctx.rect(left,top,right-left,bottom-top);ctx.clip()
 return {...a,X,Y,ix,iy,left,right,top,bottom,xx,yy,xy:([x,y])=>[X(x),Y(y)],done:()=>ctx.restore()}
}
export function chart(el,series,caption='',opts={}){
 if(!el)return
 let b=series.flat().filter(Number.isFinite),n=Math.max(...series.map(a=>a.length))
 if(!b.length){const a=surface(el);a.text(a.w/2,a.h/2,'No values yet');return}
 const a=axes(el,opts.x||[0,Math.max(n-1,1)],opts.y||bounds(b),opts.xlabel||'',caption)
 series.forEach((s,i)=>{
  let pts=[]
  s.forEach((v,j)=>{if(Number.isFinite(v))pts.push([a.X(opts.xs?.[j]??j),a.Y(v)])})
  a.line(pts,a.colors[i],2.2)
  if(n<=15||opts.dots)pts.forEach(p=>a.point(...p,a.colors[i],3.8,i%3))
  else if(pts.length)a.point(...pts.at(-1),a.colors[i],4)
 })
 a.done()
}
export function curve(el,pairs,xlabel,ylabel,diagonal=false){
 const a=axes(el,[0,1],[0,1],xlabel,ylabel);if(diagonal)a.line([a.xy([0,0]),a.xy([1,1])],a.mut,1,true)
 a.line(pairs.map(a.xy),a.colors[0],2.5);a.done()
}
export function drawData(el,d,r=null,f=null,o={}){
 const reg=r?r.task==='reg':d.type==='reg',cls=r?r.task==='class':d.type==='class',X=d.x.map(x=>x[0]),Y=reg?d.y:d.x.map(x=>x[1]??0)
 const m=f?.model,query=o.query,xx=bounds(X,.15),yy=bounds(Y,.19)
 if(reg&&m?.kind==='reg'&&Math.min(...Y)>0&&r.id!=='poly'&&r.c.method!=='Least squares')yy[0]=Math.min(0,yy[0])
 const a=axes(el,xx,yy,d.names[0]||'x',reg?d.target:d.names[1]||'constant')
 const {ctx,colors,X:U,Y:V,ix,iy,left,right,top,bottom,point,line,xy}=a
 if(d.colors&&!state.safe)d.colors.forEach((c,i)=>colors[i]=c)
 const coords=d.x.map((x,i)=>[U(x[0]),V(Y[i])]),centres=[]
 const input=(x,y)=>d.names.map((_,j)=>j===0?x:j===1&&y!==undefined?y:query?.[j]??mean(d.x.map(r=>r[j])))
 const pred=(x,y)=>predict(m,transform(input(x,y),r.scale))
 const raw=z=>undo(z,r.scale)
 const drawCurve=(fn,col,dash=false)=>line(seq(181,i=>{const u=left+(right-left)*i/180;return [u,V(clamp(fn(ix(u)),yy[0]-(yy[1]-yy[0])*2,yy[1]+(yy[1]-yy[0])*2))]}),col,2.5,dash)
 if(m&&reg){
  if(r.solution&&o.compare)drawCurve(x=>predict(r.solution,transform(input(x),r.scale)).v,colors[1],true)
  if(o.residuals!==false)coords.forEach(([u,v],i)=>line([[u,v],[u,V(predict(m,transform(d.x[i],r.scale)).v)]],a.mut,.9,true))
  drawCurve(x=>pred(x).v,colors[0])
 }
 if(m&&cls&&o.regions!==false){
  const resolution=state.quality==='Low'?27:state.quality==='High'?82:51,dx=(right-left)/(m.kind==='knn'?Math.min(41,resolution):resolution),dy=(bottom-top)/Math.ceil((bottom-top)/dx)
  for(let u=left;u<right-.2;u+=dx)for(let v=top;v<bottom-.2;v+=dy){
   const z=pred(ix(u+dx/2),iy(v+dy/2))
   ctx.globalAlpha=z.p?.length===2?.06+Math.abs(z.p[1]-.5)*.34:.15
   ctx.fillStyle=colors[z.v];ctx.fillRect(u,v,dx+.4,dy+.4)
  }
  ctx.globalAlpha=1
  if(m.w){
   const [b,c,h=0]=m.w,q=transform(input(0,0),r.scale)
   const off=b+q.reduce((v,x,i)=>v+x*m.w[i+1],0),wx=c/r.scale.s[0],wy=h/(r.scale.s[1]||1)
   for(let target of m.kind==='svm'?[-1,0,1]:[m.kind==='logistic'?Math.log(m.threshold/(1-m.threshold)):0]){
    const mid=m.kind!=='svm'||target===0
    if(Math.abs(wy)>1e-9)drawCurve(x=>(target-off-wx*x)/wy,mid?a.txt:a.mut,!mid)
    else if(Math.abs(wx)>1e-9){let u=U((target-off)/wx);line([[u,top],[u,bottom]],a.txt,mid?2:1,!mid)}
   }
  }
 }
 if(m?.kind==='knn'&&query)neighbors(m,transform(query,r.scale)).forEach(n=>line([xy([query[0],query[1]??0]),coords[r.tr[n.i]]],colors[n.y],1.7,true))
 if(m?.kind==='db'){
  const i=o.focus??m.i,p=coords[i],eps=r.c.eps
  ctx.beginPath();ctx.ellipse(...p,Math.abs(U(eps*r.scale.s[0])-U(0)),Math.abs(V(eps*(r.scale.s[1]||1))-V(0)),0,0,Math.PI*2);ctx.strokeStyle=a.txt;ctx.stroke()
 }
 if(m?.kind==='pca'){
  const center=raw(r.mu)
  r.pairs.slice(0,2).forEach(({vector,value},j)=>{
   const ends=[-2,2].map(t=>xy(raw(r.mu.map((v,i)=>v+t*vector[i]*Math.sqrt(value)))))
   line(ends,colors[j+1],2.8)
  })
  m.reconstructed.forEach((x,i)=>{const p=xy(raw(x));line([coords[i],p],a.mut,.8,true);point(...p,colors[1],2)})
 }
 const test=new Set(r?.te)
 coords.forEach(([u,v],i)=>{
  let k=m?.z?.[i]??(cls||!r&&d.type==='cluster'?d.y[i]:0)
  const core=m?.kind==='db'&&m.core[i]
  if(m?.merged?.includes(i)||m?.kind==='svm'&&m.a[r.tr.indexOf(i)]>1e-6)point(u,v,a.txt,8,0,true)
  point(u,v,k<0?a.mut:colors[k%colors.length],core?5.4:k<0?3.1:4.4,cls?k%3:core?1:0,test.has(i))
  if(k===-1||m?.kind==='svm'&&predict(m,transform(d.x[i],r.scale)).v!==d.y[i])a.text(u,v+4,'×',a.txt)
 })
 if(m?.centers)m.centers.forEach((x,i)=>{
  const z=raw(x),p=xy([z[0],z[1]??0]);centres.push(p);point(...p,colors[i%8],10);a.text(p[0],p[1]+4,i+1,'#08111f')
 })
 if(query&&m&&(reg||cls)){
  const p=xy([query[0],reg?pred(query[0]).v:query[1]??0]);point(...p,a.txt,8,0,true)
  a.text(p[0],p[1]+4,'?',a.txt)
 }
 a.done()
 return {...a,coords,centres}
}
export function draggable(el,get,onAction){
 let grab
 const loc=e=>{let b=el.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top]}
 el.onpointerdown=e=>{
  const p=get();if(!p)return
  const [u,v]=loc(e)
  function near(points=[]){let d=15,index=-1;points.forEach((q,i)=>{let a=dist(q,[u,v]);if(a<d){index=i;d=a}});return index}
  grab={i:near(p.coords),j:near(p.centres),p};el.setPointerCapture(e.pointerId)
 }
 el.onpointerup=e=>{if(!grab)return;let {p,i,j}=grab;grab=null;const [u,v]=loc(e)
  onAction(i,p.ix(clamp(u,p.left,p.right)),p.iy(clamp(v,p.top,p.bottom)),j)}
 el.onpointercancel=()=>grab=null
}
export function draw3D(el,rows,angle,plane,axes3=[],names=['x','y','z']){
 const a=surface(el),theta=angle*Math.PI/180,cs=Math.cos(theta),sn=Math.sin(theta),ranges=columns(rows).map(col=>bounds(col)),s=Math.min(a.w*.29,a.h*.27)
 const norm=x=>x.map((v,i)=>2*(v-ranges[i][0])/(ranges[i][1]-ranges[i][0])-1)
 const P=([x,y,z])=>[a.w/2+s*(cs*x-sn*y),a.h*.51+s*(.43*(sn*x+cs*y)-.88*z)]
 const mesh=(i,j)=>{
  let x=ranges[0][0]+i/10*(ranges[0][1]-ranges[0][0]),y=ranges[1][0]+j/10*(ranges[1][1]-ranges[1][0])
  return P(norm([x,y,plane?plane(x,y):ranges[2][0]]))
 }
 for(let i=0;i<=10;i++){
  a.line(seq(11,j=>mesh(i,j)),a.colors[2]+'b0');a.line(seq(11,j=>mesh(j,i)),a.colors[0]+'b0')
 }
 axes3.forEach(([p,q],i)=>a.line([P(norm(p)),P(norm(q))],a.colors[i+1],3))
 rows.forEach(v=>a.point(...P(norm(v)),a.colors[0],4))
 names.slice(0,3).forEach((t,i)=>{const q=[-1,-1,-1];q[i]=1;const p=P(q);a.line([P([-1,-1,-1]),p],a.mut);a.text(clamp(p[0],44,a.w-44),clamp(p[1]-5,13,a.h-5),t.slice(0,13),a.txt)})
}
export function landscape(el,r,index,angle,three){
 const {c,frames}=r,range=5,J=(x,y)=>land(c.surface,x,y).loss
 const paths=frames[index].model.points.map((_,k)=>frames.slice(0,index+1).flatMap(f=>{const p=f.model.points[k];return p.trail?.length?p.trail:[[p.x,p.y]]}))
 if(three){
  const a=surface(el),cos=Math.cos(angle*Math.PI/180),sin=Math.sin(angle*Math.PI/180),s=Math.min(a.w*.067,a.h*.106)
  const P=([x,y])=>[a.w/2+s*(cos*x-sin*y),a.h*.65+s*(.34*(sin*x+cos*y)-4*J(x,y)/J(5,5))]
  for(let i=-5;i<=5;i+=.4){a.line(seq(51,j=>P([i,j/5-5])),a.colors[0]+'99');a.line(seq(51,j=>P([j/5-5,i])),a.colors[2]+'99')}
  paths.forEach((p,i)=>{a.line(p.map(P),a.colors[i+1],2.5);a.point(...P(p.at(-1)),a.colors[i+1],6)})
  return
 }
 const a=axes(el,[-5,5],[-5,5],'x','y'),{ctx}=a
 for(let u=a.left;u<a.right;u+=4)for(let v=a.top;v<a.bottom;v+=4){
  const z=J(a.ix(u),a.iy(v))/J(5,5)
  ctx.fillStyle='hsla('+(177+92*z)+' 80% '+(31+18*z)+'% / '+(.26+.45*z+.12*Math.cos(z*90))+')';ctx.fillRect(u,v,4,4)
 }
 paths.forEach((p,i)=>{a.line(p.map(a.xy),a.colors[i],2.6);a.point(...a.xy(p.at(-1)),a.colors[i],6,i)})
 a.done();return a
}
