import 'fake-indexeddb/auto';
import {afterAll,beforeAll,describe,expect,it} from 'vitest';
import {db,initializeCatalogAndDemo,makeBackup,restoreBackup} from './db';
import {IS_STAGING,DB_NAME} from './stagingConfig';

describe('Daymark staging data integrity',()=>{
 beforeAll(async()=>{
  expect(IS_STAGING).toBe(true);
  expect(DB_NAME).toBe('daymark-staging-isolated-v1');
  await initializeCatalogAndDemo();
 });
 afterAll(()=>db.close());
 it('initialises a complete synthetic database with no orphan workout sets',async()=>{
  expect(await db.sleep.count()).toBeGreaterThanOrEqual(80);
  expect(await db.workoutSessions.count()).toBeGreaterThanOrEqual(40);
  expect(await db.workoutSets.count()).toBeGreaterThanOrEqual(450);
  expect(await db.foodLogs.count()).toBeGreaterThanOrEqual(400);
  expect(await db.waterLogs.count()).toBeGreaterThanOrEqual(300);
  const sessions=new Set((await db.workoutSessions.toArray()).map(s=>s.id));
  expect((await db.workoutSets.toArray()).every(s=>sessions.has(s.sessionId))).toBe(true);
 });
 it('backs up with consistent record counts and a test-only label',async()=>{
  const snapshot=await makeBackup();
  expect(snapshot.environment).toBe('staging');
  expect(snapshot.workoutSets.length).toBe(await db.workoutSets.count());
  expect(snapshot.foodLogs.length).toBe(await db.foodLogs.count());
 });
 it('restores missing items without replacing any existing record',async()=>{
  const backup=await makeBackup();
  const first=backup.sleep[0],second=backup.sleep[1];
  await db.sleep.delete(first.id);
  await db.sleep.put({...second,note:'LOCAL VALUE MUST SURVIVE'});
  const before=await db.workoutSets.count();
  const result=await restoreBackup(backup);
  expect(result.sleep).toBe(1);
  expect((await db.sleep.get(first.id))?.id).toBe(first.id);
  expect((await db.sleep.get(second.id))?.note).toBe('LOCAL VALUE MUST SURVIVE');
  expect(await db.workoutSets.count()).toBe(before);
 });
 it('rejects malformed and wrong-environment backups',async()=>{
  const before=await db.sleep.count();
  const backup=await makeBackup();
  await expect(restoreBackup({...backup,environment:'production'})).rejects.toThrow();
  await expect(restoreBackup({environment:'staging',app:'daymark',schemaVersion:3,sleep:[{id:'broken'}]})).rejects.toThrow();
  expect(await db.sleep.count()).toBe(before);
 });
});
