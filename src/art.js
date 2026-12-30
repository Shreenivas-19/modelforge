import {seq,rng,clamp,mean,sq} from './base.js'
import {state,reduced,$,on,icon} from './ui.js'
import {accents,labs} from './catalog.js'
const rand=rng(734),stars=seq(285,()=>[rand()*820,rand()*442,rand()]),samples=seq(66,i=>[rand.normal(),rand.normal(),i%3])
const shade=['#4b94ff','#a67aff','#3ce1cd']
function network(nodes,edge,point){
 const layers=nodes.map((n,j)=>seq(n,i=>[52+176*j/(nodes.length-1),75+(i-(n-1)*.5)*22]))
 layers.slice(1).forEach((layer,j)=>layer.forEach(v=>layers[j].forEach(u=>edge(...u,...v,j))))
 layers.forEach((layer,j)=>layer.forEach(v=>point(...v,j)))
}
export function thumbnail(id){
 const a=accents[labs[id].cat],r=rng(469),fx='url(#'+id+'grad)'
 let g=''
 const path=(d,c=a,w=1.7,o=1,fill='none')=>g+=`<path d="${d}" stroke="${c}" fill="${fill}" stroke-width="${w}" opacity="${o}" stroke-linejoin="round"/>`
 const line=(x,y,u,v,c,w,o)=>path(`M${x} ${y}L${u} ${v}`,c,w,o)
 const point=(x,y,c=a,s=3)=>g+=`<circle cx="${x}" cy="${y}" r="${s+3}" fill="${c}" opacity=".11"/><circle cx="${x}" cy="${y}" r="${s}" fill="${c}"/>`
 for(let i=-7;i<=7;i++)line(140+i*18,9,140+i*18,141,a,.7,.15)
 for(let i=0;i<7;i++)line(10,21+i*18,270,21+i*18,a,.7,.15)
 const group=(x,y,c,s=1)=>{for(let i=0;i<17;i++)point(x+clamp(r.normal(),-2,2)*16*s,y+clamp(r.normal(),-2,2)*12*s,c,2.8)}
 if(['linear','multi','poly','logistic','pca'].includes(id)){
  const f=x=>id==='poly'?35+75*sq((x-140)/104):id==='logistic'?120-89/(1+Math.exp(-(x-140)/17)):120-(x-30)*.42
  let d='M'+seq(211,i=>[i+35,f(i+35)].join(',')).join('L')
  path(d+'L245 137H35Z','none',0,.6,fx)
  for(let i=0;i<29;i++){let x=35+r()*210;point(x,f(x)+clamp(r.normal(),-1.8,1.8)*13,i%2?a:'#62d3fc',2.7)}
  path(d,a,7,.17);path(d,id==='poly'?a:'#71dfff',2.6)
  if(id==='multi')path('M31 120L231 32L257 57L58 139Z',a,1,.65,a)
  if(id==='pca')line(115,25,164,129,'#3dcfc3',2)
 }else if(id==='tree'||id==='forest'){
  function branch(x,y,w,t){if(t)for(let dir of [-1,1]){line(x,y,x+w*dir,y+32,a,1.5,.78);branch(x+w*dir,y+32,w/2,t-1)}
   point(x,y,t?a:x%3?'#43d8c6':'#feaa65',t?6.5:4)}
  if(id==='tree')branch(140,27,59,3);else [60,140,220].forEach((x,i)=>branch(x,i===1?24:47,20,2))
 }else if(labs[id].cat===3||id==='q'){
  network(id==='per'?[4,1,1]:[3,5,5,2],(x,y,u,v)=>line(x,y,u,v,a,1,.42),(x,y,j)=>point(x,y,j%2?a:'#68a5ff',5))
 }else if(labs[id].cat===4){
  for(let i=0;i<10;i++)g+=`<ellipse cx="140" cy="75" rx="${10+i*11}" ry="${5+5*i}" transform="rotate(-13 140 75)" stroke="${a}" stroke-width="1.2" opacity=".5" fill="none"/>`
  path('M48 75L69 112L88 66L102 93L127 68L140 75','#ffb950',2.5)
  point(140,75,'#fff',4)
 }else if(['knn','svm','bayes'].includes(id)){
  group(80,85,'#5dabff',1.5);group(198,54,'#ff9e52',1.5)
  if(id==='svm'){for(let i of [-16,0,16])line(109+i,18,170+i,132,a,i?1:3)}
  else{g+='<circle cx="136" cy="75" r="42" fill="#609eff16" stroke="#62aeff" stroke-dasharray="4 4"/>';point(136,75,'#37e1cc',5)}
 }else{
  ;[[72,91],[142,46],[211,97]].forEach(([x,y],j)=>{group(x,y,shade[j]);path(`M${x-6} ${y}h12m-6 -6v12`,'white',2.8)})
 }
 return `<div class="tile-art"><svg viewBox="0 0 280 150" aria-hidden="true"><defs><linearGradient id="${id}grad" x2="0" y2="1"><stop stop-color="${a}" stop-opacity=".48"/><stop offset="1" stop-color="${a}" stop-opacity="0"/></linearGradient></defs>${g}</svg></div>`
}
export function animate(){
 const canvas=$('#scene canvas'),ctx=canvas.getContext('2d')
 let scene=0,t=0,run=!reduced(),last=0,raf,visible=true
 const names=['Loss landscape','Decision boundary','Cluster assignment','Regression line','Signal flow','Training loss']
 function paint(){
  const w=canvas.clientWidth,h=canvas.clientHeight,res=state.quality==='Low'?1:Math.min(devicePixelRatio,2)
  if(!w||!h)return
  if(canvas.width!==Math.round(w*res)||canvas.height!==Math.round(h*res)){canvas.width=w*res;canvas.height=h*res}
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height)
  const s=Math.min(w/790,h/448)*res
  ctx.setTransform(s,0,0,s,w*res/2,h*res/2-8*s)
  const line=(pts,c,b=1)=>{ctx.beginPath();for(const [x,y] of pts)ctx.lineTo(x,y);ctx.lineWidth=b;ctx.strokeStyle=c;ctx.stroke()}
  const dot=(x,y,r,c)=>{ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fillStyle=c;ctx.fill()}
  const glow=(x,y,r,col)=>{let a=ctx.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,col);a.addColorStop(1,col.slice(0,7)+'00');dot(x,y,r,a)}
  const day=state.theme==='light',phase=(t%9)/9
  for(let [x,y,b] of stars)dot(x-410,y-221,.42+b*.76,'rgba(90,161,255,'+(.13+b*.56)+')')
  if(scene===0){
   ctx.translate(6,9);ctx.scale(.94,.80)
   const height=(x,z)=> 1.19*Math.exp(-((x-.37)**2*6+(z+.27)**2*4))+.58*Math.exp(-((x+.61)**2*9+(z+.47)**2*8))-.48*Math.exp(-((x+.05)**2*10+(z-.15)**2*7))+.37*Math.sin(3.5*x-1.7*z+.24*Math.sin(t*.5))+.17*Math.cos(z*6+x*3+t*.35)
   const proj=(x,z,a=height(x,z))=>[x*269+z*119,33+z*86-x*42-a*135]
   const grad=ctx.createLinearGradient(-300,0,285,0)
   ;['#17ccea','#52e6ff','#307fff','#7158ff','#b263fd'].forEach((v,i)=>grad.addColorStop(i/4,v))
   glow(-155,5,193,'#047aff36');glow(107,-70,211,'#7345ee42')
   for(let i=-10;i<=10;i++){
    let x=i/10
    line([proj(x,-1,-.55),proj(x,1,-.55)],'#5784d430',.8)
    line([proj(-1,x,-.55),proj(1,x,-.55)],'#5784d430',.8)
   }
   const n=state.quality==='Low'?32:state.quality==='High'?80:54
   const mesh=seq(n+1,i=>seq(n+1,j=>proj(2*j/n-1,2*i/n-1)))
   for(let i=0;i<=n;i++){
    const p=mesh[i]
    if(i){ctx.beginPath();for(const [x,y] of [...mesh[i-1],...p.slice().reverse()])ctx.lineTo(x,y);ctx.fillStyle=day?'#82a8ed11':'#0a183648';ctx.fill()}
    ctx.globalAlpha=i%5?.52:.94;line(p,grad,i%5?.72:1.1)
    ctx.globalAlpha=1
    p.forEach(([x,y],j)=>{
     if(i&&j%2===0){ctx.globalAlpha=.42;line([mesh[i-1][j],p[j]],grad,.63);ctx.globalAlpha=1}
     if((i+j)%2===0)dot(x,y,(i*37+j*13)%17===0?1.9:.94,grad)
    })
   }
   ;[[-.73,-.36],[-.23,.38],[.32,-.26],[.6,.56],[.08,.85],[-.6,.46],[.71,-.63]].forEach(([x,z],i)=>{
    const [a,b]=proj(x,z),c=i%2?'#24e7ff':'#a490ff'
    ctx.setLineDash([3,4]);line([[a,b],[a,b-39-18*(i%3)]],c+'99');ctx.setLineDash([])
    dot(a,b-39-18*(i%3),2.2,c);glow(a,b,18,c+'ac');dot(a,b,4.4,c);dot(a,b,2.6,'#ffffff')
   })
   const p=proj(.55*Math.cos(.43*t),.46*Math.sin(.43*t))
   glow(...p,28,'#8cf8ffef');dot(...p,5,'white')
  }else{
   for(let i=-8;i<=8;i++)line([[i*36,-164],[i*36,164]],'#678bde38')
   for(let i=-4;i<=4;i++)line([[-298,i*36],[298,i*36]],'#678bde38')
   if(scene===4){
    ctx.save();ctx.scale(2.6,2.6);ctx.translate(-140,-75)
    network([4,6,5,2],(x,y,u,v,j)=>{line([[x,y],[u,v]],'#519eff88',.45);let a=phase*3-j;if(a>0&&a<1)dot(x+(u-x)*a,y+(v-y)*a,1.35,'white')},(x,y,j)=>{glow(x,y,10,'#509fff7b');dot(x,y,4,shade[j%3])})
    ctx.restore()
   }else if(scene===1||scene===2){
    const f=1-Math.exp(-phase*6)
    for(let [x,y,k] of samples){
     if(scene===1)k=k%2
     const j=scene===1?1:f
     dot(x*45+[-140,140,0][k]*j,y*43+[57,20,-95][k]*j,4,shade[k])
    }
    if(scene===1)line([[-200+250*f,-160],[130-150*f,152]],'#49e2ea',3)
   }else{
    let slope=-.6,loss=[],pts=samples.map(([x,y])=>[x*.45,x*.2+y*.09])
    for(let i=0;i<48;i++){loss.push(mean(pts.map(([x,y])=>sq(y-x*slope))));if(i<phase*48||scene===5)slope-=.38*mean(pts.map(([x,y])=>2*x*(x*slope-y)))}
    if(scene===5)line(loss.slice(0,Math.max(2,Math.floor(phase*48))).map((v,i)=>[-256+i*11,120-240*v/loss[0]]),'#4ee2c1',3)
    else{for(let [x,y] of pts)dot(x*205,-y*245,4,'#629dff');line([[-260,310*slope],[260,-310*slope]],'#55e4f5',3)}
   }
  }
 }
 function change(dir){scene=(scene+dir+6)%6;t=run?0:5;$('#sceneLabel').textContent=names[scene];paint()}
 function frame(now){if(run&&visible&&now-last>55){t+=Math.min((now-last)/1000,.08);last=now;paint()}raf=requestAnimationFrame(frame)}
 on('sceneNext',()=>change(1));on('scenePrev',()=>change(-1))
 on('scenePlay',()=>{run=!run;$('#scenePlay').innerHTML=icon(run?'pause':'play')})
 const ob=new ResizeObserver(paint);ob.observe(canvas)
 const io=new IntersectionObserver(([a])=>visible=a.isIntersecting);io.observe(canvas)
 change(0);raf=requestAnimationFrame(frame)
 return ()=>{ob.disconnect();io.disconnect();cancelAnimationFrame(raf)}
}
