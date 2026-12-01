import 'fake-indexeddb/auto';
import {describe,it,expect} from 'vitest';
import {filenameForDay,rotatedNames,backupHasRecordRegression} from './externalBackups';

describe('production external backup retention',()=>{
 it('writes live backups with a local-date filename',()=>expect(filenameForDay(new Date(2026,10,29,23,59))).toBe('daymark-live-2026-11-29.json'));
 it('keeps five newest daily copies while leaving unrelated files alone',()=>{
  const list=Array.from({length:9},(_,i)=>`daymark-live-2026-11-${String(i+1).padStart(2,'0')}.json`);
  expect(rotatedNames([...list,'other.json','daymark-test-2026-11-20.json'])).toEqual(list.slice(0,4).reverse());
 });
 it('refuses to overwrite recovery data with a truncated database',()=>{
  expect(backupHasRecordRegression({sleep:[1,2,3],workoutSets:[1]},{sleep:[1],workoutSets:[]})).toBe(true);
  expect(backupHasRecordRegression({sleep:[1],workoutSets:[]},{sleep:[1,2],workoutSets:[]})).toBe(false);
  expect(backupHasRecordRegression({sleep:[],skincare:[{date:'2026-11-30'}]},{sleep:[],skincare:[]})).toBe(true);
 });
 it('never rotates Cloudflare TEST backups',()=>{
  expect(rotatedNames(['daymark-test-2026-11-01.json','notes.json'])).toEqual([]);
 });
});
