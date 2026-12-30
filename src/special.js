import {seq,dot,clamp} from './base.js'
import {moves} from './agents.js'
import {kernels,picture,patterns,conv,cnnForward,patch,recurrent} from './deep.js'
import {$,$$,button,select,range,num,on,val,fmt,pct,stats,vec,table,esc,toast,ib} from './ui.js'
import {canvas,surface} from './plot.js'
function heat(values,n){
 const max=Math.max(...values.map(Math.abs),1e-9)
 return '<div class="pixels" style="grid-template-columns:repeat('+n+',1fr)">'+values.map(x=>'<span title="'+fmt(x)+'" style="background:color-mix(in srgb,'+(x>=0?'#1867e2':'#cb5823')+' '+Math.round(90*Math.abs(x)/max)+'%,#0f1a2a)">'+fmt(x,1)+'</span>').join('')+'</div>'
}
export function imagePanel(r,m,o){
 o.pix??=picture('Vertical');o.kernel??=kernels.Vertical.slice();o.offset??=0
 return `<div class="two"><div class="stack">${select('pattern','Draw or load a pattern',[...Object.keys(patterns),'Clear'],o.pattern||'Vertical')}<div class="pixels" id="draw" style="grid-template-columns:repeat(8,1fr)"></div>${range('ink','Brush intensity',o.ink??1,0,1,.1)}
 ${select('kernel','Manual filter',[...Object.keys(kernels),'Custom'],o.filter||'Vertical')}<div class="three" id="kernelValues" style="grid-template-columns:repeat(3,minmax(0,1fr));gap:4px">${o.kernel.map((v,i)=>num('wt'+i,'K'+(i+1),v,-20,20)).join('')}</div></div>
 <div class="stack"><h4>Sliding window · valid</h4><div class="row">${ib('slidePrev','Previous window','prev')}${ib('slidePlay','Slide or stop filter','play')}${ib('slideNext','Next window','next')}<span id="patchIndex"></span></div><div id="manual"></div></div></div>
 <div id="learned"></div>`
}
export function bindImage(r,m,o){
 const draw=$('#draw')
 function show(){
  const active=patch(seq(64),o.offset)
  draw.innerHTML=o.pix.map((v,i)=>`<button aria-label="Pixel ${i+1}, intensity ${v}" data-pixel="${i}" class="${active.includes(i)?'hot':''}" style="background:rgb(${[v,v,v].map(q=>Math.floor(q*255))})"></button>`).join('')
  const t=conv(o.pix,o.kernel,r.c.pool),j=o.offset,x=patch(o.pix,j)
  $('#patchIndex').textContent=(j+1)+' / 36'
  $('#manual').innerHTML='<p class="math">'+x.map((v,i)=>fmt(v)+'×'+fmt(o.kernel[i])).join(' + ')+' = '+fmt(t.z[j])+'</p><h4>Feature map</h4>'+heat(t.z,6)+'<h4>ReLU and '+r.c.pool.toLowerCase()+' pooling</h4>'+heat(t.f,3)+'<p>Flatten · '+vec(t.f)+'</p>'
  const q=cnnForward(m,o.pix)
  $('#learned').innerHTML='<h3>Trained filter bank · stroke classifier</h3><p>The manual window above is independent of the three learned filters. Only horizontal and vertical strokes are training classes.</p>'+stats([['Horizontal',pct(1-q.p)],['Vertical',pct(q.p)],['Output',q.p>=.5?'Vertical':'Horizontal']])+'<details><summary>Inspect learned filters and dense layer</summary><div class="three">'+m.filters.map(v=>heat(v,3)).join('')+'</div><div class="math">27 pooled values = '+vec(q.features)+'<br>Dense weights with bias = '+vec(m.dense)+'<br>Weighted sum = '+fmt(dot(m.dense,[1,...q.features]))+'</div></details>'
 }
 function ink(i){if(i!=null){o.pix[i]=o.pix[i]===o.ink?0:o.ink??1;show()}}
 o.ink??=1
 draw.onpointerdown=e=>{if(e.target.dataset.pixel!=null){draw.setPointerCapture(e.pointerId);ink(e.target.dataset.pixel)}}
 draw.onpointermove=e=>{if(!draw.hasPointerCapture(e.pointerId))return;let i=document.elementFromPoint(e.clientX,e.clientY)?.dataset.pixel;if(i!=null&&o.pix[i]!==o.ink){o.pix[i]=o.ink;show()}}
 draw.onclick=e=>{if(e.detail===0)ink(e.target.dataset.pixel)}
 on('ink',()=>o.ink=val('ink'),'input')
 on('pattern',()=>{o.pattern=val('pattern');o.pix=o.pattern==='Clear'?seq(64,()=>0):picture(o.pattern);show()},'change')
 on('kernel',()=>{o.filter=val('kernel');if(kernels[o.filter])o.kernel=kernels[o.filter].slice();o.kernel.forEach((v,i)=>$('#wt'+i).value=v);show()},'change')
 o.kernel.forEach((v,i)=>on('wt'+i,()=>{const n=val('wt'+i);if(!Number.isFinite(n)||Math.abs(n)>20){$('#wt'+i).value=o.kernel[i];toast('Use a kernel entry from −20 to 20.');return}o.kernel[i]=n;$('#kernel').value=o.filter='Custom';show()},'change'))
 function advance(d){o.offset=(o.offset+d+36)%36;show()}
 on('slidePrev',()=>advance(-1));on('slideNext',()=>advance(1))
 let timer
 on('slidePlay',()=>{if(timer){clearInterval(timer);timer=null}else timer=setInterval(()=>advance(1),380)})
 show();return ()=>clearInterval(timer)
}
export function gridPanel(r,m,o){
 return select('brush','Click a cell to place',['Wall','Empty','Goal','Start','Penalty','Bonus'],o.brush)+`<div class="cells" style="grid-template-columns:repeat(${r.c.size},1fr)">${r.board.map((v,i)=>{
  const q=m.Q[i],letter={Goal:'G',Start:'S',Wall:'■',Penalty:'−',Bonus:'+',Empty:''}[v]
  return `<button class="${v==='Wall'?'wall':''} ${m.policy.includes(i)?'policy':''} ${m.pos===i?'agent':''}" data-cell="${i}" aria-label="Cell ${i+1}, ${v}" title="${vec(q)}">${m.pos===i?'●':letter||'·'}<small>${v==='Wall'||v==='Goal'?'':q.some(x=>x)?moves[q.indexOf(Math.max(...q))]:'?'}</small></button>`
 }).join('')}</div><small>● Agent · S Start · G Goal · ■ Wall · + Bonus · − Penalty · Outlined cells show the greedy path.</small>`
}
export function seqPanel(r,m,o){
 if(o.sequence?.length!==r.c.length)o.sequence=r.examples[0].x.slice()
 return '<label>Input sequence · comma separated<input id="seq" value="'+o.sequence.join(', ')+'"></label><div class="row">'+button('estimate','Predict next','play','primary')+button('other','Next test example')+'</div><div id="seqResult"></div>'+canvas('signals','Unfolded recurrent hidden states','smallplot')+'<div id="seqValues"></div>'
}
export function bindSequence(r,m,o){
 function show(){
  const data=recurrent(m,o.sequence),a=surface($('#signals')),n=o.sequence.length,k=m.w.length
  const y=i=>30+(i+.5)*(a.h-60)/k
  for(let j=0;j<n;j++){
   let x=(j+.5)*a.w/n
   for(let i=0;i<k;i++){
    const v=data.h[j+1][i]
    if(j>0)a.line([[x-a.w/n,y(i)],[x,y(i)]],a.mut)
    a.point(x,y(i),a.colors[v>=0?0:1],Math.min(a.w/n*.4,4+Math.abs(v)*6))
   }
   if(n<9||a.w>520){a.text(x,17,fmt(o.sequence[j],1));a.text(x,a.h-10,fmt(data.o[j],1))}
  }
  const test=r.examples.find(s=>s.x.every((v,i)=>v===o.sequence[i]))
  $('#seqResult').innerHTML=stats([['Next value',fmt(data.p)],['Target',fmt(test?.y)],...(r.c.sequence==='Symbols'?[['Nearest symbol',['A','B','C'][clamp(Math.round(data.p)+1,0,2)]]]:[])])
  $('#seqValues').innerHTML='<p>Each column is a time step. Blue states are positive and orange states are negative. Only the final output contributes to training. Symbols A, B and C use −1, 0 and 1.</p>'+table(['Time','Input','Hidden state','Readout'],o.sequence.map((v,i)=>[i+1,fmt(v),vec(data.h[i+1]),fmt(data.o[i])]))
 }
 on('estimate',()=>{const s=val('seq').split(',');if(s.length!==r.c.length||s.some(v=>!v.trim()||!Number.isFinite(+v)||Math.abs(+v)>1000))return toast('Enter '+r.c.length+' bounded numbers.');o.sequence=s.map(Number);show()})
 on('other',()=>{o.which=((o.which||0)+1)%r.examples.length;o.sequence=r.examples[o.which].x.slice();$('#seq').value=o.sequence.join(', ');show()});show()
}
