/** Evenly spaced chart axis ticks. Include all logged values and the target line. */
export function trendScale(values:number[],target:number,unit:string){
 const highest=Math.max(1,target,...values.filter(Number.isFinite));
 const wanted=unit==='h'?Math.max(12,highest):highest*1.06;
 const rough=wanted/4;
 const power=10**Math.floor(Math.log10(rough));
 const step=[1,1.25,1.5,2,2.5,3,4,5,10].map(m=>m*power).find(n=>n>=rough)??10*power;
 return {max:step*4,ticks:[0,1,2,3,4].map(n=>n*step)};
}
