import 'fake-indexeddb/auto';
import {afterAll,beforeAll,describe,expect,it} from 'vitest';
import {db,initializeCatalog,makeBackup,restoreBackup} from './db';
import {DB_NAME,IS_STAGING} from './stagingConfig';
import type {SleepRecord} from './models';

const date='2026-11-29';
const bedtime='2026-11-29T22:45:00.000+05:30';
const wakeup='2026-11-30T06:45:00.000+05:30';
const stamp='2026-11-29T17:15:00.000Z';
const personalNight:SleepRecord={
 id:'production-integrity-test-night',sleepDate:date,bedtime,wakeup,
 createdAt:stamp,updatedAt:stamp,sourceBed:'manual',sourceWake:'manual',note:'Manually created recovery test'
};

describe('Daymark environment data protection',()=>{
 beforeAll(async()=>{
  expect(DB_NAME).toBe(IS_STAGING?'daymark-staging-isolated-v1':'daymark-local-v1');
  await initializeCatalog();
 });
 afterAll(()=>db.close());
 it('starts with no fabricated activity in any history table',async()=>{
  expect(await db.sleep.count()).toBe(0);
  expect(await db.workoutSessions.count()).toBe(0);
  expect(await db.workoutSets.count()).toBe(0);
  expect(await db.cardioIntervals.count()).toBe(0);
  expect(await db.foodLogs.count()).toBe(0);
  expect(await db.waterLogs.count()).toBe(0);
  expect(await db.skincare.count()).toBe(0);
  expect(await db.exercises.count()).toBeGreaterThan(0);
  expect(await db.foods.count()).toBeGreaterThan(0);
 });
 it('preserves changes to every field of a pre-saved food on catalogue reinitialisation',async()=>{
  const id='starter-muscleblaze-yeast-rich-chocolate';
  const original=await db.foods.get(id);
  expect(original?.protein).toBe(26);
  expect(original?.portionAmount).toBe(36);
  await db.foods.update(id,{name:'My adjusted MB powder',portionAmount:40,portionUnit:'g',calories:160,protein:27.5,carbs:7,fat:2.6,categories:['Protein','My favourites']});
  await db.appMeta.delete('starterFoods20261129Branded2');
  await initializeCatalog();
  const updated=await db.foods.get(id);
  expect([updated?.name,updated?.portionAmount,updated?.portionUnit,updated?.calories,updated?.protein,updated?.carbs,updated?.fat]).toEqual(['My adjusted MB powder',40,'g',160,27.5,7,2.6]);
  expect(updated?.categories).toContain('My favourites');
  expect((await db.foods.get('starter-amul-blueberry-protein-shake'))?.protein).toBe(20);
  if(original)await db.foods.put(original);
 });
 it('backs up only real records with the correct environment label',async()=>{
  await db.sleep.add(personalNight);
  const backup=await makeBackup();
  expect(backup.environment).toBe(IS_STAGING?'staging':'production');
  expect(backup.sleep).toHaveLength(1);
  expect(backup.sleep[0].id).toBe(personalNight.id);
  expect(backup.workoutSessions).toHaveLength(0);
  await db.sleep.delete(personalNight.id);
  expect((await restoreBackup(backup)).sleep).toBe(1);
  expect((await db.sleep.get(personalNight.id))?.note).toBe(personalNight.note);
  // A second import does not duplicate or overwrite an existing record.
  await db.sleep.update(personalNight.id,{note:'Keep my current edit'});
  expect((await restoreBackup(backup)).sleep).toBe(0);
  expect((await db.sleep.get(personalNight.id))?.note).toBe('Keep my current edit');
 });
 it('rejects backups from the opposite environment',async()=>{
  const backup=await makeBackup();
  const opposite=IS_STAGING?'production':'staging';
  await expect(restoreBackup({...backup,environment:opposite})).rejects.toThrow(/backup.*(Test app|Test backup)/i);
  await expect(restoreBackup({environment:'production',app:'daymark',schemaVersion:3,sleep:[{id:'broken'}]})).rejects.toThrow();
  expect(await db.sleep.count()).toBe(1);
 });
});
