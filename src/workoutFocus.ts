import {differenceInCalendarDays,format,parseISO,subDays} from 'date-fns';
import type {ExerciseDefinition,WorkoutSession,WorkoutSet} from './models';

export const muscleRegions = [
 {id:'chest',label:'Chest',muscles:['sternocostal_pectoralis_major','clavicular_pectoralis_major','pectoralis_major']},
 {id:'shoulders',label:'Shoulders',muscles:['anterior_deltoid','lateral_deltoid','posterior_deltoid']},
 {id:'biceps',label:'Biceps',muscles:['biceps_brachii','brachialis']},
 {id:'triceps',label:'Triceps',muscles:['triceps_brachii']},
 {id:'forearms',label:'Forearms',muscles:['wrist_flexors','finger_flexors','wrist_extensors','brachioradialis']},
 {id:'back',label:'Back',muscles:['latissimus_dorsi','rhomboids','middle_trapezius','lower_trapezius','upper_trapezius','teres_major']},
 {id:'quads',label:'Quadriceps',muscles:['quadriceps']},
 {id:'hamstrings',label:'Hamstrings',muscles:['hamstrings']},
 {id:'glutes',label:'Glutes',muscles:['gluteus_maximus']},
 {id:'calves',label:'Calves',muscles:['gastrocnemius','soleus']},
 {id:'core',label:'Abs & core',muscles:['core_stabilizers','rectus_abdominis','obliques']},
] as const;
export type Split='all'|'push'|'pull'|'legs';
export type Region = typeof muscleRegions[number]['id'];
export function regionOf(exercise:ExerciseDefinition):string[]{
 return muscleRegions.filter(r=>r.muscles.some(m=>exercise.primaryMuscles.includes(m))).map(r=>r.id);
}
export function splitOf(exercise:ExerciseDefinition):Split|'core'|'other' {
 if(exercise.splitOverride)return exercise.splitOverride;
 const groups=regionOf(exercise);
 if(groups.some(g=>['chest','shoulders','triceps'].includes(g)))return 'push';
 if(groups.some(g=>['back','biceps','forearms'].includes(g)))return 'pull';
 if(groups.some(g=>['quads','hamstrings','glutes','calves'].includes(g)))return 'legs';
 if(groups.includes('core'))return 'core';
 return 'other';
}
export function matchesExercise(e:ExerciseDefinition,region:string,split:Split):boolean {
 return e.category!=='cardio'&&(region==='all'||regionOf(e).includes(region))&&(split==='all'||splitOf(e)===split);
}
export const muscleTint:Record<string,string>={chest:'#e9edff',shoulders:'#e8defe',biceps:'#e9ddff',triceps:'#ffdfed',forearms:'#e8e7fb',back:'#d9f3ec',quads:'#ffe5d2',hamstrings:'#ffe4cf',glutes:'#ffe0d8',calves:'#ffe6d7',core:'#fff2d7'};
export const muscleInk:Record<string,string>={chest:'#5366b5',shoulders:'#7954b7',biceps:'#7756ad',triceps:'#b74e80',forearms:'#655ba0',back:'#167e70',quads:'#ad6a31',hamstrings:'#b77733',glutes:'#bb6c54',calves:'#aa7040',core:'#9c7829'};
export function primaryRegions(exercises:ExerciseDefinition[]):string[]{return [...new Set(exercises.flatMap(regionOf))];}
export function sessionMuscles(sessionId:string,sets:WorkoutSet[],byId:Map<string,ExerciseDefinition>):string[]{
 const e=sets.filter(s=>s.sessionId===sessionId&&s.setKind!=='warmup').map(s=>byId.get(s.exerciseId)).filter((e):e is ExerciseDefinition=>!!e);
 return primaryRegions(e);
}
export type FocusSuggestion={split:'push'|'pull'|'legs';title:string;reason:string;groups:{id:string;label:string;daysAgo:number|null;trainingDays30:number}[];exercises:ExerciseDefinition[];optionalCardio:string;coreExercises:ExerciseDefinition[];coreOverdue:boolean};
/** Physique-oriented training priorities chosen by the user; not a recovery diagnosis. */
export const physiqueWeights:Record<string,number>={shoulders:3.2,back:3.1,biceps:3,triceps:2.9,forearms:1.6,chest:1.7,core:1.6,quads:0.55,hamstrings:0.55,glutes:0.55,calves:0.55};
export function recommendFocus(sessions:WorkoutSession[],sets:WorkoutSet[],exercises:ExerciseDefinition[],atDate=new Date()):FocusSuggestion {
 const byId=new Map(exercises.map(e=>[e.id,e]));
 const currentKey=format(atDate,'yyyy-MM-dd');
 const completed=sessions.filter(s=>s.status==='completed'&&s.date<=currentKey).sort((a,b)=>b.date.localeCompare(a.date)||b.startedAt.localeCompare(a.startedAt));
 const regions=muscleRegions.map(r=>{
  const days=new Set<string>();
  for(const set of sets){if(set.setKind==='warmup')continue;
   const session=sessions.find(s=>s.id===set.sessionId);const e=byId.get(set.exerciseId);
   if(session?.status==='completed'&&e&&r.muscles.some(m=>e.primaryMuscles.includes(m)))days.add(session.date);
  }
  const ordered=[...days].sort();const last=ordered.at(-1);
  const daysAgo=last?Math.max(0,differenceInCalendarDays(atDate,parseISO(last))):null;
  const thirtyAgo=format(subDays(atDate,29),'yyyy-MM-dd');
  return {id:r.id,label:r.label,daysAgo,trainingDays30:ordered.filter(d=>d>=thirtyAgo).length};
 });
 const categories:{split:'push'|'pull'|'legs';focus:string[]}[]=[
  {split:'push',focus:['shoulders','triceps','chest']},
  {split:'pull',focus:['back','biceps','forearms']},
  {split:'legs',focus:['quads','hamstrings','glutes','calves']},
 ];
 const recentSplits=completed.slice(0,8).map(s=>{
  const ids=new Set(sets.filter(x=>x.sessionId===s.id&&x.setKind!=='warmup').map(x=>x.exerciseId));
  return categories.map(c=>({split:c.split,count:exercises.filter(e=>ids.has(e.id)&&splitOf(e)===c.split).length})).sort((a,b)=>b.count-a.count)[0];
 }).filter(x=>x.count>0).map(x=>x.split);
 const lastWorkout=completed[0];
 const gap=lastWorkout?Math.max(0,differenceInCalendarDays(atDate,parseISO(lastWorkout.date))):null;
 // After a long break start with a focused upper-body day; never suggest everything at once.
 let target:'push'|'pull'|'legs';
 if(gap===null||gap>=7){target=recentSplits[0]==='push'?'pull':'push';}
 else {
  const ranked=categories.filter(c=>c.split!=='legs').map(c=>{
   const members=regions.filter(r=>c.focus.includes(r.id));
   const score=members.reduce((sum,r)=>{
    const idealGap=r.id==='chest'?5:4;
    const days=r.daysAgo??idealGap+2;
    const unmet=Math.min(1.8,days/idealGap);
    return sum+(physiqueWeights[r.id]??1)*(unmet+0.18/(1+r.trainingDays30));
   },0)/members.length;
   return {split:c.split,score:score-(recentSplits[0]===c.split?2.1:0)};
  }).sort((a,b)=>b.score-a.score);
  target=ranked[0].split;
  // Maintenance legs at most occasionally, not because untrained legs dominate recency.
  const legRegion=regions.filter(r=>['quads','hamstrings','glutes','calves'].includes(r.id));
  const lastLegDays=Math.min(...legRegion.map(r=>r.daysAgo??999));
  const upperSinceLeg=recentSplits.findIndex(s=>s==='legs');
  const upperSessions=upperSinceLeg===-1?recentSplits.length:upperSinceLeg;
  if(completed.length>=4&&upperSessions>=4&&lastLegDays>=12)target='legs';
 }
 const primary=categories.find(c=>c.split===target)!;
 const focus=regions.filter(r=>primary.focus.includes(r.id)).sort((a,b)=>{
  const aa=(a.daysAgo??6)*(physiqueWeights[a.id]??1);
  const bb=(b.daysAgo??6)*(physiqueWeights[b.id]??1);
  return bb-aa;
 });
 const recommended=exercises.filter(e=>splitOf(e)===target).sort((a,b)=>{
  const ai=focus.findIndex(r=>regionOf(a).includes(r.id));const bi=focus.findIndex(r=>regionOf(b).includes(r.id));
  return (ai===-1?99:ai)-(bi===-1?99:bi)||a.name.localeCompare(b.name);
 }).slice(0,5);
 const optionalCore=regions.find(r=>r.id==='core');
 const coreOverdue=!!optionalCore&&(optionalCore.daysAgo===null||optionalCore.daysAgo>=5);
 const addCore=coreOverdue&&target==='pull';
 const coreExercises=addCore?exercises.filter(e=>splitOf(e)==='core').slice(0,2):[];
 const coreNote=addCore?' Optional core work fits alongside this back-focused day.':'';
 const reason=gap!==null&&gap>=7
  ?`Returning after ${gap} days away: begin with one manageable upper-body split, not every overdue muscle.${coreNote}`
  :target==='legs'
    ?'Legs are suggested for proportion and maintenance after several upper-body sessions, not as your main physique priority.'
    :`Biases shoulders, arms and back toward your physique goal; uses training recency without allowing legs to crowd out upper-body work.${coreNote}`;
 return {split:target,title:`${target[0].toUpperCase()+target.slice(1)}${addCore?' + core':''} suggested`,reason,groups:focus,exercises:recommended,optionalCardio:'Optional incline treadmill walk: log speed, incline and minutes in Cardio.',coreExercises,coreOverdue};
}
