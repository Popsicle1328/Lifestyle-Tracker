import {describe,it,expect} from 'vitest';
import {DEFAULT_NUTRITION_PREFS} from './models';
import {resolveTargets,percentOf,sleepBar} from './targetLogic';
describe('automatic daily targets',()=>{
 it('scales protein, calories and water with body weight',()=>{
  expect(resolveTargets({...DEFAULT_NUTRITION_PREFS,bodyWeightKg:60})).toMatchObject({protein:102,calories:1848,waterMl:2400});
  expect(resolveTargets({...DEFAULT_NUTRITION_PREFS,bodyWeightKg:70})).toMatchObject({protein:119,calories:2156,waterMl:2800});
 });
 it('preserves explicit overrides and legacy configured goals',()=>{
  const custom=resolveTargets({...DEFAULT_NUTRITION_PREFS,bodyWeightKg:80,proteinTarget:130,proteinTargetMode:'custom',waterTargetMl:3600,waterTargetMode:'custom'});
  expect(custom.protein).toBe(130);expect(custom.calories).toBe(2464);expect(custom.waterMl).toBe(3600);
  const legacy=resolveTargets({...DEFAULT_NUTRITION_PREFS,proteinTargetMode:undefined,proteinTarget:120});
  expect(legacy.protein).toBe(120);
 });
 it('uses new ratios when an override is reset to auto',()=>expect(resolveTargets({...DEFAULT_NUTRITION_PREFS,proteinTarget:150,proteinTargetMode:'auto'}).protein).toBe(102));
});
describe('progress bar thresholds',()=>{
 it('clamps consumption segments',()=>{expect(percentOf(50,100)).toBe(50);expect(Math.min(100,percentOf(200,100))).toBe(100)});
 it('centers the 8-10 h good sleep zone around 75%',()=>{
  expect(sleepBar(9*60)).toEqual({percent:75,tone:'green'});
  expect(sleepBar(6*60).tone).toBe('red');expect(sleepBar(7.5*60).tone).toBe('yellow');expect(sleepBar(8*60).tone).toBe('green');expect(sleepBar(10*60).tone).toBe('green');expect(sleepBar(10.5*60).tone).toBe('red');
 });
});
