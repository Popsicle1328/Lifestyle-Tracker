import {useEffect,useState} from 'react';
import {db,downloadFile,makeBackup} from './db';
import {IS_STAGING} from './stagingConfig';

/** OPFS snapshots protect against accidental table changes but NOT site-data deletion. */
const FOLDER=IS_STAGING?'daymark-test-snapshots':'daymark-production-snapshots';
type Backup=Awaited<ReturnType<typeof makeBackup>>;
type SafetyFile={kind:'daymark-safety-v1';createdAt:string;reason:string;checksum:string;data:Backup};
const isoDay=()=>new Date().toISOString().slice(0,10);
const sha256=async(data:string)=>{
 const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(data));
 return Array.from(new Uint8Array(hash)).map(n=>n.toString(16).padStart(2,'0')).join('');
};
async function snapshotDirectory(){
 if(!navigator.storage?.getDirectory)throw Error('Automatic local snapshots are unavailable in this browser. External JSON download is still available.');
 const root=await navigator.storage.getDirectory();
 return root.getDirectoryHandle(FOLDER,{create:true});
}
async function listRawFiles(){
 const dir=await snapshotDirectory();const files:{name:string;modified:number}[]=[];
 for await(const [name,handle] of (dir as unknown as {entries:()=>AsyncIterable<[string,FileSystemHandle]>}).entries())if(handle.kind==='file'&&name.endsWith('.json')){
  const f=await (handle as FileSystemFileHandle).getFile();files.push({name,modified:f.lastModified});
 }
 return files.sort((a,b)=>b.modified-a.modified).map(x=>x.name);
}
export async function createSafetySnapshot(reason='scheduled'){
 const data=await makeBackup();const serialized=JSON.stringify(data);
 const stamp=new Date().toISOString().replaceAll(':','-');
 const dir=await snapshotDirectory();
 let name=reason==='before-import'?`before-import-${stamp}.json`:`recent-${stamp}.json`;
 if(reason==='startup'){
  const daily=`daily-${isoDay()}.json`;
  try{await dir.getFileHandle(daily);}catch{name=daily;}
 }
 const file:SafetyFile={kind:'daymark-safety-v1',createdAt:new Date().toISOString(),reason,checksum:await sha256(serialized),data};
 const handle=await dir.getFileHandle(name,{create:true});
 const writable=await handle.createWritable();await writable.write(JSON.stringify(file));await writable.close();
 const check=JSON.parse(await (await handle.getFile()).text()) as SafetyFile;
 if(check.kind!=='daymark-safety-v1'||check.checksum!==await sha256(JSON.stringify(check.data))){
  throw Error('Backup verification failed; do not rely on this snapshot.');
 }
 // Retain daily and pre-import snapshots separately.
 const all=await listRawFiles();
 for(const prefix of ['daily-','recent-','before-import-']){
  const keep=prefix==='daily-'?30:prefix==='recent-'?24:20;
  const group=all.filter(n=>n.startsWith(prefix));
  for(const obsolete of group.slice(keep))await dir.removeEntry(obsolete);
 }
 return name;
}
export async function downloadSnapshot(name:string){
 if(!/^(daily|recent|before-import)-[A-Za-z0-9:._-]+\.json$/.test(name))throw Error('Invalid snapshot name.');
 const dir=await snapshotDirectory();const f=await dir.getFileHandle(name);
 const file=JSON.parse(await (await f.getFile()).text()) as SafetyFile;
 if(file.kind!=='daymark-safety-v1'||file.checksum!==await sha256(JSON.stringify(file.data)))throw Error('Snapshot checksum mismatch.');
 downloadFile(name,new Blob([JSON.stringify(file.data,null,2)],{type:'application/json'}));
}
let started=false;
export function beginSafetySnapshots(){
 if(started)return;started=true;
 const save=(reason:string)=>void createSafetySnapshot(reason).catch(error=>console.warn('Daymark TEST snapshot unavailable:',error));
 save('startup');
 window.setInterval(()=>{if(!document.hidden)save('scheduled')},300000);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)save('background')});
}
type Counts={sleep:number;sets:number;sessions:number;food:number;water:number};
export default function StorageSafetyPanel(){
 const [counts,setCounts]=useState<Counts|null>(null);
 const [files,setFiles]=useState<string[]>([]);
 const [storage,setStorage]=useState('Checking...');
 const [message,setMessage]=useState('');
 const refresh=async()=>{
  const [sleep,sets,sessions,food,water]=await Promise.all([db.sleep.count(),db.workoutSets.count(),db.workoutSessions.count(),db.foodLogs.count(),db.waterLogs.count()]);
  setCounts({sleep,sets,sessions,food,water});
  try{setFiles(await listRawFiles());}catch(e){setStorage('Internal snapshots unsupported; use Download backup.');}
  try{
   const persisted=await navigator.storage?.persisted?.();
   const usage=await navigator.storage?.estimate?.();
   setStorage(`${persisted?'Persistent storage granted':'Best-effort storage'} · ${(usage?.usage??0)/1048576<1?'<1':((usage?.usage??0)/1048576).toFixed(1)} MB used`);
  }catch{setStorage('Storage status unavailable');}
 };
 useEffect(()=>{void refresh().catch(e=>setMessage(String(e)));},[]);
 const run=async(fn:()=>Promise<unknown>,success:string)=>{try{await fn();await refresh();setMessage(success);}catch(e){setMessage(e instanceof Error?e.message:String(e));}};
 return <section className="panel staging-safety-panel" aria-label="Staging storage safety">
  <div className="section-head"><div><div className="eyebrow">TEST DATA SAFETY</div><h3>Storage diagnostics & snapshots</h3><p>{IS_STAGING?'Everything shown here belongs to this TEST site only.':'Production records: take an off-device backup before major updates.'}</p></div></div>
  <div className="safety-meta"><span>{storage}</span><span>Saved snapshots: {files.length}</span></div>
  <p style={{fontSize:13}}>Records: {counts?`${counts.sleep} sleep · ${counts.sessions} workouts · ${counts.sets} sets · ${counts.food} food logs · ${counts.water} water logs`:'Loading...'}</p>
  <div className="safety-actions">
   <button className="btn primary" onClick={()=>void run(async()=>{const backup=await makeBackup();downloadFile(`daymark-${IS_STAGING?'TEST':'production'}-external-${isoDay()}.json`,new Blob([JSON.stringify(backup,null,2)],{type:'application/json'}));},'External JSON download requested. Verify it exists in Downloads.')}>Download external backup</button>
   <button className="btn outline" onClick={()=>void run(()=>createSafetySnapshot('manual'),'Verified internal snapshot created.')}>Create internal snapshot</button>
   <button className="btn outline" onClick={()=>void run(async()=>{if(!navigator.storage?.persist)throw Error('Persistent storage request unsupported.');const yes=await navigator.storage.persist();if(!yes)throw Error('Browser declined persistent storage; external backups are essential.');},'Persistent storage approved.')}>Request persistent storage</button>
   <button className="btn outline" onClick={()=>void run(refresh,'Database health refreshed.')}>Refresh counts</button>
   {files[0]&&<button className="btn outline" onClick={()=>void run(()=>downloadSnapshot(files[0]),'Latest verified snapshot downloaded.')}>Download latest internal snapshot</button>}
  </div>
  <p className="safety-status" role="status">{message}</p>
  <p style={{fontSize:12,opacity:.85}}>Automatic internal snapshots run while Daymark is open. They are stored in browser-private storage and will also disappear if this site's data is cleared. Only an exported copy in Downloads or another device/cloud location is an independent backup.</p>
 </section>;
}
