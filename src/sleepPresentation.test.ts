import {describe,expect,it} from 'vitest';
import {sleepBand,completedWorkoutDates,recentRecovery,historyForMonth} from './sleepPresentation';
import type {CardioInterval,EnrichedSleep,WorkoutSession,WorkoutSet} from './models';
const sleep=(date:string,m:number|null):EnrichedSleep=>({id:date,sleepDate:date,bedtime:date+'T22:00:00',wakeup:date+'T23:59:00',createdAt:'',updatedAt:'',sourceBed:'manual',sourceWake:'manual',bedMinutes:m,estimatedMinutes:m,bedHour:22,wakeHour:23,status:'ideal'});
// Complete, strongly typed test fixtures. These are in-memory only; no real records are written.
const session=(id:string,date:string,status:'completed'|'active'='completed'):WorkoutSession=>({
 id,date,status,startedAt:date+'T12:00:00',endedAt:status==='completed'?date+'T13:00:00':null,
 pauses:[],bodyWeightKg:null,notes:'',createdAt:date+'T12:00:00',updatedAt:date+'T13:00:00'
});
const set=(id:string,sessionId:string,kind:'warmup'|'working'='working'):WorkoutSet=>({
 id,sessionId,exerciseId:'fixture-exercise',sequence:1,weight:null,reps:8,unit:'bodyweight',
 completedAt:'2026-11-29T12:15:00',startedAt:null,setKind:kind,dropStages:[],supersetGroupId:null,
 effort:null,notes:''
});
const cardio=(id:string,sessionId:string):CardioInterval=>({
 id,sessionId,kind:'incline_treadmill',startedAt:'2026-11-29T12:00:00',
 endedAt:'2026-11-29T12:10:00',durationMinutes:10,speedKmh:5,inclinePercent:0,bodyWeightKg:null
});
describe('read-only sleep UI projections',()=>{
 it('uses the requested 7/8/10 hour boundaries',()=>{expect(sleepBand(419)).toBe('red');expect(sleepBand(420)).toBe('yellow');expect(sleepBand(479)).toBe('yellow');expect(sleepBand(480)).toBe('green');expect(sleepBand(600)).toBe('green');expect(sleepBand(601)).toBe('red');expect(sleepBand(null)).toBe('none')});
 it('ignores warm-ups and uncompleted sessions',()=>{const s=[session('a','2026-11-27'),session('b','2026-11-28','active'),session('c','2026-11-29')];const w=completedWorkoutDates(s,[set('1','a'),set('2','b'),set('3','c','warmup')],[]);expect([...w]).toEqual(['2026-11-27'])});
 it('credits completed cardio-only training',()=>{const dates=completedWorkoutDates([session('a','2026-11-29')],[],[cardio('c','a')]);expect([...dates]).toEqual(['2026-11-29'])});
 it('flags short sleep on a workout night and another workout next day',()=>{const r=[sleep('2026-11-27',400),sleep('2026-11-28',490),sleep('2026-11-29',null)];const d=new Set(['2026-11-27','2026-11-28','2026-11-29']);const x=recentRecovery(r,d,'2026-11-29');expect(x.underSeven).toEqual(['2026-11-27']);expect(x.repeated).toEqual(['2026-11-27']);expect(x.missing).toEqual(['2026-11-29'])});
 it('does not falsely count missing sleep as under seven hours',()=>{const x=recentRecovery([],new Set(['2026-11-29']),'2026-11-29');expect(x.underSeven).toEqual([]);expect(x.missing).toEqual(['2026-11-29'])});
 it('backfills Dec 2 from Nov when there are fewer than seven December nights',()=>{const r=[...Array.from({length:12},(_,i)=>sleep(`2026-11-${String(i+19).padStart(2,'0')}`,480)),sleep('2026-12-01',480),sleep('2026-12-02',430)];const days=historyForMonth(r,'2026-12');expect(days).toHaveLength(7);expect(days[0].sleepDate).toBe('2026-12-02');expect(days[1].sleepDate).toBe('2026-12-01');expect(days[2].sleepDate).toBe('2026-11-30')});
 it('keeps all entries of a populated selected month, never newer months',()=>{const r=Array.from({length:12},(_,i)=>sleep(`2026-11-${String(i+1).padStart(2,'0')}`,480));r.push(sleep('2026-12-01',480));expect(historyForMonth(r,'2026-11')).toHaveLength(12);expect(historyForMonth(r,'2026-11').some(x=>x.sleepDate.startsWith('2026-12'))).toBe(false)});
});
