import {mkdtempSync,mkdirSync,cpSync,copyFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
const root=mkdtempSync(join(tmpdir(),'modelforge-qa-')),out=join(root,'modelforge')
mkdirSync(out)
for(const f of ['assets','src','index.html','sw.js','manifest.json','.nojekyll'])cpSync(f,join(out,f),{recursive:true})
copyFileSync('tests/browser.html.txt',join(root,'index.html'))
console.log('Local test site staged at',root)
console.log('Serve that folder locally and use an isolated browser profile. The test writes and resets sample progress data.')
