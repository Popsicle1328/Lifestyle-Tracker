#!/usr/bin/env node
/** Installs the independent skincare section in an EXISTING Vite Daymark repo. */
import {readFile, writeFile, access} from 'node:fs/promises';
import {join} from 'node:path';

const root = process.cwd();
const html = join(root,'index.html');
const packageFile = join(root,'package.json');
const skincareJs = join(root,'src','skincare','main.js');
const skincareCss = join(root,'src','skincare','theme.css');
const start = '<!-- DAYMARK-SKINCARE-STAGING-START -->';
const end = '<!-- DAYMARK-SKINCARE-STAGING-END -->';
const inject = `\n  ${start}\n  <link rel="stylesheet" href="/src/skincare/theme.css" />\n  <script type="module" src="/src/skincare/main.js"></script>\n  ${end}\n`;
const mode = process.argv[2] || '--install';
if (!['--install','--check','--uninstall'].includes(mode)) {
  console.error('Usage: node scripts/install-skincare.mjs [--install|--check|--uninstall]');
  process.exitCode = 2;
} else {
  try {
    await access(html);
    await access(packageFile);
    if (mode !== '--uninstall') {await access(skincareJs);await access(skincareCss);}
    const original = await readFile(html,'utf8');
    const first = original.indexOf(start);
    const last = original.indexOf(end);
    const installed = first !== -1 && last > first;
    if ((first !== -1 || last !== -1) && !installed) throw new Error('Incomplete skincare markers in index.html. Check file manually.');
    if (mode === '--check') {
      if (!installed) {console.error('Skincare is not integrated into index.html. Run install script.');process.exitCode=1;}
      else console.log('Skincare integration present. Existing app files are preserved.');
    } else if (mode === '--uninstall') {
      if (!installed) console.log('Skincare was not installed; nothing to remove.');
      else {
        let after;
        if (original.includes(inject)) after = original.replace(inject,'');
        else {
          // Fallback for files reformatted after installation.
          const lineStart = original.lastIndexOf('\n',first);
          const lineEnd = original.indexOf('\n',last + end.length);
          after = original.slice(0,lineStart===-1?first:lineStart+1) + original.slice(lineEnd===-1?last+end.length:lineEnd+1);
        }
        await writeFile(html,after,'utf8');
        console.log('Removed integration tags. Skincare files and local records are retained.');
      }
    } else if (installed) {
      console.log('Skincare already installed; index.html unchanged.');
    } else {
      const closing = /<\/head\s*>/i;
      if (!closing.test(original)) throw new Error('Cannot find </head> in existing index.html.');
      await writeFile(html,original.replace(closing,inject+'</head>'),'utf8');
      console.log('Skincare integrated into existing Daymark index.html.');
      console.log('Only index.html was changed; existing modules and data were not modified.');
    }
  } catch(err) {console.error(`Skincare installer: ${err.message}`);process.exitCode=1;}
}
