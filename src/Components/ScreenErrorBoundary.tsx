import { Component, useEffect } from "react"
import { ExercisesLoadError } from "../errors"
import { useOnline } from "../utils"
import { outlineButton, primaryButton } from "../styles"

/**
 * Explains a failed exercise load. Offline usually means the exercise list was never saved on
 * this device (first visit, or website data was cleared), so say that, and retry by itself
 * as soon as the connection comes back.
 */
function LoadFailedHelp() {
  const online = useOnline()
  useEffect(() => {
    // the exercise fetch runs once at module load, so a reload is what retries it.
    // Registered once for as long as this message shows: re-subscribing on `online` changes would
    // remove the listener mid-event (React re-renders between listeners) and the retry would never run.
    const retry = () => window.location.reload()
    window.addEventListener('online', retry)
    return () => window.removeEventListener('online', retry)
  }, [])

  return (
    <p className="leading-normal text-muted">
      {online
        ? "Check your internet connection and try again."
        : "You're offline, and the exercise list hasn't been saved on this device yet. Connect to the internet once and WorkMeOut will keep working offline after that. This page will retry when you're back online."}
    </p>
  )
}

interface Props {
  children: React.ReactNode
  /** Leaves the broken screen. Omit on the menu, where there's nowhere to go back to. */
  onBackToMenu?: () => void
}

interface State {
  error: Error | null
}

/**
 * Catches errors thrown while rendering a screen (including a failed exercise
 * fetch surfaced by `use`) and shows a message instead of a blank page.
 *
 * Give it `key={screen}` so switching screens mounts a fresh boundary,
 * which clears the error. Error boundaries still have to be class components.
 */
export default class ScreenErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: unknown): State {
    return { error: error instanceof Error ? error : new Error(String(error)) }
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("Screen crashed:", error, info.componentStack)
  }

  render() {
    const { error } = this.state
    if (!error) return this.props.children

    const loadFailed = error instanceof ExercisesLoadError

    return (
      <main role="alert" className="mx-auto flex w-full max-w-2xl flex-col items-start gap-4 px-(--page-px) py-10">
        <h1 className="text-4xl font-bold leading-none tracking-tight">
          {loadFailed ? "Couldn't load exercises" : "Something went wrong"}<span aria-hidden="true" className="text-accent">.</span>
        </h1>
        {loadFailed
          ? <LoadFailedHelp />
          : <p className="text-muted">This screen hit an unexpected error.</p>}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            // the exercise fetch runs once at module load, so a reload is what retries it
            onClick={() => window.location.reload()}
            className={primaryButton}
          >
            {loadFailed ? "Try again" : "Reload"}
          </button>
          {this.props.onBackToMenu && (
            <button type="button" onClick={this.props.onBackToMenu} className={outlineButton}>
              Back to menu
            </button>
          )}
        </div>
      </main>
    )
  }
}
