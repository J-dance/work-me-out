import type { BodyArea, Workout } from '../types'
import { BODY_AREAS, EQUIPMENT, estimateSeconds, formatDuration } from '../utils'
import { listRow } from '../styles'
import { AreaChip } from './ExerciseBits'

const bodyAreaNames = Object.keys(BODY_AREAS) as BodyArea[]

/**
 * A saved workout as a tappable row: name, length, and its focus as coloured areas.
 * Renders the <li>, so use it inside a <ul>. `actionLabel` names what tapping does, e.g. "Edit" or "Start".
 */
export default function WorkoutCard({ workout, actionLabel, onSelect, headingLevel = 'h2' }: {
  workout: Workout
  actionLabel: string
  onSelect: () => void
  /** h2 when the list sits right under the page title, h3 under a section heading */
  headingLevel?: 'h2' | 'h3'
}) {
  const Heading = headingLevel
  const count = workout.steps.filter((s) => s.type === 'exercise').length
  // fixed order, not the order they were tapped
  const areas = bodyAreaNames.filter((a) => workout.bodyAreas?.includes(a))
  const equipment = EQUIPMENT.filter((e) => workout.equipment?.includes(e))
  const name = workout.name || 'Untitled workout'

  return (
    <li className={`flex w-full flex-col gap-2 ${listRow}`}>
      <div className="flex items-start justify-between gap-3">
        <Heading className="min-w-0 text-xl font-bold leading-snug wrap-break-word">
          {/* ::after stretches the click target over the whole row */}
          <button
            type="button"
            onClick={onSelect}
            aria-label={`${actionLabel} ${name}`}
            className="text-left after:absolute after:inset-0 after:content-[''] hover:cursor-pointer focus-visible:outline-none"
          >
            {name}
          </button>
        </Heading>
        <span aria-hidden="true" className="text-sm font-bold">{actionLabel === 'Copy' ? 'Copy' : '→'}</span>
      </div>
      <p className="text-[13px] text-muted">
        {count} exercise{count === 1 ? '' : 's'} · ~{formatDuration(estimateSeconds(workout.steps))}
      </p>
      {(areas.length > 0 || equipment.length > 0) && (
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[13px]">
          <span className="sr-only">Focus: </span>
          {areas.map((area) => {
            const picked = BODY_AREAS[area].filter((m) => workout.muscles?.includes(m))
            return <AreaChip key={area} area={area} detail={picked.length > 0 ? picked.join(', ') : undefined} />
          })}
          {equipment.length > 0 && <span className="capitalize text-muted"><span className="sr-only">, equipment: </span>{equipment.join(', ')}</span>}
        </p>
      )}
    </li>
  )
}
