import {useMemo,useState} from 'react';
import {useLiveQuery} from 'dexie-react-hooks';
import {format,getDay,getDaysInMonth,parseISO,startOfMonth,subDays} from 'date-fns';
import {Activity,CalendarDays,Clock3,Dumbbell,Plus,Trash2,TrendingUp} from 'lucide-react';
import {db} from './db';
import {minutesLabel,timeOf} from './logic';
import {analyzeSleepFluctuations} from './sleepAnalysis';
import {completedWorkoutDates,historyForMonth,recentRecovery,sleepBand} from './sleepPresentation';
import type {EnrichedSleep,Preferences,SleepRecord} from './models';

type Props={records:EnrichedSleep[];prefs:Preferences;onEdit:(r:SleepRecord)=>void;onDelete:(r:SleepRecord)=>void;onAdd:()=>void};
const weekDays=['M','T','W','T','F','S','S'];
const dateKey=(d:Date)=>format(d,'yyyy-MM-dd');
const pretty=(s:string)=>format(parseISO(s),'MMM d, yyyy');

export default function SleepInsights({records,prefs,onEdit,onDelete,onAdd}:Props){
 const sessions=useLiveQuery(()=>db.workoutSessions.toArray(),[],[])??[];
 const sets=useLiveQuery(()=>db.workoutSets.toArray(),[],[])??[];
 const cardio=useLiveQuery(()=>db.cardioIntervals.toArray(),[],[])??[];
 const workoutDates=useMemo(()=>completedWorkoutDates(sessions,sets,cardio),[sessions,sets,cardio]);
 const today=dateKey(new Date());
 const month=today.slice(0,7);
 const monthStart=useMemo(()=>startOfMonth(parseISO(month+'-01')),[month]);
 const daysInMonth=getDaysInMonth(monthStart);
 const firstDayOffset=(getDay(monthStart)+6)%7;
 const byNight=useMemo(()=>new Map(records.map(r=>[r.sleepDate,r])),[records]);
 const thisMonth=records.filter(r=>r.sleepDate.startsWith(month)&&r.sleepDate<=today&&r.estimatedMinutes!==null);
 const ideal=thisMonth.filter(r=>sleepBand(r.estimatedMinutes)==='green').length;
 const outside=thisMonth.length-ideal;
 const elapsed=Math.min(daysInMonth,Number(today.slice(-2)));
 const unrecorded=elapsed-thisMonth.length;
 const recovery=useMemo(()=>recentRecovery(records,workoutDates,today),[records,workoutDates,today]);
 const fluctuations=useMemo(()=>analyzeSleepFluctuations(records,prefs).filter(x=>x.sleepDate>=recovery.from&&x.sleepDate<=recovery.to),[records,prefs,recovery.from,recovery.to]);
 const [selectedDay,setSelectedDay]=useState<string|null>(null);
 const picked=selectedDay?byNight.get(selectedDay):undefined;
 const calendarSlots:(string|null)[]=Array.from({length:firstDayOffset},()=>null);
 for(let n=1;n<=daysInMonth;n++)calendarSlots.push(format(new Date(monthStart.getFullYear(),monthStart.getMonth(),n),'yyyy-MM-dd'));
 while(calendarSlots.length%7)calendarSlots.push(null);
 const [selectedMonth,setSelectedMonth]=useState(month);
 const availableMonths=useMemo(()=>[...new Set([month,...records.map(r=>r.sleepDate.slice(0,7))])].sort().reverse(),[month,records]);
 const history=useMemo(()=>historyForMonth(records,selectedMonth),[records,selectedMonth]);
 const backfilled=history.some(r=>!r.sleepDate.startsWith(selectedMonth));
 return <>
  <div className="insights-grid sleep-insights-grid">
   <section className="panel sleep-fluctuations-panel" aria-label="Notable fluctuations and recovery summary">
    <div className="section-head"><div><div className="eyebrow">PAST 7 NIGHTS</div><h3>Notable fluctuations</h3><p>Changes in sleep timing or duration.</p></div><Activity size={19}/></div>
    <div className="sleep-fluctuations-scroll" role="region" tabIndex={0} aria-label="Fluctuations in the last seven nights; scroll to see more">
     {fluctuations.length?fluctuations.map(item=><div className="sleep-fluctuation-row" key={item.id}>
      <span className={'sleep-fluctuation-icon '+(item.kind==='timing'?'timing':'duration')}>{item.kind==='timing'?<Clock3 size={16}/>:<TrendingUp size={16}/>}</span>
      <div><strong>{format(parseISO(item.sleepDate),'MMM d')} · {item.title}</strong><small>{item.detail}</small></div>
     </div>):<div className="sleep-no-fluctuations">No notable fluctuations detected.</div>}
    </div>
    <div className="sleep-recovery-summary">
     <div className="sleep-recovery-top"><span><Dumbbell size={15}/> RECOVERY CHECK</span><strong>{recovery.underSeven.length}/{recovery.trainedDays}</strong></div>
     <p>Workout days followed by <b>under 7h</b> of estimated sleep in the past seven nights.</p>
     {recovery.repeated.length>0&&<p className="sleep-recovery-alert">You trained again the next day after short sleep on {recovery.repeated.map(pretty).join(', ')}. This may affect energy and recovery.</p>}
     {recovery.missing.length>0&&<small>Sleep not logged for {recovery.missing.length} workout {recovery.missing.length===1?'night':'nights'}; excluded from the under-7h count.</small>}
     {recovery.trainedDays===0&&<small>No completed workout sessions were logged in this period.</small>}
    </div>
   </section>
   <section className="panel sleep-monthly-panel">
    <div className="section-head"><div><div className="eyebrow">{format(monthStart,'MMMM yyyy').toUpperCase()}</div><h3>Monthly snapshot</h3><p>Adjusted sleep estimate · 8–10h ideal.</p></div><CalendarDays size={18}/></div>
    <div className="sleep-snapshot-summary"><div><strong>{ideal}</strong><span>ideal nights</span></div><div><strong>{outside}</strong><span>outside ideal</span></div><div><strong>{unrecorded}</strong><span>not recorded</span></div></div>
    <div className="sleep-month-calendar" style={{'--sleep-calendar-weeks':String(calendarSlots.length/7)} as import('react').CSSProperties} role="group" aria-label={`Sleep and workouts for ${format(monthStart,'MMMM yyyy')}`}>
     {weekDays.map((day,i)=><span key={i} role="columnheader" className="sleep-cal-weekday">{day}</span>)}
     {calendarSlots.map((date,i)=>{
      if(!date)return <span aria-hidden="true" className="sleep-cal-empty" key={'empty'+i}/>;
      const record=byNight.get(date),band=sleepBand(record?.estimatedMinutes??null),worked=workoutDates.has(date),isFuture=date>today;
      return <button type="button" key={date} className={`sleep-cal-date tone-${band} ${worked?'has-workout':''} ${date===today?'is-today':''} ${isFuture?'is-future':''} ${selectedDay===date?'is-selected':''}`}
       aria-label={`${pretty(date)}: ${record?.estimatedMinutes!=null?minutesLabel(record.estimatedMinutes)+' adjusted sleep, '+band:'No completed sleep record'}; ${worked?'workout logged':'no workout logged'}`}
       aria-pressed={selectedDay===date} onClick={()=>setSelectedDay(v=>v===date?null:date)}>
       <span>{Number(date.slice(-2))}</span><span className={'sleep-cal-marker tone-'+band} aria-hidden="true"/>{worked&&<Dumbbell className="sleep-cal-workout" size={11} aria-hidden="true"/>}
      </button>;
     })}
    </div>
    <div className="sleep-calendar-legend"><span><i className="legend-red"/>Under 7h / over 10h</span><span><i className="legend-yellow"/>7–8h</span><span><i className="legend-green"/>8–10h</span><span><Dumbbell size={12}/>Workout</span></div>
    {selectedDay&&<div className="sleep-calendar-selected"><strong>{format(parseISO(selectedDay),'EEE, MMM d')}</strong><span>{picked?.estimatedMinutes!=null?`${minutesLabel(picked.estimatedMinutes)} adjusted (${minutesLabel(picked.bedMinutes)} in bed)`:'No complete sleep entry'} · {workoutDates.has(selectedDay)?'Workout logged':'No workout logged'}</span></div>}
   </section>
  </div>
  <section className="panel sleep-history-panel" aria-label="Sleep history logbook">
   <div className="sleep-history-head"><div><div className="eyebrow">YOUR LOGBOOK</div><h3>Sleep history</h3><p>Seven entries visible · scroll for older nights.</p></div><div className="sleep-history-tools"><select aria-label="Sleep logbook month" value={selectedMonth} onChange={e=>setSelectedMonth(e.target.value)}>{availableMonths.map(m=><option value={m} key={m}>{format(parseISO(m+'-01'),'MMM yyyy')}</option>)}</select><button type="button" className="sleep-history-add" onClick={onAdd}><Plus size={15}/> Add</button></div></div>
   {backfilled&&<p className="sleep-history-backfill">Showing earlier nights to complete your most recent seven entries.</p>}
   <div className="sleep-history-scroll" role="region" tabIndex={0} aria-label="Sleep records; scroll vertically for older entries">
    {history.length?history.map(r=><div className="sleep-history-row" key={r.id}>
     <div className="sleep-history-date"><div><strong>{pretty(r.sleepDate)}</strong><span className="sleep-weekday-bubble">{format(parseISO(r.sleepDate),'EEE')}</span>{r.isDemo&&<span className="sleep-demo-bubble">DEMO</span>}</div><span className={'sleep-log-status tone-'+sleepBand(r.estimatedMinutes)}>{r.estimatedMinutes===null?'Open':sleepBand(r.estimatedMinutes)==='green'?'Ideal':sleepBand(r.estimatedMinutes)==='yellow'?'Short':'Outside'}</span></div>
     <div className="sleep-history-details"><span><small>Bed</small>{timeOf(r.bedtime)}</span><span><small>Wake</small>{r.wakeup?timeOf(r.wakeup):'Open'}</span><span><small>In bed</small>{minutesLabel(r.bedMinutes)}</span><span className="sleep-history-est"><small>Adjusted</small>{minutesLabel(r.estimatedMinutes)}</span></div>
     <div className="sleep-history-actions"><button type="button" onClick={()=>onEdit(r)} aria-label={'Edit sleep '+pretty(r.sleepDate)}>Edit</button><button type="button" onClick={()=>onDelete(r)} aria-label={'Delete sleep '+pretty(r.sleepDate)} title="Delete sleep record"><Trash2 size={15}/></button></div>
    </div>):<div className="sleep-history-empty">No sleep records in this month or earlier.</div>}
   </div>
  </section>
 </>;
}
