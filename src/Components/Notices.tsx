import { useState } from "react"
import { isInstalledApp, isIOS, isMacSafari, useOnline } from "../utils"
import { outlineButton } from "../styles"

const DISMISSED_KEY = 'install-notice-dismissed'

/**
 * Warns Safari users who are using the app in a browser tab: Safari deletes a website's
 * storage (saved workouts and offline files) after 7 days without a visit.
 * Installed apps (Home Screen / Dock) are exempt, so the notice explains how to install.
 * Hidden once installed or dismissed.
 */
export function InstallNotice() {
  const [dismissed, setDismissed] = useState(() => localStorage.getItem(DISMISSED_KEY) === '1')

  const ios = isIOS()
  if (dismissed || isInstalledApp() || !(ios || isMacSafari())) return null

  const dismiss = () => {
    localStorage.setItem(DISMISSED_KEY, '1')
    setDismissed(true)
  }

  return (
    <aside aria-label="Install the app" className="w-full max-w-2xl border-2 border-fg text-left">
      <h2 className="border-b-2 border-fg px-4 py-3 text-lg font-bold">{ios ? 'Add WorkMeOut to your Home Screen' : 'Add WorkMeOut to your Dock'}<span aria-hidden="true" className="text-accent">.</span></h2>
      <div className="flex flex-col items-start gap-3 p-4 text-[15px] leading-normal">
        <p>
          In a browser tab, Safari deletes your saved workouts if you don't open WorkMeOut for 7 days.
          Once it's installed, they're kept, and the app works offline.
        </p>
        <p>
          {ios
            ? <>Tap the <strong>Share</strong> button (in Safari it may be under <strong>⋯</strong>), then <strong>Add to Home Screen</strong>. Open WorkMeOut from there from now on.</>
            : <>In Safari's menu bar choose <strong>File → Add to Dock</strong>, then open WorkMeOut from your Dock.</>}
        </p>
        <button type="button" onClick={dismiss} className={outlineButton}>
          Got it
        </button>
      </div>
    </aside>
  )
}

/** Where workouts live and what deletes them. Shown on the Workouts screen. */
export function DataNote() {
  return (
    <p className="bg-panel px-(--page-px) py-4 text-[13px] text-muted">
      Workouts are saved on this device only. Clearing your browser's website data, or deleting the app
      from your Home Screen, deletes them.
    </p>
  )
}

/**
 * Small "Offline" label pinned to the top edge of every screen, centred so it clears the top bar's buttons. Nothing shows while online.
 * The live region stays mounted either way, so screen readers announce the change when it happens.
 */
export function OfflineStatus() {
  const online = useOnline()
  return (
    <p
      role="status"
      className="pointer-events-none fixed left-1/2 top-[env(safe-area-inset-top)] z-50 -translate-x-1/2 text-xs font-bold"
    >
      {!online && (
        <span className="flex items-center gap-1.5 bg-bg px-2 py-0.5">
          <span aria-hidden="true" className="size-2 bg-accent" />
          Offline
        </span>
      )}
    </p>
  )
}
