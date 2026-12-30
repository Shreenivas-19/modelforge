import {fit} from './engine.js'
self.onmessage=({data})=>{
 try{const results=data.map(([id,c])=>fit(id,c,n=>postMessage({progress:n,id})));postMessage({results})}
 catch(e){postMessage({error:e.message})}
}
