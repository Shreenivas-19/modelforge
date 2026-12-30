import {$,$$,on,esc,fmt,pct,vec,main,icon,ib,button,link,select,num,range,val,stats,table,panel,modal,toast,worker,state,save,toggle,upload,download,fullscreen,reduced} from './ui.js'
import {seq,mean,sum,clamp,transform,undo,rng,sd,columns,check,unique} from './base.js'
import {sets,dataset,validate,csvWrite} from './data.js'
import {categories,accents,list,labs,cluster,fields,schema,options,defaults,url} from './catalog.js'
import {config,predict,measure} from './engine.js'
import {canvas,drawData,draggable,chart,draw3D,landscape,axes} from './plot.js'
import {imagePanel,bindImage,gridPanel,seqPanel,bindSequence} from './special.js'
import {extra,report,dashboard,messagePanel,textOutput} from './inspect.js'
import {lesson,quiz,bindQuiz} from './lessons.js'
import {python,bindPython} from './python.js'
import {challenges} from './challenges.js'
import {land} from './agents.js'
export function lab(arg,context){
 const task=location.hash.startsWith('#challenge/')?challenges[Number(arg)]:null
 const id=task?task.id:arg,a=Object.hasOwn(labs,id)?labs[id]:null,cl=a&&cluster(id)
 if(!a){main().innerHTML='<div class="wrap intro">Unknown experiment. <a href="#algorithms">Choose a lab</a></div>';return}
 const preset=()=>({...defaults(id),...task?.start})
 let c=preset(),r=null,i=0,timer,cancel,release,handle,playing=false,speed=context.classroom?.5:1,tab=task?.i===3?'Text lab':'Inside',geo,debounce,resize,selectedStop
 const setup=()=>({angle:35,tool:id==='db'?'Inspect':cl?'Move':'Probe',residuals:true,regions:true,compare:false,message:'',brush:'Wall',three:id==='multi'})
 let o=setup()
 if(!task&&sessionStorageSafe('mf-transfer')){
  try{let t=JSON.parse(sessionStorageSafe('mf-transfer'));if(t.id===id){c={...c,data:t.data};if(id==='knn')c.k=Math.min(c.k,Math.max(1,Math.floor(t.data.x.length/2)));sessionStorage.removeItem('mf-transfer')}}catch{}
 }
 function sessionStorageSafe(k){try{return sessionStorage.getItem(k)}catch{return null}}
 state.recent=[id,...state.recent.filter(x=>x!==id)].slice(0,10);save()
 const tabs=['Inside',...(id==='bayes'?['Text lab']:[]),'Results',...(a.key?['Data']:[]),'Learn','Quiz','Python']
 main().innerHTML=`<div class="wrap"><div class="lab-head row between"><div><a class="tag" href="#algorithms"><i class="dot" style="--accent:${accents[a.cat]}"></i>${categories[a.cat]} / Laboratory</a><h1>${a.name}</h1></div><div class="row">${ib('fav','Favourite','star')}${button('done','Complete','check')}${button('files','Experiment','save')}${ib('fullscreen','Fullscreen','full')}</div></div>
 ${task?panel(task.title,'<p>'+task.goal+'</p><div class="row">'+button('judge','Check result','check','primary')+button('hint','Show hint')+link('#challenges','All challenges')+'</div><p hidden id="tip">'+task.hint+'</p><div id="outcome" aria-live="polite"></div>')+'<br>':''}
 <div class="workspace"><div class="stack" id="left">
 <div id="scores"></div><section id="visual" class="panel">
 <div class="row between"><strong id="viztitle">Experiment</strong><div class="row" id="viewTools"></div></div>
 <div id="picture" class="stack"><p class="summary">Preparing the first run…</p></div>
 <div id="legend" class="pills"></div>
 <div class="playbar">${ib('restart','Restart replay','reset')}${ib('back','Previous step','back')}${button('play','Play','play','primary')}${ib('next','Next step','step')}<input type="range" id="cursor" min="0" value="0" aria-label="Trace step"><span class="mono" id="stepcount"></span>${select('speed','',[.25,.5,1,2,4].map(v=>[v,v+'×']),speed)}</div>
 <div id="caption" class="summary"></div>
 </section>
 <div id="probe"></div>
 <section class="panel stack"><div class="tabbar">${tabs.map((v,j)=>`<button id="tab${j}">${v}</button>`).join('')}</div><div id="inspect" class="stack"></div></section>
 </div>
 <aside class="stack"><section class="panel controls"><div class="row between"><h3>${icon('adjust')} Experiment</h3>${button('reset','Reset','reset','plain')}</div><div id="form" class="form"></div><div id="manualParams" hidden></div>
 <div class="row">${button('run','Train','play','primary')}${button('finish','Fit instantly')}${button('stop','Cancel')}</div><div id="statusLab" role="status" class="muted"></div></section>
 <section id="history" class="panel stack"></section>
 <section class="panel"><h3>Try this</h3><p>${a.idea}</p><p>${a.key?'Edit samples on the plot or choose another dataset.':'Change a setting and train again.'}</p>${link(cl||a.cat===0||id==='ann'?'#arena':'#challenges',cl||a.cat===0||id==='ann'?'Compare models':'Challenges','arena')}</section>
 </aside></div></div>`
 function badges(){
  $('#fav').classList.toggle('chosen',state.star.includes(id));$('#fav').setAttribute('aria-pressed',state.star.includes(id))
  $('#done').innerHTML=icon('check')+(state.done.includes(id)?'Completed':'Mark complete');$('#done').classList.toggle('chosen',state.done.includes(id))
 }
 badges();on('fav',()=>{toggle('star',id);badges()});on('done',()=>{toggle('done',id);badges()});on('fullscreen',()=>fullscreen())
 function note(s,err=false){$('#statusLab').className=err?'warn':'muted';$('#statusLab').textContent=s}
 function busy(v){
  $('#stop').hidden=!v
  for(let j of ['run','finish','restart','play','back','next','cursor','judge'])if($('#'+j))$('#'+j).disabled=v||!r&&!['run','finish'].includes(j)
 }
 function control(k){
  let [label,l,h,s]=schema(id,k),value=c[k]
  if(k==='k'&&id==='pca')h=c.data?.names?.length||(c.key==='space'?3:2)
  if(Array.isArray(l))return select('c_'+k,label,l,value)
  if(['degree','noise','threshold','k','eps','explore','gamma'].includes(k))return range('c_'+k,label,value,l,h,s)
  return num('c_'+k,label,value,l,h,s===1?1:'any')
 }
 function form(){
  const gate=!c.data&&sets[c.key]?.[1]==='gate'
  let input=a.key?'<div class="wide">'+select('source','Dataset',[...(c.data?[['manual',c.data.title]]:[]),...options(id).map(k=>[k,sets[k][0]])],c.data?'manual':c.key)+'</div>':''
  let active=fields(id).filter(k=>!(gate&&['n','noise','split'].includes(k))&&!(c.data&&['n','noise'].includes(k))&&!(c.data?.split&&k==='split'))
  if(task)active=active.filter(k=>!['n','noise','split','seed'].includes(k))
  if(task)input='<small class="wide">Challenge dataset · '+esc(sets[c.key]?.[0]||a.name)+'</small>'
  $('#form').innerHTML=input+active.map(control).join('')+(a.key&&!task?'<div class="wide row">'+link('#studio','Dataset Studio','data','plain')+'</div>':'')
  on('source',()=>{c.key=val('source');delete c.data;delete c.w;delete c.centers;if(id==='pca')c.k=1;o=setup();form();train(false)},'change')
  for(let k of active){
   const el=$('#c_'+k)
   function change(){
    c[k]=val('c_'+k)
    if(cancel){cancel();cancel=null;busy(false)}
    if(k==='size')delete c.board
    if(k==='seed'||k==='split'){delete c.centers;delete c.w}
    if(k==='sequence'||k==='length')delete o.sequence
    if(k==='scale'||k==='n'||k==='noise'||k==='k'){delete c.centers;delete c.w}
    pause();clearTimeout(debounce)
    if(el.type==='range'){debounce=setTimeout(()=>train(false),270)}
    else{note('Settings changed. Train to update the recorded run.');if(task)$('#judge').disabled=true}
   }
   el.oninput=change;if(el.tagName==='SELECT')el.onchange=change
  }
 }
 function train(auto,frame){
  pause();clearTimeout(debounce);cancel?.();cancel=null;busy(true);note('Computing in this browser…')
  if(task)$('#outcome').innerHTML=''
  function fail(s){cancel=null;busy(false);note(s,true);if(task)$('#judge').disabled=true
   if(!r)$('#picture').innerHTML='<p class="warn">'+esc(s)+' Adjust the controls or choose Reset.</p>';toast(s)}
  try{
   config(id,c)
   cancel=worker([[id,c]],([result])=>{
    if(!context.live())return
    cancel=null;r=result;selectedStop=r.stop??r.frames.length-1
    i=frame!=null?clamp(frame,0,r.frames.length-1):auto&&!reduced()?0:selectedStop
    if(r.d){
     if(!o.query||o.query.length!==r.d.names.length)o.query=columns(r.d.x).map(x=>+mean(x).toFixed(3))
     if(o.focus>=r.d.x.length)o.focus=null
     
    }
    if(id==='pca')o.three=r.d.names.length>=3&&o.three
    if(o.tree!=null)o.tree=null
    busy(false);note((r.warning?r.warning+' ':'')+'Run '+fmt(r.ms,1)+' ms'+(r.d?' · '+(cl?r.d.x.length+' rows':r.tr.length+' train · '+r.te.length+' test')+' · '+r.d.source:''),!!r.warning)
    prime();render()
    if(auto&&!reduced()&&i<selectedStop)play()
   },fail,({progress})=>note('Recorded '+progress+' states…'))
  }catch(e){fail(e.message)}
 }
 function pause(){
  playing=false;clearTimeout(timer)
  if($('#play'))$('#play').innerHTML=icon('play')+'Play'
 }
 function play(){
  if(playing){pause();return}if(!r||cancel)return
  if(id==='db')o.focus=null
  if(i>=selectedStop){i=0;render()}
  if(selectedStop===0)return
  playing=true;$('#play').innerHTML=icon('pause')+'Pause'
  const tick=()=>{if(!playing||!context.live())return
   if(i<selectedStop){i++;render()}
   if(i>=selectedStop)pause()
   else timer=setTimeout(tick,(r.frames.length>100?110:430)/speed)
  }
  timer=setTimeout(tick,385/speed)
 }
 function jump(j){pause();if(!r||cancel)return;if(id==='db')o.focus=null;i=clamp(j,0,r.frames.length-1);render()}
 function manualInputs(){
  const box=$('#manualParams'),m=r.frames[0].model
  if(!['linear','multi','logistic','per'].includes(id)||task){box.hidden=true;return}
  const {mu,s}=r.scale
  const slopes=m.w.slice(1).map((v,j)=>v/s[j]),intercept=m.w[0]-sum(slopes.map((v,j)=>v*mu[j]))
  box.hidden=false
  box.innerHTML='<details><summary>Manual weights</summary><p>Set a starting model in original feature units. Preview it before playing the updates.</p><div class="stack">'+num('bias',r.task==='reg'?'Intercept':'Bias',+intercept.toPrecision(7))+r.d.names.map((n,j)=>num('weight'+j,(id==='linear'?'Slope':'Weight')+' · '+n,+slopes[j].toPrecision(7))).join('')+button('previewW','Preview weights')+button('zeroW','Zero weights')+'</div></details>'
  on('previewW',()=>{
   const b=val('bias'),w=slopes.map((_,j)=>val('weight'+j))
   if(![b,...w].every(x=>Number.isFinite(x)&&Math.abs(x)<=1e7))return toast('Enter all coefficients.')
   c.w=[b+sum(w.map((v,j)=>v*mu[j])),...w.map((v,j)=>v*s[j])]
   if(c.method)c.method='Gradient descent'
   form();train(false,0)
  })
  on('zeroW',()=>{delete c.w;if(c.method)c.method='Gradient descent';form();train(false,0)})
 }
 function prime(){
  manualInputs()
  const q=r.task,drawn=!!r.d||q==='opt'
  $('#viztitle').textContent=({reg:id==='multi'?'Prediction plane':'Regression fit',class:'Decision regions',cluster:id==='pca'?'Principal components':'Cluster assignments',opt:'Loss surface',agent:'Grid world',sequence:'Recurrent state',image:'Image filters'})[q]
  let list=[]
  if(r.d&&!task&&!o.three){
   let locked=r.d.source==='Local CSV'||r.d.type==='gate'
   list=[...(cl?[]:['Probe']),...(id==='db'?['Inspect']:[]),...(!locked?['Move','Add','Delete']:[]),...(id==='kmeans'?['Centres']:[])]
   if(!list.includes(o.tool))o.tool=list[0]
  }
  $('#viewTools').innerHTML=(list.length?select('tool','',list,o.tool):'')+(id==='multi'||q==='opt'||id==='pca'&&r.d.names.length>=3?button('view3',o.three?'2D view':'3D view'):'')+ib('larger','Expand plot','full')
  on('larger',()=>fullscreen($('#visual')))
  on('tool',()=>{o.tool=val('tool');if(o.tool==='Centres')jump(0);legend()},'change')
  on('view3',()=>{o.three=!o.three;prime();render()})
  if(drawn)$('#picture').innerHTML=canvas('plot',a.idea)+(o.three?range('angle','Rotate',o.angle,0,360):'')
  on('angle',()=>{o.angle=val('angle');plot()},'input')
  if($('#plot'))draggable($('#plot'),()=>geo,actPlot)
  $('#cursor').max=r.frames.length-1
  $('#play').disabled=r.frames.length<=1
  $('#play').hidden=r.frames.length<=1;$('#cursor').disabled=r.frames.length<=1;$('#restart').hidden=r.frames.length<=1
  legend();probe()
 }
 function legend(){
  let html=''
  if(r.d){
   const d=r.d
   if(d.source==='Local CSV'&&d.scaling)html+='<span>Studio scaling · '+esc(d.scaling)+'</span>'
   if(r.task==='class')html+=d.classes.map((v,j)=>'<span>'+['●','■','▲'][j%3]+' '+esc(v)+'</span>').join('')
   if(!cl)html+='<span>Filled · train &nbsp; Hollow · test</span>'
   if(r.task==='reg'&&!o.three)html+='<label><input type="checkbox" id="res" '+(o.residuals?'checked':'')+'>Residuals</label>'+(r.solution?'<label><input type="checkbox" id="qr" '+(o.compare?'checked':'')+'>QR fit</label>':'')
   if(r.task==='class')html+='<label><input type="checkbox" id="regions" '+(o.regions?'checked':'')+'>Decision regions</label>'
   if(o.tool==='Add'&&r.task==='class')html+=select('addClass','',d.classes.map((v,j)=>[j,v]),o.label||0)
   if(r.d.names.length>2||r.task==='reg'&&r.d.names.length>1)html+='<span>Other features fixed at probe values in the fitted slice.</span>'
   if(d.source!=='Local CSV'&&d.type!=='gate'&&!task){
    html+=button('addRow','Edit rows')+button('outlier','Add outlier')
   }
   if(id==='kmeans'&&o.tool==='Centres')html+='<span>Drag a numbered centre to change the start.</span>'
  }else if(r.task==='opt')html=r.frames[0].model.points.map((p,j)=>'<span>'+['●','■','▲'][j]+' '+p.name+'</span>').join('')+'<span>Click the 2D surface to choose a start.</span>'
  $('#legend').innerHTML=html
  on('regions',e=>{o.regions=e.target.checked;plot()},'change');on('res',e=>{o.residuals=e.target.checked;plot()},'change');on('qr',e=>{o.compare=e.target.checked;plot()},'change')
  on('addClass',()=>o.label=+val('addClass'),'change')
  on('addRow',()=>{tab='Data';inspect();$('#inspect').scrollIntoView({block:'start'})})
  on('outlier',()=>{
   const d=structuredClone(r.d),x=columns(d.x).map(col=>mean(col))
   x[0]=Math.max(...d.x.map(q=>q[0]))+Math.max(1,sd(d.x.map(q=>q[0]))*2)
   d.x.push(x);d.y.push(d.type==='reg'?Math.min(...d.y)-2*sd(d.y):0);edit(d)
  })
 }
 function edit(d){
  try{validate(d);if(id==='hier')check(d.x.length<=65,'Keep at most 65 rows for hierarchy.');if(!cl&&d.type==='class'&&unique(d.y).length<d.classes.length)throw Error('Keep at least one row in each class.')}
  catch(e){toast(e.message);return}
  d.title='Edited samples';d.source='Edited';c.data=d;delete c.w;delete c.centers;form();train(false)
 }
 function actPlot(j,x,y,center){
  if(cancel)return
  pause();if(task&&o.tool!=='Probe'&&o.tool!=='Inspect')return
  if(r.task==='opt'){if(task)return;c.x=+x.toFixed(2);c.y=+y.toFixed(2);form();train(false,0);return}
  const d=structuredClone(r.d),reg=r.task==='reg'
  const row=(v)=>v.map((q,i)=>i===0?x:i===1&&!reg?y:q)
  if(o.tool==='Probe'){o.query=row(o.query).map(v=>+v.toFixed(5));probe();render();return}
  if(o.tool==='Inspect'){if(j>=0){o.focus=j;render()}return}
  if(o.tool==='Centres'&&center>=0){c.centers=structuredClone(r.frames[i].model.centers);c.centers[center]=transform(row(undo(c.centers[center],r.scale)),r.scale);train(false,0);return}
  if(o.tool==='Move'&&j>=0){d.x[j]=row(d.x[j]);if(reg)d.y[j]=y}
  else if(o.tool==='Delete'&&j>=0){d.x.splice(j,1);d.y.splice(j,1)}
  else if(o.tool==='Add'){d.x.push(row(o.query));d.y.push(reg?y:d.type==='reg'?mean(d.y):o.label||0)}
  else return
  edit(d)
 }
 function probe(){
  if(!['class','reg'].includes(r.task)){$('#probe').innerHTML='';return}
  const d=r.d
  $('#probe').innerHTML=panel('Try a prediction','<div class="form">'+d.names.map((n,j)=>num('probe'+j,n,o.query[j])).join('')+'</div><br><div class="row">'+button('predict','Predict','pulse','primary')+'<strong id="estimate" aria-live="polite"></strong></div><small id="outside"></small>')
  on('predict',()=>{if(cancel)return;const q=d.names.map((_,j)=>val('probe'+j));if(!q.every(v=>Number.isFinite(v)&&Math.abs(v)<=1e7))return toast('Enter every feature as a finite number.');o.query=q;pause();render()})
 }
 function plot(){
  const el=$('#plot');if(!el||!r)return
  const f=r.frames[i],d=r.d
  geo=null
  if(r.task==='opt'){geo=landscape(el,r,i,o.angle,o.three);return}
  if(o.three&&id==='multi'){
   draw3D(el,d.x.map((q,j)=>[...q.slice(0,2),d.y[j]]),o.angle,(x,y)=>predict(f.model,transform([x,y,...o.query.slice(2)],r.scale)).v,[],[...d.names.slice(0,2),d.target]);return
  }
  if(o.three&&id==='pca'){
   const axes=r.pairs.slice(0,3).map(({vector,value})=>[-2,2].map(t=>undo(r.mu.map((v,j)=>v+t*vector[j]*Math.sqrt(value)),r.scale).slice(0,3)))
   draw3D(el,d.x.map(x=>x.slice(0,3)),o.angle,null,axes,d.names);return
  }
  geo=drawData(el,d,r,f,o)
 }
 function history(){
  const a=r.frames.slice(0,i+1),m=a.at(-1).model
  let names='Train / test',series
  if(r.task==='opt'){series=m.points.map((p,k)=>a.map(f=>f.model.points[k].loss));names='Loss per method'}
  else if(r.task==='agent'){series=[r.returns.slice(0,Math.max(0,a.at(-1).step-(m.terminal||m.t===4*r.c.size**2?0:1)))];names='Episode returns'}
  else if(r.task==='cluster'){series=[a.map(f=>f.model.retained??f.model.loss??f.model.h??f.model.z.filter(v=>v===-1).length)];names=({kmeans:'WCSS',hier:'Merge height',db:'Current noise',pca:'Retained variance'})[id]}
  else {series=[a.map(f=>f.train.loss),a.map(f=>f.test?.loss)];names=r.task==='reg'||id==='rnn'?'MSE':id==='svm'?'Hinge loss':['logistic','ann','cnn','bayes'].includes(id)?'Cross-entropy':'Error rate'}
  const el=$('#history')
  el.innerHTML='<h3>'+names+'</h3>'+canvas('loss','Recorded '+names,'chart')+'<small>'+series.map((s,j)=>s.at(-1)==null?'':(r.task==='opt'?m.points[j].name:series.length>1?['Train','Test'][j]:'Latest')+' '+fmt(s.at(-1))).join('  ')+'</small>'
  chart($('#loss'),series,'',{xlabel:r.task==='agent'?'Episode':'Frame'})
  if(r.task==='opt'){
   el.insertAdjacentHTML('beforeend','<h4>Slice at current y</h4>'+canvas('slice','Loss versus x at fixed y','chart'))
   let p=m.points.at(-1);chart($('#slice'),[seq(101,j=>land(c.surface,j/10-5,p.y).loss)],'J',{x:[-5,5],xs:seq(101,j=>j/10-5),xlabel:'x'})
  }
 }
 function dataTable(){
  const d=r.d,f=r.frames[i],labels=d.classes,editable=!task&&d.source!=='Local CSV'&&d.type!=='gate'
  let s=table(['Row',...d.names,d.target,'Use','Current result'],d.x.map((x,j)=>{
   let out=cl?f.model.z?.[j]??vec(r.scores[j]):predict(f.model,transform(x,r.scale)).v
   return [j+1,...x.map(v=>fmt(v)),labels?.[d.y[j]]??fmt(d.y[j]),cl?'All':r.tr.includes(j)?'Train':'Test',cl?out:labels?.[out]??fmt(out)]
  }))
  if(editable)s+='<div class="form">'+d.names.map((n,j)=>num('new'+j,n,o.query[j])).join('')+(d.type==='reg'?num('newY',d.target,mean(d.y)):select('newY',esc(d.target),labels.map((v,j)=>[j,v])))+button('pushRow','Add row')+num('removeRow','Row number',1,1,d.x.length,1)+button('remove','Delete row')+'</div>'
  return s+button('csv','Export dataset','save')
 }
 function inspect(){
  const f=r.frames[i],el=$('#inspect')
  tabs.forEach((t,j)=>$('#tab'+j).classList.toggle('active',tab===t))
  let s=tab==='Inside'?extra(r,f,o):tab==='Results'?report(r,f):null
  if(s){el.innerHTML=s.html;s.draw()
   on('treeChoice',()=>{o.tree=+val('treeChoice');pause();inspect()},'change')
   on('cut',()=>{const height=val('cut');jump(r.merges.filter(q=>q.h<=height).length)},'change')
   return
  }
  if(tab==='Data'){
   el.innerHTML=dataTable()
   on('pushRow',()=>{const d=structuredClone(r.d);d.x.push(d.names.map((_,j)=>val('new'+j)));d.y.push(+val('newY'));edit(d)})
   on('remove',()=>{const d=structuredClone(r.d),n=val('removeRow')-1;if(!Number.isInteger(n)||n<0||n>=d.x.length)return toast('Choose a row from the table.');d.x.splice(n,1);d.y.splice(n,1);edit(d)})
   on('csv',()=>download(id+'-data.csv',csvWrite(r.d)))
  }else if(tab==='Learn'){el.innerHTML=lesson(id);on('level',()=>{state.level=val('level');save();inspect()},'change')}
  else if(tab==='Quiz'){el.innerHTML=quiz(id);bindQuiz(id)}
  else if(tab==='Text lab'){el.innerHTML=messagePanel(o);on('classifyText',()=>{o.message=val('message');$('#words').innerHTML=textOutput(o.message)});$('#words').innerHTML=textOutput(o.message)}
  else{el.innerHTML=python(id);bindPython(id)}
 }
 function render(){
  const f=r.frames[i],m=f.model
  $('#scores').innerHTML=dashboard(r,f)
  $('#cursor').value=i;$('#stepcount').textContent=(i+1)+' / '+r.frames.length
  $('#caption').textContent='Step '+f.step+' · '+f.caption
  $('#back').disabled=i===0;$('#next').disabled=i===r.frames.length-1
  const pic=$('#picture')
  release?.();release=null
  if(id==='q'){
   pic.innerHTML=gridPanel(r,m,o);if(task){$('#brush').parentElement.hidden=true;$$('[data-cell]').forEach(b=>b.disabled=true)}
   on('brush',()=>o.brush=val('brush'),'change')
   $$('[data-cell]').forEach(el=>el.onclick=()=>{
    pause()
    if(task)return toast('This challenge keeps the maze fixed.')
    if(c.size!==r.c.size)return toast('Train first to apply the new grid size.')
    const j=+el.dataset.cell,b=r.board.slice()
    if(b[j]==='Wall'&&o.brush==='Wall')o.brush='Empty'
    if(['Goal','Start'].includes(b[j]))return toast('Move a start or goal by placing it on an empty cell.')
    if(['Goal','Start'].includes(o.brush))b[b.indexOf(o.brush)]='Empty'
    b[j]=o.brush;c.board=b;train(false,0)
   })
  }else if(id==='cnn'){pic.innerHTML=imagePanel(r,m,o);release=bindImage(r,m,o)}
  else if(id==='rnn'){pic.innerHTML=seqPanel(r,m,o);bindSequence(r,m,o)}
  else{
   plot()
   if($('#estimate')){
    const z=predict(m,transform(o.query,r.scale)),d=r.d
    $('#estimate').textContent=d.classes?d.classes[z.v]+(z.p?' · '+pct(z.p[z.v]):''):d.target+' ≈ '+fmt(z.v)
    $('#outside').textContent=o.query.some((v,j)=>{const a=r.tr.map(i=>d.x[i][j]);return v<Math.min(...a)||v>Math.max(...a)})?'Outside the training range. This estimate may be unreliable.':''
   }
  }
  history()
  if(['Inside','Results','Data'].includes(tab)||!$('#inspect').children.length)inspect()
 }
 tabs.forEach((t,j)=>on('tab'+j,()=>{pause();tab=t;if(r)inspect()}))
 on('run',()=>train(true));on('finish',()=>train(false));on('stop',()=>{cancel?.();cancel=null;busy(false);note('Cancelled. Previous results are unchanged.');if(task)$('#judge').disabled=true})
 on('speed',()=>speed=+val('speed'),'change')
 on('reset',()=>{c=preset();o=setup();form();$('#inspect').innerHTML='';train(false,0)})
 on('cursor',()=>jump(val('cursor')),'input');on('restart',()=>jump(0));on('back',()=>jump(i-1));on('next',()=>jump(i+1));on('play',play)
 on('hint',()=>$('#tip').hidden=!$('#tip').hidden)
 on('judge',()=>{
  if(!r||cancel)return
  const [pass,s]=task.judge(r,r.frames[selectedStop],o)
  if(pass&&!state.won.includes(task.i)){state.won.push(task.i);save()}
  $('#outcome').innerHTML='<hr><strong class="'+(pass?'success':'warn')+'">'+(pass?'Completed':'Try again')+' · '+esc(s)+'</strong><p>'+task.hint+'</p>'
 })
 on('files',()=>{
  modal('Experiment files','<p>Export the current run settings and data. Importing recomputes the selected step from the seed.</p><div class="row">'+button('export','Export JSON','save')+(task?'':button('import','Import JSON'))+'</div>')
  on('export',()=>{if(!r)return toast('Wait for the first successful run.');download('modelforge-'+id+'.json',JSON.stringify({version:1,id,c:r.c,i,query:o.query,pix:o.pix,kernel:o.kernel,sequence:o.sequence}));$('dialog').close()})
  on('import',()=>upload(data=>{
   check(data?.version===1&&data.id===id&&Number.isInteger(data.i),'Import a file exported from this lab.')
   const cfg=config(id,data.c);if(cfg.data)validate(cfg.data)
   const valid=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(v=>Number.isFinite(v)&&Math.abs(v)<=1e7)
   o=setup();if(valid(data.query,cfg.data?.names.length||datasetIf(cfg)?.names.length))o.query=data.query
   if(valid(data.pix,64))o.pix=data.pix;if(valid(data.kernel,9)){o.filter='Custom';o.kernel=data.kernel}
   if(valid(data.sequence,cfg.length))o.sequence=data.sequence
   c=cfg;form();$('dialog').close();train(false,data.i)
  }))
 })
 function datasetIf(v){return a.key?dataset(v.key,v.n,v.noise,v.seed):null}
 function keydown(e){
  if(!r||cancel||$('dialog').open||e.target.closest('input,select,button,textarea,a,summary')||e.ctrlKey||e.metaKey)return
  const actions={' ':play,ArrowRight:()=>jump(i+1),ArrowLeft:()=>jump(i-1),Home:()=>jump(0),End:()=>jump(r.frames.length-1)}
  if(actions[e.key]){e.preventDefault();actions[e.key]()}
 }
 function redraw(){clearTimeout(resize);resize=setTimeout(()=>{if(context.live()&&r){plot();history();if(tab==='Inside'||tab==='Results')inspect()}},90)}
 window.addEventListener('keydown',keydown);window.addEventListener('resize',redraw);document.addEventListener('fullscreenchange',redraw)
 form();train(false)
 return ()=>{clearTimeout(timer);clearTimeout(resize);clearTimeout(debounce);cancel?.();release?.();window.removeEventListener('keydown',keydown);window.removeEventListener('resize',redraw);document.removeEventListener('fullscreenchange',redraw)}
}
