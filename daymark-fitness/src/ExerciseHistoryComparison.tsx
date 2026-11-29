import {useMemo, useState} from 'react';
import {format, parseISO} from 'date-fns';
import {ArrowRight, BookOpen, History} from 'lucide-react';
import {CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis} from 'recharts';
import type {ExerciseDefinition, LoadUnit, WorkoutSession, WorkoutSet} from './models';
import {recentExerciseSessions, relatedExerciseHistory, type ExerciseSessionHistory} from './exerciseHistory';
import {muscleRegions} from './workoutFocus';

const unitLabel: Record<LoadUnit, string> = {
 kg_each: 'kg/hand', kg_total: 'kg total', machine_level: 'level', stack_kg: 'stack kg', bodyweight: 'BW',
};
function loadLabel(weight: number | null, unit: LoadUnit) {
 return unit === 'bodyweight' ? 'Bodyweight' : `${weight ?? '—'} ${unitLabel[unit]}`;
}
function dateLabel(isoDate: string) {
 return format(parseISO(isoDate), 'MMM d, yyyy');
}

function setVolumeValue(set: WorkoutSet) {
 const base = set.unit === 'bodyweight' ? set.reps : (set.weight ?? 0) * set.reps;
 const drops = set.dropStages.reduce((sum, stage) => sum + (stage.unit === 'bodyweight' ? stage.reps : stage.weight * stage.reps), 0);
 return base + drops;
}
function SetTable({history}:{history:ExerciseSessionHistory}) {
 return <table className="comparison-set-table">
  <thead><tr><th scope="col">Set</th><th scope="col">Load</th><th scope="col">Reps</th></tr></thead>
  <tbody>{history.sets.map(set => <tr key={set.id}>
    <td>{set.sequence}{set.setKind === 'warmup' && <small className="comparison-tag">Warm-up</small>}{set.setKind === 'dropset' && <small className="comparison-tag">Drop set</small>}{set.supersetGroupId && <small className="comparison-tag">Superset</small>}{set.timestampSource === 'manual' && <small className="comparison-tag">Edited</small>}</td>
    <td>{loadLabel(set.weight, set.unit)}{set.dropStages.map((stage, i) => <small className="comparison-stage" key={i}>→ {loadLabel(stage.weight, stage.unit)}</small>)}</td>
    <td>{set.reps}{set.dropStages.map((stage, i) => <small className="comparison-stage" key={i}>→ {stage.reps}</small>)}</td>
  </tr>)}</tbody>
 </table>;
}
export default function ExerciseHistoryComparison({selected, exercises, sessions, sets, onSelectExercise}:{
 selected: ExerciseDefinition | undefined;
 exercises: ExerciseDefinition[];
 sessions: WorkoutSession[];
 sets: WorkoutSet[];
 onSelectExercise: (id: string) => void;
}) {
 const [showAll, setShowAll] = useState(false);
 const past = useMemo(() => recentExerciseSessions(sessions, sets, selected?.id ?? '', 3), [sessions, sets, selected?.id]);
 const related = useMemo(() => relatedExerciseHistory(selected, exercises, sessions, sets), [selected, exercises, sessions, sets]);
 const volumeRows = useMemo(() => {
  if (!selected) return [] as {key:string; date:string; label:string; volume:number; reps:number; setCount:number; unit:LoadUnit}[];
  const rows = sessions.map(session => {
   const relevant = sets.filter(row => row.sessionId === session.id && row.exerciseId === selected.id && row.setKind !== 'warmup');
   if (!relevant.length) return null;
   const unit = relevant[0].unit;
   const volume = relevant.reduce((sum, row) => sum + setVolumeValue(row), 0);
   const reps = relevant.reduce((sum, row) => sum + row.reps + row.dropStages.reduce((n, stage) => n + stage.reps, 0), 0);
   return {key:session.id, date:session.date, label:format(parseISO(session.date), 'MMM d'), volume, reps, setCount:relevant.length, unit};
  }).filter((row): row is {key:string; date:string; label:string; volume:number; reps:number; setCount:number; unit:LoadUnit} => !!row)
    .sort((a,b) => a.date.localeCompare(b.date));
  const latestUnit = rows.at(-1)?.unit;
  return latestUnit ? rows.filter(row => row.unit === latestUnit) : [];
 }, [selected, sessions, sets]);
 const volumeMax = volumeRows.length ? Math.max(...volumeRows.map(row => row.volume), 1) : 1;
 if (!selected) return null;
 const primaryGroups = muscleRegions.filter(region => region.muscles.some(m => selected.primaryMuscles.includes(m)));
 const withHistory = related.filter(item => item.sessions.length);
 const withoutHistory = related.filter(item => !item.sessions.length);
 const visibleRelated = showAll ? withHistory : withHistory.slice(0, 6);
 return <section className="panel exercise-comparison" aria-label={`Recent performance for ${selected.name}`}>
  <div className="section-head"><div>
    <div className="eyebrow">YOUR PREVIOUS PERFORMANCE</div><h3><History size={18} aria-hidden="true"/> {selected.name}</h3>
    <p>Compare your sets, loads and repetitions across your last three completed sessions.</p>
  </div></div>
  <div className="comparison-muscles" aria-label="Primary muscle groups">
   {primaryGroups.map(group => <span key={group.id}>{group.label}</span>)}
   {!primaryGroups.length && <span>Check exercise muscle mapping</span>}
  </div>
  <div className="comparison-three-scroll" role="region" tabIndex={0} aria-label="Three most recent exercise sessions, scroll horizontally on small screens">
   <div className="comparison-three">
    {Array.from({length: 3}, (_, index) => {
      const match = past[index];
      return <div className="comparison-session" key={match?.session.id ?? `empty-${index}`}>
        <div className="comparison-session-title">
          <strong>{match ? dateLabel(match.session.date) : `Previous session ${index + 1}`}</strong>
          {match && <small>{match.session.isDemo ? 'Demo · ' : ''}{match.sets.length} sets</small>}
        </div>
        {match ? <SetTable history={match}/> : <p className="comparison-empty">No earlier record for this exercise</p>}
      </div>;
    })}
   </div>
  </div>
  <div className="comparison-volume-block">
   <div className="comparison-volume-head"><div><div className="eyebrow">SESSION VOLUME</div><h4>Total volume trend</h4></div></div>
   {volumeRows.length ? <div className="comparison-volume-shell">
    <div className="comparison-volume-axis"><ResponsiveContainer width="100%" height="100%"><LineChart data={volumeRows} margin={{top:12,right:0,left:0,bottom:26}}><YAxis width={38} domain={[0, Math.ceil(volumeMax * 1.1)]} tick={{fontSize:11,fill:'var(--comparison-axis,#75839a)'}} tickLine={false} axisLine={false}/></LineChart></ResponsiveContainer></div>
    <div className="comparison-volume-scroll" role="region" tabIndex={0} aria-label="Volume trend across previous sessions"><div className="comparison-volume-plot" style={{width:`${Math.max(volumeRows.length * 64, 320)}px`}}><ResponsiveContainer width="100%" height="100%"><LineChart data={volumeRows} margin={{top:12,right:18,left:0,bottom:26}}><CartesianGrid stroke="var(--comparison-grid,#e4e9f2)" strokeDasharray="3 3" vertical={false}/><XAxis dataKey="label" tick={{fontSize:11,fill:'var(--comparison-axis,#75839a)'}} tickLine={false} axisLine={{stroke:'var(--comparison-grid,#e4e9f2)'}} padding={{left:8,right:18}}/><YAxis hide domain={[0, Math.ceil(volumeMax * 1.1)]}/><Tooltip formatter={(value:number)=>[Number(value).toFixed(1), volumeRows.at(-1)?.unit==='bodyweight'?'reps':'load × reps']} labelFormatter={(_,payload)=>payload?.[0]?.payload?.date ? dateLabel(payload[0].payload.date) : ''}/><Line type="monotone" dataKey="volume" name="Volume" stroke="var(--comparison-line,#7d69e1)" strokeWidth={3} dot={{r:4,fill:'var(--comparison-line,#7d69e1)'}} activeDot={{r:6}}/></LineChart></ResponsiveContainer></div></div>
   </div> : <p className="comparison-empty">Log this exercise on multiple days to see its total session volume trend.</p>}
  </div>
  <div className="comparison-related-heading"><div>
    <div className="eyebrow">SAME PRIMARY MUSCLES</div><h4>Related exercises & previous sets</h4>
    <p>Exercises below share one or more primary muscle targets. Loads on different machines or movement patterns are not directly comparable.</p>
  </div><BookOpen size={19} aria-hidden="true"/></div>
  {visibleRelated.length ? <div className="comparison-related-list">
    {visibleRelated.map(({exercise, sessions: history, sharedPrimaryMuscles}) => <div className="comparison-related-item" key={exercise.id}>
      <div className="comparison-related-title"><div><strong>{exercise.name}</strong><small>{sharedPrimaryMuscles.length ? 'Shared: ' + sharedPrimaryMuscles.map(s => s.replaceAll('_', ' ')).join(', ') : 'Same primary muscle group'}</small></div>
        <button type="button" className="tiny-action" onClick={() => onSelectExercise(exercise.id)} aria-label={`Select ${exercise.name} to log sets`}>Log this <ArrowRight size={13}/></button>
      </div>
      <div className="comparison-related-history">
        {history.map(({session, sets: rows}) => <div key={session.id} className="comparison-related-day"><span>{dateLabel(session.date)}{session.isDemo ? ' · Demo' : ''}</span><strong>{rows.map(row => `${loadLabel(row.weight, row.unit)} × ${row.reps}${row.dropStages.length ? ' + drop' : ''}`).join('  ·  ')}</strong></div>)}
      </div>
    </div>)}
   </div> : <p className="comparison-empty">No related exercises logged yet. Their records will appear after you complete a session.</p>}
  {!showAll && withHistory.length > 6 && <button className="comparison-show-more" onClick={() => setShowAll(true)}>Show {withHistory.length - 6} more related exercises</button>}
  {showAll && withHistory.length > 6 && <button className="comparison-show-more" onClick={() => setShowAll(false)}>Show fewer related exercises</button>}
  {withoutHistory.length > 0 && <details className="comparison-unlogged"><summary>Other exercises for these muscles ({withoutHistory.length} not logged yet)</summary>
    <div>{withoutHistory.map(({exercise}) => <button key={exercise.id} onClick={() => onSelectExercise(exercise.id)}>{exercise.name} <ArrowRight size={12}/></button>)}</div>
  </details>}
  <p className="micro-text">Only completed workouts are counted. Warm-up sets, dropsets and manual corrections are displayed as recorded; no missing rest times are inferred.</p>
 </section>;
}
