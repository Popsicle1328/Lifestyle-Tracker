import {describe, expect, it} from 'vitest';
import {clockCoordinate, hourTicks, paddedDomain, sleepGradientStops} from './sleepChartScale';
describe('dynamic sleep chart ranges',()=>{
 it('fits the visible adjusted and in-bed values with exactly 60 minutes padding',()=>{
  expect(paddedDomain([390,420,495,540,null,600],60,[0,720])).toEqual([330,660]);
  expect(paddedDomain([600],60,[0,720])).toEqual([540,660]);
 });
 it('fits the overnight time graph one hour beyond min and max',()=>{
  expect(paddedDomain([22.25,7+24,23.5,9+24],1,[20,36])).toEqual([21.25,34]);
 });
 it('handles next-day ticks and selects in-range grid ticks',()=>{
  expect(clockCoordinate(32.5)).toBe('08:30 +1d');
  expect(clockCoordinate(23.5)).toBe('23:30');
  expect(hourTicks([21,25],1)).toEqual([21,22,23,24,25]);
 });
 it('keeps colour transitions tied to the y-range',()=>{
  const stops=sleepGradientStops([360,660],[390,435,480,540,570,600],value=>String(value));
  expect(stops[0]).toEqual({offset:'0.000%',color:'360'});
  expect(stops[stops.length-1]).toEqual({offset:'100.000%',color:'660'});
 });
});
