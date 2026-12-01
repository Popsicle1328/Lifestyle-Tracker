import {readFileSync,readdirSync,statSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import {strict as assert} from 'node:assert';

const dist=new URL('../dist/',import.meta.url);
const file=(name)=>readFileSync(new URL(name,dist),'utf8');
function walk(base){return readdirSync(base).flatMap(n=>{const full=join(base,n);return statSync(full).isDirectory()?walk(full):[full];});}
assert.ok(existsSync(new URL('index.html',dist)), 'Missing built index.html');
assert.ok(existsSync(new URL('daymark-build.json',dist)), 'Missing un-cached deployment fingerprint');
const index=file('index.html');
const info=JSON.parse(file('daymark-build.json'));
assert.equal(info.environment,'staging','TEST artifact must be built with staging env');
assert.equal(info.version,'0.9.0-test','Incorrect / stale TEST version');
assert.equal(info.sourceBaseline,'0.8.6');
assert.ok(info.builtAt && !Number.isNaN(Date.parse(info.builtAt)),'Missing build date');
assert.ok(info.commit && info.commit.length>0,'Missing git commit marker');
assert.ok(index.includes('assets/'),'This does not look like a Vite-built site');
const jsFiles=walk(new URL('assets/',dist).pathname).filter(f=>f.endsWith('.js'));
assert.ok(jsFiles.length>0,'No bundle assets');
const scripts=jsFiles.map(f=>readFileSync(f,'utf8')).join('\n');
for(const marker of ['Your day, in one place.','Skincare','DAYMARK TEST','0.9.0-test']){
 assert.ok(scripts.includes(marker),`Missing required UI marker in emitted bundle: ${marker}`);
}
assert.ok(!scripts.includes('SYNTHETIC DATA ONLY'), 'Old synthetic test shell accidentally bundled');
console.log(`TEST DEPLOY ARTIFACT: PASS | version ${info.version}, commit ${info.commit}, built ${info.builtAt}`);
