import {describe, it, expect} from 'vitest';
import {recentExerciseSessions, relatedExerciseHistory} from './exerciseHistory';
import type {ExerciseDefinition, WorkoutSession, WorkoutSet} from './models';
const ex = (id:string, muscles:string[]):ExerciseDefinition => ({id,name:id,category:'back',equipment:'cable_machine',primaryMuscles:muscles,secondaryMuscles:[]});
const session = (id:string,date:string,status:WorkoutSession['status']='completed'):WorkoutSession => ({id,date,status,startedAt:date+'T08:00:00Z',endedAt:date+'T09:00:00Z',pauses:[],bodyWeightKg:null,notes:'',createdAt:date+'T08:00:00Z',updatedAt:date+'T09:00:00Z'});
const set = (sessionId:string,exerciseId:string,sequence:number):WorkoutSet => ({id:`${sessionId}-${sequence}`,sessionId,exerciseId,sequence,weight:20,reps:10,unit:'stack_kg',completedAt:'2026-11-17T09:00:00Z',startedAt:null,setKind:'working',dropStages:[],supersetGroupId:null,effort:'normal',notes:''});
describe('Workout history comparisons',()=>{
 it('shows latest three COMPLETED sessions, with all sets sorted numerically',()=>{
  const sessions=[session('s1','2026-11-01'),session('s2','2026-11-05'),session('s3','2026-11-09'),session('s4','2026-11-12'),session('s5','2026-11-17','active')];
  const sets=[set('s1','lat',1),set('s2','lat',1),set('s3','lat',2),set('s3','lat',1),set('s4','lat',1),set('s5','lat',1)];
  const history=recentExerciseSessions(sessions,sets,'lat');
  expect(history.map(h=>h.session.id)).toEqual(['s4','s3','s2']);
  expect(history[1].sets.map(s=>s.sequence)).toEqual([1,2]);
 });
 it('groups lat pulldowns and pullups by their primary lats, but not an unrelated exercise with only secondary overlap',()=>{
  const lat=ex('lat',['latissimus_dorsi']); const pull=ex('pullup',['latissimus_dorsi']);
  const unrelated:ExerciseDefinition={...ex('curl',['biceps_brachii']), secondaryMuscles:['latissimus_dorsi']};
  expect(relatedExerciseHistory(lat,[lat,pull,unrelated],[],[]).map(r=>r.exercise.id)).toEqual(['pullup']);
 });
});
