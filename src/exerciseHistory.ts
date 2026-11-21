import type {ExerciseDefinition,WorkoutSession,WorkoutSet} from './models';
import {regionOf} from './workoutFocus';

/** A completed session containing one or more sets for the requested exercise. */
export interface ExerciseSessionHistory {
  session: WorkoutSession;
  sets: WorkoutSet[];
}

/**
 * Keep a reliable per-exercise comparison. The current active/paused session is
 * excluded; manually edited sets are included but their timing is not inferred.
 */
export function recentExerciseSessions(
  sessions: WorkoutSession[], allSets: WorkoutSet[], exerciseId: string, limit = 3,
): ExerciseSessionHistory[] {
  if (!exerciseId || limit <= 0) return [];
  const ids = new Set(allSets.filter(set => set.exerciseId === exerciseId).map(set => set.sessionId));
  return sessions
    .filter(session => session.status === 'completed' && ids.has(session.id))
    .sort((a, b) => b.date.localeCompare(a.date) || b.startedAt.localeCompare(a.startedAt))
    .slice(0, limit)
    .map(session => ({
      session,
      sets: allSets.filter(set => set.sessionId === session.id && set.exerciseId === exerciseId)
        .sort((a, b) => a.sequence - b.sequence || a.completedAt.localeCompare(b.completedAt)),
    }));
}

export interface RelatedExercise {
  exercise: ExerciseDefinition;
  sharedPrimaryMuscles: string[];
  sharedRegions: string[];
  sessions: ExerciseSessionHistory[];
}

/**
 * Recommend meaningful alternatives by SHARED PRIMARY targets. Secondary-only
 * overlap does not make two exercises interchangeable. E.g. pull-ups and
 * supinated/pronated lat pulldowns share the lats as primary targets.
 */
export function relatedExerciseHistory(
  selected: ExerciseDefinition | undefined,
  catalog: ExerciseDefinition[],
  sessions: WorkoutSession[],
  sets: WorkoutSet[],
  limitPerExercise = 3,
): RelatedExercise[] {
  if (!selected) return [];
  const selectedRegions = regionOf(selected);
  return catalog
    .filter(other => other.id !== selected.id && other.category !== 'cardio')
    .map(exercise => {
      const sharedPrimaryMuscles = exercise.primaryMuscles.filter(m => selected.primaryMuscles.includes(m));
      const sharedRegions = regionOf(exercise).filter(region => selectedRegions.includes(region));
      return {exercise, sharedPrimaryMuscles, sharedRegions, sessions: recentExerciseSessions(sessions, sets, exercise.id, limitPerExercise)};
    })
    .filter(result => result.sharedPrimaryMuscles.length > 0 || result.sharedRegions.length > 0)
    .sort((a, b) => {
      const score = (entry: RelatedExercise) => entry.sharedPrimaryMuscles.length * 100 + entry.sharedRegions.length * 10;
      return score(b) - score(a) || (b.sessions[0]?.session.date ?? '').localeCompare(a.sessions[0]?.session.date ?? '') || a.exercise.name.localeCompare(b.exercise.name);
    });
}
