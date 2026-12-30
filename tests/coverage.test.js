import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {list,options,defaults} from '../src/catalog.js'
import {dataset,validate} from '../src/data.js'
import {notes} from '../src/lessons.js'
import {script} from '../src/python.js'
import {fit,predict} from '../src/engine.js'
import {extra,report,dashboard} from '../src/inspect.js'
import {transform,center,seq} from '../src/base.js'
test('all laboratory routes and lesson material',()=>{
 assert.equal(list.length,21)
 assert.equal(new Set(list.map(a=>a.slug)).size,list.length)
 for(const a of list){
  assert.equal(notes[a.id].length,9)
  assert.ok(script(a.id).includes('print('))
  assert.ok(!script(a.id).includes('undefined'))
 }
})
test('reject unreasonable inputs and dangerous loss growth',()=>{
 assert.throws(()=>fit('linear',{rate:0}))
 assert.throws(()=>fit('cnn',{epochs:9999}))
 assert.throws(()=>fit('q',{board:[]}))
 assert.throws(()=>fit('poly',{degree:100}))
 assert.throws(()=>fit('tree',{data:{}}))
 assert.ok(fit('linear',{scale:'None',rate:2}).warning)
})
test('precomputed chart and inspector summaries across model types',()=>{
 for(const a of list){
  let r=fit(a.id,a.id==='cnn'||a.id==='rnn'?{epochs:2}:{}),o={query:r.d?center(r.d.x):null}
  for(let j of [0,Math.floor(r.frames.length/2),r.frames.length-1]){
   const f=r.frames[j],html=dashboard(r,f)+extra(r,f,o).html+report(r,f).html
   assert.doesNotMatch(html,/\bNaN\b|\bInfinity\b/,a.name)
  }
 }
})
test('fair splits, transformed values and predictions on one shared classification task',()=>{
 const data=dataset('mix',36,.13,57)
 const jobs=['tree','knn','svm','forest','ann','logistic','bayes'].map(id=>fit(id,{data,seed:18,epochs:3}))
 for(let job of jobs){
  assert.deepEqual(job.te,jobs[0].te);assert.deepEqual(job.tr,jobs[0].tr);assert.deepEqual(job.scale,jobs[0].scale)
  const f=job.frames.at(-1),hits=job.te.filter(i=>predict(f.model,transform(data.x[i],job.scale)).v===data.y[i]).length
  assert.equal(f.test.accuracy,hits/job.te.length)
 }
})
test('all built-in dataset choices train with bounded example inputs',()=>{
 let count=0
 for(let a of list.filter(a=>a.key))for(let key of options(a.id)){
  let r=fit(a.id,{key,n:40,epochs:3})
  assert.ok(r.frames.length,a.id+' '+key)
  assert.ok(r.d.x.length)
  count++
 }
 console.log('Dataset and model pairings exercised:',count)
})
test('each repetition and optimizer mode',()=>{
 for(let sequence of ['Counting','Alternating','Remember first','Symbols'])assert.ok(Number.isFinite(fit('rnn',{epochs:2,sequence}).frames.at(-1).test.loss))
 for(let id of ['gd','sgd','adam'])for(let surface of ['Bowl','Valley','Plateau','Ripples']){
  const r=fit(id,{surface,epochs:4,rate:.05})
  for(let p of r.frames.at(-1).model.points)assert.ok(p.updates>=4)
 }
})
test('non-default ANN layer sizes and multiclass output',()=>{
 for(let activation of ['Tanh','ReLU','Sigmoid']){
  let r=fit('ann',{key:'triad',activation,h1:7,h2:4,h3:3,epochs:3})
  assert.deepEqual(r.widths,[2,7,4,3,3])
  assert.equal(r.frames.at(-1).test.matrix.length,3)
 }
})
test('local source tree and service worker resolve at a repository subpath without a network',async()=>{
 const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8')
 const scope='https://example.test/modelforge/',events={},saved=new Map(),removed=[]
 const self={registration:{scope},addEventListener:(name,handler)=>events[name]=handler,clients:{claim:async()=>{}}}
 const cache={addAll:async reqs=>reqs.forEach(req=>{assert.ok(req.url.startsWith(scope));saved.set(req.url,readFileSync(new URL('../'+req.url.slice(scope.length),import.meta.url)))}),match:async url=>saved.get(url)}
 const caches={open:async()=>cache,keys:async()=>['unrelated','modelforge:'+scope+':old'],delete:async k=>removed.push(k)}
 runInNewContext(read('sw.js'),{self,caches,URL,Request,fetch(){throw Error('Network disabled')}})
 let job
 const event={waitUntil:p=>job=p}
 events.install(event);await job
 events.activate(event);await job
 assert.deepEqual(removed,['modelforge:'+scope+':old'])
 const files=['','index.html','manifest.json',...['assets','src'].flatMap(dir=>readdirSync(new URL('../'+dir,import.meta.url)).map(f=>dir+'/'+f))]
 for(let file of files){
  job=null
  events.fetch({request:new Request(scope+file),respondWith:p=>job=p})
  assert.ok((await job)?.length,file)
 }
 assert.match(read('index.html'),/src="\.\/src\/app.js"/)
 assert.doesNotMatch(read('index.html'),/(?:src|href)="(?:\/|https?:)/)
 for(const name of readdirSync(new URL('../src/',import.meta.url))){
  const src=read('src/'+name)
  for(const [,imported] of src.matchAll(/(?:from |import\()['"](\.\/[^'"]+\.js)['"]/g))assert.ok(saved.has(new URL(imported,scope+'src/'+name).href),imported)
 }
})

