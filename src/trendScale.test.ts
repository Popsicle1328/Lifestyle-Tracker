import {describe,expect,it} from 'vitest';
import {trendScale} from './trendScale';

describe('Pinned trend scales',()=>{
 it('includes the target and all values in a four-interval scale',()=>{
  const scale=trendScale([17,30,58,61],102,'g');
  expect(scale.max).toBeGreaterThanOrEqual(102);
  expect(scale.ticks).toHaveLength(5);
  expect(scale.ticks[0]).toBe(0);
  expect(scale.ticks[4]).toBe(scale.max);
 });
 it('keeps the normal sleep range visible even after a short night',()=>{
  const scale=trendScale([4.5,5.8],10,'h');
  expect(scale.max).toBeGreaterThanOrEqual(12);
 });
 it('handles water target and sparse histories',()=>{
  const scale=trendScale([],2.4,'L');
  expect(scale.max).toBeGreaterThanOrEqual(2.4);
  expect(scale.ticks.every(Number.isFinite)).toBe(true);
 });
});
