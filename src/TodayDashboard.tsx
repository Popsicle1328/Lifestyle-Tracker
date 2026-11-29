import {useEffect,useMemo,useRef,useState,type ReactNode} from 'react';
import {format,parseISO,subDays} from 'date-fns';
import {useLiveQuery} from 'dexie-react-hooks';
import {CartesianGrid,Line,LineChart,ReferenceLine,ResponsiveContainer,Tooltip,XAxis,YAxis} from 'recharts';
import {CalendarDays,Droplets,Dumbbell,Flame,Moon,Target,Utensils} from 'lucide-react';
import {db,getNutritionPrefs} from './db';
import {foodTotals} from './nutritionLogic';
import {DEFAULT_NUTRITION_PREFS,type EnrichedSleep,type Preferences} from './models';
import {minutesLabel} from './logic';
import {averageRecorded} from './recordedAverages';
import {sessionsWithRecordedActivity} from './workoutMetrics';
import {totalSessionKcal} from './workoutLogic';
import {percentOf,resolveTargets,sleepBar} from './targetLogic';
import WorkoutMuscleCalendar from './WorkoutMuscleCalendar';
import {trendScale} from './trendScale';

type Props={sleep:EnrichedSleep[];sleepPrefs:Preferences;onOpen:(tab:'sleep'|'nutrition'|'workout')=>void};
type Tab=Props['onOpen'] extends (tab:infer T)=>void?T:never;
type DataRow={date:string;value:number;adjusted?:number};
const dateKey=(d:Date)=>format(d,'yyyy-MM-dd');
const pretty=(n:number|null,digits=0)=>n===null?'—':n.toFixed(digits);
const hours=(minutes:number)=>Math.round(minutes/60*100)/100;

function ProgressBar({value,target,mode='linear'}:{value:number|null;target:number;mode?:'linear'|'sleep'}){
 if(mode==='sleep'){
  const state=sleepBar(value);
  return <div className="overview-progress" aria-label={value===null?'No sleep record':`Sleep ${minutesLabel(value)}, ${state.tone} zone`}>
   <div className="overview-progress-track sleep-track">
    <div className={'overview-progress-fill sleep-fill tone-'+state.tone} style={{width:state.percent+'%'}}/>
    {[{v:7,tone:'red'},{v:8,tone:'green'},{v:10,tone:'green'},{v:11,tone:'red'}].map(m=><i key={m.v} className={'sleep-marker marker-'+m.tone} title={m.v+' hours'} style={{left:(m.v/12*100)+'%'}}/>)}
   </div>
   <span className="overview-progress-caption">{value===null?'No logged night':'8–10h ideal'}</span>
  </div>;
 }
 const p=percentOf(value??0,target),filled=Math.min(100,p);
 return <div className="overview-progress">
  <div className="overview-progress-track linear-track" role="progressbar" aria-label="Daily target completion" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(filled)}>
   <div className="overview-progress-fill linear-fill" style={{width:filled+'%'}}/>
  </div>
  <span className="overview-progress-caption">{Math.round(p)}% of target</span>
 </div>;
}

const axisLabel=(n:number,unit:string)=>unit==='h'?`${Number(n.toFixed(1))}h`:unit==='L'?`${Number(n.toFixed(1))}`:n>=1000?`${Number((n/1000).toFixed(1))}k`:Number(n.toFixed(1)).toLocaleString('en-IN');
const targetLabel=(n:number,unit:string)=>`${unit==='L'?n.toFixed(2):Number(n.toFixed(unit==='h'?1:0)).toLocaleString('en-IN')} ${unit}`;

function TrendPanel({title,unit,data,secondaryLabel,target,upperTarget}:{title:string;unit:string;data:DataRow[];secondaryLabel?:string;target:number;upperTarget?:number}){
 const [month,setMonth]=useState('recent');
 const scrollRef=useRef<HTMLDivElement>(null);
 const months=useMemo(()=>[...new Set(data.map(d=>d.date.slice(0,7)))].sort().reverse(),[data]);
 const series=useMemo(()=>month==='recent'?data.slice(-30):data.filter(r=>r.date.startsWith(month)),[data,month]);
 useEffect(()=>{const el=scrollRef.current;if(el)el.scrollLeft=el.scrollWidth-el.clientWidth;},[month,series.length]);
 const scale=trendScale(series.flatMap(s=>[s.value,...(s.adjusted===undefined?[]:[s.adjusted])]),Math.max(target,upperTarget??0),unit);
 return <section className="overview-trend-card" data-trend={title.toLowerCase().replace(/\W+/g,'-')} aria-label={title+' trend'}>
  <div className="trend-card-head"><div><h3>{title}</h3><span>{series.length} logged {title==='Sleep'?'nights':'days'}</span></div>
   <select aria-label={title+' month'} value={month} onChange={e=>setMonth(e.target.value)}>
    <option value="recent">Latest 30 entries</option>
    {months.map(m=><option key={m} value={m}>{format(parseISO(m+'-01'),'MMM yyyy')}</option>)}
   </select>
  </div>
  {series.length===0?<div className="trend-empty">No recorded data in this period yet</div>:<>
   <div className="trend-chart-frame">
    <div className="trend-fixed-y" aria-label={`${title} Y axis from 0 to ${axisLabel(scale.max,unit)} ${unit}`}>
     <div className="trend-fixed-y-ticks" aria-hidden="true">{[...scale.ticks].reverse().map((t,i)=><span key={t} style={{top:(i/(scale.ticks.length-1)*100)+'%'}}>{axisLabel(t,unit)}</span>)}</div>
    </div>
    <div className="trend-scroll" ref={scrollRef} tabIndex={0} aria-label={title+' trend, scroll horizontally for earlier entries'}>
     <div className="trend-plot" style={{width:Math.max(100,series.length/7*100)+'%'}}>
      <ResponsiveContainer width="100%" height={222}>
       <LineChart data={series} margin={{top:12,right:15,bottom:0,left:0}}>
        <YAxis hide width={0} domain={[0,scale.max]} ticks={scale.ticks} allowDecimals={true}/>
        <CartesianGrid stroke="var(--overview-grid)" strokeDasharray="3 5" vertical horizontal/>
        <XAxis dataKey="date" height={25} tickFormatter={v=>format(parseISO(String(v)),'MMM d')} tick={{fontSize:10,fill:'var(--overview-muted)'}} axisLine={false} tickLine={false} minTickGap={14}/>
        <Tooltip labelFormatter={v=>format(parseISO(String(v)),'EEEE, MMM d')} formatter={(v,name)=>[`${Number(v).toFixed(unit==='h'||unit==='L'?2:0)} ${unit}`,String(name)]} contentStyle={{background:'var(--overview-tooltip)',border:'1px solid var(--overview-line)',borderRadius:12,color:'var(--overview-ink)',fontSize:11}}/>
        {upperTarget!==undefined&&<ReferenceLine y={upperTarget} stroke="var(--overview-target-upper)" strokeDasharray="2 5" strokeWidth={1.2} ifOverflow="extendDomain"/>}
        <ReferenceLine y={target} stroke="var(--overview-target)" strokeDasharray="7 4" strokeWidth={1.8} ifOverflow="extendDomain"/>
        <Line type="monotone" dataKey="value" name={title==='Sleep'?'Time in bed':title} stroke="var(--trend-primary)" strokeWidth={2.4} dot={{r:2.5,strokeWidth:0,fill:'var(--trend-primary)'}} activeDot={{r:5}} connectNulls={false} isAnimationActive={false}/>
        {secondaryLabel&&<Line type="monotone" dataKey="adjusted" name={secondaryLabel} stroke="var(--trend-secondary)" strokeWidth={2.3} dot={{r:2.5,strokeWidth:0,fill:'var(--trend-secondary)'}} activeDot={{r:5}} connectNulls={false} isAnimationActive={false}/>}
       </LineChart>
      </ResponsiveContainer>
     </div>
    </div>
   </div>
   <div className="trend-footer">
    <span>{secondaryLabel?<><i className="trend-key primary"/> In bed <i className="trend-key secondary"/> Adjusted</>:<>Swipe for history</>}</span>
    <span className="trend-target"><i className="trend-key target"/> Target {upperTarget!==undefined?`${target}–${upperTarget} ${unit}`:targetLabel(target,unit)}</span>
   </div>
  </>}
 </section>;
}

type MetricCard={name:string;value:string;detail:string;icon:ReactNode;className:string;tab:Tab;target?:number;number?:number;isSleep?:boolean};
export default function TodayDashboard({sleep,onOpen}:Props){
 const rawWorkouts=useLiveQuery(()=>db.workoutSessions.toArray(),[],[])??[];
 const cardios=useLiveQuery(()=>db.cardioIntervals.toArray(),[],[])??[];
 const sets=useLiveQuery(()=>db.workoutSets.toArray(),[],[])??[];
 const exercises=useLiveQuery(()=>db.exercises.toArray(),[],[])??[];
 const workouts=sessionsWithRecordedActivity(rawWorkouts,sets,cardios);
 const foods=useLiveQuery(()=>db.foodLogs.toArray(),[],[])??[];
 const waters=useLiveQuery(()=>db.waterLogs.toArray(),[],[])??[];
 const goals=useLiveQuery(()=>getNutritionPrefs(),[],DEFAULT_NUTRITION_PREFS)??DEFAULT_NUTRITION_PREFS;
 const targets=resolveTargets(goals);
 const today=dateKey(new Date());
 const lastSleep=[...sleep].reverse().find(s=>s.estimatedMinutes!==null);
 const consumed=foodTotals(foods.filter(f=>f.date===today));
 const drunk=waters.filter(w=>w.date===today).reduce((sum,w)=>sum+w.amountMl,0);
 const todayWorkouts=workouts.filter(w=>w.date===today&&w.status==='completed');
 const trained=sets.filter(s=>todayWorkouts.some(w=>w.id===s.sessionId)&&s.setKind!=='warmup').length;
 const burned=todayWorkouts.map(w=>totalSessionKcal(w,cardios.filter(c=>c.sessionId===w.id),sets,exercises)).reduce<number|null>((sum,n)=>n===null?sum:(sum??0)+n,null);
 const windows=[3,7,30].map(count=>{
  const first=dateKey(subDays(new Date(),count-1));const inRange=(d:string)=>d>=first&&d<=today;
  const nights=sleep.filter(s=>inRange(s.sleepDate)&&s.estimatedMinutes!==null).map(s=>s.estimatedMinutes!);
  const foodDays=[...new Set(foods.filter(f=>inRange(f.date)).map(f=>f.date))];
  const waterDays=[...new Set(waters.filter(w=>inRange(w.date)).map(w=>w.date))];
  const trainDays=[...new Set(workouts.filter(w=>inRange(w.date)&&w.status==='completed').map(w=>w.date))];
  return {days:count,sleep:averageRecorded(nights),sleepCount:nights.length,protein:averageRecorded(foodDays.map(d=>foodTotals(foods.filter(f=>f.date===d)).protein)),calories:averageRecorded(foodDays.map(d=>foodTotals(foods.filter(f=>f.date===d)).calories)),proteinCount:foodDays.length,water:averageRecorded(waterDays.map(d=>waters.filter(w=>w.date===d).reduce((sum,w)=>sum+w.amountMl,0))),waterCount:waterDays.length,training:trainDays.length};
 });
 const cards:MetricCard[]=[
  {name:'Sleep',value:minutesLabel(lastSleep?.estimatedMinutes??null),detail:lastSleep?`${format(parseISO(lastSleep.sleepDate),'MMM d')} · adjusted`:'No sleep logged',icon:<Moon size={21}/>,className:'sleep',tab:'sleep',number:lastSleep?.estimatedMinutes??undefined,isSleep:true},
  {name:'Protein',value:`${Math.round(consumed.protein)} g`,detail:`${targets.protein} g goal`,icon:<Utensils size={21}/>,className:'protein',tab:'nutrition',number:consumed.protein,target:targets.protein},
  {name:'Water',value:`${(drunk/1000).toFixed(2)} L`,detail:`${(targets.waterMl/1000).toFixed(2)} L goal`,icon:<Droplets size={21}/>,className:'water',tab:'nutrition',number:drunk,target:targets.waterMl},
  {name:'Calories',value:`${Math.round(consumed.calories)} kcal`,detail:`${targets.calories} kcal goal`,icon:<Flame size={21}/>,className:'calories',tab:'nutrition',number:consumed.calories,target:targets.calories},
  {name:'Workout',value:trained?`${trained} sets`:'No sets',detail:`${todayWorkouts.length} session${todayWorkouts.length===1?'':'s'} today`,icon:<Dumbbell size={21}/>,className:'workout',tab:'workout'}
 ];
 cards.push({name:'Workout energy',value:burned===null?'—':`~${Math.round(burned)} kcal`,detail:burned===null?'Not measured yet':'Estimated from logged activity',icon:<Flame size={21}/>,className:'calories',tab:'workout'});
 if(goals.workoutDaysPerWeek!=null)cards.push({name:'Training target',value:`${goals.workoutDaysPerWeek} days/week`,detail:'Weekly target',icon:<Target size={21}/>,className:'target',tab:'workout'});
 const loggedNights=sleep.filter(s=>s.bedMinutes!==null&&s.estimatedMinutes!==null).map(s=>({date:s.sleepDate,value:hours(s.bedMinutes!),adjusted:hours(s.estimatedMinutes!)})).sort((a,b)=>a.date.localeCompare(b.date));
 const foodDates=Array.from(new Set<string>(foods.map(f=>f.date))).sort();
 const proteinSeries=foodDates.map(date=>({date,value:Math.round(foodTotals(foods.filter(f=>f.date===date)).protein*10)/10}));
 const calorieSeries=foodDates.map(date=>({date,value:Math.round(foodTotals(foods.filter(f=>f.date===date)).calories)}));
 const waterDates=Array.from(new Set<string>(waters.map(w=>w.date))).sort();
 const waterSeries=waterDates.map(date=>({date,value:Math.round(waters.filter(w=>w.date===date).reduce((sum,w)=>sum+w.amountMl,0)/10)/100}));
 return <div className="today-view overview-v080">
  <section className="overview-dashboard-shell" aria-label="Daily overview and current metrics">
  <header className="overview-hero-card">
   <div className="overview-hero-copy">
    <span className="overview-hero-kicker">DAILY OVERVIEW</span>
    <h1>Your day, in one place.</h1>
    <p>Sleep, nutrition, training, and recovery — all within reach.</p>
    <time dateTime={today}>{format(new Date(),'EEEE, d MMMM yyyy')}</time>
   </div>
   <div className="overview-hero-art" aria-hidden="true">
    <span className="overview-hero-badge moon"><Moon size={18}/><em>Sleep</em></span>
    <span className="overview-hero-badge water"><Droplets size={18}/><em>Hydration</em></span>
    <span className="overview-hero-badge food"><Utensils size={18}/><em>Nutrition</em></span>
    <span className="overview-hero-badge training"><Dumbbell size={18}/><em>Workout</em></span>
   </div>
  </header>
  <div className="today-card-grid overview-card-grid">{cards.map(c=><button key={c.name} className={`today-metric overview-metric ${c.className}`} onClick={()=>onOpen(c.tab)}>
   <span className="today-metric-icon">{c.icon}</span>
   <span className="today-metric-title">{c.name}</span>
   <strong>{c.value}</strong><small>{c.detail}</small>
   {c.isSleep?<ProgressBar mode="sleep" value={lastSleep?.estimatedMinutes??null} target={720}/>:c.target&&<ProgressBar value={c.number??0} target={c.target}/>}
  </button>)}</div>
  </section>
  <section className="panel today-trends overview-rolling"><div className="section-head"><div><h3>Rolling windows</h3></div><CalendarDays size={18}/></div>
   <div className="today-table-wrap"><table className="today-table"><colgroup><col className="rolling-metric-col"/><col/><col/><col/></colgroup><thead><tr><th>Metric</th>{windows.map(w=><th key={w.days}>{w.days}d</th>)}</tr></thead><tbody>
    <tr><th><Moon size={15}/> Sleep</th>{windows.map(w=><td key={w.days}><strong>{w.sleep===null?'—':minutesLabel(Math.round(w.sleep))}</strong><small>{w.sleepCount} nights</small></td>)}</tr>
    <tr><th><Utensils size={15}/> Protein</th>{windows.map(w=><td key={w.days}><strong>{pretty(w.protein,0)} g</strong><small>{w.proteinCount} days</small></td>)}</tr>
    <tr><th><Droplets size={15}/> Water</th>{windows.map(w=><td key={w.days}><strong>{w.water===null?'—':(w.water/1000).toFixed(2)+' L'}</strong><small>{w.waterCount} days</small></td>)}</tr>
    <tr><th><Flame size={15}/> Calories</th>{windows.map(w=><td key={w.days}><strong>{w.calories===null?'—':Math.round(w.calories)+' kcal'}</strong><small>{w.proteinCount} days</small></td>)}</tr>
    <tr><th><Dumbbell size={15}/> Workout days</th>{windows.map(w=><td key={w.days}><strong>{w.training}/{w.days}</strong></td>)}</tr>
   </tbody></table></div>
  </section>
  <section className="overview-trend-stack"><div className="overview-section-heading"><h2>Trends</h2><span>Scroll each chart to explore history</span></div>
   <TrendPanel title="Sleep" unit="h" data={loggedNights} target={8} upperTarget={10} secondaryLabel="Adjusted"/>
   <TrendPanel title="Protein" unit="g" data={proteinSeries} target={targets.protein}/>
   <TrendPanel title="Water" unit="L" data={waterSeries} target={targets.waterMl/1000}/>
   <TrendPanel title="Calories" unit="kcal" data={calorieSeries} target={targets.calories}/>
   <WorkoutMuscleCalendar sessions={rawWorkouts} sets={sets} exercises={exercises} cardio={cardios}/>
  </section>
 </div>;
}
