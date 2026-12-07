import type { Screen } from "../types"
import { useFocusOnChange } from "../utils"
import { focusInset } from "../styles"

interface props {
  children: React.ReactNode
  setScreen: (screen: Screen) => void
  title: string
  /** Replaces "← Menu", e.g. to go back one level */
  back?: { label: string, onClick: () => void }
  /** Control on the right of the top bar */
  action?: React.ReactNode
}

/** The orange full stop after headings. */
export const Dot = () => <span aria-hidden="true" className="text-accent">.</span>

export default function Layout({ children, setScreen, title, back, action }: props) {
  // move focus to the heading whenever the screen changes, so screen readers announce where you are
  const headingRef = useFocusOnChange<HTMLHeadingElement>(title)

  return (
    <div className="flex w-full flex-1 flex-col">
      <title>{`${title} · WorkMeOut`}</title>
      <header className="w-full">
        <div>
          <div className="mx-auto flex min-h-14 w-full max-w-2xl items-center justify-between gap-3 pr-(--page-px)">
            <button
              type="button"
              onClick={back ? back.onClick : () => setScreen('menu')}
              aria-label={`Back to ${back ? back.label.toLowerCase() : 'menu'}`}
              className={`flex min-h-14 items-center gap-2 px-(--page-px) font-bold hover:cursor-pointer hover:bg-panel ${focusInset}`}
            >
              <span aria-hidden="true">←</span>
              <span>{back?.label ?? 'Menu'}</span>
            </button>
            {action}
          </div>
        </div>
        <h1 ref={headingRef} tabIndex={-1} className="mx-auto w-full max-w-2xl px-(--page-px) pt-5 pb-4 text-[clamp(2.5rem,11vw,2.75rem)] font-bold leading-[0.95] tracking-tighter wrap-break-word focus:outline-none">
          {title}<Dot />
        </h1>
      </header>
      <main className="flex w-full flex-1 flex-col pb-[env(safe-area-inset-bottom)]">
        {children}
      </main>
    </div>
  )
}
