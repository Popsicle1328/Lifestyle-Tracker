import {useMemo,useState} from 'react';
import {addMonths,format,getDay,getDaysInMonth,parseISO,startOfMonth,subMonths} from 'date-fns';
import {ChevronLeft,ChevronRight} from 'lucide-react';
import type {CardioInterval,ExerciseDefinition,WorkoutSession,WorkoutSet} from './models';
import {buildMuscleCalendar,type MuscleCalendarDay,type MuscleCalendarGroup} from './muscleCalendarLogic';
import MuscleSymbol,{muscleSymbolNames} from './MuscleSymbols';

type Props={sessions:WorkoutSession[];sets:WorkoutSet[];exercises:ExerciseDefinition[];cardio:CardioInterval[]};
const weekNames=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const monthKey=(date:Date)=>format(date,'yyyy-MM');
const dateKey=(date:Date)=>format(date,'yyyy-MM-dd');

function MuscleToken({group,compact=false}:{group:MuscleCalendarGroup;compact?:boolean}){
 return <span className={`calendar-muscle-token level-${group.level}`} title={`${group.label}: ${group.exerciseCount} exercises, ${group.setCount} logged sets (${group.exercises.map(e=>e.name).join(', ')})`} aria-label={`${group.label}, ${group.exerciseCount} exercises, ${group.setCount} sets`}>
  <MuscleSymbol group={group.id} size={compact?14:17}/>{!compact&&<span>{group.label}</span>}
 </span>;
}

export default function WorkoutMuscleCalendar({sessions,sets,exercises,cardio}:Props){
 const days=useMemo(()=>buildMuscleCalendar(sessions,sets,exercises,cardio),[sessions,sets,exercises,cardio]);
 const dayByDate=useMemo(()=>new Map(days.map(day=>[day.date,day])),[days]);
 const [month,setMonth]=useState(()=>monthKey(new Date()));
 const [selected,setSelected]=useState<string|null>(null);
 const first=useMemo(()=>startOfMonth(parseISO(month+'-01')),[month]);
 const slots=useMemo(()=>{
  const offset=(getDay(first)+6)%7;
  const entries:(string|null)[]=Array.from({length:offset},()=>null);
  for(let n=1;n<=getDaysInMonth(first);n++)entries.push(format(new Date(first.getFullYear(),first.getMonth(),n),'yyyy-MM-dd'));
  while(entries.length%7!==0)entries.push(null);
  return entries;
 },[first]);
 const activeCount=days.filter(d=>d.date.startsWith(month)&&d.sessionCount>0).length;
 const selection=selected&&selected.startsWith(month)?dayByDate.get(selected):null;
 const current=dateKey(new Date());
 const availableMonths=useMemo(()=>{
  const set=new Set<string>([month,monthKey(new Date()),...days.map(d=>d.date.slice(0,7))]);
  for(let m=0;m<12;m++)set.add(monthKey(subMonths(new Date(),m)));
  return [...set].sort().reverse();
 },[month,days]);
 const changeMonth=(next:string)=>{setMonth(next);setSelected(null);};
 return <section className="overview-trend-card muscle-calendar" aria-label="Workout muscle calendar">
  <div className="trend-card-head"><div><h3>Workout calendar</h3><span>{activeCount} trained {activeCount===1?'day':'days'} this month</span></div>
   <div className="calendar-navigation">
    <button type="button" className="calendar-month-arrow" aria-label="Previous month" onClick={()=>changeMonth(monthKey(subMonths(first,1)))}><ChevronLeft size={17}/></button>
    <select aria-label="Workout calendar month" value={month} onChange={e=>changeMonth(e.target.value)}>
     {availableMonths.map(m=><option key={m} value={m}>{format(parseISO(m+'-01'),'MMM yyyy')}</option>)}
    </select>
    <button type="button" className="calendar-month-arrow" aria-label="Next month" onClick={()=>changeMonth(monthKey(addMonths(first,1)))}><ChevronRight size={17}/></button>
   </div>
  </div>
  <div className="muscle-calendar-grid" role="grid" aria-label={format(first,'MMMM yyyy')+' workouts'}>
   {weekNames.map(name=><div className="calendar-weekday" key={name} role="columnheader">{name}</div>)}
   {slots.map((date,i)=>{
    if(!date)return <div key={`empty-${i}`} className="muscle-calendar-empty" aria-hidden="true"/>;
    const day=dayByDate.get(date);const groups=day?.muscles??[];
    const name=format(parseISO(date),'EEE, MMM d');
    return <button type="button" key={date} className={`muscle-calendar-day ${day?.sessionCount?'worked':''} ${date===current?'is-today':''} ${selected===date?'selected':''}`} aria-label={`${name}: ${day?.sessionCount??0} workouts, ${day?.setCount??0} sets${groups.length?', '+groups.map(g=>g.label).join(', '):''}`} aria-pressed={selected===date} onClick={()=>setSelected(selected===date?null:date)}>
     <span className="calendar-day-number">{parseISO(date).getDate()}</span>
     <span className="calendar-day-symbols" aria-hidden="true">{groups.slice(0,4).map(group=><MuscleToken key={group.id} group={group} compact/>)}</span>
     {groups.length>4&&<span className="calendar-extra">+{groups.length-4}</span>}
     {day?.sessionCount&&!groups.length?<span className="calendar-workout-dot" aria-hidden="true"/>:null}
    </button>;
   })}
  </div>
  <div className="muscle-calendar-legend" aria-label="Muscle symbol border intensity">
   <span><i className="calendar-legend-border level-1"/>1 exercise</span>
   <span><i className="calendar-legend-border level-2"/>2 exercises</span>
   <span><i className="calendar-legend-border level-3"/>3+ exercises</span>
  </div>
  {selected&&selected.startsWith(month)&&<div className="muscle-calendar-detail" role="status">
   <div className="calendar-detail-heading"><strong>{format(parseISO(selected),'EEEE, MMM d')}</strong><small>{selection?`${selection.sessionCount} session${selection.sessionCount===1?'':'s'} · ${selection.setCount} working sets`:'Rest day / no logged workout'}</small></div>
   {selection&&selection.muscles.length>0&&<div className="calendar-day-expanded">{selection.muscles.map(group=><div key={group.id} className="calendar-expanded-muscle"><MuscleToken group={group}/><small>{group.exerciseCount} exercise{group.exerciseCount===1?'':'s'} · {group.setCount} {group.id==='cardio'?'intervals':'sets'}</small><p>{group.exercises.map(e=>`${e.name} (${e.setCount} ${group.id==='cardio'?'intervals':'sets'}${e.role==='secondary'?', secondary':''})`).join(' · ')}</p></div>)}</div>}
  </div>}
  <details className="muscle-symbol-library"><summary>Muscle symbol library</summary><div className="muscle-symbol-library-grid">{Object.entries(muscleSymbolNames).map(([id,label])=><span key={id}><MuscleSymbol group={id} size={18}/>{label}</span>)}</div></details>
 </section>;
}
