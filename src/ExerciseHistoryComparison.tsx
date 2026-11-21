import {useMemo, useState} from 'react';
import {format, parseISO} from 'date-fns';
import {ArrowRight, BookOpen, History} from 'lucide-react';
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
