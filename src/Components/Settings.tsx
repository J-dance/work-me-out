import type { Screen } from '../types'
import type { ThemeChoice } from '../theme'
import { focusInset } from '../styles'
import Layout from './Layout'
import SectionHeader from './SectionHeader'

const THEMES: { value: ThemeChoice, label: string }[] = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
]

export default function Settings({ setScreen, theme, setTheme }: {
  setScreen: (screen: Screen) => void
  theme: ThemeChoice
  setTheme: (theme: ThemeChoice) => void
}) {
  return (
    <Layout setScreen={setScreen} title="Settings">
      <section aria-labelledby="theme-heading" className="mx-auto w-full max-w-2xl">
        <SectionHeader id="theme-heading" title="Theme" hint="System follows your phone or computer" />
        <div role="group" aria-labelledby="theme-heading" className="flex border-b-2 border-fg">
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
      </section>
    </Layout>
  )
}
