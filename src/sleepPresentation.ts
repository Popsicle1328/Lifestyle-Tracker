/** Read-only Sleep dashboard projections. Dates are local yyyy-MM-dd keys. */
import {addDays,format,parseISO,subDays} from 'date-fns';
import type {CardioInterval,EnrichedSleep,WorkoutSession,WorkoutSet} from './models';

export type SleepBand='red'|'yellow'|'green'|'none';
/** Colour uses the adjusted sleep estimate, NOT raw time in bed. */
export function sleepBand(adjustedMinutes:number|null):SleepBand {
 if(adjustedMinutes===null||!Number.isFinite(adjustedMinutes))return 'none';
 if(adjustedMinutes<420||adjustedMinutes>600)return 'red';
 if(adjustedMinutes<480)return 'yellow';
 return 'green';
}
/** Count only completed workout sessions containing logged non-warmup sets or cardio. */
export function completedWorkoutDates(sessions:WorkoutSession[],sets:WorkoutSet[],cardio:CardioInterval[]):Set<string>{
 const active=new Set([...sets.filter(s=>s.setKind!=='warmup').map(s=>s.sessionId),...cardio.map(c=>c.sessionId)]);
 return new Set(sessions.filter(s=>s.status==='completed'&&active.has(s.id)&&/^\d{4}-\d{2}-\d{2}$/.test(s.date)).map(s=>s.date));
}
export function recentRecovery(records:EnrichedSleep[],workoutDates:Set<string>,lastDate:string){
 const from=format(subDays(parseISO(lastDate),6),'yyyy-MM-dd');
 const inWeek=(d:string)=>d>=from&&d<=lastDate;
 const byNight=new Map(records.map(r=>[r.sleepDate,r]));
 const worked=[...workoutDates].filter(inWeek).sort();
 const underSeven=worked.filter(d=>sleepBand(byNight.get(d)?.estimatedMinutes??null)==='red'&&(byNight.get(d)?.estimatedMinutes??Infinity)<420);
 const missing=worked.filter(d=>byNight.get(d)?.estimatedMinutes==null);
 const repeated=underSeven.filter(d=>{const following=format(addDays(parseISO(d),1),'yyyy-MM-dd');return following<=lastDate&&workoutDates.has(following);});
 return {from,to:lastDate,trainedDays:worked.length,underSeven,missing,repeated};
}
/** Return every entry in the selected month; if fewer than 7, backfill from older months.
 * Never include records from a later month, and do not duplicate entries. */
export function historyForMonth(records:EnrichedSleep[],month:string):EnrichedSleep[]{
 const beforeMonthEnd=[...records].filter(r=>r.sleepDate.slice(0,7)<=month).sort((a,b)=>b.sleepDate.localeCompare(a.sleepDate));
 const inMonth=beforeMonthEnd.filter(r=>r.sleepDate.startsWith(month));
 if(inMonth.length>=7)return inMonth;
 const older=beforeMonthEnd.filter(r=>!r.sleepDate.startsWith(month));
 return [...inMonth,...older.slice(0,7-inMonth.length)];
}
