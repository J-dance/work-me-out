import { useId } from 'react'
import type { Workout } from '../types'
import { RECOMMENDED_WORKOUTS } from '../recommended'
import WorkoutCard from './WorkoutCard'
import SectionHeader from './SectionHeader'

/** The app's suggested workouts, listed under their own heading. */
export default function RecommendedWorkouts({ hint, actionLabel, onSelect }: {
  /** One line saying what tapping one does */
  hint: string
  actionLabel: string
  onSelect: (workout: Workout) => void
}) {
  const headingId = useId()
  return (
    <section aria-labelledby={headingId} className="flex w-full flex-col">
      <SectionHeader id={headingId} title="Recommended" hint={hint} />
      <ul className="flex w-full flex-col [&>li:first-child]:border-t-0">
        {RECOMMENDED_WORKOUTS.map((workout) => (
          <WorkoutCard key={workout.id} workout={workout} actionLabel={actionLabel} headingLevel="h3" onSelect={() => onSelect(workout)} />
        ))}
      </ul>
    </section>
  )
}
