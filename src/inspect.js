import {seq,counts,dot,sum,mean,sq,unique,dist,transform,undo,argmax,columns,sd,sigmoid} from './base.js'
import {predict,measure} from './engine.js'
import {neighbors,leaf,gaussScores,spam,messages} from './supervised.js'
import {forward} from './deep.js'
import {silhouette} from './cluster.js'
import {land,moves} from './agents.js'
import {canvas,chart,curve,surface,axes,bounds} from './plot.js'
import {esc,fmt,pct,vec,$,table,stats,button,select,range,on,val,palette} from './ui.js'
import {notes} from './lessons.js'
const F=x=>fmt(x),math=s=>'<p class="math">'+s+'</p>'
export function dashboard(r,f){
 const m=f.model,test=f.test||f.train,a=f.train
 if(r.task==='reg')return stats([['Train MSE',F(a.mse)],['Test MSE',F(test.mse)],['Test MAE',F(test.mae)],['Test R²',F(test.r2)]])
 if(r.task==='class'||r.task==='image')return stats([['Train accuracy',pct(a.accuracy)],[f.test?'Test accuracy':'Gate accuracy',pct(test.accuracy)],['Precision',pct(test.precision)],['Recall',pct(test.recall)],['F1',F(test.f1)]])
 if(r.task==='agent')return stats([['Episode',f.step],['Moves',m.t||0],['Return',F(m.total)],['Greedy path',m.policy.at(-1)===r.goal?'Goal':'Incomplete']])
 if(r.task==='sequence')return stats([['Epoch',f.step],['Train MSE',F(a.loss)],['Test MSE',F(test.loss)]])
 if(r.task==='opt')return stats(m.points.map(v=>[v.name+' loss',v.diverged?'Stopped':F(v.loss)]))
 if(r.id==='pca')return stats([['Components',m.k],['Retained',pct(m.retained)],['Discarded',pct(1-m.retained)]])
 const z=m.z,groups=unique(z.filter(v=>v>=0))
 return stats([['Groups',groups.length],...(r.id==='db'?[['Noise',z.filter(v=>v===-1).length],['Unvisited',z.filter(v=>v===-2).length]]:r.id==='kmeans'?[['WCSS',F(m.loss)],['Settled',m.done?'Yes':'No']]:[['Merge height',F(m.h)]]),['Silhouette',F(silhouette(r.d.x.map(x=>transform(x,r.scale)),z))]])
}
export function treeDiagram(tree,x,names,classes){
 const path=[];leaf(tree,x,path)
 let nodes=[],edges=[],width=0,depth=0
 function walk(t){
  const y=34+94*t.depth;depth=Math.max(t.depth,depth)
  let u
  if(t.l){
   const L=walk(t.l),R=walk(t.r);u=(L+R)/2
   ;[L,R].forEach((v,i)=>{const hit=path.includes(i?t.r:t.l)
    edges.push(`<path d="M${u} ${y+25}L${v} ${y+69}" stroke="${hit?'var(--cyan)':'var(--mute)'}" stroke-width="${hit?3:1}"/><text x="${(u+v)/2}" y="${y+48}">${i?'No':'Yes'}</text>`)})
  }else u=75+width++*158
  const name=t.l?names[t.j].slice(0,9)+' ≤ '+fmt(t.cut,2):String(classes[t.label]).slice(0,15)
  nodes.push(`<g transform="translate(${u} ${y})"><rect x="-72" y="-26" width="144" height="54" rx="8" fill="var(--box)" stroke="${path.includes(t)?'var(--cyan)':'var(--line)'}" stroke-width="2"/><text y="-4">${esc(name)}</text><text y="16">${t.size} · ${t.freq.join('/').slice(0,11)}</text></g>`)
  return u
 }
 walk(tree)
 return `<div class="scroll"><svg width="${Math.max(300,width*158)}" height="${80+depth*94}" role="img" aria-label="Decision path and node counts" text-anchor="middle" class="tree" style="min-width:${Math.max(300,width*158)}px">${edges.join('')}${nodes.join('')}</svg></div>`
}
function network(el,m,x,pass=-1){
 const a=surface(el),{A}=forward(m,x),pts=A.map((layer,j)=>layer.map((v,i)=>[32+j*(a.w-64)/(A.length-1),(i+.5)*a.h/layer.length]))
 for(let l=1;l<A.length;l++){
  pts[l].forEach((p,j)=>pts[l-1].forEach((q,i)=>{
   const w=m.W[l-1][j][i+1]
   a.line([q,p],a.colors[w>=0?0:1]+'90',Math.min(4,Math.abs(w)*1.7+.25))
   if(pass>=l-1&&pass<l){let t=pass-l+1;a.point(q[0]*(1-t)+p[0]*t,q[1]*(1-t)+p[1]*t,a.txt,2.1)}
  }))
 }
 pts.forEach((row,j)=>row.forEach((p,i)=>{a.point(...p,a.colors[A[j][i]>=0?0:1],Math.min(14,6+Math.abs(A[j][i])*5));a.text(p[0],p[1]+4,fmt(A[j][i],1),a.txt,'center',11)}))
}
export function drawDendro(el,r,f){
 const a=surface(el),points=[],X=i=>15+(a.w-30)*i/(r.order.length-1),Y=h=>a.h-20-(a.h-47)*h/(r.merges.at(-1).h||1)
 r.order.forEach((v,i)=>{points[v]=[X(i),Y(0)];a.point(...points[v],a.colors[f.model.z[v]%8],3.5)})
 r.merges.forEach(({id,h,l,r:other},j)=>{
  const p=points[l],q=points[other],y=Y(h);points[id]=[(p[0]+q[0])/2,y]
  a.line([p,[p[0],y],[q[0],y],q],j>=f.step?a.mut:a.colors[0],1.6)
 })
 a.line([[0,Y(f.model.h)],[a.w,Y(f.model.h)]],a.colors[1],2,true)
}
export function extra(r,f,o){
 let html=math(notes[r.id][2]),draw=()=>{}
 const m=f.model,d=r.d,x=d?transform(o.query,r.scale):[],id=r.id
 if(r.task==='reg'){
  if(m.w)html+=table(['Term','Current weight','QR solution'],m.w.map((v,j)=>[j===0?'Intercept':id==='poly'?'x^'+j:d.names[j-1],F(v),F(r.solution.w[j])]))
  if(m.w&&id!=='poly'){
   const slopes=m.w.slice(1).map((v,j)=>v/r.scale.s[j]),intercept=m.w[0]-dot(slopes,r.scale.mu)
   html+=math('Original units · ŷ = '+F(intercept)+slopes.map((v,j)=>(v<0?' − ':' + ')+F(Math.abs(v))+' × '+esc(d.names[j])).join(''))
  }
  if(r.best)html+='<p>Minimum train MSE '+F(r.best.loss)+'. Weights refer to the features after scaling.</p>'
  if(id==='multi'){
   const [a,b]=columns(r.tr.map(i=>d.x[i])),rho=mean(a.map((v,i)=>(v-mean(a))*(b[i]-mean(b))))/(sd(a)*sd(b))
   html+='<p>Correlation of the first two features '+F(rho)+'. Near ±1, small data changes can shift individual weights substantially.</p>'
  }
  if(r.sweep){html+=canvas('detailsChart','MSE by polynomial degree','chart')+table(['Degree','Train MSE','Test MSE','5-fold MSE'],r.sweep.map(v=>[v.j,F(v.train),F(v.test),F(v.cv)]))
   draw=()=>chart($('#detailsChart'),[r.sweep.map(v=>v.train),r.sweep.map(v=>v.test)],'Train / test',{x:[1,Math.max(2,r.sweep.length)],xs:r.sweep.map(v=>v.j),xlabel:'Degree'})}
 }
 if(id==='rnn'){
  html+=math('Input weights = '+vec(m.w)+'\nReadout = '+vec(m.V)+'\nOutput bias = '+F(m.bias))+table(['Unit','Recurrent weights','Bias'],m.U.map((row,j)=>[j+1,vec(row),F(m.b[j])]))
 }
 if(['per','svm','logistic'].includes(m.kind)){
  const result=predict(m,x)
  html+=math('b, w = '+vec(m.w)+'\nInput = '+vec(x)+'\nScore = '+F(result.z))
  if(id==='logistic'){
   html+='<p>Probability of class 1 is '+pct(result.p[1])+'. The cutoff is '+F(m.threshold)+'.</p>'+canvas('sigmoid','Sigmoid and threshold','chart')
   draw=()=>{const a=axes($('#sigmoid'),[-6,6],[0,1],'Score z','Probability');a.line(seq(151,i=>a.xy([i*.08-6,sigmoid(i*.08-6)])),a.colors[0],2);a.line([a.xy([-6,m.threshold]),a.xy([6,m.threshold])],a.colors[1],1.6,true);a.point(...a.xy([result.z,result.p[1]]),a.txt,5);a.done()}
  }
  if(id==='per')html+='<p>Mistakes corrected in this pass · '+(f.changes??'—')+(f.last?' · Last weight change '+vec(f.last.delta):'')+'</p>'
  if(id==='svm')html+='<p>'+m.a.filter(v=>v>1e-6).length+' support vectors are circled. Crosses mark incorrect decisions. Dashed lines indicate the margins. Dual gain '+F(f.gain)+'.</p>'
 }
 if(f.grad)html+=math('Gradient used for this update = '+vec(f.grad))
 if(id==='knn'){
  const values=neighbors(m,x)
  html+=stats(counts(values.map(v=>v.y),m.n).map((v,j)=>[d.classes[j],v+' votes']))+table(['Rank','Source row','Distance','Label'],values.map((v,i)=>[i+1,r.tr[v.i]+1,F(v.d),d.classes[v.y]]))
 }
 if(id==='tree'||id==='forest'){
  const t=m.tree||m.forest[Math.min(o.tree??m.forest.length-1,m.forest.length-1)],path=[]
  leaf(t,x,path)
  if(m.forest){
   const labels=m.forest.map(t=>leaf(t,x).label)
   html+='<p>Latest bootstrap draw, row numbers with replacement</p>'+math(f.bag.map(i=>r.tr[i]+1).join(', '))+'<p>Single tree accuracy '+pct(r.baseline.accuracy)+' · Forest '+pct(f.test.accuracy)+'</p>'+select('treeChoice','Inspect a tree',labels.map((v,i)=>[i,'Tree '+(i+1)+' · '+d.classes[v]]),m.forest.indexOf(t))
  }
  html+='<p>Highlighted path for the probe. Each node lists total rows and class counts. Thresholds use the selected scaling.</p>'+treeDiagram(t,x,d.names,d.classes)
  html+=table(['Node','Test','Impurity','Gain','Decision'],path.map(t=>[t.id,t.l?d.names[t.j]+' ≤ '+F(t.cut):'Leaf',F(t.imp),F(t.gain),t.l?x[t.j]<=t.cut?'Yes':'No':d.classes[t.label]]))
  if(t.candidates)html+='<h4>Best root candidates</h4>'+table(['Feature','Cut','Gain'],t.candidates.map(s=>[d.names[s.j],F(s.cut),F(s.gain)]))
 }
 if(id==='bayes'){
  const scores=gaussScores(m,x)
  html+=table(['Class','Prior','Means','Variances','Log score','Posterior'],m.stats.map((a,j)=>[d.classes[j],F(a.p),vec(a.mu),vec(a.v),F(scores[j]),pct(predict(m,x).p[j])]))
 }
 if(id==='ann'){
  const a=forward(m,x)
  html+=button('signal','Trace forward pass','pulse')+'<p>Blue lines have positive weights. Orange lines have negative weights. Thicker lines carry larger weights. Each node shows the current probe activation.</p>'+canvas('net','Layer activations and signed weights','smallplot')+table(['Layer','Weighted inputs','Activations'],a.A.map((v,j)=>[j,j?vec(a.Z[j-1]):'Inputs',vec(v)]))
  if(f.sample)html+=math('First connection, last batch\n'+F(f.sample.old)+' − '+r.c.rate+' × clip('+F(f.sample.g)+') = '+F(m.W[0][0][1]))
  draw=()=>{
   const el=$('#net');network(el,m,x)
   on('signal',()=>{
    $('#signal').disabled=true
    const start=performance.now()
    function move(now){
     if(!el.isConnected)return
     const pass=(now-start)/870
     if(pass>=m.W.length){network(el,m,x);$('#signal').disabled=false;return}
     network(el,m,x,pass);requestAnimationFrame(move)
    }
    requestAnimationFrame(move)
   })
  }
 }
 if(id==='kmeans'){
  html+=table(['Centre','Rows','Coordinates'],m.centers.map((c,i)=>[i+1,m.sizes[i],vec(undo(c,r.scale))]))+'<h4>Elbow experiment</h4><p>Each K starts from the chosen seed and initialization method. Look for a bend where adding centres helps less.</p>'+canvas('elbow','Elbow curve','chart')+table(['K','Final WCSS'],r.elbow.map((v,i)=>[i+1,F(v)]))
  draw=()=>chart($('#elbow'),[r.elbow],'WCSS',{x:[1,r.elbow.length],xs:seq(r.elbow.length,i=>i+1),xlabel:'K'})
 }
 if(id==='db'){
  const i=o.focus??m.i
  html+='<p>Row '+(i+1)+' · '+r.near[i].length+' points within ε, including itself. Squares are core points. Small crosses mark current noise. Grey dots await a visit.</p>'+table(['Row','Distance','Status'],r.near[i].map(j=>[j+1,F(dist(transform(d.x[i],r.scale),transform(d.x[j],r.scale))),m.core[j]?'Core':m.z[j]>=0?'Border':m.z[j]===-1?'Noise':'Unvisited']))
 }
 if(id==='hier'){
  html+=canvas('dendro','Dendrogram with cut','smallplot')+range('cut','Cut height',m.h,0,r.merges.at(-1).h||1,.0001)+'<p>Highlighted samples were just joined. Rows and columns below are group IDs.</p>'+table(['ID',...m.nodes],m.D.map((v,j)=>[m.nodes[j],...v.map(F)]))
  draw=()=>drawDendro($('#dendro'),r,f)
 }
 if(id==='pca'){
  html+=math('Mean = '+vec(r.mu))+'<p>Covariance after scaling</p>'+table(d.names,r.cov.map(a=>a.map(F)))+table(['PC','Eigenvalue','Explained','Direction'],r.pairs.map((p,i)=>[i+1,F(p.value),pct(r.ratio[i]),vec(p.vector)]))+r.ratio.map((p,i)=>'<label>PC '+(i+1)+' · '+pct(p)+'<progress max="1" value="'+p+'"></progress></label>').join('')
 }
 if(r.task==='agent'){
  if(m.t)html+=math('Q['+(m.from+1)+', '+moves[m.a]+'] = '+F(m.old)+' + '+r.c.rate+' × ('+F(m.r)+' + '+r.c.gamma+' × '+F(m.best)+' − '+F(m.old)+') = '+F(m.val))
  html+='<p>First and last episodes show every move. Middle episodes show their last move. A wall costs 0.2. An empty move costs 0.1. Bonus cells pay on each entry.</p>'+table(['Cell',...moves],m.Q.map((row,i)=>[i+1,...row.map(F)]))
 }
 if(r.task==='opt'){
  html+=math(({Bowl:'J = (x² + y²)/2',Valley:'J = 0.08x² + 4y²',Plateau:'J = (x⁴ + y⁴)/32',Ripples:'J = 0.12(x²+y²) + 2 − cos(2x) − cos(2y)'})[r.c.surface])
  html+=table(['Method','x','y','Loss','Last gradient','Updates','Rows used'],m.points.map(p=>[p.name,F(p.x),F(p.y),F(p.loss),vec(p.g||[]),p.updates,p.used]))
  if(id!=='gd')html+='<p>Sample losses add a linear tilt to the same surface. The tilts average to zero. Each row below lists the samples in the latest update.</p>'+table(['Method','Row numbers'],m.points.map(p=>[p.name,p.ids.map(i=>i+1).join(', ')]))
  if(id==='adam')html+=math('First moment = '+vec(m.points[2].m)+'\nSecond moment = '+vec(m.points[2].v)+'\nCorrected step = '+vec(m.points[2].delta))
 }
 return {html,draw}
}
export function messagePanel(o){
 return '<h3>Multinomial text classifier</h3><p>Two classes with equal priors. This local synthetic corpus contains 16 messages. Known words use Laplace smoothing with α = 1.</p><label>Message<input id="message" maxlength="500" value="'+esc(o.message)+'"></label><br>'+button('classifyText','Classify message','play','primary')+'<div id="words"></div><details><summary>Training corpus</summary>'+table(['Ordinary','Spam'],columns(messages))+'</details>'
}
export function textOutput(text){
 const {p,scores,words,ignored}=spam(text)
 return stats([['Ordinary',pct(p[0])],['Spam',pct(p[1])],['Decision',p[0]===p[1]?'Tie':p[0]>p[1]?'Ordinary':'Spam']])+math('Log scores = '+vec(scores))+'<p>Ignored words · '+esc(ignored.join(', ')||'none')+'</p>'+table(['Token','Uses','Training counts','P(word | ordinary)','P(word | spam)'],words.map(w=>[w.w,w.n,vec(w.freq),F(w.probs[0]),F(w.probs[1])]))
}
export function report(r,f){
 let html='',draw=()=>{}
 if(f.test?.matrix||f.train?.matrix){
  const v=f.test||f.train,k=r.d?.classes||['Horizontal','Vertical']
  html+='<h3>Confusion matrix</h3><p>Rows are actual labels and columns are predictions. For binary metrics the second class is positive. More classes use a macro average. A dash means undefined.</p>'+table(['Actual / predicted',...k],v.matrix.map((row,i)=>[k[i],...row]))+table(['Class','Precision','Recall','F1'],[...k,'Macro'].map((c,i)=>{const t=v.per[i]||v.macro;return [c,pct(t.precision),pct(t.recall),F(t.f1)]}))
  if(r.roc){html+='<h4>Final model ROC · AUC '+F(r.roc.auc)+'</h4><p>AUC measures how often a positive example ranks above a negative one, giving half credit for ties.</p>'+canvas('roc','False positive vs true positive rates','chart');draw=()=>curve($('#roc'),r.roc.curve,'False positive','True positive',true)}
 }
 if(r.task==='reg'){
  const y=r.te.map(i=>r.d.y[i]),v=r.te.map(i=>predict(f.model,transform(r.d.x[i],r.scale)).v),err=y.map((u,i)=>u-v[i]),domain=bounds([...y,...v]),[l,h]=bounds(err)
  html+='<div class="two">'+canvas('scatter','Actual versus predicted','smallplot')+canvas('residual','Residual distribution','smallplot')+'</div>'+stats([['MAE',F(f.test.mae)],['RMSE',F(f.test.rmse)],['R²',F(f.test.r2)]])
  if(f.model.w&&r.frames.length>1)html+=canvas('coef','Coefficient history','chart')
  draw=()=>{const a=axes($('#scatter'),domain,domain,'Actual','Predicted')
   a.line([a.xy([domain[0],domain[0]]),a.xy([domain[1],domain[1]])],a.mut,1,true);v.forEach((z,i)=>a.point(...a.xy([y[i],z])));a.done()
   const bins=counts(err.map(z=>Math.floor((z-l)/(h-l)*10)),10),b=axes($('#residual'),[l,h],[0,Math.max(...bins)+1],'Residual','Count')
   b.ctx.fillStyle=b.colors[0];bins.forEach((n,i)=>{let x=b.X(l+(h-l)*i/10);b.ctx.fillRect(x,b.Y(n),(b.right-b.left)/10-1,b.bottom-b.Y(n))});b.done()
   if($('#coef'))chart($('#coef'),columns(r.frames.map(a=>a.model.w)).slice(0,5),'Bias and slopes')
  }
 }
 if(!html)html='<p>History for the current run</p>'+table(['Step','Measurement','Value'],r.frames.map(a=>[a.step,r.task==='agent'?'Return':r.id==='pca'?'Retained':r.id==='hier'?'Merge height':r.id==='db'?'Noise':r.id==='kmeans'?'WCSS':'Loss',F(a.model.total??a.model.retained??a.model.h??a.model.loss??a.train?.loss??a.model.z?.filter(v=>v===-1).length)]))
 return {html,draw}
}
