import { use, useEffect, useState } from 'react'
import type { Screen } from '../types'
import type { ThemeChoice } from '../theme'
import { ExercisesContext, useCustomExercises } from '../context'
import { loadWorkouts, useFocusOnChange } from '../utils'
import { focusInset } from '../styles'
import { Dot } from './Layout'

/** The app's logo mark (same as public/favicon.svg), drawn in currentColor. Not shown at the moment. */
export const LogoMark = ({ className = '' }: { className?: string }) => (
  <svg viewBox="0 0 91 86" className={className} fill="currentColor" aria-hidden="true">
    <rect width="18" height="86" rx="5" />
    <rect x="73" width="18" height="86" rx="5" />
    <rect x="14" y="36" width="24" height="16" rx="5" />
    <rect x="53" y="36" width="24" height="16" rx="5" />
    <path d="M30.7132 41.5145C29.2147 40.3153 29.2147 38.3709 30.7132 37.1716C32.2116 35.9723 34.6411 35.9723 36.1395 37.1716L48.2104 46.8324C49.7088 48.0317 49.7088 49.9761 48.2104 51.1754C46.7119 52.3746 44.2825 52.3746 42.784 51.1754L30.7132 41.5145Z" />
    <path d="M60.1296 41.5145C61.628 40.3153 61.628 38.3709 60.1296 37.1716C58.6311 35.9723 56.2016 35.9723 54.7032 37.1716L42.9927 46.544C41.4943 47.7433 41.4943 49.6877 42.9927 50.8869C44.4912 52.0862 46.9207 52.0862 48.4191 50.8869L60.1296 41.5145Z" />
  </svg>
)

/**
 * Number of exercises, once loaded. Reads the promise itself rather than useExercises,
 * so the menu never waits (or fails) because of the exercise list.
 */
const useExerciseCount = (): number | null => {
  const promise = use(ExercisesContext)
  const { custom } = useCustomExercises()
  const [count, setCount] = useState<number | null>(null)
  useEffect(() => {
    let live = true
    promise?.then((list) => { if (live) setCount(list.length) }, () => {})
    return () => { live = false }
  }, [promise])
  return count === null ? null : count + custom.length
}

const MenuRow = ({ title, detail, onClick }: { title: string, detail: string, onClick: () => void }) => (
  <button type="button" onClick={onClick} className={`flex w-full items-center justify-between gap-4 border-t-2 border-fg px-(--page-px) py-5 text-left font-bold hover:cursor-pointer hover:bg-panel short:py-3 ${focusInset}`}>
    <span className="min-w-0 text-[1.75rem] leading-tight tracking-tight">{title}</span>
    <span className="text-[13px] text-muted">{detail}</span>
  </button>
)

const THEMES: { value: ThemeChoice, label: string }[] = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
]

/**
 * Main navigation menu.
 * @param setScreen - Function to set the current screen.
 */
const Menu = ({ setScreen, theme, setTheme }: {
  setScreen: (screen: Screen) => void
  theme: ThemeChoice
  setTheme: (theme: ThemeChoice) => void
}) => {
  // focus the heading when coming back from another screen, so the change is announced
  const headingRef = useFocusOnChange<HTMLHeadingElement>()
  const [saved] = useState(() => loadWorkouts().length)
  const exerciseCount = useExerciseCount()

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col pb-[env(safe-area-inset-bottom)]">
      <title>WorkMeOut</title>
      <header className="flex flex-col gap-4 px-(--page-px) pt-16 pb-8 short:gap-2 short:pt-6 short:pb-4">
        <h1 ref={headingRef} tabIndex={-1} aria-label="WorkMeOut" className="text-[clamp(3.5rem,19vw,4.75rem)] font-bold leading-[0.9] tracking-tighter focus:outline-none">
          Work<br />me out<Dot />
        </h1>
        <p className="text-lg text-muted">No fuss. Just go.</p>
      </header>
      <nav aria-label="Main" className="flex flex-1 flex-col">
        {/* takes all the space under the title, so the main action is the biggest thing to read and to tap */}
        <button
          type="button"
          onClick={() => setScreen('session')}
          className={`flex w-full flex-1 flex-col justify-end gap-4 px-(--page-px) pt-4 pb-6 text-left font-bold hover:cursor-pointer hover:bg-panel short:gap-2 short:pb-3 ${focusInset}`}
        >
          {/* sized by width and height, so it stays large without pushing the rows off a short screen */}
          <span className="pb-[0.1em] text-[clamp(3.5rem,min(34vw,18dvh),9rem)] leading-[0.85] tracking-tighter">Let's <br />go<Dot /></span>
          <span className="flex w-full items-end justify-between gap-4 text-base text-muted">
            <span>Start a workout</span>
            <span aria-hidden="true" className="text-5xl leading-none text-fg short:text-3xl">↗</span>
          </span>
        </button>
        <MenuRow title="Workouts" detail={saved > 0 ? `${saved} saved` : ''} onClick={() => setScreen('workouts')} />
        <MenuRow title="Exercises" detail={exerciseCount === null ? '' : String(exerciseCount)} onClick={() => setScreen('exercises')} />
      </nav>
      <div role="group" aria-label="Theme" className="flex border-t-2 border-fg">
        {THEMES.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-pressed={theme === value}
            onClick={() => setTheme(value)}
            className={`min-h-12 flex-1 text-sm font-bold hover:cursor-pointer ${focusInset} ${theme === value ? 'bg-fg text-bg' : 'hover:bg-panel'}`}
          >
            {label}
          </button>
        ))}
      </div>
    </main>
  )
}

export default Menu
