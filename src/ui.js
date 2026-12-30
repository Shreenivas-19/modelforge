export const $=(s,el=document)=>el.querySelector(s), $$=(s,el=document)=>Array.from(el.querySelectorAll(s))
export const esc=s=>String(s??'').replace(/[<>&"']/g,x=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[x]))
export const fmt=(n,d=3)=>!Number.isFinite(n)?'—':Math.abs(n)>999999||n&&Math.abs(n)<10**-d?n.toExponential(2):String(+n.toFixed(d))
export const pct=n=>Number.isFinite(n)?fmt(n*100,1)+'%':'—',vec=a=>a.map(v=>fmt(v)).join('  ·  ')
export const paths={
 home:'M3 10 12 3 21 10V21H15V14H9V21H3Z',grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',search:'M18 10a7.5 7.5 0 1 1-15 0a7.5 7.5 0 1 1 15 0 M16 16l5 5',sun:'M16.5 12a4.5 4.5 0 1 0-9 0a4.5 4.5 0 1 0 9 0 M12 1v2M12 21v2M1 12h2M21 12h2M4 4l2 2M18 18l2 2M4 20l2-2M18 6l2-2',moon:'M21 13a9 9 0 1 1-10-10a7 7 0 1 0 10 10Z',board:'M2 4h20v13H2zM12 17v5M8 22l4-5 4 5M6 12l4-4 3 3 4-4',menu:'M3 6h18M3 12h18M3 18h18',down:'m6 9 6 6 6-6',next:'m9 6 6 6-6 6',prev:'m15 6-6 6 6 6',play:'M6 4v16l14-8Z',pause:'M7 5v14M17 5v14',end:'M5 5v14l11-7ZM19 5v14',step:'M5 5v14l11-7ZM19 5v14',back:'M19 5v14L8 12ZM5 5v14',reset:'M3 12a9 9 0 1 1 3 7M3 5v7h7',close:'M6 6l12 12M18 6 6 18',full:'M4 10V4h6M14 4h6v6M20 14v6h-6M10 20H4v-6',star:'M12 2l3 6 7 1-5 5 1.2 7-6.2-3.3L5.8 21 7 14 2 9l7-1Z',data:'M4 6a8 3 0 1 0 16 0a8 3 0 1 0-16 0M4 6v12a8 3 0 1 0 16 0V6M4 12a8 3 0 1 0 16 0',arena:'M3 4h7v16H3zM14 4h7v16h-7z',book:'M12 6Q6 3 2 5v14q4-2 10 1 6-3 10-1V5Q18 3 12 6v14',adjust:'M3 7h6M13 7h8M3 17h11M18 17h3M9 5h4v4H9zM14 15h4v4h-4z',chart:'M3 3v18h18M6 16l4-6 4 3 6-8',check:'M4 13l5 5L20 6',flask:'M9 3h6M10 3v7L4 19q-1 2 2 2h12q3 0 2-2l-6-9V3M8 14h8',pulse:'M2 12h5l3-9 4 18 3-9h5',save:'M4 14v6h16v-6M12 3v12m-5-5 5 5 5-5',code:'M7 6l-6 6 6 6M17 6l6 6-6 6M14 3l-4 18',copy:'M8 8h12v13H8ZM5 16H3V3h12v2'
}
export const icon=(name,size=18)=>`<svg viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true" fill="${name==='play'?'currentColor':'none'}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`
export const button=(id,label,ic='',cls='')=>`<button type="button" id="${id}" class="${cls}">${ic?icon(ic):''}${label}</button>`
export const ib=(id,title,ic)=>`<button type="button" id="${id}" class="icon" title="${title}" aria-label="${title}">${icon(ic)}</button>`
export const link=(href,label,ic='',cls='')=>`<a class="btn ${cls}" href="${href}">${ic?icon(ic):''}${label}</a>`
export const select=(id,label,items,current)=>`<label>${label}<select id="${id}" aria-label="${esc(label||id)}">${items.map(o=>{const [v,n]=Array.isArray(o)?o:[o,o];return `<option value="${esc(v)}" ${v==current?'selected':''}>${esc(n)}</option>`}).join('')}</select></label>`
export const num=(id,label,x,min=-1e7,max=1e7,step='any')=>`<label>${esc(label)}<input id="${id}" type="number" min="${min}" max="${max}" step="${step}" value="${esc(x)}"></label>`
export const range=(id,label,x,l,h,step=1)=>`<label>${label}<output>${x}</output><input type="range" aria-label="${label}" id="${id}" value="${x}" min="${l}" max="${h}" step="${step}"></label>`
export const table=(head,rows)=>`<div class="scroll"><table><thead><tr>${head.map(c=>'<th>'+esc(c)+'</th>').join('')}</tr></thead><tbody>${rows.map(a=>'<tr>'+a.map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')}</tbody></table></div>`
export const stats=a=>'<div class="stats">'+a.map(([k,v])=>`<div><small>${esc(k)}</small><strong>${esc(v)}</strong></div>`).join('')+'</div>'
export const title=(tag,name,sub='')=>`<div class="intro"><div class="eyebrow">${tag}</div><h1>${name}</h1>${sub?'<p>'+sub+'</p>':''}</div>`
export const panel=(heading,body,cls='')=>`<section class="panel ${cls}"><h3>${heading}</h3>${body}</section>`
export function val(id){const el=$('#'+id);return el.type==='number'||el.type==='range'?el.valueAsNumber:el.value}
export function on(id,fn,event='click'){const e=$('#'+id);if(e)e['on'+event]=fn}
export const main=()=>$('#main')
let alerttimer
export function toast(str){$('#toast').textContent=str;clearTimeout(alerttimer);alerttimer=setTimeout(()=>$('#toast').textContent='',4400)}
export function modal(name,content){
 const d=$('dialog')
 d.innerHTML='<div class="row between"><h2>'+name+'</h2>'+ib('close','Close','close')+'</div>'+content
 on('close',()=>d.close());if(!d.open)d.showModal()
}
export function download(name,content){
 const url=URL.createObjectURL(new Blob([content],{type:name.endsWith('.csv')?'text/csv':'application/json'}))
 const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),3000)
}
export function upload(fn,accept='.json'){
 const file=document.createElement('input');file.type='file';file.accept=accept
 file.onchange=async()=>{try{const f=file.files[0];if(!f)return;if(f.size>1000000)throw Error('Choose a file smaller than 1 MB.');let raw=await f.text();await fn(accept==='.json'?JSON.parse(raw):raw)}catch(e){toast(e.message)}}
 file.click()
}
const fresh=()=>({done:[],recent:[],star:[],won:[],scores:{},theme:'dark',quality:'Standard',level:'Beginner',motion:false,contrast:false,safe:false})
export let state=fresh()
try{Object.assign(state,JSON.parse(localStorage.getItem('mf-v1')||'{}'))}catch{}
export function save(){try{localStorage.setItem('mf-v1',JSON.stringify(state))}catch{toast('Storage unavailable. Export to keep your progress.')}}
export function replace(data={}){state={...fresh(),...data};save()}
export function toggle(key,id){let s=new Set(state[key]);s.has(id)?s.delete(id):s.add(id);state[key]=[...s];save()}
export const reduced=()=>state.motion||matchMedia('(prefers-reduced-motion: reduce)').matches
export const palette=()=>state.safe?['#1e9df5','#f2a900','#09b982','#cb74b5','#ee7043','#ccbd42','#7e83ff','#b46319']:['#438cff','#ff9c51','#1cceac','#ba7dff','#f95e92','#45d2ed','#c9d74c','#e57861']
export function theme(){let b=document.body;b.dataset.mode=state.theme;b.classList.toggle('contrast',!!state.contrast);b.classList.toggle('still',reduced())}
export function fullscreen(el=document.documentElement){if(document.fullscreenElement)document.exitFullscreen();else if(el.requestFullscreen)el.requestFullscreen().catch(()=>toast('Fullscreen is unavailable in this browser.'));else toast('Use your browser’s fullscreen menu.')}
export function worker(jobs,success,fail,progress=()=>{}){
 const w=new Worker(new URL('./worker.js',import.meta.url),{type:'module'})
 let live=true
 const stop=()=>{live=false;clearTimeout(timeout);w.terminate()}
 function error(s){if(live){stop();fail(s)}}
 const timeout=setTimeout(()=>error('Training exceeded 45 seconds. Try fewer rows or epochs.'),45000)
 w.onerror=e=>error(e.message||'Could not load the calculation worker. Serve the project over HTTP or HTTPS.')
 w.onmessage=({data})=>{if(!live)return;if(data.error)error(data.error);else if(data.results){stop();success(data.results)}else progress(data)}
 w.postMessage(jobs);return stop
}
