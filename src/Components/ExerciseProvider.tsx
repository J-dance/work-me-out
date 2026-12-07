import { Suspense, useMemo, useState } from "react"
import { CustomExercisesContext, ExercisesContext, type CustomExercisesValue } from "../context"
import type { Exercise } from "../types"
import { ExercisesLoadError } from "../errors"
import { loadCustomExercises, saveCustomExercises } from "../utils"

const base = 'https://cdn.jsdelivr.net/gh/yuhonas/free-exercise-db@79ca7b4'
const exercisesUrl = `${base}/dist/exercises.json`
export const imgBase = `${base}/exercises/`

/**
 * Handles the fetching of the exercises from the free-exercise-db
 * https://github.com/yuhonas/free-exercise-db
 * Logs the cause and rejects with an ExercisesLoadError, so the screen's
 * error boundary can tell the user the exercises couldn't be loaded.
 * @returns Promise list of exercise objects
 */
const getExercises = async (): Promise<Exercise[]> => {
  try {
    const res = await fetch(exercisesUrl, { signal: AbortSignal.timeout(10000) }) // if no response in 10s -> abort
    if (!res.ok) {
      // fetch does not throw
      throw new Error(`Exercise database returned ${res.status}`)
    }

    const data: unknown = await res.json()  // throws if the body isn't valid JSON

    if (!Array.isArray(data)) {
      // the response isn't the shape you expect
      throw new Error('Unexpected exercise data format')
    }

    return data as Exercise[]
  } catch (e) {
    if (e instanceof DOMException && e.name === 'TimeoutError') console.log('Response took too long') /* took too long */
    else if (e instanceof DOMException && e.name === 'AbortError') console.log("request was cancelled") /* cancelled on purpose */
    else console.error("error fetching exercises", e instanceof Error ? e.message : e)
    throw new ExercisesLoadError("Couldn't load the exercise database", { cause: e })
  }
}

// run once at module level (when module imported)
const exercisesPromise = getExercises()
// mark the rejection as handled; the error is surfaced by `use()` + ScreenErrorBoundary instead
exercisesPromise.catch(() => {})

function Spinner() {
  return (
    <main>
      <p role="status" className="px-(--page-px) py-6 text-center font-bold">Loading exercises…</p>
    </main>
  )
}

export default function ExerciseProvider({ children }: { children: React.ReactNode }) {
  const [custom, setCustom] = useState<Exercise[]>(loadCustomExercises)

  const value = useMemo<CustomExercisesValue>(() => {
    // save inside the updater so quick edits always build on the latest list
    const change = (fn: (prev: Exercise[]) => Exercise[]) => setCustom((prev) => {
      const next = fn(prev)
      saveCustomExercises(next)
      return next
    })
    return {
      custom,
      add: (exercise) => change((prev) => [{ ...exercise, custom: true }, ...prev]),
      update: (exercise) => change((prev) => prev.map((e) => (e.id === exercise.id ? { ...exercise, custom: true } : e))),
      remove: (id) => change((prev) => prev.filter((e) => e.id !== id)),
    }
  }, [custom])

  return (
    <Suspense fallback={<Spinner />}>
      <ExercisesContext value={exercisesPromise}>
        <CustomExercisesContext value={value}>
          {children}
        </CustomExercisesContext>
      </ExercisesContext>
    </Suspense>
  )
}