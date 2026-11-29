/** Read-only workout calendar projection. Never writes to Dexie or changes recorded sets. */
import type {CardioInterval,ExerciseDefinition,WorkoutSession,WorkoutSet} from './models';
import {muscleRegions} from './workoutFocus';
import {sessionsWithRecordedActivity} from './workoutMetrics';

export type MuscleCalendarEntry={id:string;name:string;setCount:number;role:'primary'|'secondary'};
export type MuscleCalendarGroup={id:string;label:string;exerciseCount:number;setCount:number;level:0|1|2|3;exercises:MuscleCalendarEntry[]};
export type MuscleCalendarDay={date:string;sessionCount:number;setCount:number;muscles:MuscleCalendarGroup[]};

/** Border thresholds count DISTINCT exercises with at least one non-warmup logged set.
 * A compound movement may count once in each of its primary AND secondary groups.
 * Multiple sets of the same exercise increase setCount but do not inflate exerciseCount.
 */
export function calendarLevel(exerciseCount:number):0|1|2|3 {
 return exerciseCount<=0?0:exerciseCount===1?1:exerciseCount===2?2:3;
}

export function buildMuscleCalendar(
 sessions:WorkoutSession[],
 sets:WorkoutSet[],
 exercises:ExerciseDefinition[],
 cardio:CardioInterval[]=[]
):MuscleCalendarDay[]{
 const recordedSessionIds=new Set([...sets.filter(s=>s.setKind!=='warmup').map(s=>s.sessionId),...cardio.map(c=>c.sessionId)]);
 const completed=sessionsWithRecordedActivity(sessions,sets,cardio).filter(s=>s.status==='completed'&&recordedSessionIds.has(s.id));
 const sessionById=new Map(completed.map(s=>[s.id,s]));
 const exerciseById=new Map(exercises.map(e=>[e.id,e]));
 type PartialGroup={label:string;exerciseRows:Map<string,MuscleCalendarEntry>};
 type PartialDay={sessionIds:Set<string>;sets:number;groups:Map<string,PartialGroup>};
 const days=new Map<string,PartialDay>();
 const getDay=(date:string)=>{
  let day=days.get(date);
  if(!day){day={sessionIds:new Set(),sets:0,groups:new Map()};days.set(date,day);}
  return day;
 };
 for(const session of completed){if(/^\d{4}-\d{2}-\d{2}$/.test(session.date))getDay(session.date).sessionIds.add(session.id);}
 for(const set of sets){
  if(set.setKind==='warmup')continue;
  const session=sessionById.get(set.sessionId);
  if(!session||!/^\d{4}-\d{2}-\d{2}$/.test(session.date))continue;
  const day=getDay(session.date);day.sets++;
  const ex=exerciseById.get(set.exerciseId);
  if(!ex){
   const group=day.groups.get('other')??{label:'Other',exerciseRows:new Map<string,MuscleCalendarEntry>()};
   day.groups.set('other',group);
   const row=group.exerciseRows.get(set.exerciseId)??{id:set.exerciseId,name:set.exerciseId,setCount:0,role:'primary' as const};
   row.setCount++;group.exerciseRows.set(set.exerciseId,row);continue;
  }
  const regions=muscleRegions.filter(region=>region.muscles.some(m=>ex.primaryMuscles.includes(m)||ex.secondaryMuscles.includes(m)));
  const matched=regions.length?regions:[{id:'other',label:'Other',muscles:[]}];
  for(const region of matched){
   const role:MuscleCalendarEntry['role']=region.muscles.some(m=>ex.primaryMuscles.includes(m))?'primary':'secondary';
   const group=day.groups.get(region.id)??{label:region.label,exerciseRows:new Map<string,MuscleCalendarEntry>()};
   day.groups.set(region.id,group);
   const row=group.exerciseRows.get(ex.id)??{id:ex.id,name:ex.name,setCount:0,role};
   row.setCount++;
   if(role==='primary')row.role='primary';
   group.exerciseRows.set(ex.id,row);
  }
 }
 // Cardio-only days are also workout days and display a cardio symbol.
 for(const interval of cardio){
  const session=sessionById.get(interval.sessionId);
  if(!session||!/^\d{4}-\d{2}-\d{2}$/.test(session.date))continue;
  const day=getDay(session.date);
  const group=day.groups.get('cardio')??{label:'Cardio',exerciseRows:new Map<string,MuscleCalendarEntry>()};
  day.groups.set('cardio',group);
  const row=group.exerciseRows.get(interval.kind)??{id:interval.kind,name:'Incline treadmill',setCount:0,role:'primary' as const};
  row.setCount++;
  group.exerciseRows.set(interval.kind,row);
 }
 return [...days.entries()].map(([date,day])=>({
  date,sessionCount:day.sessionIds.size,setCount:day.sets,
  muscles:[...day.groups.entries()].map(([id,group])=>{
   const entries=[...group.exerciseRows.values()].sort((a,b)=>b.setCount-a.setCount||a.name.localeCompare(b.name));
   return {id,label:group.label,exerciseCount:entries.length,setCount:entries.reduce((sum,e)=>sum+e.setCount,0),level:id==='cardio'?0:calendarLevel(entries.length),exercises:entries};
  }).sort((a,b)=>b.setCount-a.setCount||a.label.localeCompare(b.label))
 })).sort((a,b)=>a.date.localeCompare(b.date));
}
