import type { BodyArea, Exercise, Muscle } from '../types'
import { areaOf } from '../utils'
import { AREA_SWATCH } from '../styles'

/** The small square in a body area's colour. Decorative: always next to the name. */
export const Swatch = ({ area }: { area: BodyArea | undefined }) => (
  <span aria-hidden="true" className={`size-2.5 shrink-0 ${area ? AREA_SWATCH[area] : 'bg-muted'}`} />
)

/**
 * A muscle with its body area's colour, so exercises can be scanned by colour.
 * `muted` is for secondary muscles: a plain grey square, so the primary ones stand out.
 */
export const MuscleChip = ({ muscle, size = 'sm', muted = false }: { muscle: Muscle, size?: 'sm' | 'md', muted?: boolean }) => (
  <span className={`inline-flex items-center gap-1.5 capitalize ${size === 'md' ? 'font-bold' : 'text-[13px]'}`}>
    <Swatch area={muted ? undefined : areaOf(muscle)} />
    {muscle}
  </span>
)

/** A body area with its colour. `detail` adds the specific muscles, e.g. "Back · lats". */
export const AreaChip = ({ area, detail }: { area: BodyArea, detail?: string }) => (
  <span className="inline-flex items-center gap-1.5 text-[13px] capitalize">
    <Swatch area={area} />
    {area}{detail && <span className="text-muted"> · {detail}</span>}
  </span>
)

const LEVEL_BARS: Record<Exercise['level'], number> = { beginner: 1, intermediate: 2, expert: 3 }

/** Three rising bars, filled up to the level. Decorative: always show the level as text too. */
export const LevelBars = ({ level }: { level: Exercise['level'] }) => (
  <span aria-hidden="true" className="flex h-4 items-end gap-0.5">
    {[1, 2, 3].map((bar) => (
      <span
        key={bar}
        // currentColor, so the bars stay visible on an inverted (selected) button
        className={`w-1.5 bg-current ${bar <= LEVEL_BARS[level] ? '' : 'opacity-25'}`}
        style={{ height: `${bar * 33.4}%` }}
      />
    ))}
  </span>
)

/** Level bars with the level written underneath, in a fixed-width column so a list of them lines up. */
export const LevelMeter = ({ level }: { level: Exercise['level'] }) => (
  <span className="flex w-20 shrink-0 flex-col items-end gap-1.5">
    <LevelBars level={level} />
    <span className="text-xs capitalize text-muted">
      <span className="sr-only">Level: </span>{level}
    </span>
  </span>
)
