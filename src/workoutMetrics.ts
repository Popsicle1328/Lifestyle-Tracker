/** Workout-volume and calorie proxies. No stopwatch or set timestamps are required. */
import type {CardioInterval,ExerciseDefinition,LoadUnit,WorkoutSession,WorkoutSet} from './models';

export type VolumePoint={sessionId:string;date:string;unit:LoadUnit;volume:number;reps:number;sets:number;peakWeight:number|null;peakReps:number};
export type MuscleVolumeRow={exerciseId:string;exerciseName:string;unit:LoadUnit;volume:number;reps:number;sets:number};

/** Read-only compatibility for abandoned timed sessions: sets/cardio still count, without changing saved records. */
export function sessionsWithRecordedActivity(sessions:WorkoutSession[],sets:WorkoutSet[],cardio:CardioInterval[]):WorkoutSession[]{
 const withActivity=new Set([...sets.map(s=>s.sessionId),...cardio.map(c=>c.sessionId)]);
 return sessions.map(s=>s.status!=='completed'&&withActivity.has(s.id)?{...s,status:'completed' as const}:s);
}

export const volumeUnitLabel=(unit:LoadUnit)=>unit==='machine_level'?'level·reps (index)':unit==='bodyweight'?'reps (bodyweight)':'kg·reps ('+(unit==='kg_each'?'per dumbbell':unit==='stack_kg'?'stack':'total load')+')';

/** Uses the load exactly as entered. kg_each is NOT multiplied by two. Warm-ups excluded. */
export function setVolume(s:WorkoutSet):number|null {
 if(s.setKind==='warmup'||s.unit==='bodyweight'||s.weight===null)return null;
 const base=s.weight*s.reps;
 const drops=s.dropStages.filter(d=>d.unit===s.unit).reduce((acc,d)=>acc+d.weight*d.reps,0);
 return base+drops;
}
export const setRepetitions=(s:WorkoutSet)=>s.reps+s.dropStages.reduce((n,d)=>n+d.reps,0);

export function exerciseVolumeHistory(sets:WorkoutSet[],sessions:WorkoutSession[],exerciseId:string):VolumePoint[]{
 const sessionById=new Map(sessions.filter(s=>s.status==='completed').map(s=>[s.id,s]));
 const groups=new Map<string,VolumePoint>();
 for(const s of sets){
  if(s.exerciseId!==exerciseId||s.setKind==='warmup')continue;
  const session=sessionById.get(s.sessionId);if(!session)continue;
  const key=`${session.id}/${s.unit}`;
  let point=groups.get(key);
  if(!point){point={sessionId:session.id,date:session.date,unit:s.unit,volume:0,reps:0,sets:0,peakWeight:null,peakReps:0};groups.set(key,point);}
  point.sets++;point.reps+=setRepetitions(s);point.volume+=setVolume(s)??0;
  if(s.weight!==null&&(point.peakWeight===null||s.weight>point.peakWeight||(s.weight===point.peakWeight&&s.reps>point.peakReps))){point.peakWeight=s.weight;point.peakReps=s.reps;}
 }
 return [...groups.values()].sort((a,b)=>a.date.localeCompare(b.date)||a.sessionId.localeCompare(b.sessionId));
}

/** Never mixes machine levels, kg-per-hand and total kilograms as one number. */
export function muscleVolumeBreakdown(sets:WorkoutSet[],sessions:WorkoutSession[],exercises:ExerciseDefinition[],muscles:readonly string[]):MuscleVolumeRow[]{
 const sessionIds=new Set(sessions.filter(s=>s.status==='completed').map(s=>s.id));
 const byId=new Map(exercises.map(e=>[e.id,e]));const groups=new Map<string,MuscleVolumeRow>();
 for(const s of sets){
  if(!sessionIds.has(s.sessionId)||s.setKind==='warmup')continue;
  const ex=byId.get(s.exerciseId);if(!ex||!muscles.some(m=>ex.primaryMuscles.includes(m)))continue;
  const key=`${s.exerciseId}/${s.unit}`;
  let row=groups.get(key);
  if(!row){row={exerciseId:s.exerciseId,exerciseName:ex.name,unit:s.unit,volume:0,reps:0,sets:0};groups.set(key,row);}
  row.volume+=setVolume(s)??0;row.reps+=setRepetitions(s);row.sets++;
 }
 return [...groups.values()].sort((a,b)=>b.volume-a.volume||a.exerciseName.localeCompare(b.exerciseName));
}

/**
 * Low-confidence proxy from exercise category, effort, sets and repetitions.
 * METs cannot be uniquely inferred from a lift. Assumptions: 3 s per rep;
 * between logged rounds, 1 min at 1.4 MET; active sets ~3.5-6 MET.
 * Does not derive expenditure from elapsed session time or absolute load.
 */
export function estimateResistanceKcal(sets:WorkoutSet[],exercises:ExerciseDefinition[],massKg:number|null):number|null {
 if(massKg===null||!Number.isFinite(massKg)||massKg<=0)return null;
 const byId=new Map(exercises.map(e=>[e.id,e]));
 const recorded=sets.filter(s=>s.reps>0);
 if(!recorded.length)return 0;
 let activeKcal=0;
 for(const s of recorded){
  const ex=byId.get(s.exerciseId);
  const compound=/press|row|pulldown|pull.down|pull.up|chin.up|squat|deadlift|lunge|leg press/i.test(ex?.name??'');
  let met=compound?5:ex?.equipment==='bodyweight'?3.8:3.5;
  if(s.setKind==='warmup')met=2.5;
  if(s.effort==='near_failure')met=Math.min(6,met+0.5);
  if(s.effort==='failure')met=Math.min(6,met+1);
  const minutes=setRepetitions(s)*3/60;
  activeKcal+=met*3.5*massKg/200*minutes;
 }
 const distinctRounds=new Set(recorded.map(s=>s.supersetGroupId??s.id)).size;
 const assumedRestMin=Math.max(0,distinctRounds-1);
 const restKcal=1.4*3.5*massKg/200*assumedRestMin;
 return Math.round(activeKcal+restKcal);
}
