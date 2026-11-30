import {useMemo,useState} from 'react';
import {useLiveQuery} from 'dexie-react-hooks';
import {addDays,addMonths,format,getDaysInMonth,isAfter,parseISO,startOfDay,startOfMonth,subMonths} from 'date-fns';
import {CalendarDays,Check,ChevronLeft,ChevronRight,Moon,Sparkles,Undo2} from 'lucide-react';
import {db} from './db';
import {dateForNight} from './logic';

type Props={notify:(message:string)=>void;cutoffHour:number};
const formatDay=(date:Date)=>format(date,'yyyy-MM-dd');
const week=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];

/** Completion-only night calendar. Absence always means unlogged (neutral gray). */
export default function SkincareTracker({notify,cutoffHour}:Props){
 const nightOfToday=dateForNight(new Date(),cutoffHour);
 const [selected,setSelected]=useState(nightOfToday);
 const [viewMonth,setViewMonth]=useState(()=>startOfMonth(parseISO(nightOfToday)));
 const [saving,setSaving]=useState(false);
 const nights=useLiveQuery(()=>db.skincare.toArray(),[],[])??[];
 const completed=useMemo(()=>new Set(nights.map(n=>n.date)),[nights]);
 const selectedDone=completed.has(selected);
 const monthTotal=nights.filter(n=>n.date.startsWith(format(viewMonth,'yyyy-MM'))).length;
 const calendarDays=useMemo(()=>{
  const first=startOfMonth(viewMonth);
  const mondayOffset=(first.getDay()+6)%7;
  const count=Math.ceil((mondayOffset+getDaysInMonth(viewMonth))/7)*7;
  return Array.from({length:count},(_,i)=>addDays(first,i-mondayOffset));
 },[viewMonth]);
 const choose=(day:string)=>{setSelected(day);setViewMonth(startOfMonth(parseISO(day)));};
 const toggle=async(day:string)=>{
  if(saving)return;
  if(isAfter(parseISO(day),startOfDay(parseISO(nightOfToday))))return;
  setSaving(true);
  try{
   if(completed.has(day)){
    await db.skincare.delete(day);
    notify(`Skincare entry removed for ${format(parseISO(day),'MMM d')}`);
   }else{
    await db.skincare.put({date:day,completedAt:new Date().toISOString()});
    notify(`Skincare completed for ${format(parseISO(day),'MMM d')}`);
   }
  }catch(e){notify(e instanceof Error?e.message:'Unable to save skincare entry');}
  finally{setSaving(false);}
 };
 return <div className="skincare-page">
  <section className="skincare-hero" aria-label="Skincare tracker introduction">
   <div className="skincare-hero-copy">
    <span className="skincare-kicker">A MOMENT FOR YOU</span>
    <h1>Night-time <em>skincare.</em></h1>
    <p>One little check-in before you sleep. No complicated routines, no missed-day penalties.</p>
    <span className="skincare-hero-label"><Moon size={16}/> Your evening ritual</span>
   </div>
   <div className="skincare-hero-icon" aria-hidden="true"><Sparkles size={74} strokeWidth={1.3}/></div>
  </section>
  <div className="skincare-summary">
   <div className="skincare-checkin">
    <span className="skincare-micro"><Moon size={15}/> SELECTED NIGHT</span>
    <h2>{format(parseISO(selected),'EEEE, d MMMM')}</h2>
    <p>{selectedDone?'Your skincare was logged for this night.':'This night is unmarked until you say it was done.'}</p>
    <button type="button" className={'skincare-toggle '+(selectedDone?'remove':'')} onClick={()=>void toggle(selected)} disabled={saving||selected>nightOfToday}>
     {selectedDone?<><Undo2 size={18}/> Undo completion</>:<><Check size={18}/> Mark skincare done</>}
    </button>
   </div>
   <div className="skincare-month-count">
    <span className="skincare-micro"><CalendarDays size={15}/> THIS MONTH</span>
    <div className="skincare-big-count">{monthTotal}<small>nights completed</small></div>
    <p>Only completed nights are coloured. All other dates stay gray.</p>
   </div>
  </div>
  <section className="skincare-calendar-panel" aria-label="Skincare completion calendar">
   <div className="skincare-calendar-head">
    <div><span className="skincare-micro">YOUR ROUTINE AT A GLANCE</span><h2>Monthly calendar</h2><p>Select any date to view or update that night.</p></div>
    <div className="skincare-calendar-nav">
     <button type="button" aria-label="Previous month" onClick={()=>setViewMonth(m=>subMonths(m,1))}><ChevronLeft size={20}/></button>
     <strong aria-live="polite">{format(viewMonth,'MMMM yyyy')}</strong>
     <button type="button" aria-label="Next month" onClick={()=>setViewMonth(m=>addMonths(m,1))}><ChevronRight size={20}/></button>
    </div>
   </div>
   <div className="skincare-calendar-grid" role="grid" aria-label={`${format(viewMonth,'MMMM yyyy')} skincare calendar`}>
    {week.map(day=><div className="skincare-weekday" key={day} role="columnheader">{day}</div>)}
    {calendarDays.map(date=>{
     const day=formatDay(date),inMonth=date.getMonth()===viewMonth.getMonth(),isDone=completed.has(day),isCurrent=day===nightOfToday,isSelected=selected===day;
     const future=day>nightOfToday;
     return <button key={day} type="button" role="gridcell" disabled={!inMonth||future} aria-label={`${format(date,'EEEE, d MMMM yyyy')}${isDone?', skincare completed':', unmarked'}`} aria-pressed={isSelected}
      className={['skincare-day',isDone?'done':'',!inMonth?'outside':'',isCurrent?'current':'',isSelected?'selected':''].join(' ')}
      onClick={()=>choose(day)}>
      <span>{format(date,'d')}</span>{isDone&&<Check size={13} strokeWidth={3} aria-hidden="true"/>}
     </button>;
    })}
   </div>
   <div className="skincare-legend"><span><i className="skincare-legend-gray"/> Not marked</span><span><i className="skincare-legend-done"/> Skincare done</span></div>
  </section>
 </div>;
}
