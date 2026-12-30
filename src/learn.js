import {seq,sum,mean,sd,sq,mm,dot,dist,sigmoid,unique} from './base.js'
import {$,$$,main,title,link,select,num,range,button,stats,table,panel,on,toast,fmt,pct,vec,esc,val,save,state,replace,theme,modal,download,upload,fullscreen,icon,reduced} from './ui.js'
import {labs,list,categories,accents,url} from './catalog.js'
import {challenges as tasks} from './challenges.js'
import {canvas,surface,chart} from './plot.js'
const show=html=>main().innerHTML='<div class="wrap stack">'+html+'</div>'
export function challenges(){
 show(title('Practical experiments','Experiment challenges','Each challenge uses a fixed starting task. Train a model, then check its computed result. Your completed challenges stay in this browser.')+
 '<div class="grid">'+tasks.map((t,j)=>panel(t.title,'<small>'+labs[t.id].name+'</small><p>'+t.goal+'</p>'+link('#challenge/'+j,state.won.includes(j)?'Completed · replay':'Open challenge',state.won.includes(j)?'check':'play'))).join('')+'</div>')
}
export function classroom(){
 const choices=[['linear','Linear regression in five minutes','Start at frame one. Ask for an estimate at six hours. Play, show residuals, then compare with the QR line.'],['knn','Apple or banana?','Click between the groups. Count the votes. Change K and ask if the answer changes.'],['tree','Should we play cricket?','Follow the highlighted path. Change the weather inputs and predict again.'],['#fit','Underfitting and overfitting','Compare the three curves. Change the noise while keeping the seed.'],['ann','A network for XOR','Inspect the colours of the weights. Rewind, then replay as the boundary changes.'],['kmeans','Make three groups','Move a centre. Ask which observations change groups.'],['#evaluation','Confusion matrix','Increase the false-positive count. Check which metric falls first.']]
 show(title('Projector controls','Classroom mode','Choose a demonstration. Lab playback starts at half speed. Space plays or pauses. Left and right step through a run. Home and End jump to its limits. Reset restores the starting experiment.')+'<div class="row">'+button('full','Fullscreen','full','primary')+link('#algorithms','All laboratories','grid')+'</div><div class="grid">'+choices.map(([id,t,d])=>panel(t,'<p>'+d+'</p>'+link(id.startsWith('#')?id:url(id),'Start demo','board'))).join('')+'</div>')
 on('full',()=>fullscreen())
}
export function progress(){
 show(title('On this device','Your learning progress')+stats([['Learning path',pct(state.done.length/list.length)],['Labs completed',state.done.length+' / '+list.length],['Challenges',state.won.length+' / '+tasks.length],['Quiz points',sum(Object.values(state.scores))+' / '+list.length*2]])+
 '<progress value="'+state.done.length+'" max="'+list.length+'"></progress><div class="row">'+link('#settings','Manage progress','adjust')+link('#challenges','Challenges','flask')+'</div>'+
 '<div class="two">'+[['Suggested next',list.filter(a=>!state.done.includes(a.id)).map(a=>a.id).slice(0,4)],['Favourites',state.star],['Recently visited',state.recent],['Quiz scores',Object.keys(state.scores)]].map(([t,ids])=>panel(t,ids.map(id=>'<a class="option" href="'+url(id)+'">'+labs[id].name+'<small>'+(state.scores[id]==null?'':state.scores[id]+' / 2')+'</small></a>').join('')||'<p>No entries yet.</p>')).join('')+'</div>')
}
export function settings(){
 show(title('Preferences','Settings')+`<div class="two"><div class="panel stack"><h3>Display and playback</h3>
 ${select('mode','Theme',['dark','light'],state.theme)}${select('quality','Visualization quality',['Low','Standard','High'],state.quality)}${select('level','Explanation level',['Beginner','Intermediate','Advanced'],state.level)}
 ${[['motion','Reduce motion'],['contrast','High contrast'],['safe','Colour-blind friendly palette']].map(([k,t])=>'<label><input type="checkbox" id="'+k+'" '+(state[k]?'checked':'')+'>'+t+'</label>').join('')}
 <p>Quality changes visual detail and decision-grid resolution. Training is unchanged. Reduced motion starts each lab on the fitted frame and allows manual playback.</p></div>
 <div class="panel stack"><h3>Local progress</h3><p>Progress belongs to this browser and site address. Export a backup before changing devices. Import replaces your current progress. Use Experiment inside a lab to save its input data separately.</p>
 ${button('backup','Export progress','save')}${button('restore','Import progress')}${button('wipe','Reset progress','reset')}
 <h3>Offline access</h3><p>Use HTTPS or localhost. Wait for “Offline ready” in the footer before disconnecting. Clear this site’s browser data to remove cached files and local progress.</p></div></div>`)
 const refresh=()=>{save();theme();settings()}
 for(let k of ['motion','contrast','safe'])on(k,e=>{state[k]=e.target.checked;refresh()},'change')
 for(let k of ['mode','quality','level'])on(k,()=>{state[k==='mode'?'theme':k]=val(k);refresh();if(k==='mode')$('#theme').innerHTML=icon(state.theme==='dark'?'sun':'moon')},'change')
 const keys=['done','star','recent','scores','won']
 on('backup',()=>download('modelforge-progress.json',JSON.stringify({version:1,...Object.fromEntries(keys.map(k=>[k,state[k]]))})))
 on('restore',()=>upload(v=>{
  const good=id=>typeof id==='string'&&Object.hasOwn(labs,id)
  if(v.version!==1||!['done','star','recent','won'].every(k=>Array.isArray(v[k])&&unique(v[k]).length===v[k].length&&v[k].every(id=>k==='won'?Number.isInteger(id)&&!!tasks[id]:good(id)))||!v.scores||Array.isArray(v.scores)||typeof v.scores!=='object'||!Object.entries(v.scores).every(([id,s])=>good(id)&&[0,1,2].includes(s)))throw Error('Select a valid MODELFORGE progress backup.')
  keys.forEach(k=>state[k]=v[k]);refresh();toast('Progress restored.')
 }))
 on('wipe',()=>{modal('Clear learning progress?','<p>This removes completed labs, favourites, history and scores on this device.</p>'+button('confirm','Clear progress'));on('confirm',()=>{keys.forEach(k=>state[k]=k==='scores'?{}:[]);refresh();$('dialog').close();toast('Progress cleared.')})})
}
const steps=[
 ['Collect examples','Artificial intelligence is the broad field of building systems that perform tasks such as recognition and planning. Machine learning is one approach. A programmer can write explicit rules for fruit, or teach a classifier from labelled examples.'],
 ['Prepare features','Each row is one example. Its inputs are length, width and a colour score from 0 for green to 10 for yellow. These measurements are features. The fruit name is the label or desired output.'],
 ['Split the dataset','Keep the last two labelled examples aside. Their labels can tell us how well the model works on fruit it did not see while learning.'],
 ['Train the model','In this supervised example, average the three measurements for each fruit in the training set. These averages become two reference points.'],
 ['Evaluate predictions','For a new fruit, find the distance to both reference points. The closer one wins. Accuracy divides correct predictions by the number of test examples. Two test examples are too few for a dependable estimate.'],
 ['Predict a new fruit','Edit the measurements below, then change the label on a training row. The reference points, predictions and accuracy update together. This is a simple nearest-centre classifier.']
]
export function fundamentals(){
 let samples=[[7,7,3,0],[8,8,4,0],[6,6,6,0],[15,3,8,1],[17,4,9,1],[12,4,7,1],[8,6,4,0],[14,3,8,1]],j=0,timer
 const names=['Apple','Banana']
 show(title('First lesson','How does a machine learn?','Teach a model to tell an apple from a banana using a few synthetic measurements.')+
 `<section class="panel stack"><div id="stepList" class="tabbar"></div><div id="explain" aria-live="polite"></div><div class="row">${button('prevStep','Previous')}${button('auto','Play lesson','play')}${button('advance','Next step','step','primary')}</div><div class="two">
 <div class="stack"><h3>Fruit samples</h3><div id="fruitRows"></div><div class="row">${select('flip','Training row to relabel',seq(6,i=>i+1))}${button('relabel','Swap label')}${button('undoFruit','Reset')}</div></div>
 <div class="stack">${canvas('fruitPlot','Lengths and widths of fruit','smallplot')}<div id="centres"></div>
 <div class="three">${num('length','Length (cm)',12,1,40)}${num('width','Width (cm)',5,1,40)}${range('yellow','Yellow score',6,0,10)}</div><div id="fruitResult"></div></div></div></section>
 <div class="grid">${[['Supervised learning','Learn from examples with answers. Classification predicts a category such as a fruit. Regression predicts a number such as marks.','linear'],['Unsupervised learning','Find patterns without an answer column. Clustering groups customers with similar habits.','kmeans'],['Reinforcement learning','Choose actions, see rewards and learn a policy through repeated attempts.','q'],['Underfitting and overfitting','A model can be too simple to capture a trend or so flexible that it learns random variation. Compare new and familiar data.','#fit']].map(([t,d,k])=>panel(t,'<p>'+d+'</p>'+link(k.startsWith('#')?k:url(k),'Try it','flask'))).join('')}</div>`)
 const orig=structuredClone(samples)
 function draw(){
  const centers=[0,1].map(k=>{const a=samples.slice(0,6).filter(v=>v[3]===k);return seq(3,i=>mean(a.map(r=>r[i])))})
  const label=x=>+(dist(x.slice(0,3),centers[1])<dist(x.slice(0,3),centers[0]))
  $('#stepList').innerHTML=steps.map(([t],i)=>'<button class="'+(j===i?'active':'')+'" data-s="'+i+'">'+(i+1)+' · '+t.split(' ')[0]+'</button>').join('')
  $$('[data-s]').forEach(el=>el.onclick=()=>{stop();j=+el.dataset.s;draw()})
  $('#explain').innerHTML='<h3>'+steps[j][0]+'</h3><p>'+steps[j][1]+'</p>'
  $('#prevStep').disabled=j===0;$('#advance').textContent=j===5?'Start over':'Next step'
  $('#fruitRows').innerHTML=table(['Row','Length','Width','Yellow','Label','Use'],samples.map((r,i)=>[i+1,...r.slice(0,3),names[r[3]],j<2?'—':i<6?'Train':'Test']))
  const a=surface($('#fruitPlot'))
  samples.forEach(([x,y,z,k],i)=>a.point(x/22*a.w,a.h-y*a.h/10,a.colors[k],8,k,j>=2&&i>=6))
  if(j>=3)centers.forEach(([x,y],k)=>a.text(x/22*a.w,a.h-y*a.h/10-18,names[k],a.txt))
  a.text(a.w/2,a.h-8,'Length × width · ○ / □ held out')
  $('#centres').innerHTML=j>=3?table(['Centre','L · W · Yellow'],centers.map((v,i)=>[names[i],vec(v)])):'<small>Length on x, width on y. The model also uses the colour score.</small>'
  const q=['length','width','yellow'].map(val)
  $('#fruitResult').innerHTML=q.every(Number.isFinite)&&q[0]>=1&&q[1]>=1&&q[0]<=40&&q[1]<=40?stats([['Prediction',names[label(q)]],['Test accuracy',pct(mean(samples.slice(6).map(x=>+(label(x)===x[3]))))]])+table(['Fruit','Distance'],centers.map((c,i)=>[names[i],fmt(dist(c,q))])):'Enter both measurements.'
 }
 function stop(){clearInterval(timer);timer=null;$('#auto').innerHTML=icon('play')+'Play lesson'}
 on('prevStep',()=>{stop();j=Math.max(0,j-1);draw()});on('advance',()=>{stop();j=(j+1)%6;draw()})
 on('auto',()=>{if(timer){stop();return}if(j===5)j=0;draw();$('#auto').innerHTML=icon('pause')+'Pause';timer=setInterval(()=>{j++;draw();if(j>=5)stop()},5200)})
 on('relabel',()=>{const r=samples[+val('flip')-1];if(samples.slice(0,6).filter(v=>v[3]===r[3]).length<2)return toast('Keep one example of each class.');r[3]=1-r[3];j=5;stop();draw()})
 on('undoFruit',()=>{samples=structuredClone(orig);j=0;stop();draw()})
 for(let k of ['length','width','yellow'])on(k,draw,'input')
 draw();window.addEventListener('resize',draw);return ()=>{clearInterval(timer);window.removeEventListener('resize',draw)}
}
const concepts=[
 ['Vectors','A list of measurements for one example.','x = (length, width) = (8, 5)','knn'],
 ['Matrices','Rows are examples. Columns are features.','X = [[1, 4], [2, 3]] has shape 2 × 2','multi'],
 ['Matrix multiplication','Match each row of A with each column of B and add pairwise products.','[[1, 2]] [[3], [4]] = [[11]]','ann'],
 ['Dot product','Multiply matching entries and add.','(2, 3) · (4, 1) = 11','per'],
 ['Functions','A rule maps an input to one output.','f(x) = x², f(3) = 9','poly'],
 ['Linear equations','A slope and a starting value define a line.','y = 3x + 2, y(4) = 14','linear'],
 ['Polynomial functions','Combine powers of one input.','f(x) = 1 + x², f(2) = 5','poly'],
 ['Derivatives','The local rate of change of one quantity.','d(x²)/dx = 2x, slope at 3 = 6','gd'],
 ['Partial derivatives','Change one input and hold the others fixed.','∂(x² + 3y)/∂y = 3','gd'],
 ['Gradients','Collect all partial derivatives in a vector pointing toward steepest increase.','∇(x²+y²) at (1,2) = (2,4)','sgd'],
 ['Mean','Share a total equally among observations.','μ = Σx / n = (1+2+6)/3 = 3','kmeans'],
 ['Median','Sort the values and take the middle, averaging the middle pair if needed.','median(1, 2, 99) = 2','linear'],
 ['Variance','Population mean squared deviation from the mean.','σ² = Σ(x−μ)²/n. For [1,3] it is 1.','bayes'],
 ['Standard deviation','Take the square root of variance to recover original units.','σ = √4 = 2','knn'],
 ['Probability','A number between 0 and 1 measuring how likely an outcome is.','P(heads) = 1/2 for a fair coin','bayes'],
 ['Conditional probability','Restrict attention to cases where the condition holds.','P(A|B) = P(A∩B)/P(B) = 0.2/0.5 = 0.4','bayes'],
 ['Logarithms','Undo an exponent. Logs turn products into sums.','log₂(8) = 3, ln(1) = 0','tree'],
 ['Exponential functions','Raise a positive base to a variable power.','exp(x) = eˣ, exp(0) = 1','logistic'],
 ['Sigmoid','Squeeze a score into a number between 0 and 1.','σ(z) = 1/(1+exp(−z)), σ(0) = 0.5','logistic'],
 ['Distance metrics','Measure separation in a straight line or along axes.','For (0,0) and (3,4), L₂ = 5 and L₁ = 7.','knn'],
 ['Covariance','Measure how features move together. This example uses sample covariance.','Σ(x−x̄)(y−ȳ)/(n−1) = 2 for [1,3] and [2,4]','pca'],
 ['Eigenvectors','A nonzero direction that a matrix scales without turning away from its line.','Av = λv. diag(3,1) × [1,0]ᵀ = 3[1,0]ᵀ','pca']
]
export function math(){
 show(title('Mathematical reference','The maths behind the models','Change two vectors and inspect the arithmetic. Each topic links to a lab where it matters.')+`<section class="panel stack"><div class="four">${[2,3,4,1].map((v,i)=>num('v'+i,['a₁','a₂','b₁','b₂'][i],v)).join('')}</div><div id="answers"></div>${canvas('vectors','Vector diagram','smallplot')}<div id="working" class="math"></div></section>
 <label>Find a topic<input type="search" id="topic" placeholder="Try gradient or covariance"></label><div id="topics" class="grid"></div>`)
 function calc(){
  let v=seq(4,i=>val('v'+i)),a=v.slice(0,2),b=v.slice(2)
  if(!v.every(x=>Number.isFinite(x)&&Math.abs(x)<=1e7))return toast('Use four valid numbers.')
  const sort=v.slice().sort((a,b)=>a-b)
  $('#answers').innerHTML=stats([['Dot product',fmt(dot(a,b))],['Distance',fmt(dist(a,b))],['Manhattan',fmt(dist(a,b,'Manhattan'))],['Mean of four',fmt(mean(v))],['Median',fmt((sort[1]+sort[2])/2)],['Population σ',fmt(sd(v))]])
  $('#working').textContent='a · b = '+a[0]+' × '+b[0]+' + '+a[1]+' × '+b[1]+' = '+fmt(dot(a,b))+'\nσ(a · b) = '+fmt(sigmoid(dot(a,b)))+'\n[a, b] [a, b]ᵀ = '+JSON.stringify(mm([a,b],[[a[0],b[0]],[a[1],b[1]]]))
  let g=surface($('#vectors')),s=Math.min(g.w,g.h)*.39/Math.max(1,...v.map(Math.abs)),x=g.w/2,y=g.h/2
  g.line([[x,0],[x,g.h]],g.grid);g.line([[0,y],[g.w,y]],g.grid)
  ;[a,b].forEach(([p,q],i)=>{const z=[x+p*s,y-q*s];g.line([[x,y],z],g.colors[i],3);g.point(...z,g.colors[i],5);g.text(z[0]+9,z[1]-7,i?'b':'a',g.txt)})
 }
 function filter(){const query=val('topic').toLowerCase();$('#topics').innerHTML=concepts.filter(c=>c.join(' ').toLowerCase().includes(query)).map(([n,d,f,id])=>panel(n,'<p>'+d+'</p><div class="math">'+f+'</div><br>'+link(url(id),labs[id].name))).join('')||'<p>No matching concepts.</p>'}
 on('topic',filter,'input');for(let j=0;j<4;j++)on('v'+j,calc,'input');filter();calc()
 window.addEventListener('resize',calc);return ()=>window.removeEventListener('resize',calc)
}
