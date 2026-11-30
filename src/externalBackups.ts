import {makeBackup} from './db';
import {IS_STAGING} from './stagingConfig';

/** Files stored here survive clearing this site's IndexedDB, unlike OPFS snapshots. */
const HANDLE_DB=IS_STAGING?'daymark-test-backup-destination-v1':'daymark-production-backup-destination-v1';
const KEY='chosen-folder';
const PREFIX=IS_STAGING?'daymark-test-':'daymark-live-';
const validName=new RegExp('^'+PREFIX+'\\d{4}-\\d{2}-\\d{2}\\.json$');
const picker=()=>window as Window & {showDirectoryPicker?:(opts?:{mode:'read'|'readwrite'})=>Promise<FileSystemDirectoryHandle>};
type PermissionState='granted'|'prompt'|'denied';
type SavedHandle=FileSystemDirectoryHandle & {
 queryPermission?:(opts:{mode:'readwrite'})=>Promise<PermissionState>;
 requestPermission?:(opts:{mode:'readwrite'})=>Promise<PermissionState>;
 entries?:()=>AsyncIterable<[string,FileSystemHandle]>;
};
export type BackupFolderStatus={supported:boolean;configured:boolean;permission:'granted'|'prompt'|'denied'|'unknown';lastSaved:string|null;files:string[];folderName?:string};
export const supportsExternalBackupFolder=()=>typeof picker().showDirectoryPicker==='function';
const localDay=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
export const filenameForDay=(d=new Date())=>PREFIX+localDay(d)+'.json';
export const rotatedNames=(filenames:string[],keep=5)=>[...new Set(filenames.filter(name=>validName.test(name)))].sort().reverse().slice(keep);
export function recordCount(x:unknown){
 if(!x||typeof x!=='object')return 0;
 const data=x as Record<string,unknown>;
 return ['sleep','workoutSessions','workoutSets','cardioIntervals','foodLogs','waterLogs','skincare'].reduce((sum,key)=>sum+(Array.isArray(data[key])?(data[key] as unknown[]).length:0),0);
}
export const backupHasRecordRegression=(previous:unknown,current:unknown)=>recordCount(previous)>recordCount(current);
let savedInSession:SavedHandle|null=null;
let saving:Promise<string|null>|null=null;
const metaKey=IS_STAGING?'daymark-test-external-backup-last':'daymark-live-external-backup-last';

function openHandleStore():Promise<IDBDatabase>{
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open(HANDLE_DB,1);
  req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains('handles'))req.result.createObjectStore('handles');};
  req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
 });
}
async function readHandle():Promise<SavedHandle|null>{
 if(savedInSession)return savedInSession;
 const conn=await openHandleStore();
 try{return await new Promise<SavedHandle|null>((resolve,reject)=>{
  const tx=conn.transaction('handles','readonly');const req=tx.objectStore('handles').get(KEY);
  req.onsuccess=()=>resolve((req.result as SavedHandle|undefined)??null);req.onerror=()=>reject(req.error);
 });}finally{conn.close();}
}
async function storeHandle(handle:SavedHandle|null){
 const conn=await openHandleStore();
 try{await new Promise<void>((resolve,reject)=>{
  const tx=conn.transaction('handles','readwrite');
  if(handle)tx.objectStore('handles').put(handle,KEY);else tx.objectStore('handles').delete(KEY);
  tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);
 });savedInSession=handle;}finally{conn.close();}
}
export async function selectBackupFolder(){
 if(!supportsExternalBackupFolder())throw Error('This browser cannot grant Daymark access to a backup folder. Use the manual JSON export instead.');
 // Call the picker directly from a click; never attempt automatic folder selection.
 const handle=await picker().showDirectoryPicker!({mode:'readwrite'}) as SavedHandle;
 await storeHandle(handle);
 const saved=await writeExternalBackup(true);
 if(!saved)throw Error('Folder selected, but write permission not granted. Choose folder again and allow read/write access.');
 return saved;
}
export async function disconnectBackupFolder(){await storeHandle(null);}
async function permission(handle:SavedHandle):Promise<BackupFolderStatus['permission']>{
 if(!handle.queryPermission)return 'unknown';
 try{return await handle.queryPermission({mode:'readwrite'});}catch{return 'denied';}
}
async function entries(handle:SavedHandle):Promise<string[]>{
 if(!handle.entries)throw Error('Folder enumeration is unsupported on this browser.');
 const found:string[]=[];
 for await(const [name,entry] of handle.entries())if(entry.kind==='file'&&validName.test(name))found.push(name);
 return found.sort().reverse();
}
export async function getBackupFolderStatus():Promise<BackupFolderStatus>{
 const supported=supportsExternalBackupFolder();
 let lastSaved:string|null=null;
 try{lastSaved=localStorage.getItem(metaKey);}catch{}
 const handle=await readHandle();
 if(!handle)return {supported,configured:false,permission:'unknown',lastSaved,files:[]};
 const p=await permission(handle);
 return {supported,configured:true,permission:p,lastSaved,files:p==='granted'?await entries(handle):[],folderName:handle.name};
}
export async function writeExternalBackup(force=false):Promise<string|null>{
 if(saving)return saving;
 saving=(async()=>{
  if(!supportsExternalBackupFolder())return null;
  const handle=await readHandle();
  if(!handle)return null;
  if(await permission(handle)!=='granted')return null; // No permission prompts outside a user action.
  if(document.hidden&&!force)return null;
  const backup=await makeBackup();
  const contents=JSON.stringify(backup,null,2);
  const name=filenameForDay();
  const existing=await entries(handle);
  // An emptied or truncated database must not overwrite the latest recoverable copy.
  if(existing.length){
   const latest=existing[0];
   const oldFile=await handle.getFileHandle(latest);
   const previous=JSON.parse(await (await oldFile.getFile()).text()) as unknown;
   if(backupHasRecordRegression(previous,backup))
    throw Error('External backup paused: Daymark currently contains fewer records than the saved backup. Restore missing records before overwriting your recovery files.');
  }
  const file=await handle.getFileHandle(name,{create:true});
  const stream=await file.createWritable();
  try{await stream.write(contents);await stream.close();}
  catch(error){try{await stream.abort();}catch{}throw error;}
  // Verify the actual user-visible file before deleting any older copies.
  const readBack=await (await file.getFile()).text();
  if(readBack!==contents)throw Error('External backup verification failed; older backups were retained.');
  const all=await entries(handle);
  for(const old of rotatedNames(all))await handle.removeEntry(old);
  try{localStorage.setItem(metaKey,new Date().toISOString());}catch{}
  window.dispatchEvent(new CustomEvent('daymark-external-backup-changed'));
  return name;
 })();
 try{return await saving;}finally{saving=null;}
}
export async function readExternalBackup(name:string):Promise<unknown>{
 if(!validName.test(name))throw Error('Invalid backup filename.');
 const handle=await readHandle();if(!handle||await permission(handle)!=='granted')throw Error('Backup folder permission is missing. Choose your folder again.');
 const file=await handle.getFileHandle(name);
 return JSON.parse(await (await file.getFile()).text()) as unknown;
}
