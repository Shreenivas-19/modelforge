import {readdirSync,readFileSync,writeFileSync} from 'node:fs'
const files=['index.html','manifest.json',...['assets','src'].flatMap(k=>readdirSync(k).sort().map(f=>k+'/'+f))]
let version=1
for(const f of [...files,'tests/sw-template.txt'])for(const b of readFileSync(f))version=(Math.imul(version,31)+b)>>>0
writeFileSync('sw.js','const version='+version+'\nconst files='+JSON.stringify(files,null,1)+'\n'+readFileSync('tests/sw-template.txt','utf8'))
console.log(files.length,'cached files',version)
