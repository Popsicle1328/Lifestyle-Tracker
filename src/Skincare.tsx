import {useMemo,useRef,useState} from 'react';
import {useLiveQuery} from 'dexie-react-hooks';
import {addDays,addMonths,format,getDaysInMonth,parseISO,startOfMonth,subMonths} from 'date-fns';
import {CalendarDays,Check,ChevronLeft,ChevronRight,History,Moon,Sparkles,Undo2} from 'lucide-react';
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
 const dateInputRef=useRef<HTMLInputElement>(null);
 const nights=useLiveQuery(()=>db.skincare.toArray(),[],[])??[];
 const completed=useMemo(()=>new Set(nights.map(n=>n.date)),[nights]);
 const recentCompleted=useMemo(()=>[...nights].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,8),[nights]);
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
  if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||!Number.isFinite(parseISO(day).getTime())||formatDay(parseISO(day))!==day||day>nightOfToday)return;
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
  <section className="skincare-hero daymark-module-hero" aria-label="Skincare tracker introduction">
   <div className="skincare-hero-copy daymark-module-hero-copy">
    <span className="daymark-module-kicker">A MOMENT FOR YOU</span>
    <h1>Night-time<br/><em>skincare.</em></h1>
    <p>A small ritual before sleep. Log tonight or catch up on previous nights.</p>
    <div className="daymark-module-actions">
     <button type="button" className="daymark-module-button primary" disabled={saving} onClick={()=>void toggle(nightOfToday)}>{completed.has(nightOfToday)?<Undo2 size={16}/>:<Moon size={16}/>} {completed.has(nightOfToday)?'Undo tonight':'Mark tonight done'}</button>
     <button type="button" className="daymark-module-button secondary" onClick={()=>{dateInputRef.current?.focus();dateInputRef.current?.scrollIntoView({behavior:'smooth',block:'center'})}}><History size={16}/> Past nights</button>
    </div>
   </div>
   <div className="daymark-module-art" aria-hidden="true"><span className="daymark-module-orbit outer"/><span className="daymark-module-orbit inner"/><Sparkles className="daymark-module-glyph" size={80} strokeWidth={1.5}/><span className="daymark-module-spark">✦</span></div>
  </section>
  <div className="skincare-summary">
   <div className="skincare-checkin" id="skincare-selected-night">
    <span className="skincare-micro"><Moon size={15}/> SELECTED NIGHT</span>
    <h2>{format(parseISO(selected),'EEEE, d MMMM yyyy')}</h2>
    <p>{selectedDone?'Skincare completed for this night. You can undo it if needed.':'This night is unmarked. You can log it now or leave it gray.'}</p>
    <div className="skincare-date-tools">
     <label htmlFor="skincare-edit-date">Add or edit a past night</label>
     <div className="skincare-date-controls">
      <input ref={dateInputRef} id="skincare-edit-date" aria-label="Choose a skincare night to add or edit" type="date" max={nightOfToday} value={selected} onChange={event=>{const value=event.target.value;if(/^\d{4}-\d{2}-\d{2}$/.test(value)&&value<=nightOfToday)choose(value)}}/>
      <button type="button" onClick={()=>choose(nightOfToday)}>Tonight</button>
     </div>
     <small>Choose any previous date, then mark it completed or undo the entry. Unmarked nights stay gray.</small>
    </div>
    <button type="button" className={'skincare-toggle '+(selectedDone?'remove':'')} onClick={()=>void toggle(selected)} disabled={saving||selected>nightOfToday}>
     {selectedDone?<><Undo2 size={18}/> Remove completion</>:<><Check size={18}/> Mark skincare done</>}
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
  <section className="skincare-history-panel" aria-label="Previous skincare logs">
   <div className="skincare-history-head"><span className="skincare-micro"><History size={15}/> LOGGED NIGHTS</span><h2>Recent completions</h2><p>Edit a date using the calendar above, or remove an entry directly.</p></div>
   {recentCompleted.length===0?<p className="skincare-history-empty">No skincare nights logged yet. Pick an old date to add one.</p>:
    <div className="skincare-history-list">{recentCompleted.map(night=><div className="skincare-history-row" key={night.date}><button type="button" onClick={()=>choose(night.date)}><Check size={15}/><span>{format(parseISO(night.date),'EEE, d MMM yyyy')}</span></button><button type="button" className="skincare-history-remove" disabled={saving} aria-label={`Remove skincare for ${night.date}`} onClick={()=>void toggle(night.date)}><Undo2 size={15}/> Undo</button></div>)}</div>}
  </section>
 </div>;
}
