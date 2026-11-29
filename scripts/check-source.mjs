import fs from 'node:fs';
import path from 'node:path';
const src=path.resolve('src');
let count=0;
const problems=[];
for(const name of fs.readdirSync(src)){
 if(!/\.tsx?$/.test(name))continue;
 count++;
 const body=fs.readFileSync(path.join(src,name),'utf8');
 for(const [,target] of body.matchAll(/(?:from\s+|import\s*)['"](\.\/[A-Za-z0-9._/-]+)['"]/g)){
  const dest=path.resolve(src,target);
  if(![dest,dest+'.ts',dest+'.tsx',dest+'.json',path.join(dest,'index.ts'),path.join(dest,'index.tsx')].some(fs.existsSync))problems.push(`${name}: missing ${target}`);
 }
}
if(problems.length){for(const p of problems)console.error(p);process.exit(1);}
console.log(`Checked ${count} source files: all local module imports exist.`);
