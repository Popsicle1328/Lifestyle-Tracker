import 'fake-indexeddb/auto';
import {afterAll,beforeAll,describe,expect,it} from 'vitest';
import {db,initializeCatalog,makeBackup,restoreBackup} from './db';
import {dateForNight} from './logic';

const date='2026-11-27';
const completedAt='2026-11-27T20:04:00.000Z';

describe('skincare logging, isolation and data safety',()=>{
 beforeAll(async()=>{await initializeCatalog();await db.skincare.clear();});
 afterAll(async()=>{await db.skincare.clear();db.close();});
 it('begins unmarked: missing dates are not missed dates',async()=>{
  expect(await db.skincare.count()).toBe(0);
  expect(await db.skincare.get(date)).toBeUndefined();
 });
 it('logs one completed night and can undo it',async()=>{
  await db.skincare.put({date,completedAt});
  expect(await db.skincare.get(date)).toEqual({date,completedAt});
  await db.skincare.delete(date);
  expect(await db.skincare.count()).toBe(0);
 });
 it('uses the sleep date cutoff for after-midnight logging',()=>{
  const beforeCutoff=new Date(2026,10,30,3,0);
  const afterCutoff=new Date(2026,10,30,21,0);
  expect(dateForNight(beforeCutoff,6)).toBe('2026-11-29');
  expect(dateForNight(afterCutoff,6)).toBe('2026-11-30');
 });
 it('includes skincare in a v4 backup and restores it without overwriting edits',async()=>{
  await db.skincare.put({date,completedAt});
  const backup=await makeBackup();
  expect(backup.schemaVersion).toBe(4);
  expect(backup.skincare).toContainEqual({date,completedAt});
  await db.skincare.delete(date);
  await restoreBackup(backup);
  expect((await db.skincare.get(date))?.completedAt).toBe(completedAt);
  const newer='2026-11-27T20:20:00.000Z';
  await db.skincare.update(date,{completedAt:newer});
  await restoreBackup(backup);
  expect((await db.skincare.get(date))?.completedAt).toBe(newer);
 });
 it('can add and edit historical nights in different months without marking neighboring dates',async()=>{
  await db.skincare.clear();
  const older='2026-08-14';
  const newer='2026-10-03';
  await db.skincare.put({date:older,completedAt:'2026-12-01T19:00:00.000Z'});
  await db.skincare.put({date:newer,completedAt:'2026-12-01T19:01:00.000Z'});
  expect((await db.skincare.get(older))?.date).toBe(older);
  expect(await db.skincare.get('2026-08-15')).toBeUndefined();
  await db.skincare.delete(older);
  expect(await db.skincare.get(older)).toBeUndefined();
  expect(await db.skincare.get(newer)).toBeDefined();
  await db.skincare.clear();
 });
 it('rejects duplicate skincare dates in imported backups',async()=>{
  const b=await makeBackup();
  const invalid={...b,skincare:[{date,completedAt},{date,completedAt}]};
  await expect(restoreBackup(invalid)).rejects.toThrow(/Duplicate backup IDs/);
 });
});
