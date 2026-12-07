import Layout from "./Layout";
import type { Exercise, Screen, Workout } from "../types";
import { useEffect, useEffectEvent, useId, useMemo, useRef, useState } from "react";
import { formatDuration, loadWorkouts, playBeep, playStartBeep, speakDuration, Timer, unlockAudio, useFillViewport, useFocusOnChange, useWakeLock } from "../utils";
import { useExercises } from "../context";
import ExerciseImage from "./ExerciseImage";
import ExerciseModal from "./ExerciseModal";
import { InfoButton } from "./Buttons";
import { MuscleChip } from "./ExerciseBits";
import WorkoutCard from "./WorkoutCard";
import RecommendedWorkouts from "./RecommendedWorkouts";
import { fieldLabel, focusInset, iconButton, outlineButton, primaryButton } from "../styles";
import SectionHeader from "./SectionHeader";
import { Dot } from "./Layout";

/** One thing to do during a session: a single set of an exercise, or a rest. */
type Phase =
  | {
    kind: 'work'
    key: string
    exercise: Exercise | undefined
    name: string
    set: number
    sets: number
    reps: number | null
    /** Seconds to count down from. Null if the set has no time: it counts up from 0:00 until Done is pressed. */
    duration: number | null
  }
  | {
    kind: 'rest'
    key: string
    label: string
    duration: number
  }

type WorkPhase = Extract<Phase, { kind: 'work' }>

type Status = 'ready' | 'running' | 'paused' | 'done'

/** Flattens a workout's steps into the ordered list of sets and rests to run through. */
const buildPhases = (workout: Workout, exercisesById: Map<string, Exercise>): Phase[] => {
  const phases: Phase[] = []
  for (const step of workout.steps) {
    if (step.type === 'rest') {
      if (step.duration > 0) phases.push({ kind: 'rest', key: step.key, label: 'Rest', duration: step.duration })
      continue
    }
    const exercise = exercisesById.get(step.exerciseId)
    for (let set = 1; set <= step.sets; set++) {
      phases.push({
        kind: 'work',
        key: `${step.key}-set${set}`,
        exercise,
        name: exercise?.name ?? 'Unknown exercise',
        set,
        sets: step.sets,
        reps: step.reps,
        duration: step.duration,
      })
      if (set < step.sets && step.restBetweenSets > 0) {
        phases.push({ kind: 'rest', key: `${step.key}-rest${set}`, label: 'Rest between sets', duration: step.restBetweenSets })
      }
    }
  }
  // a rest at the very end has nothing to rest for
  while (phases.at(-1)?.kind === 'rest') phases.pop()
  return phases
}

const describeWork = (phase: WorkPhase): string => {
  const parts = [
    phase.reps !== null && `${phase.reps} reps`,
    phase.duration !== null && formatDuration(phase.duration),
  ].filter(Boolean)
  return parts.join(' in ')
}

/** What a screen reader announces when a phase starts, e.g. "Squat, set 1 of 3, 10 reps" or "Rest, 1 minute". */
const announcePhase = (phase: Phase): string => phase.kind === 'rest'
  ? `${phase.label}, ${speakDuration(phase.duration)}`
  : [
    `${phase.name}, set ${phase.set} of ${phase.sets}`,
    phase.reps !== null && `${phase.reps} reps`,
    phase.duration !== null && speakDuration(phase.duration),
  ].filter(Boolean).join(', ')

/**
 * Select workout.
 * Start a workout session.
 * @returns The session screen
 */
export default function Session({ setScreen }: { setScreen: (screen: Screen) => void }) {
  const [workout, setWorkout] = useState<Workout | null>(null)

  if (!workout) {
    return (
      <Layout setScreen={setScreen} title="Let's go">
        <SelectWorkout setWorkout={setWorkout} setScreen={setScreen} />
      </Layout>
    )
  }

  // a running workout takes the whole screen: its own header replaces the menu bar and title
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col">
      <title>Let's go · WorkMeOut</title>
      <WorkoutComponent key={workout.id} workout={workout} onExit={() => setWorkout(null)} />
    </main>
  )
}

/** Shortest the session view gets before the page scrolls instead (small phones in landscape, etc.). */
const MIN_SESSION_HEIGHT = 380

function WorkoutComponent({ workout, onExit }: { workout: Workout, onExit: () => void }) {
  const exercises = useExercises()
  const exercisesById = useMemo(() => new Map(exercises.map((e) => [e.id, e])), [exercises])
  const phases = useMemo(() => buildPhases(workout, exercisesById), [workout, exercisesById])

  const [index, setIndex] = useState(0)
  const [status, setStatus] = useState<Status>('ready')
  const [remaining, setRemaining] = useState<number | null>(phases[0] ? phases[0].duration ?? 0 : null) // seconds left, or elapsed for untimed sets; null once done
  const [info, setInfo] = useState<Exercise | null>(null)

  const timerRef = useRef<Timer | null>(null)
  // whether the current step's clock has run yet: a step skipped to while paused hasn't, so Resume gives it the start beep
  const startedRef = useRef(false)
  const headingRef = useFocusOnChange<HTMLHeadingElement>()
  // the whole session fits the screen; below this height it scrolls instead
  const fillRef = useFillViewport<HTMLDivElement>(MIN_SESSION_HEIGHT, 0)
  // keep the screen on while the workout is running, so the phone locking doesn't pause the timer
  useWakeLock(status === 'running')

  /**
   * Moves to a phase and loads its time into the timer.
   * The timer only starts if the session is running.
   * A new exercise clock announces itself with a long beep, unless `afterFinish`: the previous timer just ran out and beeped.
   * Rests never get the start beep.
   */
  const goTo = (i: number, nextStatus: Status, afterFinish = false) => {
    const timer = timerRef.current
    timer?.stopTimer()
    const phase = phases[i]
    if (!phase) {
      setIndex(phases.length)
      setStatus('done')
      setRemaining(null)
      return
    }
    setIndex(i)
    setStatus(nextStatus)
    startedRef.current = nextStatus === 'running'
    // no time set: a stopwatch counting up from 0
    setRemaining(phase.duration ?? 0)
    if (timer) {
      timer.setCountUp(phase.duration === null)
      timer.setDuration(phase.duration ?? 0)
      if (nextStatus === 'running') {
        timer.startTimer()
        if (!afterFinish && phase.kind === 'work') playStartBeep()
      }
    }
  }

  // effect event: always sees the latest index/goTo, so the Timer (created once) never calls a stale one
  const onTimerFinish = useEffectEvent(() => {
    playBeep()
    goTo(index + 1, 'running', true)
  })

  // create the Timer once on mount, and stop it on unmount
  useEffect(() => {
    const timer = new Timer(setRemaining, () => onTimerFinish(), 0)
    timerRef.current = timer
    return () => timer.stopTimer()
  }, [])

  const header = (count?: string) => (
    <header className="flex shrink-0 items-center justify-between gap-3 py-2 pr-3 pl-(--page-px)">
      <h1 ref={headingRef} tabIndex={-1} className="min-w-0 font-bold leading-snug wrap-break-word focus:outline-none">{workout.name}</h1>
      <div className="flex shrink-0 items-center gap-3">
        {count && <span className="text-sm tabular-nums text-muted">{count}</span>}
        <button type="button" onClick={onExit} aria-label="Leave workout" className={iconButton}>
          <span aria-hidden="true">✕</span>
        </button>
      </div>
    </header>
  )

  if (phases.length === 0) {
    return (
      <>
        {header()}
        <div className="flex flex-col items-start gap-4 border-t-2 border-fg px-(--page-px) py-6">
          <p className="text-muted">This workout has no exercises yet. Add some on the Workouts screen.</p>
          <button type="button" onClick={onExit} className={outlineButton}>Choose another workout</button>
        </div>
      </>
    )
  }

  const phase = phases[index] as Phase | undefined
  // during a rest, the rest card shows the next exercise in full, so the Up next card looks one step past it
  const nextWorkIndex = phase?.kind === 'rest' ? phases.findIndex((p, i) => i > index && p.kind === 'work') : -1
  const nextWork = nextWorkIndex === -1 ? undefined : phases[nextWorkIndex] as WorkPhase
  const previewFrom = nextWork ? nextWorkIndex : index
  const upNext = phases[previewFrom + 1] as Phase | undefined
  const afterNext = phases[previewFrom + 2] as Phase | undefined
  const isCountdown = phase?.duration != null

  const pause = () => {
    timerRef.current?.stopTimer()
    setStatus('paused')
  }

  const resume = () => {
    unlockAudio()
    const timer = timerRef.current
    if (timer && remaining !== null) {
      timer.setCountUp(!isCountdown)
      timer.setDuration(remaining)
      timer.startTimer()
    }
    // a step skipped to while paused starts its clock now, so it gets the start beep now
    if (!startedRef.current && phase?.kind === 'work') playStartBeep()
    startedRef.current = true
    setStatus('running')
  }

  const isDone = status === 'done' || !phase

  // one button whose label and action change with the status, so focus stays on it when you press Start/Pause/Resume
  const primary = status === 'ready'
    ? { label: 'Start', onClick: () => { unlockAudio(); goTo(index, 'running') } }
    : status === 'paused'
      ? { label: 'Resume', onClick: resume }
      : isCountdown
        ? { label: 'Pause', onClick: pause }
        : { label: 'Done', onClick: () => goTo(index + 1, 'running') }

  // announced politely whenever the phase changes (including when the timer moves on by itself)
  const announcement = isDone
    ? 'Workout complete!'
    : status === 'ready' ? '' : `${status === 'paused' ? 'Paused. ' : ''}${announcePhase(phase)}`

  // progress counts sets, one block each
  const totalSets = phases.filter((p) => p.kind === 'work').length
  const setsDone = phases.slice(0, index).filter((p) => p.kind === 'work').length
  const currentSet = setsDone + (phase?.kind === 'work' ? 1 : 0)

  return (
    // fills the screen height; the current step takes up whatever space is left
    <div ref={fillRef} className="box-border flex flex-col pb-[env(safe-area-inset-bottom)]">
      {header(`Set ${isDone ? totalSets : currentSet}/${totalSets}`)}

      <div
        className={`flex h-2 w-full shrink-0 px-(--page-px) ${totalSets > 30 ? 'gap-px' : 'gap-0.75'}`}
        role="progressbar"
        aria-label="Workout progress"
        aria-valuemin={0}
        aria-valuemax={totalSets}
        aria-valuenow={isDone ? totalSets : setsDone}
        aria-valuetext={`${isDone ? totalSets : setsDone} of ${totalSets} sets complete`}
      >
        {Array.from({ length: totalSets }, (_, i) => (
          <span key={i} className={`flex-1 ${isDone || i < setsDone ? 'bg-accent' : 'bg-line'}`} />
        ))}
      </div>

      <p role="status" className="sr-only">{announcement}</p>

      {isDone ? (
        <WorkoutComplete
          exercises={workout.steps.filter((s) => s.type === 'exercise').length}
          sets={totalSets}
          onRestart={() => goTo(0, 'ready')}
          onExit={onExit}
        />
      ) : (
        <>
          <CurrentPhase phase={phase} nextWork={nextWork} remaining={remaining} status={status} onInfo={setInfo} />

          <UpNext heading={nextWork ? 'After that' : 'Up next'} next={upNext} then={afterNext} />

          {/* main action wider and ruled off, Back/Skip either side */}
          <div className="grid shrink-0 grid-cols-[1fr_2fr_1fr] border-t-2 border-fg" role="group" aria-label="Session controls">
            <button
              type="button"
              onClick={() => goTo(index - 1, status)}
              disabled={index === 0}
              aria-label="Previous step"
              className={`min-h-22 font-bold hover:cursor-pointer hover:bg-panel disabled:cursor-not-allowed disabled:opacity-30 short:min-h-16 ${focusInset}`}
            >Back</button>
            <button type="button" onClick={primary.onClick} className={`${primaryButton} min-h-22 border-y-0 text-[1.625rem] short:min-h-16`}>{primary.label}</button>
            <button
              type="button"
              aria-label="Skip step"
              onClick={() => goTo(index + 1, status === 'ready' ? 'ready' : status)}
              className={`min-h-22 font-bold hover:cursor-pointer hover:bg-panel short:min-h-16 ${focusInset}`}
            >Skip</button>
          </div>
        </>
      )}

      {/* lives here rather than in CurrentPhase, so it stays open if the timer moves on to a rest */}
      {info && <ExerciseModal data={info} onClose={() => setInfo(null)} />}
    </div>
  )
}

/** Large display of what to do right now. */
function CurrentPhase({ phase, nextWork, remaining, status, onInfo }: {
  phase: Phase
  /** During a rest: the set it leads into, shown in full so you can get ready */
  nextWork: WorkPhase | undefined
  remaining: number | null
  status: Status
  /** Opens the exercise details */
  onInfo: (exercise: Exercise) => void
}) {
  const clock = (size: string) => remaining !== null && (
    // role="timer" is not live by default, so it doesn't announce every second
    <p role="timer" aria-label={phase.kind === 'work' && phase.duration === null ? 'Time elapsed' : 'Time remaining'} className={`font-bold leading-none tracking-tighter tabular-nums select-none ${size} ${status === 'paused' ? 'opacity-50' : ''}`}>
      <span aria-hidden="true">{formatDuration(remaining)}</span>
      <span className="sr-only">{speakDuration(remaining)}{status === 'paused' ? ', paused' : ''}</span>
    </p>
  )

  if (phase.kind === 'rest') {
    const headingId = `${phase.key}-next`
    return (
      // inverted block, so a rest can be told from a set across the room
      <div className="mt-3 flex min-h-0 flex-1 flex-col">
        <div className="flex flex-1 flex-col justify-center gap-1 bg-fg px-(--page-px) py-4 text-bg short:py-2">
          <h2 className="text-[1.75rem] font-bold leading-tight short:text-xl">{phase.label}</h2>
          {clock('text-[min(10.5rem,20dvh,36vw)]')}
        </div>
        {nextWork ? (
          <section aria-labelledby={headingId} className="flex min-h-0 flex-1 flex-col gap-2 pt-3">
            <ExerciseDetails
              phase={nextWork}
              onInfo={onInfo}
              headingLevel="h3"
              headingId={headingId}
              eyebrow={`Next · set ${nextWork.set} of ${nextWork.sets}${describeWork(nextWork) && ` · ${describeWork(nextWork)}`}`}
            />
          </section>
        ) : (
          <p className="px-(--page-px) py-4 text-3xl font-bold">Breathe</p>
        )}
      </div>
    )
  }

  // a timed set counts down in the big number; otherwise the reps are the big number,
  // with the stopwatch underneath once it's running
  const repsAreHero = phase.duration === null && phase.reps !== null

  return (
    // grows to fill the space left on screen; the photos are the part that stretches or shrinks
    <div className="flex min-h-0 flex-1 flex-col gap-2 pt-4 short:pt-2">
      <ExerciseDetails phase={phase} onInfo={onInfo} headingLevel="h2" eyebrow={`Set ${phase.set} of ${phase.sets}`} />
      <div className="flex shrink-0 flex-1 flex-col items-center justify-center pb-2">
        {repsAreHero ? (
          <>
            <p className="flex items-baseline gap-3 font-bold">
              <span className="text-[min(12.5rem,20dvh,45vw)] leading-none tracking-tighter">{phase.reps}</span>
              <span className="text-2xl text-accent-text">reps</span>
            </p>
            {status !== 'ready' && (
              <>
                {clock('text-4xl')}
                {status === 'running' && <p className="mt-1 text-sm text-muted">Press Done when you finish the set</p>}
              </>
            )}
          </>
        ) : (
          <>
            {phase.reps !== null && <p className="text-2xl font-bold text-accent-text">{phase.reps} reps</p>}
            {clock('text-[min(10.5rem,18dvh,36vw)]')}
          </>
        )}
      </div>
    </div>
  )
}

/** An exercise's name, info button, main muscles and photos. Used for the current set, and for the next one during a rest. */
function ExerciseDetails({ phase, onInfo, headingLevel: Heading, headingId, eyebrow }: {
  phase: WorkPhase
  onInfo: (exercise: Exercise) => void
  headingLevel: 'h2' | 'h3'
  headingId?: string
  /** Short line with the set number */
  eyebrow: string
}) {
  const { exercise } = phase
  // the data has up to two images (start and end position), shown side by side
  const images = exercise?.images.slice(0, 2) ?? []
  return (
    <>
      <div className="flex shrink-0 items-start justify-between gap-3 px-(--page-px)">
        <div className="flex min-w-0 flex-col gap-1.5">
          <Heading id={headingId} className="text-[clamp(1.5rem,8vw,2.25rem)] font-bold leading-none tracking-tight text-balance wrap-break-word short:text-2xl">{phase.name}</Heading>
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1 font-bold">
            <span>{eyebrow}</span>
            {exercise?.primaryMuscles.map((m) => <MuscleChip key={m} muscle={m} size="md" />)}
          </p>
        </div>
        {exercise && <InfoButton onClick={() => onInfo(exercise)} label={phase.name} className={iconButton} />}
      </div>
      {images.length > 0 && (
        // min-h-16: if there's barely any room, keep a sliver rather than letting them vanish
        <div className={`grid min-h-16 w-full max-h-56 flex-1 grid-rows-[minmax(0,1fr)] gap-0.5 border-y-2 border-fg bg-fg ${images.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
          {images.map((src, i) => (
            <ExerciseImage
              key={src}
              src={src}
              alt={`${phase.name} demonstration, ${i + 1} of ${images.length}`}
              className="h-full min-h-0 w-full bg-panel object-contain"
            />
          ))}
        </div>
      )}
    </>
  )
}

/** Small preview of the next phase, plus the exercise after a rest. */
function UpNext({ heading, next, then }: { heading: string, next: Phase | undefined, then: Phase | undefined }) {
  const headingId = useId()
  return (
    <section aria-labelledby={headingId} className="shrink-0 border-t-2 border-fg px-(--page-px) py-3 short:py-1.5">
      <h2 id={headingId} className={fieldLabel}>{heading}</h2>
      {!next ? (
        <p className="font-bold">Finish!</p>
      ) : next.kind === 'rest' ? (
        <p className="font-bold">
          {next.label} · {formatDuration(next.duration)}
          {then?.kind === 'work' && <span className="block text-sm font-medium text-muted short:hidden">then {then.name} · set {then.set} of {then.sets}</span>}
        </p>
      ) : (
        <p>
          <span className="font-bold">{next.name}</span>
          <span className="text-muted"> · set {next.set} of {next.sets}{describeWork(next) && ` · ${describeWork(next)}`}</span>
        </p>
      )}
    </section>
  )
}

/** Shown when every phase is finished. Takes focus so the end of the workout is announced. */
function WorkoutComplete({ exercises, sets, onRestart, onExit }: { exercises: number, sets: number, onRestart: () => void, onExit: () => void }) {
  const headingRef = useFocusOnChange<HTMLHeadingElement>()
  return (
    <div className="flex flex-1 flex-col">
      <div className="flex flex-1 flex-col justify-center gap-4 px-(--page-px) py-6">
        <h2 ref={headingRef} tabIndex={-1} aria-label="Workout complete!" className="text-[clamp(4rem,22vw,5.5rem)] font-bold leading-[0.9] tracking-tighter focus:outline-none">Done<Dot /></h2>
        <p className="text-lg text-muted">Nice work.</p>
      </div>
      <dl className="grid shrink-0 grid-cols-2 gap-0.5 border-y-2 border-fg bg-fg">
        {[['Exercises', exercises], ['Sets', sets]].map(([label, value]) => (
          <div key={label} className="bg-bg px-(--page-px) py-3">
            <dt className={fieldLabel}>{label}</dt>
            <dd className="text-6xl font-bold tracking-tighter">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="shrink-0 p-(--page-px)">
        <button type="button" onClick={onRestart} className={`min-h-14 w-full ${outlineButton}`}>Do it again</button>
      </div>
      <button type="button" onClick={onExit} className={`${primaryButton} min-h-24 shrink-0 border-x-0 border-b-0 text-left text-[1.75rem] short:min-h-16`}>
        Choose another
      </button>
    </div>
  )
}

/** Pick a saved or recommended workout. Tapping one opens it ready to start; nothing runs until Start is pressed. */
function SelectWorkout({ setWorkout, setScreen }: { setWorkout: (workout: Workout) => void, setScreen: (screen: Screen) => void }) {
  const [workouts] = useState<Workout[]>(loadWorkouts)

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col">
      <SectionHeader title="Yours" hint="Tap one to open it. Nothing starts yet." />
      {workouts.length === 0 ? (
        <div className="flex flex-col items-start gap-4 px-(--page-px) py-6">
          <p className="text-muted">You don't have any saved workouts yet.</p>
          <button type="button" onClick={() => setScreen('workouts')} className={primaryButton}>Build a workout</button>
        </div>
      ) : (
        <ul className="flex w-full flex-col [&>li:first-child]:border-t-0">
          {workouts.map((workout) => (
            <WorkoutCard key={workout.id} workout={workout} actionLabel="Open" headingLevel="h3" onSelect={() => setWorkout(workout)} />
          ))}
        </ul>
      )}
      <RecommendedWorkouts hint="Ready to go, no setup needed." actionLabel="Open" onSelect={setWorkout} />
    </div>
  )
}
