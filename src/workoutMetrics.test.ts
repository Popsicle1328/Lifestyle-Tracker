import {describe,it,expect} from 'vitest';
import type {WorkoutSession,WorkoutSet,ExerciseDefinition} from './models';
import {estimateResistanceKcal,exerciseVolumeHistory,muscleVolumeBreakdown,setVolume,volumeUnitLabel,sessionsWithRecordedActivity} from './workoutMetrics';
import {totalSessionKcal} from './workoutLogic';
const today='2026-11-21T06:00:00.000Z';
const s:WorkoutSession={id:'day',date:'2026-11-21',startedAt:today,endedAt:today,status:'completed',pauses:[],bodyWeightKg:60,notes:'',createdAt:today,updatedAt:today};
const ex:ExerciseDefinition={id:'hammer',name:'Hammer Curl',category:'arms',equipment:'dumbbell',primaryMuscles:['brachialis'],secondaryMuscles:[]};
const make=(id:string,weight:number,reps:number,unit:WorkoutSet['unit']='kg_each',setKind:WorkoutSet['setKind']='working'):WorkoutSet=>({id,sessionId:'day',exerciseId:'hammer',sequence:1,weight,reps,unit,completedAt:today,startedAt:null,setKind,dropStages:[],supersetGroupId:null,effort:null,notes:'',timestampSource:'manual'});
describe('timer-free workout volume and calorie estimates',()=>{
 it('adds full exercise volume, not just the highest set',()=>{
  const sets=[make('a',7.5,15),make('b',7.5,15),make('c',10,10)];
  const h=exerciseVolumeHistory(sets,[s],'hammer');expect(h).toHaveLength(1);expect(h[0].volume).toBe(325);expect(h[0].sets).toBe(3);expect(h[0].reps).toBe(40);expect(h[0].peakWeight).toBe(10);
 });
 it('excludes warm-ups and includes all drop stages',()=>{
  const warm=make('w',2,10,'kg_each','warmup');
  const drop={...make('d',10,8,'kg_each','dropset'),dropStages:[{weight:7.5,reps:6,unit:'kg_each' as const,at:today}]};
  expect(setVolume(warm)).toBeNull();expect(setVolume(drop)).toBe(125);
 });
 it('does not mix machine levels with dumbbell kilogram volume',()=>{
  const h=exerciseVolumeHistory([make('a',10,10),make('b',4,12,'machine_level')],[s],'hammer');
  expect(h).toHaveLength(2);expect(volumeUnitLabel(h[1].unit)).toContain('index');
 });
 it('breaks muscle volume down by exercise and unit',()=>{
  const r=muscleVolumeBreakdown([make('a',7.5,15),make('b',10,10)],[s],[ex],['brachialis']);expect(r).toHaveLength(1);expect(r[0].volume).toBe(212.5);
 });
 it('keeps recorded sets in an abandoned legacy timer session without changing database status',()=>{
  const abandoned={...s,status:'active' as const,endedAt:null};const recovered=sessionsWithRecordedActivity([abandoned],[make('a',10,8)],[]);
  expect(abandoned.status).toBe('active');expect(recovered[0].status).toBe('completed');
 });
 it('depends on sets/reps and not a 24-hour abandoned workout timer',()=>{
  const list=[make('a',10,10),make('b',10,10)];
  const old={...s,startedAt:'2026-11-20T06:00:00.000Z'};
  expect(estimateResistanceKcal(list,[ex],60)).toBeGreaterThan(0);
  expect(totalSessionKcal(s,[],list,[ex])).toBe(totalSessionKcal(old,[],list,[ex]));
  expect(totalSessionKcal(s,[],[],[ex])).toBe(0);
 });
});
