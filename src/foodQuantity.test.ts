import {describe,expect,it} from 'vitest';
import {STARTER_FOODS} from './foodCatalog';
import {formattedFoodQuantity,measuredUnit,quantityFromServings,quantityInputLabel,servingsFromQuantity,suggestedInputQuantity} from './foodQuantity';

const protein=STARTER_FOODS.find(f=>f.id==='starter-muscleblaze-yeast-rich-chocolate')!;
const shake=STARTER_FOODS.find(f=>f.id==='starter-amul-blueberry-protein-shake')!;

describe('food quantity by real measured amounts',()=>{
 it('accepts an arbitrary weight of MB powder and scales nutrients from 36 g',()=>{
  expect(measuredUnit(protein)).toBe('g');
  expect(suggestedInputQuantity(protein)).toBe(36);
  const servings=servingsFromQuantity(protein,18);
  expect(servings).toBe(0.5);
  expect(servings*protein.protein).toBeCloseTo(13);
  expect(quantityFromServings(protein,servings)).toBe(18);
  expect(formattedFoodQuantity(protein,servings)).toBe('18 g');
 });
 it('accepts arbitrary mL of Amul shake and scales nutrients from 200 mL',()=>{
  expect(measuredUnit(shake)).toBe('mL');
  expect(suggestedInputQuantity(shake)).toBe(200);
  expect(servingsFromQuantity(shake,100)).toBe(0.5);
  expect(servingsFromQuantity(shake,100)*shake.protein).toBe(10);
  expect(formattedFoodQuantity(shake,0.5)).toBe('100 mL');
 });
 it('supports existing catalog records with older g scoop and mL bottle units',()=>{
  const legacyProtein={portionAmount:36,portionUnit:'g scoop'};
  const legacyShake={portionAmount:200,portionUnit:'mL bottle'};
  expect(measuredUnit(legacyProtein)).toBe('g');
  expect(measuredUnit(legacyShake)).toBe('mL');
  expect(quantityInputLabel(legacyShake)).toBe('Total quantity (mL)');
  expect(servingsFromQuantity(legacyProtein,54)).toBe(1.5);
  expect(formattedFoodQuantity(legacyProtein,1.5)).toBe('54 g');
 });
 it('leaves eggs as counts and allows 250 mL of a 100 mL milk reference',()=>{
  const egg=STARTER_FOODS.find(f=>f.id==='starter-egg-whole')!;
  const milk=STARTER_FOODS.find(f=>f.id==='starter-toned-milk')!;
  expect(measuredUnit(egg)).toBe(null);
  expect(servingsFromQuantity(egg,2)).toBe(2);
  expect(suggestedInputQuantity(milk)).toBe(250);
  expect(servingsFromQuantity(milk,250)).toBe(2.5);
  expect(quantityFromServings(milk,2.5)).toBe(250);
 });
 it('refuses invalid quantities or reference sizes',()=>{
  expect(Number.isNaN(servingsFromQuantity(protein,0))).toBe(true);
  expect(Number.isNaN(servingsFromQuantity(protein,-1))).toBe(true);
  expect(Number.isNaN(servingsFromQuantity({portionAmount:0,portionUnit:'mL'},200))).toBe(true);
 });
});
