import {describe,expect,it} from 'vitest';
import {buildMuscleCalendar,calendarLevel} from './muscleCalendarLogic';
import type {CardioInterval,ExerciseDefinition,WorkoutSession,WorkoutSet} from './models';

const workout=(id:string,date='2026-11-29',status:WorkoutSession['status']='completed')=>({id,date,status} as WorkoutSession);
const exercise=(id:string,primary:string[],secondary:string[]=[])=>({id,name:id,category:'strength',equipment:'dumbbell',primaryMuscles:primary,secondaryMuscles:secondary} as ExerciseDefinition);
const set=(id:string,exerciseId:string,sessionId='day1',setKind:WorkoutSet['setKind']='working')=>({id,exerciseId,sessionId,setKind,reps:8} as WorkoutSet);

describe('Workout muscle calendar',()=>{
 it('uses unique completed exercises with recorded sets, including secondary muscles',()=>{
  const sessions=[workout('day1')];
  const catalog=[
   exercise('curl',['biceps_brachii'],['brachioradialis']),
   exercise('row',['latissimus_dorsi'],['biceps_brachii']),
   exercise('chin',['biceps_brachii'],['latissimus_dorsi'])
  ];
  const entries=[set('s1','curl'),set('s2','curl'),set('s3','curl'),set('s4','row'),set('s5','chin')];
  const result=buildMuscleCalendar(sessions,entries,catalog);
  expect(result).toHaveLength(1);
  expect(result[0].setCount).toBe(5);
  const biceps=result[0].muscles.find(m=>m.id==='biceps')!;
  expect(biceps.exerciseCount).toBe(3);
  expect(biceps.setCount).toBe(5);
  expect(biceps.level).toBe(3);
  expect(biceps.exercises.find(e=>e.id==='row')?.role).toBe('secondary');
  expect(result[0].muscles.find(m=>m.id==='forearms')?.exerciseCount).toBe(1);
  expect(result[0].muscles.find(m=>m.id==='back')?.exerciseCount).toBe(2);
 });
 it('uses yellow for one, light green for two and dark green for three or more distinct exercises',()=>{
  expect([0,1,2,3,5].map(calendarLevel)).toEqual([0,1,2,3,3]);
 });
 it('ignores warmups and completed sessions without activity; does not mutate source records',()=>{
  const sessions=[workout('day1'),workout('no-activity','2026-11-28')];
  const catalog=[exercise('curl',['biceps_brachii'])];
  const entries=[set('warmup','curl','day1','warmup'),set('actual','curl')];
  const before=JSON.stringify({sessions,catalog,entries});
  const results=buildMuscleCalendar(sessions,entries,catalog);
  expect(results).toHaveLength(1);
  expect(results[0].setCount).toBe(1);
  expect(results[0].muscles.find(g=>g.id==='biceps')?.level).toBe(1);
  expect(JSON.stringify({sessions,catalog,entries})).toBe(before);
 });
 it('counts cardio-only activity even when a legacy session is still marked active',()=>{
  const sessions=[workout('cardio-day','2026-11-27','active')];
  const intervals=[{id:'c',sessionId:'cardio-day',kind:'incline_treadmill'} as CardioInterval];
  const result=buildMuscleCalendar(sessions,[],[],intervals);
  expect(result).toHaveLength(1);
  expect(result[0].sessionCount).toBe(1);
  expect(result[0].muscles.map(g=>g.id)).toEqual(['cardio']);
 });
});
