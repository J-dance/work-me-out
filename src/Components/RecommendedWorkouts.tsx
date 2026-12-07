import { useId } from 'react'
import type { Workout } from '../types'
import { RECOMMENDED_WORKOUTS } from '../recommended'
import { fieldLabel } from '../styles'
import WorkoutCard from './WorkoutCard'

/** The app's suggested workouts, listed under their own heading. */
export default function RecommendedWorkouts({ hint, actionLabel, onSelect }: {
  /** One line saying what tapping one does */
  hint: string
  actionLabel: string
  onSelect: (workout: Workout) => void
}) {
  const headingId = useId()
  return (
    <section aria-labelledby={headingId} className="mt-4 flex w-full flex-col gap-3">
      <header>
        <h2 id={headingId} className="text-xl font-semibold">Recommended</h2>
        <p className={fieldLabel}>{hint}</p>
      </header>
      <ul className="flex w-full flex-col gap-3">
        {RECOMMENDED_WORKOUTS.map((workout) => (
          <WorkoutCard key={workout.id} workout={workout} actionLabel={actionLabel} headingLevel="h3" onSelect={() => onSelect(workout)} />
        ))}
      </ul>
    </section>
  )
}
