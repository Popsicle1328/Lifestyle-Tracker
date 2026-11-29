import {describe,expect,it} from 'vitest';
import {STAGING_FIXTURES_INCLUDED} from './stagingFixtures';

describe('production release fixture exclusion',()=>{
 it('ships no generated historical sleep, exercise, nutrition or water entries',()=>{
  expect(STAGING_FIXTURES_INCLUDED).toBe(false);
 });
});
