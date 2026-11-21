import {describe,expect,it} from 'vitest';
import {STARTER_FOODS,makeStarterFoods} from './foodCatalog';
describe('Indian starter food library',()=>{
 it('has stable unique keys and distinct brand variants',()=>{
  expect(STARTER_FOODS).toHaveLength(21);
  expect(new Set(STARTER_FOODS.map(f=>f.id)).size).toBe(21);
  expect(STARTER_FOODS.some(f=>f.name.includes('Milky Mist'))).toBe(true);
  expect(STARTER_FOODS.filter(f=>f.name.includes('Muesli')).length).toBe(3);
  expect(STARTER_FOODS.filter(f=>f.name.includes('Oats')).length).toBe(2);
 });
 it('stores chicken and cereals by gram for arbitrary user portions',()=>{
  const chicken=STARTER_FOODS.find(f=>f.id==='starter-chicken-breast-raw')!;
  expect(chicken.portionAmount).toBe(1);expect(chicken.portionUnit).toBe('g');
  expect(Math.round(chicken.calories*150)).toBe(180);
  expect(chicken.protein*150).toBeCloseTo(33.75);
  for(const f of STARTER_FOODS.filter(f=>f.name.includes('Muesli')||f.name.includes('Oats')))
   expect(f.portionUnit).toBe('g');
 });
 it('snapshots are valid, complete, local and nonnegative',()=>{
  const definitions=makeStarterFoods('2026-11-21T10:00:00.000Z');
  for(const f of definitions){
   expect(f.createdAt).toBe(f.updatedAt);
   expect(f.id).toMatch(/^starter-/);
   expect(f.name.trim().length).toBeGreaterThan(3);
   expect(f.categories?.length).toBeGreaterThan(0);
   expect(f.imageKey).toBeTruthy();
   expect(f.portionAmount).toBeGreaterThan(0);
   for(const metric of [f.calories,f.protein,f.carbs,f.fat])expect(Number.isFinite(metric)&&metric>=0).toBe(true);
  }
 });
});
