import {seq,sum,mean,sd,columns,unique,check,rng,clamp,scaler,transform} from './base.js'
export const sets={
 marks:['Study hours → marks','reg','Hours,Marks'],attendance:['Attendance & study','reg','Hours,Attendance %,Marks'],housing:['House prices','reg','Area (sq ft),Bedrooms,Price (₹ lakh)'],power:['Electricity use','reg','Temperature °C,kWh'],rain:['Rainfall & yield','reg','Rainfall (cm),Yield (t/ha)'],sales:['Price & sales','reg','Price (₹),Orders'],line:['Straight line','reg','x,y'],curve:['Curved relationship','reg','x,y'],wave:['Noisy wave','reg','x,y'],
 fruit:['Apples & bananas','class','Length (cm),Width (cm),Fruit','Apple,Banana'],pass:['Student performance','class','Hours,Attendance %,Result','Fail,Pass'],cricket:['Play cricket?','class','Rain chance %,Humidity %,Play','Stay in,Play'],blobs:['Separated classes','class'],mix:['Overlapping classes','class'],xor:['XOR quadrants','class'],rings:['Concentric circles','class'],moons:['Two crescents','class'],random:['Random labels','class'],rare:['Imbalanced classes','class'],triad:['Three classes','class',null,'A,B,C'],customers:['Customer groups','cluster','Visits,Spend (₹),Group','A,B,C'],cloud:['Gaussian clusters','cluster',null,'A,B,C'],tilt:['Correlated features','cluster'],space:['Three dimensions','cluster','x₁,x₂,x₃,Group'],
 AND:['AND gate','gate'],OR:['OR gate','gate'],NOT:['NOT gate','gate'],XOR:['XOR gate','gate']
}
export function dataset(key,n,noise,seed){
 const rand=rng(seed),x=[],y=[],spec=sets[key]
 check(spec,'Select a dataset.')
 const [title,type,names,labels]=spec,fields=(names||'x₁,x₂,Class').split(','),target=fields.pop()
 if(type==='gate')n=key==='NOT'?2:4
 for(let i=0;i<n;i++){
  let a=rand(),b=rand(),t=a*2-1,g=rand.normal(),h=rand.normal(),u=noise*g,v=noise*h,k=i%2,j=i%3,d=k?1:-1,r=2*Math.PI*a
  function row(z,label){x.push(z);y.push(label)}
  switch(key){
   case 'marks':row([10*a],clamp(18+7.4*a*10+35*u,0,100));break
   case 'attendance':row([10*a,50+50*b],clamp(12+44*a+39*b+24*u,0,100));break
   case 'housing':row([500+1800*a,j+1],12+75*a+10*j+30*u);break
   case 'power':row([15+a*25],2+16*a+6*u);break
   case 'rain':row([120+90*t],Math.max(.1,6-3.8*t*t+2*u));break
   case 'sales':row([50+a*300],Math.max(0,140-110*a+42*u));break
   case 'line':row([t*4],2+3*t*4+4*u);break
   case 'curve':row([t*3],7*t*t-2*t+3*u);break
   case 'wave':row([3*t],3*t-4*t*t+3*t**3+2.5*u);break
   case 'fruit':row([8+8*k+g+7*u,7-3*k+.4*h+4*v],k);break
   case 'pass':row([10*a,50+50*b],+(a*.7+b*.3+u*.6>.51));break
   case 'cricket':row([100*a,40+60*b],+(a+u*.3<.57&&b+v*.4<.74));break
   case 'blobs':case 'mix':case 'rare':{
    if(key==='rare')k=+(i%8===0)
    let gap=(2*k-1)*(key==='mix'?.77:1.6)
    row([gap+.7*g+u*3,gap*.5+.7*h+v*3],k);break}
   case 'xor':row([(i%2?1:-1)*(.4+1.6*a)+u,(i%4<2?-1:1)*(.4+1.6*b)+v],+([1,2].includes(i%4)));break
   case 'rings':row([(1+1.4*k+u)*Math.cos(r),(1+1.4*k+u)*Math.sin(r)],k);break
   case 'moons':row([k+(k?-1:1)*Math.cos(r/2)+u,.5*k-d*Math.sin(r/2)+v],k);break
   case 'random':row([t,2*b-1],rand.int(2));break
   case 'customers':row([4+j*6+g+u*3,2300+[0,4800,1800][j]+h*400+v*2000],j);break
   case 'cloud':case 'triad':row([[-2,.2,2][j]+.3*g+u*2,[-1.4,2,-1][j]+.3*h+v*2],j);break
   case 'tilt':row([t*4,3*t+.55*h+v*3],k);break
   case 'space':row([4*t,3*t+.9*h,2*t-.6*h+u],k);break
   default:{let p=i%2,q=i>>1;row([p,q],key==='XOR'?p^q:key==='NOT'?1-p:key==='AND'?p&q:p|q)}
  }
 }
 return {title,type,x,y,names:fields,target,classes:type==='reg'?null:(labels||'0,1').split(','),source:'Synthetic'}
}
export function split(d,pct,seed,all=false){
 const a=seq(d.x.length)
 if(all||d.type==='gate')return {tr:a,te:[]}
 if(d.split)return d.split
 const rand=rng(seed+731),groups=d.type==='class'?d.classes.map((_,k)=>a.filter(i=>d.y[i]===k)):[a]
 const tr=[],te=[]
 for(let ids of groups){
  const shuffled=rand.shuffle(ids),n=clamp(Math.round(ids.length*pct/100),1,Math.max(1,ids.length-1))
  tr.push(...shuffled.slice(0,n));te.push(...shuffled.slice(n))
 }
 check(te.length,'More examples are needed to reserve a test set.')
 return {tr:rand.shuffle(tr),te:rand.shuffle(te)}
}
export function validate(d){
 check(Array.isArray(d?.names)&&d.names.every(n=>typeof n==='string'&&n.length<300)&&typeof d.target==='string'&&typeof d.title==='string'&&['class','reg','cluster','gate'].includes(d.type),'Check the feature names, target and dataset type.')
 check(!d.classes||Array.isArray(d.classes)&&d.classes.every(v=>typeof v==='string'&&v.length<300),'Give each class a short text name.')
 check(!d.colors||Array.isArray(d.colors)&&d.colors.every(v=>/^#[0-9a-f]{6}$/i.test(v)),'Invalid class colour.')
 check(d?.x?.length>=2&&d.x.length<=300,'Use between 2 and 300 samples.')
 check(d.names?.length>=1&&d.names.length<=12&&d.x.length===d.y.length,'Provide 1–12 features and a target for each row.')
 const valid=v=>Number.isFinite(v)&&Math.abs(v)<=1e7
 check(d.x.every(r=>Array.isArray(r)&&r.length===d.names.length&&r.every(valid))&&d.y.every(valid),'Use finite numeric values with magnitude up to ten million.')
 if(d.type==='reg')check(d.classes==null,'Regression labels must be numeric.')
 if(d.type!=='reg')check(Array.isArray(d.classes)&&d.classes.length>=2&&d.classes.length<=8&&d.y.every(i=>Number.isInteger(i)&&i>=0&&i<d.classes.length),'Use 2–8 class names and matching labels.')
 if(d.split){const ids=d.split.tr.concat(d.split.te);check(ids.length===d.x.length&&new Set(ids).size===ids.length&&ids.every(i=>Number.isInteger(i)&&i>=0&&i<ids.length)&&d.split.tr.length&&d.split.te.length,'Invalid split. Reimport the CSV.')}
 return d
}
export function csvRead(raw){
 check(raw.length<=600000,'Use a CSV under 600,000 characters.')
 let rows=[],row=[],s='',quoted=false
 const t=raw.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n')
 for(let i=0;i<=t.length;i++){
  const c=t[i]??'\n'
  if(c==='"'){if(quoted&&t[i+1]==='"'){s+='"';i++}else quoted=!quoted}
  else if(!quoted&&(c===','||c==='\n')){
   row.push(s.trim());s=''
   if(c==='\n'){if(row.some(Boolean))rows.push(row);row=[]}
  }else s+=c
 }
 check(!quoted,'Unclosed quote in CSV.')
 const names=rows.shift()
 check(names?.length>=2&&names.length<=30&&names.every(Boolean)&&unique(names).length===names.length,'Use 2–30 different, nonempty column headings.')
 check(rows.length>=3&&rows.length<=300&&rows.every(r=>r.length===names.length),'Supply 3–300 rows with the same number of fields as the header.')
 return {names,rows}
}
export function csvWrite(d){
 const q=v=>'"'+String(v).replace(/^[=+@\-\t\r]/,s=>typeof v==='number'?s:"'"+s).replaceAll('"','""')+'"'
 return [[...d.names,d.target],...d.x.map((r,i)=>[...r,d.classes?.[d.y[i]]??d.y[i]])].map(r=>r.map(q).join(',')).join('\r\n')
}
export const missing=v=>/^(?:na|n\/a|null|nan|[?]|)$/i.test(v)
export function prepare(file,o){
 const {names,rows}=file,{features,target,type,pct,seed}=o
 check(features.length&&!features.includes(target),'Choose at least one feature separate from the target.')
 let seen=new Set(),clean=[],dupes=0
 for(const r of rows){
  if(missing(r[target])||o.fill==='Drop rows'&&features.some(i=>missing(r[i])))continue
  const key=JSON.stringify([...features,target].map(j=>r[j]))
  if(seen.has(key)){dupes++;if(o.dedup)continue}
  seen.add(key);clean.push(r)
 }
 check(clean.length>=3,'Too few complete samples after cleaning.')
 let labels=clean.map(r=>r[target]),classes=type==='class'?unique(labels):null
 const d={title:'Local CSV',type,classes,names:[],target:names[target],source:'Local CSV',x:clean.map(()=>[]),y:labels.map(v=>classes?classes.indexOf(v):Number(v))}
 d.split=split(d,pct,seed)
 const {tr}=d.split,notes=[]
 for(let j of features){
  let train=tr.map(i=>clean[i][j]).filter(v=>!missing(v))
  check(train.length,'A feature is empty throughout training.')
  if(o.categorical.includes(j)){
   const cat=unique(train);check(o.encode!=='One-hot'||cat.length+d.names.length<=12,'One-hot encoding would exceed 12 columns. Select fewer features or choose ordinal codes.');const mode=cat.slice().sort((a,b)=>train.filter(v=>v===b).length-train.filter(v=>v===a).length)[0]
   const ids=clean.map(r=>cat.indexOf(missing(r[j])?mode:r[j]))
   if(o.encode==='One-hot'){cat.forEach((v,k)=>{d.names.push(names[j]+' = '+v);ids.forEach((id,i)=>d.x[i].push(+(k===id)))})}
   else{d.names.push(names[j]);ids.forEach((id,i)=>d.x[i].push(id))}
   notes.push(names[j]+' · '+cat.map((v,i)=>i+' = '+v).join(', ')+' · fill '+mode+' · '+ids.filter(i=>i<0).length+' unseen')
  }else{
   const values=train.map(Number),m=mean(values),s=sd(values)
   check(Number.isFinite(m),'Non-numeric feature. Select categorical encoding.')
   d.names.push(names[j]);clean.forEach((r,i)=>d.x[i].push(missing(r[j])?m:Number(r[j])))
   notes.push(names[j]+' · fill '+m.toFixed(3)+' · '+d.x.filter(r=>Math.abs(r.at(-1)-m)>3*s).length+' beyond 3σ')
  }
 }
 validate(d)
 const a=scaler(tr.map(i=>d.x[i]),o.scale)
 d.x=d.x.map(r=>transform(r,a))
 d.notes=notes;d.dupes=dupes;d.scaling=o.scale
 return validate(d)
}
