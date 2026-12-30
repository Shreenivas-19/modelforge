import {$,$$,main,icon,button,link,ib,on,modal,toast,title,panel,state,save,reduced,theme} from './ui.js'
import {list,labs,url,accents,categories} from './catalog.js'
import {animate,thumbnail} from './art.js'
const pages={home:'Home',algorithms:'Algorithms',fundamentals:'ML Fundamentals',studio:'Dataset Studio',preprocess:'Data Preprocessing',evaluation:'Model Evaluation',fit:'Overfitting & Underfitting',arena:'Algorithm Arena',challenges:'Experiment Challenges',classroom:'Classroom Mode',math:'Mathematical Reference',progress:'Learning Progress',settings:'Settings'}
let dispose,version=0
const router=()=>location.hash.slice(1).split('/')
export function refresh(){route()}
const logo='<a class="logo" href="#home"><img src="./assets/mark.svg" alt=""><span>MODEL<span>FORGE</span></span></a>'
function nav(){
 const [key]=router(),active=key||'home'
 $('#header').innerHTML=`<div class="wrap">${logo}
 <nav aria-label="Main">${[['home','Home'],['algorithms','Algorithms'],['studio','Dataset Studio'],['arena','Arena']].map(([k,n])=>`<a href="#${k}" class="${active===k||active==='lab'&&k==='algorithms'?'on':''}">${n}</a>`).join('')}
 ${button('learn','Learn '+icon('down',15))}</nav>
 <div class="tools">${ib('search','Search · Ctrl K','search')}${ib('theme','Switch colour theme',state.theme==='dark'?'sun':'moon')}<a class="btn" href="#classroom" aria-label="Classroom" id="classlink">${icon('board')}<span>Classroom</span></a>${ib('menu','Open navigation','menu')}</div></div>`
 $('footer').innerHTML=`<div class="wrap row between"><span>MODELFORGE · Shreenivas Honnalli</span><div class="row"><span id="status"></span><a href="#progress">My progress</a><a href="#settings">Settings</a></div></div>`
 on('learn',()=>search('Learn'));on('menu',()=>search('Navigation'));on('search',()=>search())
 on('theme',()=>{state.theme=state.theme==='dark'?'light':'dark';save();theme();$('#theme').innerHTML=icon(state.theme==='dark'?'sun':'moon');window.dispatchEvent(new Event('resize'))})
 status()
}
function search(heading='Search MODELFORGE'){
 modal(heading,'<input id="find" type="search" placeholder="Search algorithms, tools and lessons…" aria-label="Search"><div id="hits"></div>')
 const first=heading==='Learn'?['fundamentals','preprocess','evaluation','fit','challenges','math','progress','settings']:Object.keys(pages)
 const links=[...first.map(k=>['#'+k,pages[k],'Workspace']),...list.map(a=>[url(a.id),a.name,categories[a.cat]+' '+a.id.toUpperCase()])]
 function render(){
  let s=$('#find').value.toLowerCase()
  $('#hits').innerHTML=links.filter(a=>a.join(' ').toLowerCase().includes(s)).map(([h,n,t])=>`<a href="${h}" class="option">${n}<small>${t}</small></a>`).join('')||'<p>No match. Try “tree”.</p>'
 }
 render();on('find',render,'input');on('find',e=>{if(e.key==='Enter')$('#hits a')?.click()},'keydown');$('#find').focus()
}
document.addEventListener('click',e=>{if(e.target.closest('dialog a'))$('dialog').close()})
document.addEventListener('input',e=>{if(e.target.type==='range'&&e.target.previousElementSibling?.tagName==='OUTPUT')e.target.previousElementSibling.value=e.target.value})
document.addEventListener('keydown',e=>{
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();search()}
})
function tiles(ids){
 return ids.map(id=>{const a=labs[id];return `<a class="tile" style="--accent:${accents[a.cat]}" href="${url(id)}">${thumbnail(id)}<div class="tag">${categories[a.cat]}</div><h3>${a.name}${state.done.includes(id)?icon('check'):''}</h3><p>${a.idea}</p></a>`}).join('')
}
function catalog(home,filter){
 let all=list.map(a=>a.id)
 const featured=['linear','kmeans','tree','ann','knn','q','gd','svm']
 function draw(cat){
  const ids=cat<0?home?featured.slice(0,4):all:all.filter(id=>labs[id].cat===cat)
  $('#catalog').innerHTML=`<div class="chips">${[home?'Featured':'All labs',...categories].map((s,i)=>`<button data-cat="${i-1}" class="${cat===i-1?'active':''}">${i?'<i class="dot" style="--accent:'+accents[i-1]+'"></i>':''}${s}</button>`).join('')}</div><div class="tiles">${tiles(ids)}</div>`
  $$('[data-cat]').forEach(el=>el.onclick=()=>draw(+el.dataset.cat))
 }
 draw(filter??-1)
}
async function home(context){
 const {challenges}=await import('./challenges.js');if(!context.live())return
 const next=['linear','knn','tree','logistic','kmeans',...list.map(a=>a.id)].find(id=>!state.done.includes(id))
 main().innerHTML=`<div class="hero"><div class="wrap">
 <div class="hero-copy"><div class="eyebrow">${icon('pulse',22)} Interactive machine learning laboratory</div>
 <h1>MODEL<span>FORGE</span></h1><div class="slogan">Explore Data. Train Models.<br><span>Understand Intelligence.</span></div>
 <div class="row">${link('#fundamentals','Start Learning','play','primary big')}${link('#algorithms','Explore Algorithms','grid','big')}</div></div>
 <div id="scene"><canvas role="img" aria-label="Illustrations of machine learning concepts. Use the next scene control to change the visualization."></canvas></div>
 <div class="scene-controls">${ib('scenePlay','Pause or play illustration',reduced()?'play':'pause')}${ib('scenePrev','Previous illustration','prev')}<span id="sceneLabel"></span>${ib('sceneNext','Next illustration','next')}</div>
 </div></div>
 <div class="wrap stack">
 <section class="section"><div class="row between"><h2>Algorithm labs</h2><a href="#algorithms">View all ${list.length} labs</a></div><div id="catalog"></div></section>
 <section class="section three">
 ${panel('Dataset Studio','<p>Draw a dataset, clean a local CSV or start with study hours and exam marks.</p>'+link('#studio','Open ML Playground','data'))}
 ${panel('Algorithm Arena','<p>Give different models the same data. Compare their predictions on unseen rows.</p>'+link('#arena','Compare Models','arena'))}
 ${panel('Classroom Mode','<p>Present one calculation at a time with larger diagrams and slower playback.</p>'+link('#classroom','Classroom Mode','board'))}
 </section>
 <section class="section two">
 ${panel('Your learning path',`<p>${state.done.length} of ${list.length} labs complete. Begin with a prediction, then try classification and clustering.</p><progress value="${state.done.length}" max="${list.length}"></progress><br><div class="row">${next?link(url(next),labs[next].name,'play','primary'):''}${link('#progress','My progress')}</div>${state.recent.length?'<hr>Recently visited'+state.recent.slice(0,3).map(id=>'<a class="option" href="'+url(id)+'">'+labs[id].name+'</a>').join(''):''}`)}
 ${panel('Featured experiments',challenges.slice(0,3).map((a,i)=>`<a class="option" href="#challenge/${i}">${a.title}</a>`).join('')+'<br><a href="#challenges">Explore all '+challenges.length+' challenges</a>')}
 </section><section class="section"><h3>About MODELFORGE</h3><p>Created by Shreenivas Honnalli for students learning how machines make predictions. Every model runs on your device. Practice with synthetic examples or use your own data. Your files stay in this browser.</p></section></div>`
 catalog(true);return animate()
}
let classroom=false
async function route(){
 const rev=++version;dispose?.();dispose=null;main().removeAttribute('data-route')
 const [page,arg]=router(),key=page||'home'
 $('dialog').close();window.scrollTo(0,0)
 if(key==='classroom')classroom=true
 else if(!['lab','fit','evaluation','algorithms'].includes(key))classroom=false
 document.body.classList.toggle('classroom',classroom)
 const stopClass=()=>{classroom=false;if(key==='classroom')location.hash='#home';else route()}
 theme();nav()
 if(classroom){$('.tools').insertAdjacentHTML('afterbegin',button('exitClass','Exit class'));on('exitClass',stopClass)}
 const lab=list.find(a=>a.slug===arg||a.id===arg)
 document.title=(lab?.name||pages[key]||'Experiment')+' · MODELFORGE'
 const context={classroom,refresh,live:()=>version===rev}
 const screen=html=>main().innerHTML='<div class="wrap">'+html+'</div>'
 try{
  if(key==='home'){const off=await home(context);if(context.live())dispose=off;return}
  if(key==='algorithms'){screen(title('Laboratory catalogue','Explore algorithms','Pick a model to change its data, train it and inspect the result.')+'<div id="catalog"></div>');catalog(false);return}
  let run
  if(key==='lab'||key==='challenge')run=(await import('./lab.js')).lab
  else if(key==='studio'||key==='preprocess')run=(await import('./studio.js')).studio
  else if(['arena','fit','evaluation'].includes(key))run=(await import('./evaluate.js'))[key]
  else if(Object.hasOwn(pages,key))run=(await import('./learn.js'))[key]
  if(!context.live())return
  if(!run||key==='lab'&&!lab){screen(title('Navigation','Unknown page')+link('#home','Return home'));return}
  dispose=run(key==='lab'?lab.id:arg,context)
 }catch(e){console.error(e);screen(title('Unable to open this page','Please reload this page','Check the network on first use.')+link('#home','Home'))}finally{if(context.live())main().dataset.route=location.hash||'#home'}
}
let cached=false
function status(){if($('#status'))$('#status').textContent=!navigator.onLine?'Offline':cached?'Offline ready':'Online'}
window.addEventListener('offline',status);window.addEventListener('online',status)
if('serviceWorker' in navigator){
 navigator.serviceWorker.register('./sw.js').then(reg=>{
  function offer(){if(!reg.waiting)return;modal('Update available','<p>Export any work you want to keep before reloading.</p>'+button('upgrade','Update and reload'));on('upgrade',()=>{navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload(),{once:true});reg.waiting?.postMessage('activate')})}
  if(reg.waiting)offer();reg.onupdatefound=()=>{const w=reg.installing;w.onstatechange=()=>{if(w.state==='installed'&&navigator.serviceWorker.controller)setTimeout(offer,100)}}
  navigator.serviceWorker.ready.then(()=>{cached=true;status()})
 }).catch(()=>toast('Offline caching unavailable. You can continue online.'))
}
window.addEventListener('hashchange',route);route()
