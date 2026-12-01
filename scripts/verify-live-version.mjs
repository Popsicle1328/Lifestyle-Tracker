// Usage: npm run check:live -- https://EXACT-TEST-SITE-ROOT/
// This checks the *deployed origin*, not the browser PWA shell or local source files.
import {strict as assert} from 'node:assert';
const input=process.argv[2];
if(!input){console.error('Usage: npm run check:live -- https://EXACT-TEST-SITE-ROOT/');process.exit(2);}
const base=new URL(input);
if(!['http:','https:'].includes(base.protocol))throw Error('Only HTTP(S) URLs supported');
if(base.hostname==='popsicle1328.github.io')throw Error('This is the RELEASE origin. Refusing to verify it as TEST.');
if(!base.pathname.endsWith('/'))base.pathname+='/';
const target=new URL('daymark-build.json',base);
target.searchParams.set('validate',String(Date.now()));
let result;
try{result=await fetch(target,{cache:'no-store',headers:{'Cache-Control':'no-cache'}});}catch(error){console.error('Could not reach TEST site: '+error.message);process.exit(1);}
if(!result.ok){console.error(`TEST origin returned ${result.status} for ${target}: this version was not deployed here.`);process.exit(1);}
let info;
try{info=await result.json();}catch{console.error('TEST build-info endpoint is not valid JSON. Wrong deployment URL / source.');process.exit(1);}
assert.equal(info.app,'daymark');
assert.equal(info.environment,'staging','URL is not serving a STAGING build!');
assert.equal(info.version,'0.9.0-test','URL is serving an older TEST build');
console.log(`LIVE TEST VERSION VERIFIED: ${info.version}\ncommit: ${info.commit}\nbuilt: ${info.builtAt}\nURL: ${target}`);
