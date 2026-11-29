import {useEffect,useState} from 'react';
import {db,downloadFile,makeBackup,restoreBackup} from './db';
import {IS_STAGING} from './stagingConfig';
import {disconnectBackupFolder,getBackupFolderStatus,readExternalBackup,selectBackupFolder,writeExternalBackup,type BackupFolderStatus} from './externalBackups';

/** OPFS snapshots help with errors in the live database, but not site-data deletion. */
const FOLDER=IS_STAGING?'daymark-test-snapshots':'daymark-production-snapshots';
type Backup=Awaited<ReturnType<typeof makeBackup>>;
type SafetyFile={kind:'daymark-safety-v1';createdAt:string;reason:string;checksum:string;data:Backup};
const isoDay=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');};
const sha256=async(data:string)=>{
 const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(data));
 return Array.from(new Uint8Array(hash)).map(n=>n.toString(16).padStart(2,'0')).join('');
};
async function snapshotDirectory(){
 if(!navigator.storage?.getDirectory)throw Error('Browser-private snapshots unavailable; export JSON or choose an external folder.');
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
let snapshotQueue:Promise<unknown>=Promise.resolve();
export function createSafetySnapshot(reason='scheduled'):Promise<string>{
 const task=snapshotQueue.then(async()=>{
  const data=await makeBackup();const serialized=JSON.stringify(data);
  const stamp=new Date().toISOString().replaceAll(':','-');
  const dir=await snapshotDirectory();
  const name=reason==='before-import'?`before-import-${stamp}.json`:`daily-${isoDay()}.json`;
  const file:SafetyFile={kind:'daymark-safety-v1',createdAt:new Date().toISOString(),reason,checksum:await sha256(serialized),data};
  const handle=await dir.getFileHandle(name,{create:true});
  const writable=await handle.createWritable();
  try{await writable.write(JSON.stringify(file));await writable.close();}
  catch(e){try{await writable.abort();}catch{}throw e;}
  const check=JSON.parse(await (await handle.getFile()).text()) as SafetyFile;
  if(check.kind!=='daymark-safety-v1'||check.checksum!==await sha256(JSON.stringify(check.data)))throw Error('Snapshot verification failed.');
  const all=await listRawFiles();
  // Keep five dated snapshots, and two additional pre-import recovery points.
  for(const prefix of ['daily-','before-import-']){
   const group=all.filter(n=>n.startsWith(prefix)).sort().reverse();
   for(const obsolete of group.slice(prefix==='daily-'?5:2))await dir.removeEntry(obsolete);
  }
  // Preserve older legacy "recent" files for possible recovery; do not auto-delete historical backups.
  return name;
 });
 snapshotQueue=task.then(()=>undefined,()=>undefined);
 return task;
}
export async function downloadSnapshot(name:string){
 if(!/^(daily|before-import)-[A-Za-z0-9:._-]+\.json$/.test(name))throw Error('Invalid snapshot name.');
 const dir=await snapshotDirectory();const f=await dir.getFileHandle(name);
 const file=JSON.parse(await (await f.getFile()).text()) as SafetyFile;
 if(file.kind!=='daymark-safety-v1'||file.checksum!==await sha256(JSON.stringify(file.data)))throw Error('Snapshot checksum mismatch.');
 downloadFile(name,new Blob([JSON.stringify(file.data,null,2)],{type:'application/json'}));
}
let started=false;
export function beginSafetySnapshots(){
 if(started)return;started=true;
 const save=(reason:string)=>{
  void createSafetySnapshot(reason).catch(error=>console.warn('Daymark internal snapshot unavailable:',error));
  void writeExternalBackup(reason==='background').catch(error=>console.warn('Daymark external backup unavailable:',error));
 };
 save('startup');
 window.setInterval(()=>{if(!document.hidden)save('scheduled')},300000);
 document.addEventListener('visibilitychange',()=>save(document.hidden?'background':'resumed'));
 window.addEventListener('focus',()=>save('resumed'));
}
type Counts={sleep:number;sets:number;sessions:number;food:number;water:number};
export default function StorageSafetyPanel(){
 const [counts,setCounts]=useState<Counts|null>(null);
 const [files,setFiles]=useState<string[]>([]);
 const [external,setExternal]=useState<BackupFolderStatus|null>(null);
 const [storage,setStorage]=useState('Checking...');
 const [message,setMessage]=useState('');
 const refresh=async()=>{
  const [sleep,sets,sessions,food,water]=await Promise.all([db.sleep.count(),db.workoutSets.count(),db.workoutSessions.count(),db.foodLogs.count(),db.waterLogs.count()]);
  setCounts({sleep,sets,sessions,food,water});
  try{setFiles(await listRawFiles());}catch{setFiles([]);}
  try{setExternal(await getBackupFolderStatus());}catch(e){setMessage('External folder status: '+String(e));}
  try{const persisted=await navigator.storage?.persisted?.();const usage=await navigator.storage?.estimate?.();setStorage(`${persisted?'Persistent storage granted':'Best-effort browser storage'} · ${((usage?.usage??0)/1048576).toFixed(1)} MB`);}catch{setStorage('Storage status unavailable');}
 };
 useEffect(()=>{void refresh().catch(e=>setMessage(String(e)));const listener=()=>void refresh();window.addEventListener('daymark-external-backup-changed',listener);return()=>window.removeEventListener('daymark-external-backup-changed',listener);},[]);
 const run=async(fn:()=>Promise<unknown>,success:string)=>{try{const result=await fn();await refresh();setMessage(success+(typeof result==='string'?' · '+result:''));}catch(e){setMessage(e instanceof Error?e.message:String(e));}};
 const restore=async(name:string)=>{
  const data=await readExternalBackup(name);
  const record=data&&typeof data==='object'?data as {sleep?:unknown[];workoutSessions?:unknown[];foodLogs?:unknown[];waterLogs?:unknown[]}:{};
  if(!window.confirm(`Restore ${name}? Only missing records are merged; existing entries are never deleted or overwritten.\n\nBackup contains ${record.sleep?.length??0} sleep entries, ${record.workoutSessions?.length??0} workouts, ${record.foodLogs?.length??0} food logs and ${record.waterLogs?.length??0} water logs.`))throw Error('Restore cancelled; no records changed.');
  try{await createSafetySnapshot('before-import');}catch(e){console.warn('Pre-import OPFS snapshot unavailable; the external backup remains unchanged:',e);}
  const imported=await restoreBackup(data);
  return `Merged ${imported.sleep} new sleep nights and ${imported.sessions} workouts; other new records were also merged.`;
 };
 return <section className="panel staging-safety-panel" aria-label="Storage safety">
  <div className="section-head"><div><div className="eyebrow">DATA PROTECTION</div><h3>Automatic backups</h3><p>Five rolling daily backups in a folder you choose, plus browser-private recovery snapshots.</p></div></div>
  <div className="safety-meta"><span>{storage}</span><span>{files.filter(f=>f.startsWith('daily-')).length}/5 internal days</span></div>
  <p className="micro-text">Records: {counts?`${counts.sleep} sleep · ${counts.sessions} workouts · ${counts.sets} sets · ${counts.food} food · ${counts.water} water`:'Loading...'}</p>
  <div className="backup-destination-box">
   <strong>External backup folder</strong>
   <span>{external?.configured?`${external.folderName??'Selected folder'} · ${external.permission==='granted'?'Ready':'Access needs renewal'}`:'Not connected'}</span>
   {external?.lastSaved&&<small>Last verified backup: {new Date(external.lastSaved).toLocaleString()}</small>}
   <div className="safety-actions">
    <button className="btn primary" onClick={()=>void run(()=>selectBackupFolder(), 'Backup folder selected and verified.')} disabled={external?.supported===false}>{external?.configured?'Change / reauthorize folder':'Choose backup folder'}</button>
    {external?.configured&&<button className="btn outline" onClick={()=>void run(async()=>{const file=await writeExternalBackup(true);if(!file)throw Error('Write permission missing. Reauthorize the folder.');return file;},'Verified external backup saved')}>Back up now</button>}
    {external?.configured&&<button className="btn outline" onClick={()=>{if(confirm('Disconnect the folder? Existing backup files will not be deleted.'))void run(disconnectBackupFolder,'Folder disconnected; previous backups were kept.');}}>Disconnect</button>}
   </div>
   {external?.supported===false&&<p className="micro-text">Your browser lacks a folder picker. Use Download external backup below.</p>}
   {external?.configured&&external.permission!=='granted'&&<p className="micro-text">Automatic writing is paused until you choose the folder again and grant permission.</p>}
   {external?.files&&external.files.length>0&&<div className="backup-file-list"><strong>Available daily copies</strong>{external.files.map(name=><div key={name}><span>{name.replace(/^daymark-(test|live)-/,'')}</span><button className="btn outline" onClick={()=>void run(()=>restore(name),'Restore completed')}>Restore missing records</button></div>)}</div>}
  </div>
  <div className="safety-actions">
   <button className="btn outline" onClick={()=>void run(async()=>{const backup=await makeBackup();downloadFile(`daymark-${IS_STAGING?'TEST':'production'}-external-${isoDay()}.json`,new Blob([JSON.stringify(backup,null,2)],{type:'application/json'}));},'Download requested; confirm the file is in Downloads.')}>Download JSON backup</button>
   <button className="btn outline" onClick={()=>void run(()=>createSafetySnapshot('manual'),'Verified browser snapshot saved')}>Save browser snapshot</button>
   <button className="btn outline" onClick={()=>void run(async()=>{if(!navigator.storage?.persist)throw Error('Persistent storage unsupported.');if(!await navigator.storage.persist())throw Error('Persistent storage denied.');},'Persistent storage granted.')}>Protect browser storage</button>
   {files[0]&&<button className="btn outline" onClick={()=>void run(()=>downloadSnapshot(files[0]),'Internal snapshot download requested')}>Download latest browser snapshot</button>}
  </div>
  <p className="safety-status" role="status">{message}</p>
  <p className="micro-text">External files survive clearing this site's browser data. Backups are updated while Daymark is open and the folder remains writable; closed apps cannot perform guaranteed daily backups. Browser-private snapshots alone are not disaster recovery. Test restoring a backup before relying on it.</p>
 </section>;
}
