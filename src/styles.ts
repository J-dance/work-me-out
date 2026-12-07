/**
 * Shared Tailwind class strings, so every screen uses the same buttons, inputs and rules.
 * The look: square corners, 2px rules, big type, and an orange full stop on the main action.
 * Full class names only (no string building inside a class), so Tailwind can find them.
 */
import type { BodyArea } from './types'

/** Keyboard focus ring for controls with space around them. */
export const focusRing = 'focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent-text'

/** Focus ring drawn inside, for edge-to-edge rows and bars where an outer ring would be cut off. */
export const focusInset = 'focus-visible:outline-3 focus-visible:-outline-offset-6 focus-visible:outline-current'

/** The orange full stop that marks a main action. Add to a button's classes. */
export const accentStop = "after:text-accent after:content-['.']"

/** Main action: a 2px box with the orange full stop. In bars, drop the sides that touch an edge (border-y-0 etc.). */
export const primaryButton = `min-h-12 border-2 border-fg px-5 font-bold hover:cursor-pointer hover:bg-panel disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent ${accentStop} ${focusInset}`

/** Everything else: a 2px box. */
export const outlineButton = `min-h-12 border-2 border-fg px-4 font-bold hover:cursor-pointer hover:bg-panel disabled:cursor-not-allowed disabled:opacity-40 ${focusRing}`

/** Square button holding one symbol (close, info, add). */
export const iconButton = `grid size-12 shrink-0 place-items-center border-2 border-fg font-bold hover:cursor-pointer hover:bg-panel disabled:cursor-default disabled:opacity-30 ${focusRing}`

/** Orange text link-style button (delete, clear). */
export const textButton = `min-h-11 font-bold text-accent-text hover:cursor-pointer hover:underline ${focusRing}`

/** Text inputs and selects. text-base (16px): anything smaller makes iOS Safari zoom the page on focus. */
export const input = 'min-h-12 border-2 border-fg bg-bg px-3 text-base font-bold focus:outline-3 focus:outline-accent-text'

/** Small heading over a group of controls. */
export const fieldLabel = 'text-[13px] font-bold text-muted'

/** A tappable row in a list, separated by a soft rule. */
export const listRow = 'relative border-t-2 border-line px-(--page-px) py-4 hover:bg-panel has-[button:focus-visible]:outline-3 has-[button:focus-visible]:-outline-offset-3 has-[button:focus-visible]:outline-accent-text'

/** Square swatch colour per body area. */
export const AREA_SWATCH: Record<BodyArea, string> = {
  chest: 'bg-area-chest',
  shoulders: 'bg-area-shoulders',
  back: 'bg-area-back',
  arms: 'bg-area-arms',
  core: 'bg-area-core',
  glutes: 'bg-area-glutes',
  legs: 'bg-area-legs',
}

/** Toggle chip (filters). Off: outlined. On: inverted. */
export const toggleChip = (selected: boolean) =>
  `flex min-h-11 items-center gap-1.5 border-2 border-fg px-3 text-sm capitalize hover:cursor-pointer ${focusRing} ${selected ? 'bg-fg font-bold text-bg' : 'hover:bg-panel'}`
