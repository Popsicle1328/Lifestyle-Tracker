import {describe,it,expect} from 'vitest';
import {buildStagingFixtures} from './stagingFixtures';
import {makeStarterFoods} from './foodCatalog';

describe('staging fixtures',()=>{
 const history=buildStagingFixtures(new Date('2026-11-29T12:00:00+05:30'),makeStarterFoods('2026-11-29T12:00:00.000Z'));
 it('contains extensive but entirely synthetic history',()=>{
  expect(history.sleep.length).toBeGreaterThanOrEqual(80);
  expect(history.workoutSessions.length).toBeGreaterThanOrEqual(40);
  expect(history.workoutSets.length).toBeGreaterThanOrEqual(450);
  expect(history.foodLogs.length).toBeGreaterThanOrEqual(400);
  expect(history.waterLogs.length).toBeGreaterThanOrEqual(300);
  expect(history.sleep.every(s=>s.isDemo===true&&s.id.startsWith('stage-'))).toBe(true);
  expect(history.workoutSessions.every(s=>s.isDemo===true)).toBe(true);
 });
 it('uses unique IDs and maintains workout and food references',()=>{
  const ids=(rows:{id:string}[])=>new Set(rows.map(r=>r.id)).size===rows.length;
  expect([history.sleep,history.workoutSessions,history.workoutSets,history.foodLogs,history.waterLogs].every(ids)).toBe(true);
  const sessions=new Set(history.workoutSessions.map(s=>s.id));
  expect(history.workoutSets.every(s=>sessions.has(s.sessionId))).toBe(true);
  const foodIds=new Set(makeStarterFoods('2026-11-29T12:00:00.000Z').map(f=>f.id));
  expect(history.foodLogs.every(f=>foodIds.has(f.foodId))).toBe(true);
 });
 it('provides missing dates and special workout patterns',()=>{
  expect(history.sleep.length).toBeLessThan(96);
  expect(history.workoutSets.some(s=>s.setKind==='dropset'&&s.dropStages.length>0)).toBe(true);
  expect(history.workoutSets.some(s=>s.supersetGroupId!==null)).toBe(true);
  expect(history.cardioIntervals.length).toBeGreaterThan(15);
 });
});
