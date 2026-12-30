import {$,$$,main,esc,fmt,val,on,title,link,button,num,range,select,table,stats,toast,upload,download,palette} from './ui.js'
import {mean,sd,seq,columns,rng,check,unique} from './base.js'
import {sets,dataset,csvRead,csvWrite,prepare,validate,missing,split} from './data.js'
import {options,url,list} from './catalog.js'
import {canvas,drawData,draggable} from './plot.js'
export function studio(){
 const pre=location.hash.includes('preprocess')
 let d=dataset('fruit',40,.12,42),geo,file
 main().innerHTML=`<div class="wrap">${title('ML Playground',pre?'Data preprocessing':'Dataset Studio','Build a dataset or prepare a CSV. All changes stay on this device. Built-in examples are synthetic.')}
 <div class="split"><div class="stack">
 <section class="panel stack"><h3>Generate samples</h3>
 ${select('dataKey','Example',Object.entries(sets).filter(([k,v])=>v[1]!=='gate').map(([k,v])=>[k,v[0]]),'fruit')}
 <div class="form">${num('rows','Rows',40,4,240,1)}${num('dsSeed','Seed',42,0,999999,1)}</div>${range('dsNoise','Noise',.12,0,1,.01)}${button('generate','Generate','pulse','primary')}
 <div id="edit" class="stack"></div></section>
 <section class="panel stack"><h3>Local files</h3>${button('loadCsv','Open CSV','data')}${button('loadJson','Open dataset JSON')}${button('sample','Practice cleaning')}<small>Use a comma-separated file with a header and 3–300 rows. Missing targets are removed.</small></section>
 </div><div class="stack">
 <div id="dataStats"></div>
 <section class="panel stack"><div class="row between"><h3 id="dataTitle"></h3><small id="dataType"></small></div>
 ${canvas('studioCanvas','Editable dataset')}<div class="pills" id="datasetHint"></div>
 <div class="row">${button('moreNoise','Add noise')}${button('out','Add outlier')}${button('clear','Clear')}${button('exportCSV','CSV','save')}${button('exportJSON','JSON','save')}</div>
 <div class="row" id="send"></div><div id="dataPreview"></div></section>
 </div></div><section id="csvBox" class="section"></section></div>`
 function generate(){
  let n=val('rows'),seed=val('dsSeed')
  if(!Number.isInteger(n)||n<4||n>240||!Number.isInteger(seed))return toast('Use 4–240 samples and an integer seed.')
  d=dataset(val('dataKey'),n,val('dsNoise'),seed);refresh()
 }
 function plot(){geo=drawData($('#studioCanvas'),d)}
 function refresh(){
  const locked=d.source==='Local CSV',numerical=d.type==='reg',n=d.x.length
  $('#dataTitle').textContent=d.title;$('#dataType').textContent=d.source
  $('#dataStats').innerHTML=stats([['Rows',n],['Features',d.names.length],['Target',d.target],['Unique rows',new Set(d.x.map((r,i)=>JSON.stringify([...r,d.y[i]]))).size]])
  $('#edit').innerHTML=locked?'<small>Change the original CSV options below and reapply to keep the split intact.</small>':select('pen','Mouse tool',['Add','Move','Delete'],$('#pen')?.value||'Add')+(numerical?'':select('paintClass','Class',d.classes.map((v,j)=>[j,v]),Math.min(+$('#paintClass')?.value||0,d.classes.length-1))+d.classes.map((v,i)=>'<label>'+esc(v)+' colour<input id="color'+i+'" type="color" value="'+(d.colors||palette())[i]+'"></label>').join(''))
  if(!locked&&d.classes)d.classes.forEach((v,i)=>on('color'+i,()=>{d.colors??=palette();d.colors[i]=val('color'+i);plot()},'input'))
  for(let k of ['moreNoise','out','clear'])$('#'+k).disabled=locked
  $('#datasetHint').textContent=locked?'The transformed table retains the original train/test split.':'Click to add points. Select Move and drag a sample to change it. '+(numerical?'Vertical position is the target.':'The first two features determine position.')
  const compatible=list.filter(a=>a.key&&(
   a.cat===1&&d.names.length>=2&&!(locked&&d.scaling!=='None')&&(a.id!=='hier'||n<=65)||
   a.id==='ann'||numerical&&(d.names.length===1?['linear','poly']:['multi']).includes(a.id)||
   !numerical&&d.type!=='cluster'&&['knn','tree','forest','bayes',...(d.classes.length===2?['logistic','per','svm']:[])].includes(a.id)))
  const current=$('#destination')?.value
  $('#send').innerHTML=select('destination','Open in',compatible.map(a=>[a.id,a.name]),current)+button('sendLab','Use dataset','flask','primary')
  $('#dataPreview').innerHTML=table(['#',...d.names,d.target,...(d.split?['Split']:[])],d.x.map((x,i)=>[i+1,...x.map(v=>fmt(v)),d.classes?.[d.y[i]]??fmt(d.y[i]),...(d.split?[d.split.tr.includes(i)?'Train':'Test']:[])]))
  on('sendLab',()=>{
   try{
    validate(d);const id=val('destination')
    check(d.x.length>=4,'Use four or more samples before opening a lab.')
    if(d.type==='class')check(unique(d.y).length===d.classes.length,'Add at least one example of every class.')
    sessionStorage.setItem('mf-transfer',JSON.stringify({id,data:d}));location.hash=url(id)
   }catch(e){toast(e.message)}
  })
  plot()
 }
 draggable($('#studioCanvas'),()=>d.source==='Local CSV'?null:geo,(i,x,y)=>{
  let tool=val('pen'),reg=d.type==='reg'
  if(tool==='Delete'){if(i<0)return;d.x.splice(i,1);d.y.splice(i,1)}
  else{
   if(tool==='Add'){if(d.x.length>=300)return toast('The studio holds up to 300 rows.');i=d.x.length;d.x.push(d.x.length?columns(d.x).map(mean):d.names.map(()=>0));d.y.push(reg?y:+val('paintClass'))}
   if(i<0)return
   d.x[i][0]=x;if(reg)d.y[i]=y;else if(d.names.length>1)d.x[i][1]=y
  }
  d.source='Edited';refresh()
 })
 on('generate',generate)
 on('clear',()=>{d.x=[];d.y=[];refresh()})
 on('moreNoise',()=>{if(!d.x.length)return;let rand=rng(val('dsSeed')),s=columns(d.x).map(sd)
  d.x=d.x.map(r=>r.map((v,j)=>v+rand.normal()*val('dsNoise')*(s[j]||1)));refresh()})
 on('out',()=>{if(!d.x.length||d.x.length>=300)return toast('Use between 1 and 299 rows.');d.x.push(columns(d.x).map(a=>mean(a)+(sd(a)||1)*4));d.y.push(d.type==='reg'?mean(d.y):0);refresh()})
 on('exportCSV',()=>download('samples.csv',csvWrite(d)));on('exportJSON',()=>download('samples.json',JSON.stringify(d)))
 on('loadJson',()=>upload(obj=>{validate(obj);check(['class','cluster','reg'].includes(obj.type)&&obj.names.every(v=>typeof v==='string')&&typeof obj.target==='string'&&(!obj.colors||obj.colors.every(v=>/^#[0-9a-f]{6}$/i.test(v))),'Select a valid exported dataset.');d=obj;refresh()}))
 function read(raw){
  file=csvRead(raw)
  const {rows,names}=file,items=names.map((v,i)=>[i,v])
  const cat=i=>rows.some(r=>!missing(r[i])&&!Number.isFinite(+r[i]))
  $('#csvBox').innerHTML=`<h2>Preprocessing</h2><div class="two"><div class="panel stack"><h3>Original rows</h3>
  ${stats([['Rows',rows.length],['Duplicates',rows.length-unique(rows.map(r=>JSON.stringify(r))).length],['Missing',rows.flat().filter(missing).length]])}
  ${table(names,rows.map(r=>r.map(v=>missing(v)?'Missing':v)))}
  <p>Before transforming, remove missing targets and reserve the test rows. Fill values, categories and scaling statistics come from training rows alone.</p></div>
  <div class="panel stack"><h3>Prepare features</h3><div class="form">${select('target','Target',items,names.length-1)}${select('task','Task',[['reg','Regression'],['class','Classification']],cat(names.length-1)?'class':'reg')}</div>
  <div id="columns"></div>
  <div class="form">${select('fill','Missing features',['Mean or mode','Drop rows'])}${select('encoding','Category codes',['One-hot','Ordinal'])}${select('scaling','Scale',['None','Min-max','Z-score'])}${num('prepSeed','Split seed',42,0,999999,1)}${range('trainPct','Train %',75,55,90)}
  <label><input type="checkbox" checked id="dedup">Drop duplicates</label></div>
  ${button('apply','Apply to Studio','adjust','primary')}<div id="notes" role="status"></div></div></div><div id="after"></div>`
  function choose(){
   $('#columns').innerHTML=names.map((v,i)=>i===+val('target')?'':`<div class="row between"><label><input type="checkbox" id="f${i}" checked>${esc(v)} (${rows.filter(r=>missing(r[i])).length} missing)</label>${select('kind'+i,'',['Numeric','Categorical'],cat(i)?'Categorical':'Numeric')}</div>`).join('')
  }
  choose();on('target',choose,'change')
  on('apply',()=>{
   try{
    const features=seq(names.length).filter(i=>$('#f'+i)?.checked)
    check(Number.isInteger(val('prepSeed')),'Enter an integer seed.')
    d=prepare(file,{features,target:+val('target'),type:val('task'),seed:val('prepSeed'),pct:val('trainPct'),categorical:features.filter(i=>val('kind'+i)==='Categorical'),fill:val('fill'),encode:val('encoding'),scale:val('scaling'),dedup:$('#dedup').checked})
    refresh()
    $('#notes').innerHTML='<strong class="success">Dataset ready above</strong><p>'+d.dupes+' duplicate rows detected. Unseen categories use all zeros or ordinal −1.</p>'+d.notes.map(t=>'<p>'+esc(t)+'</p>').join('')
    $('#after').innerHTML='<h3>After transformation</h3>'+$('#dataPreview').innerHTML+button('toStudio','View in Studio')
    on('toStudio',()=>$('#dataStats').scrollIntoView());toast('Transformed data loaded in Studio')
   }catch(e){$('#notes').textContent=e.message;$('#after').innerHTML=''}
  })
  $('#csvBox').scrollIntoView()
 }
 on('loadCsv',()=>upload(read,'.csv,.txt'))
 on('sample',()=>read('Hours,Attendance,Section,Marks\n2,70,A,44\n4,86,B,63\n6,90,A,78\n,78,B,55\n8,94,A,86\n6,90,A,78\n1,60,B,28\n3,,A,46\n5,84,C,74\n7,80,B,77\n9,95,C,92\n2,69,A,40'))
 window.addEventListener('resize',plot);refresh()
 if(pre)$('#sample').click()
 return ()=>window.removeEventListener('resize',plot)
}
