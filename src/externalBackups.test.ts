import 'fake-indexeddb/auto';
import {describe,it,expect} from 'vitest';
import {filenameForDay,rotatedNames,backupHasRecordRegression} from './externalBackups';
describe('five-file backup retention',()=>{
 it('uses the local date in a filename',()=>expect(filenameForDay(new Date(2026,10,29,23,59))).toMatch(/daymark-test-2026-11-29\.json$/));
 it('deletes only the oldest matching backups',()=>{
  const list=Array.from({length:9},(_,i)=>`daymark-test-2026-11-${String(i+1).padStart(2,'0')}.json`);
  expect(rotatedNames([...list,'other.json','daymark-live-2026-11-20.json'])).toEqual(list.slice(0,4).reverse());
 });
 it('blocks accidental replacement with a truncated database',()=>{
  expect(backupHasRecordRegression({sleep:[1,2,3],workoutSets:[1]},{sleep:[1],workoutSets:[]})).toBe(true);
  expect(backupHasRecordRegression({sleep:[1],workoutSets:[]},{sleep:[1,2],workoutSets:[]})).toBe(false);
 });
 it('never includes external files from a different environment',()=>{
  expect(rotatedNames(['daymark-live-2026-11-01.json','important.json','daymark-test-2026-11-01.json'])).toEqual([]);
 });
});
