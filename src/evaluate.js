import {seq,mean,sum,counts,transform,sd,clamp,unique,regression,fromMatrix,classify,roc} from './base.js'
import {$,$$,main,esc,fmt,pct,val,on,title,link,button,num,range,select,table,stats,toast,worker,panel,reduced} from './ui.js'
import {sets,dataset,split} from './data.js'
import {url,labs,defaults} from './catalog.js'
import {canvas,drawData,chart,curve,axes,draggable} from './plot.js'
import {polynomialSweep} from './engine.js'
import {linear} from './supervised.js'
const F=x=>fmt(x)
const arenaTypes={
 Classification:[['logistic','knn','tree','forest','bayes','svm','ann'],['mix','fruit','cricket','pass','moons','rings','xor','blobs','rare'],['accuracy','precision','recall','f1','run ms','prediction ms']],
 Regression:[['linear','multi','poly','ann'],['marks','curve','wave','rain','attendance','housing','sales'],['mae','mse','rmse','r2','run ms','prediction ms']],
 Clustering:[['kmeans','hier','db'],['cloud','customers','moons','rings','tilt'],['silhouette','run ms']]
}
export function arena(arg,ctx){
 let cancel,results=[],metric,kind
 main().innerHTML=`<div class="wrap stack">${title('Shared data · shared split','Algorithm Arena','Compare models on one synthetic dataset. Change the ranking metric to see how the result changes.')}
 <section class="panel stack"><div class="grid">${select('type','Problem',Object.keys(arenaTypes))}<div id="datasets"></div><div id="rank"></div></div><div class="grid">${num('arenaSeed','Seed',42,0,999999,1)}${num('arenaN','Samples',60,20,180,1)}${range('arenaNoise','Noise',.12,0,1,.01)}</div>
 <div id="choices" class="row"></div><div class="row">${button('compare','Compare models','arena','primary')}${button('cancel','Cancel')}<span role="status" id="comparison"></span></div></section>
 <div id="leader"></div><div id="arenaCards" class="grid"></div>
 <details><summary>How to read this comparison</summary><p>All models share identical rows, seed and Z-score scaling. Supervised runs use the same stratified class or random regression split, with 75% for training. Scaling uses only training rows. Clustering uses every row. Accuracy can hide rare classes. Ties use unrounded results.</p><p>Run time includes fitting, recording states and calculating diagnostics. Prediction time averages 12 passes over the test set. The browser timer may round short intervals to zero. Timings vary with device and load.</p><p>Silhouette compares average distances inside and outside each group. It excludes noise and needs at least two groups with fewer groups than observations. Check the noise count alongside this score. Curved clusters can have a low silhouette.</p></details></div>`
 function clear(){cancel?.();cancel=null;results=[];$('#leader').innerHTML='';$('#arenaCards').innerHTML='';$('#comparison').textContent='Ready to compare';$('#cancel').hidden=true}
 function choices(){
  clear();const multi=['attendance','housing'].includes(val('arenaSet'))
  const ids=arenaTypes[kind][0].filter(id=>kind!=='Regression'||(multi?['multi','ann']:['linear','poly','ann']).includes(id))
  $('#choices').innerHTML=ids.map((id,j)=>`<label><input type="checkbox" value="${id}" ${j<3?'checked':''}>${labs[id].name}</label>`).join('')
  $('#choices').onchange=clear
 }
 function setup(){
  kind=val('type');const [,sets0,ms]=arenaTypes[kind]
  $('#datasets').innerHTML=select('arenaSet','Dataset',sets0.map(k=>[k,sets[k][0]]))
  $('#rank').innerHTML=select('rankBy','Rank by',ms.map(s=>[s,s.toUpperCase()]))
  $('#arenaN').max=kind==='Clustering'?65:180
  if(val('arenaN')>+$('#arenaN').max)$('#arenaN').value=60
  choices();on('arenaSet',choices,'change');on('rankBy',rank,'change')
 }
 function value(r,k){return k==='run ms'?r.ms:k==='prediction ms'?r.predictionMs:k==='silhouette'?r.silhouette:r.frames.at(-1).test[k]}
 function rank(){
  if(!results.length)return
  const k=val('rankBy'),ms=arenaTypes[kind][2],valid=results.map(r=>value(r,k)).filter(Number.isFinite)
  const best=(['mae','mse','rmse','run ms','prediction ms'].includes(k)?Math.min:Math.max)(...valid),top=results.filter(r=>value(r,k)===best)
  $('#leader').innerHTML=panel(top.length?'Best observed '+k.toUpperCase()+' · '+top.map(r=>labs[r.id].name).join(' and '):'No defined scores for this metric',table(['Model',...ms.map(m=>m.toUpperCase())],results.map(r=>[labs[r.id].name,...ms.map(s=>fmt(value(r,s),4))])))
 }
 function draw(){
  for(let r of results)drawData($('#view'+r.id),r.d,r,r.frames[r.stop??r.frames.length-1],{residuals:false})
 }
 function run(){
  clear()
  const ids=$$('#choices input:checked').map(el=>el.value),key=val('arenaSet'),seed=val('arenaSeed'),n=val('arenaN'),noise=val('arenaNoise')
  if(ids.length<2)return toast('Select two or more algorithms.')
  if(!$('#arenaN').checkValidity()||!Number.isInteger(n)||!Number.isInteger(seed))return toast('Check the row count and seed. Hierarchical comparisons use up to 65 rows.')
  const d=dataset(key,n,noise,seed)
  $('#comparison').textContent='Fitting '+ids.length+' models…';$('#cancel').hidden=false
  cancel=worker(ids.map(id=>[id,{data:d,seed,split:75,n,scale:'Z-score',...(id==='poly'?{degree:3}:{}),...(id==='ann'&&kind==='Regression'?{rate:.02,epochs:80}:{}),...(id==='db'?{eps:.48,min:3}:{}),...(id==='kmeans'||id==='hier'?{k:['moons','rings'].includes(key)?2:3}:{})}]),arr=>{
   if(!ctx.live())return
   results=arr;cancel=null;$('#comparison').textContent=n+' shared rows · '+sets[key][0];$('#cancel').hidden=true
   $('#arenaCards').innerHTML=arr.map(r=>panel(labs[r.id].name,canvas('view'+r.id,labs[r.id].name+' fitted model','smallplot')+'<p>'+(r.task==='cluster'?unique(r.frames[r.stop??r.frames.length-1].model.z.filter(v=>v>=0)).length+' groups · '+r.frames.at(-1).model.z.filter(v=>v===-1).length+' noise':r.tr.length+' training · '+r.te.length+' testing')+'</p>'+link(url(r.id),'Open lab'))).join('')
   rank();draw()
  },s=>{$('#comparison').textContent=s;$('#cancel').hidden=true})
 }
 on('type',setup,'change');on('compare',run);on('cancel',clear);for(let k of ['arenaSeed','arenaN','arenaNoise'])on(k,clear,'input')
 setup();run();window.addEventListener('resize',draw)
 return ()=>{cancel?.();window.removeEventListener('resize',draw)}
}
export function evaluation(){
 let pred=[41,55,82,62],actual=[45,60,75,60],n=2
 main().innerHTML=`<div class="wrap stack">${title('Test a prediction','Model evaluation','Change one count or prediction. Watch the measures respond immediately. A dash indicates an undefined result.')}
 <div class="two"><section class="panel stack"><h3>Confusion matrix</h3>${select('classes','Classes',[[2,'Binary'],[3,'Three classes'],[4,'Four classes']],2)}
 <p>Rows are actual classes. Columns are predictions. The second class is positive in the binary case.</p><div id="matrix"></div><div id="metrics"></div>
 <div class="math">Accuracy = (TP + TN) / total<br>Precision = TP / (TP + FP)<br>Recall = TP / (TP + FN)<br>F1 = 2TP / (2TP + FP + FN)</div>
 <p>A model that always chooses the common class can look accurate while missing every rare case. Macro scores average classes equally.</p></section>
 <section class="panel stack"><h3>Classification threshold</h3><p>Move the cutoff on a separate set of eight illustrative scores. Higher cutoffs can reduce false positives and also miss true positives.</p>${range('threshold','Threshold',.5,0,1,.01)}
 <div id="scores"></div>${canvas('roc','ROC curve','smallplot')}<p>AUC is the fraction of positive–negative pairs ranked correctly, counting ties as half. Moving the threshold picks an operating point. The underlying ranking stays fixed.</p><div id="rates"></div></section></div>
 <section class="panel stack"><h3>Regression errors</h3><div class="four">${pred.map((v,j)=>num('p'+j,'Actual '+actual[j]+' · predict',v)).join('')}</div><div id="regStats"></div><p>MAE averages the absolute misses. MSE squares them, giving large misses more influence. RMSE takes the square root to return to the original units. R² compares squared errors with always predicting the target mean. It can be negative.</p></section></div>`
 function build(){
  n=+val('classes');const labels=n===2?['Negative','Positive']:seq(n,i=>'Class '+(i+1))
  $('#matrix').innerHTML='<div class="form" style="grid-template-columns:repeat('+n+',minmax(0,1fr))">'+seq(n*n,i=>num('m'+i,n===2?['TN','FP','FN','TP'][i]:labels[Math.floor(i/n)]+' / '+(i%n+1),i%(n+1)===0?32:3,0,1e6,1)).join('')+'</div>'
  function calc(){
   const a=seq(n,i=>seq(n,j=>val('m'+(n*i+j))))
   if(!a.flat().every(v=>Number.isInteger(v)&&v>=0&&v<=1e6)){$('#metrics').textContent='Use whole counts from 0 to 1,000,000.';return}
   let m=fromMatrix(a)
   $('#metrics').innerHTML=stats([['Accuracy',pct(m.accuracy)],['F1',F(m.f1)]])+table(['Class','Precision','Recall','F1'],[...m.per,m.macro].map((v,j)=>[labels[j]||'Macro',pct(v.precision),pct(v.recall),F(v.f1)]))
  }
  on('matrix',calc,'input');calc()
 }
 function cutoff(){
  let y=[0,0,1,0,1,0,1,1],scores=[.05,.2,.4,.47,.55,.6,.72,.94],h=scores.map(x=>+(x>=val('threshold'))),m=classify(y,h),r=roc(y,scores)
  $('#scores').innerHTML=stats([['Precision',pct(m.precision)],['Recall',pct(m.recall)],['AUC',F(r.auc)]])
  const a=axes($('#roc'),[0,1],[0,1],'False positive','True positive')
  a.line([a.xy([0,0]),a.xy([1,1])],a.mut,1,true);a.line(r.curve.map(a.xy),a.colors[0],2);a.point(...a.xy([m.matrix[0][1]/4,m.matrix[1][1]/4]),a.colors[1],6);a.done()
  $('#rates').innerHTML=table(['Score','Actual','Predicted'],scores.map((v,j)=>[v,y[j],h[j]]))
 }
 function errors(){
  const h=pred.map((_,i)=>val('p'+i))
  if(!h.every(v=>Number.isFinite(v)&&Math.abs(v)<=1e7)){$('#regStats').textContent='Enter bounded predictions.';return}
  $('#regStats').innerHTML=stats(Object.entries(regression(actual,h)).map(([k,v])=>[k.toUpperCase(),F(v)]))
 }
 on('classes',build,'change');on('threshold',cutoff,'input');pred.forEach((v,i)=>on('p'+i,errors,'input'))
 build();cutoff();errors();window.addEventListener('resize',cutoff);return ()=>window.removeEventListener('resize',cutoff)
}
export function fit(){
 let d,rows,ix,timeout
 main().innerHTML=`<div class="wrap stack">${title('Bias and variance','When does a curve learn too much?','The same synthetic rows appear in all three panels. Filled points teach the model. Hollow points test it.')}
 <section class="panel grid">${range('count','Rows',26,18,95)}${range('noise','Noise',.24,0,1,.01)}${range('degree','Flexible degree',9,3,9)}${num('fitSeed','Random seed',42,0,999999,1)}</section>
 <div id="fits" class="three"></div><section class="panel stack"><h3>Cross-validation</h3><p>Set aside the test set. Rotate the remaining rows through five validation folds. Scale and fit again inside each fold. Lower average validation MSE is better. The test score is for a final check.</p><div id="cv"></div>
 <p>A simple model can miss a real bend, producing high bias. A flexible model can change sharply with a different sample, producing high variance. Change the seed to see this. The highest degree may sometimes do well.</p>
 <div class="row">${link(url('linear'),'Explore training duration','chart')}${link(url('poly'),'Polynomial lab','flask')}</div></section></div>`
 function draw(){
  let seed=val('fitSeed')
  if(!Number.isInteger(seed))return
  d=dataset('curve',val('count'),val('noise'),seed);ix=split(d,72,seed);rows=polynomialSweep(d,ix.tr,ix.te,seed)
  const show=[rows[0],rows[1],rows[val('degree')-1]||rows.at(-1)]
  if(!show.every(Boolean))return toast('Try another seed for a full-rank design.')
  $('#fits').innerHTML=show.map((v,j)=>panel(['Underfit candidate','Quadratic signal','Overfit candidate'][j],'<p>Degree '+v.j+'</p>'+canvas('fit'+j,'Polynomial degree '+v.j,'smallplot')+stats([['Train MSE',F(v.train)],['Test MSE',F(v.test)] ]))).join('')
  show.forEach((v,i)=>drawData($('#fit'+i),d,{task:'reg',id:'poly',...ix,scale:v.scale},{model:v.m},{residuals:false}))
  let best=rows.filter(v=>Number.isFinite(v.cv)).sort((a,b)=>a.cv-b.cv)[0]
  $('#cv').innerHTML='<h4>Lowest validation error · degree '+(best?.j||'—')+'</h4>'+table(['Degree','Training','Validation','Testing'],rows.map(v=>[v.j,F(v.train),F(v.cv),F(v.test)]))
 }
 function debounce(){clearTimeout(timeout);timeout=setTimeout(draw,110)}
 for(let k of ['count','noise','degree','fitSeed'])on(k,debounce,'input')
 draw();window.addEventListener('resize',debounce);return ()=>{clearTimeout(timeout);window.removeEventListener('resize',debounce)}
}
