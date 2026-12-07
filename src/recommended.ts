/**
 * Hardcoded workouts the app suggests. Push, Pull, and Legs & core together cover every body area.
 * Exercise ids come from the free-exercise-db commit pinned in ExerciseProvider.tsx,
 * so check they still exist if that commit changes.
 */
import type { Workout, WorkoutStep } from './types'

/** [exerciseId, reps], or [exerciseId, null, seconds] for a timed exercise. */
type Entry = [exerciseId: string, reps: number | null, seconds?: number]

/** Seconds of rest, both between sets and between exercises. */
const REST = 60

/** Three sets of each exercise, with a rest between exercises. */
const toSteps = (workoutId: string, entries: Entry[]): WorkoutStep[] => entries.flatMap(([exerciseId, reps, seconds], i) => {
  const step: WorkoutStep = {
    type: 'exercise', key: `${workoutId}-${i}`, exerciseId, sets: 3, reps, duration: seconds ?? null, restBetweenSets: REST,
  }
  return i === 0 ? [step] : [{ type: 'rest', key: `${workoutId}-${i}-rest`, duration: REST }, step]
})

const recommended = (id: string, details: Omit<Workout, 'id' | 'steps'>, entries: Entry[]): Workout =>
  ({ id, ...details, steps: toSteps(id, entries) })

export const RECOMMENDED_WORKOUTS: Workout[] = [
  recommended('recommended-full-body', {
    name: 'Full body, no weights',
    bodyAreas: ['chest', 'back', 'arms', 'core', 'glutes', 'legs'],
    equipment: ['body only'],
  }, [
    ['Bodyweight_Squat', 15],
    ['Pushups', 10],
    ['Butt_Lift_Bridge', 15],
    ['Superman', 12],
    ['Bench_Dips', 10],
    ['Plank', null, 30],
  ]),
  recommended('recommended-push', {
    name: 'Push',
    bodyAreas: ['chest', 'shoulders', 'arms'],
    equipment: ['dumbbell', 'body only'],
  }, [
    ['Pushups', 10],
    ['Standing_Dumbbell_Press', 10],
    ['Side_Lateral_Raise', 12],
    ['Standing_Dumbbell_Triceps_Extension', 12],
  ]),
  recommended('recommended-pull', {
    name: 'Pull',
    bodyAreas: ['back', 'arms'],
    equipment: ['dumbbell', 'body only'],
  }, [
    ['Bent_Over_Two-Dumbbell_Row', 10],
    ['Dumbbell_Shrug', 12],
    ['Superman', 12],
    ['Dumbbell_Bicep_Curl', 10],
    ['Hammer_Curls', 10],
  ]),
  recommended('recommended-legs-core', {
    name: 'Legs & core',
    bodyAreas: ['core', 'glutes', 'legs'],
    equipment: ['dumbbell', 'body only'],
  }, [
    ['Dumbbell_Squat', 12],
    ['Stiff-Legged_Dumbbell_Deadlift', 10],
    ['Butt_Lift_Bridge', 15],
    ['Standing_Dumbbell_Calf_Raise', 15],
    ['Crunches', 15],
    ['Plank', null, 30],
  ]),
]
