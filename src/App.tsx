import './App.css'
import { useState } from 'react'
import type { Screen } from './types'
import Menu from './Components/Menu'
import Exercises from './Components/Exercises'
import Workouts from './Components/Workouts'
import Session from './Components/Sessions'
import Settings from './Components/Settings'
import { UserContext } from './context'
import { useTheme } from './theme'
import ExerciseProvider from './Components/ExerciseProvider'
import ScreenErrorBoundary from './Components/ScreenErrorBoundary'
import { InstallNotice, OfflineStatus } from './Components/Notices'

const SCREEN_TITLES: Record<Screen, string> = {
  menu: 'WorkMeOut',
  exercises: 'WorkMeOut - Exercises',
  workouts: 'WorkMeOut - Workouts',
  session: 'WorkMeOut - Session',
  settings: 'WorkMeOut - Settings',
}

function App() {
  const [screen, setScreen] = useState<Screen>('menu')
  const [userData, setUserData] = useState<unknown>(null)
  const [theme, setTheme] = useTheme()

  return (
    <div className="flex min-h-dvh w-full flex-col bg-bg text-fg">
      {/* React 19 hoists <title> into <head> */}
      <title>{SCREEN_TITLES[screen]}</title>
      <UserContext value={{
        state: userData,
        setState: setUserData
      }}>
        {/* outside ExerciseProvider so they still show while exercises load or fail to load */}
        <OfflineStatus />
        {screen === 'menu' && (
          <div className="flex w-full justify-center px-(--page-px) pt-6 empty:hidden">
            <InstallNotice />
          </div>
        )}
        <ExerciseProvider>
          {/* keyed by screen: each screen gets its own boundary, and switching screens clears any error */}
          <ScreenErrorBoundary
            key={screen}
            onBackToMenu={screen === 'menu' ? undefined : () => setScreen('menu')}
          >
            {screen === 'menu' && <Menu setScreen={setScreen} />}
            {screen === 'exercises' && <Exercises setScreen={setScreen} />}
            {screen === 'workouts' && <Workouts setScreen={setScreen} />}
            {screen === 'session' && <Session setScreen={setScreen} />}
            {screen === 'settings' && <Settings setScreen={setScreen} theme={theme} setTheme={setTheme} />}
          </ScreenErrorBoundary>
        </ExerciseProvider>
      </UserContext>
    </div>
  )
}

export default App
