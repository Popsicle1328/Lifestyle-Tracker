import {expect,test} from 'vitest';
import {averageRecorded} from './recordedAverages';
test('missing days do not dilute the water or sleep average',()=>{
 expect(averageRecorded([2000,null,2500,undefined,1500])).toBe(2000);
 expect(averageRecorded([480,null,540])).toBe(510);
 expect(averageRecorded([null,undefined])).toBeNull();
});
