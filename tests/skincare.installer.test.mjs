import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp, mkdir, writeFile, copyFile, readFile, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const sourceRoot = fileURLToPath(new URL('..',import.meta.url));

test('staging installer adds exactly one reference pair, is idempotent and reversible',async()=>{
  const folder = await mkdtemp(join(tmpdir(),'dms-fixture-'));
  try {
    await mkdir(join(folder,'scripts')); await mkdir(join(folder,'src','skincare'),{recursive:true});
    await copyFile(join(sourceRoot,'scripts','install-skincare.mjs'),join(folder,'scripts','install-skincare.mjs'));
    await writeFile(join(folder,'src','skincare','main.js'),'export {};\n');
    await writeFile(join(folder,'src','skincare','theme.css'),'/* test */\n');
    await writeFile(join(folder,'package.json'),'{}\n');
    const original = '<html><head><title>Old app</title></head><body><div id="root">Original</div></body></html>\n';
    const html = join(folder,'index.html');
    await writeFile(html,original);
    const run = (...args) => spawnSync(process.execPath,['scripts/install-skincare.mjs',...args],{cwd:folder,encoding:'utf8'});
    assert.equal(run().status,0);
    assert.equal(run().status,0);
    assert.equal(run('--check').status,0);
    const installed = await readFile(html,'utf8');
    assert.equal(installed.split('DAYMARK-SKINCARE-STAGING-START').length - 1,1);
    assert.match(installed,/src\/skincare\/main.js/);
    assert.match(installed,/src\/skincare\/theme.css/);
    assert.match(installed,/<div id="root">Original<\/div>/);
    assert.equal(run('--uninstall').status,0);
    assert.equal(await readFile(html,'utf8'),original);
    assert.equal(run('--check').status,1);
  } finally {await rm(folder,{recursive:true,force:true});}
});
