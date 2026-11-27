import { useEffect, useMemo, useState } from 'react'
import {
  ArrowCounterClockwise,
  Barbell,
  Bicycle,
  Drop,
  Flame,
  FlowerLotus,
  Footprints,
  Globe,
  Heart,
  Heartbeat,
  Moon,
  PersonSimpleRun,
  PersonSimpleSwim,
  Plus,
  Pulse,
  Trash,
} from '@phosphor-icons/react'
import { detectLang, useDict, type Lang } from './i18n'
import {
  AVG_HR,
  HEART_ZONES,
  PEAK_HR,
  RESTING_HR,
  SEED_WORKOUTS,
  SLEEP_GOAL_HOURS,
  SLEEP_STAGES,
  STEPS_GOAL,
  STEPS_PER_MIN,
  TODAY,
  WATER_GLASSES,
  WATER_GOAL,
  WEEK_LABEL,
  WEEK_STEPS,
  WORKOUTS_GOAL,
  WORKOUT_TYPES,
  activityScore,
  caloriesToday,
  sleepHours,
  stepsToday,
  totalWorkoutCalories,
  totalWorkoutMinutes,
  weekAvgSteps,
  weekStepsTotal,
  type Workout,
  type WorkoutType,
} from './data/health'

const STORAGE_KEY = 'health-tracker-workouts'
const LANG_KEY = 'health-tracker-lang'

const TYPE_ICONS: Record<WorkoutType, typeof PersonSimpleRun> = {
  run: PersonSimpleRun,
  walk: Footprints,
  cycling: Bicycle,
  swimming: PersonSimpleSwim,
  strength: Barbell,
  yoga: FlowerLotus,
}

function loadWorkouts(): Workout[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return SEED_WORKOUTS
    const parsed = JSON.parse(raw) as Workout[]
    if (!Array.isArray(parsed) || parsed.length === 0) return SEED_WORKOUTS
    return parsed
  } catch {
    return SEED_WORKOUTS
  }
}

function fmt(n: number): string {
  return n.toLocaleString('en-US')
}

function fmtHours(h: number): string {
  return h.toFixed(1)
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => detectLang())
  const { t } = useDict(lang)
  const [workouts, setWorkouts] = useState<Workout[]>(() => loadWorkouts())
  const [formType, setFormType] = useState<WorkoutType>('run')
  const [formName, setFormName] = useState('')
  const [formDuration, setFormDuration] = useState('30')
  const [formCalories, setFormCalories] = useState('250')
  const [justAdded, setJustAdded] = useState(false)

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    try {
      localStorage.setItem(LANG_KEY, lang)
    } catch {
      // storage unavailable
    }
  }, [lang])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(workouts))
    } catch {
      // storage unavailable
    }
  }, [workouts])

  const extraSteps = useMemo(
    () =>
      workouts
        .filter((w) => w.id.startsWith('u-'))
        .reduce((sum, w) => sum + w.durationMin * STEPS_PER_MIN[w.type], 0),
    [workouts],
  )
  const steps = stepsToday(extraSteps)
  const score = activityScore({
    steps,
    workoutCount: workouts.length,
    sleepH: sleepHours(),
    water: WATER_GLASSES,
  })
  const calories = caloriesToday(workouts, steps)
  const sleepH = sleepHours()
  const week = useMemo(
    () => WEEK_STEPS.map((d) => (d.date === TODAY ? { ...d, steps } : d)),
    [steps],
  )
  const maxWeekSteps = Math.max(...week.map((d) => d.steps))
  const maxZoneMin = Math.max(...HEART_ZONES.map((z) => z.minutes))

  const toggleLang = () => setLang((l) => (l === 'en' ? 'ar' : 'en'))

  const addWorkout = () => {
    const duration = Math.max(1, Math.round(Number(formDuration) || 0))
    const kcal = Math.max(1, Math.round(Number(formCalories) || 0))
    if (duration <= 0 || kcal <= 0) return
    const name = formName.trim() || t(`types.${formType}`)
    const w: Workout = {
      id: `u-${Date.now()}`,
      date: TODAY,
      type: formType,
      name,
      durationMin: duration,
      calories: kcal,
    }
    setWorkouts((prev) => [...prev, w])
    setFormName('')
    setJustAdded(true)
    window.setTimeout(() => setJustAdded(false), 2500)
  }

  const removeWorkout = (id: string) => setWorkouts((prev) => prev.filter((w) => w.id !== id))
  const resetDemo = () => setWorkouts(SEED_WORKOUTS)

  const ringC = 2 * Math.PI * 84
  const ringOffset = ringC * (1 - score.total / 100)

  const breakdown = [
    { label: t('score.steps'), value: score.steps, max: 40, color: '#34d399' },
    { label: t('score.workouts'), value: score.workouts, max: 30, color: '#38bdf8' },
    { label: t('score.sleep'), value: score.sleep, max: 20, color: '#a78bfa' },
    { label: t('score.water'), value: score.water, max: 10, color: '#22d3ee' },
  ]

  const goals = [
    { label: t('goals.steps'), value: steps, goal: STEPS_GOAL, unit: '', color: '#34d399' },
    { label: t('goals.workouts'), value: workouts.length, goal: WORKOUTS_GOAL, unit: '', color: '#38bdf8' },
    { label: t('goals.sleep'), value: sleepH, goal: SLEEP_GOAL_HOURS, unit: '', color: '#a78bfa' },
    { label: t('goals.water'), value: WATER_GLASSES, goal: WATER_GOAL, unit: '', color: '#22d3ee' },
  ]

  const navItems = [
    { href: '#score', label: t('nav.dashboard') },
    { href: '#activity', label: t('nav.activity') },
    { href: '#zones', label: t('zones.title') },
    { href: '#sleep', label: t('nav.sleep') },
    { href: '#workouts', label: t('nav.workouts') },
    { href: '#goals', label: t('nav.goals') },
  ]

  return (
    <div className="min-h-screen bg-[#0a0f1e] text-slate-100">
      <div className="mx-auto flex max-w-7xl">
        {/* Sidebar */}
        <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-e border-slate-800/80 px-5 py-6 lg:flex">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400 text-slate-950">
              <Pulse size={24} weight="bold" />
            </span>
            <div>
              <p className="text-lg font-extrabold leading-none">{t('app.name')}</p>
              <p className="mt-1 text-xs text-slate-400">{t('app.tagline')}</p>
            </div>
          </div>
          <nav className="mt-10 flex flex-col gap-1">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-300 transition hover:bg-slate-800/70 hover:text-white"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="mt-auto rounded-xl border border-slate-800 bg-slate-900/60 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{t('score.label')}</p>
            <p className="mt-1 text-3xl font-extrabold text-emerald-300">{score.total}</p>
            <p className="mt-1 text-xs text-slate-400">{t('score.verdict')}</p>
          </div>
        </aside>

        {/* Main */}
        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {/* Header */}
          <header className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold sm:text-3xl">{t('header.greeting')}</h1>
              <p className="mt-1 text-sm text-slate-400">{t('header.subtitle')}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleLang}
                className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm font-semibold hover:bg-slate-800"
              >
                <Globe size={18} />
                {lang === 'en' ? 'العربية' : 'English'}
              </button>
              <button
                type="button"
                onClick={resetDemo}
                className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm font-semibold hover:bg-slate-800"
              >
                <ArrowCounterClockwise size={18} />
                {t('actions.reset')}
              </button>
            </div>
          </header>

          {/* Score hero */}
          <section id="score" className="mt-6 grid gap-4 lg:grid-cols-5">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 lg:col-span-2">
              <p className="text-sm font-semibold text-slate-400">{t('score.title')}</p>
              <div className="mt-4 flex items-center gap-6">
                <div className="relative h-44 w-44 shrink-0">
                  <svg viewBox="0 0 200 200" className="h-full w-full -rotate-90">
                    <circle cx="100" cy="100" r="84" fill="none" stroke="#1e293b" strokeWidth="14" />
                    <circle
                      cx="100"
                      cy="100"
                      r="84"
                      fill="none"
                      stroke="#34d399"
                      strokeWidth="14"
                      strokeLinecap="round"
                      strokeDasharray={ringC}
                      strokeDashoffset={ringOffset}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-5xl font-extrabold text-white">{score.total}</span>
                    <span className="text-xs font-semibold text-slate-400">/ 100</span>
                  </div>
                </div>
                <div>
                  <p className="text-lg font-bold">{t('score.label')}</p>
                  <p className="mt-1 text-sm text-emerald-300">{t('score.verdict')}</p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-400">{t('score.subtitle')}</p>
                </div>
              </div>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 lg:col-span-3">
              <p className="text-sm font-semibold text-slate-400">{t('score.breakdown')}</p>
              <div className="mt-4 flex flex-col gap-4">
                {breakdown.map((b) => (
                  <div key={b.label}>
                    <div className="flex items-baseline justify-between text-sm">
                      <span className="font-semibold">{b.label}</span>
                      <span className="text-slate-400">
                        {Math.round(b.value)} / {b.max}
                      </span>
                    </div>
                    <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${Math.min(100, (b.value / b.max) * 100)}%`, backgroundColor: b.color }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Stat cards */}
          <section className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
              <div className="flex items-center gap-2 text-slate-400">
                <Footprints size={20} className="text-emerald-300" />
                <span className="text-sm font-semibold">{t('stats.steps')}</span>
              </div>
              <p className="mt-3 text-3xl font-extrabold">{fmt(steps)}</p>
              <p className="mt-1 text-xs text-slate-400">{t('stats.stepsGoal')}</p>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-emerald-400"
                  style={{ width: `${Math.min(100, (steps / STEPS_GOAL) * 100)}%` }}
                />
              </div>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
              <div className="flex items-center gap-2 text-slate-400">
                <Flame size={20} className="text-orange-300" />
                <span className="text-sm font-semibold">{t('stats.calories')}</span>
              </div>
              <p className="mt-3 text-3xl font-extrabold">{fmt(calories)}</p>
              <p className="mt-1 text-xs text-slate-400">{t('stats.caloriesSub')}</p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
              <div className="flex items-center gap-2 text-slate-400">
                <Heartbeat size={20} className="text-sky-300" />
                <span className="text-sm font-semibold">{t('stats.workouts')}</span>
              </div>
              <p className="mt-3 text-3xl font-extrabold">{workouts.length}</p>
              <p className="mt-1 text-xs text-slate-400">{t('stats.workoutsSub')}</p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
              <div className="flex items-center gap-2 text-slate-400">
                <Moon size={20} className="text-violet-300" />
                <span className="text-sm font-semibold">{t('stats.sleep')}</span>
              </div>
              <p className="mt-3 text-3xl font-extrabold">
                {fmtHours(sleepH)} <span className="text-base font-semibold text-slate-400">{t('stats.sleepValue')}</span>
              </p>
              <p className="mt-1 text-xs text-slate-400">{t('stats.sleepSub')}</p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
              <div className="flex items-center gap-2 text-slate-400">
                <Drop size={20} className="text-cyan-300" />
                <span className="text-sm font-semibold">{t('stats.water')}</span>
              </div>
              <p className="mt-3 text-3xl font-extrabold">
                {WATER_GLASSES} / {WATER_GOAL}
              </p>
              <p className="mt-1 text-xs text-slate-400">{t('stats.waterSub')}</p>
              <div className="mt-3 flex gap-1">
                {Array.from({ length: WATER_GOAL }).map((_, i) => (
                  <span
                    key={i}
                    className={`h-2 flex-1 rounded-full ${i < WATER_GLASSES ? 'bg-cyan-400' : 'bg-slate-800'}`}
                  />
                ))}
              </div>
            </div>
          </section>

          {/* Weekly chart */}
          <section id="activity" className="mt-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold">{t('chart.title')}</h2>
                <p className="mt-0.5 text-sm text-slate-400">{t('chart.subtitle')}</p>
              </div>
              <p className="text-sm text-slate-400">
                {t('chart.total')}: <span className="font-bold text-white">{fmt(weekStepsTotal(week))}</span>
                {' · '}
                {t('chart.average')}: <span className="font-bold text-white">{fmt(weekAvgSteps(week))}</span>
              </p>
            </div>
            <svg viewBox="0 0 700 230" className="mt-5 w-full" role="img" aria-label={t('chart.title')}>
              {week.map((d, i) => {
                const x = 20 + i * 96
                const h = Math.max(8, (d.steps / maxWeekSteps) * 160)
                const y = 190 - h
                const isToday = d.date === TODAY
                return (
                  <g key={d.date}>
                    <text x={x + 28} y={y - 8} textAnchor="middle" fontSize="12" fontWeight="700" fill={isToday ? '#6ee7b7' : '#94a3b8'}>
                      {fmt(d.steps)}
                    </text>
                    <rect
                      x={x}
                      y={y}
                      width="56"
                      height={h}
                      rx="8"
                      fill={isToday ? '#34d399' : '#334155'}
                    />
                    <text x={x + 28} y={212} textAnchor="middle" fontSize="12" fontWeight="600" fill="#94a3b8">
                      {t(`days.${d.label.toLowerCase()}`)}
                    </text>
                  </g>
                )
              })}
            </svg>
            <p className="text-xs text-slate-500">{WEEK_LABEL}</p>
          </section>

          {/* Zones + sleep */}
          <section className="mt-4 grid gap-4 lg:grid-cols-2">
            <div id="zones" className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
              <div className="flex items-center gap-2">
                <Heart size={20} className="text-rose-300" />
                <h2 className="text-lg font-bold">{t('zones.title')}</h2>
              </div>
              <p className="mt-0.5 text-sm text-slate-400">{t('zones.subtitle')}</p>
              <div className="mt-5 flex flex-col gap-4">
                {HEART_ZONES.map((z) => (
                  <div key={z.id}>
                    <div className="flex items-baseline justify-between text-sm">
                      <span className="font-semibold">
                        {t(`zones.${z.id === 'fatburn' ? 'fatburn' : z.id}`)} · {z.bpmLow}–{z.bpmHigh} bpm
                      </span>
                      <span className="text-slate-400">
                        {z.minutes} {t('zones.minutes')}
                      </span>
                    </div>
                    <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-rose-400"
                        style={{ width: `${(z.minutes / maxZoneMin) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-6 grid grid-cols-3 gap-3 border-t border-slate-800 pt-4 text-center">
                <div>
                  <p className="text-xs text-slate-400">{t('zones.restingHr')}</p>
                  <p className="mt-1 text-xl font-extrabold">{RESTING_HR} bpm</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">{t('zones.avgHr')}</p>
                  <p className="mt-1 text-xl font-extrabold">{AVG_HR} bpm</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">{t('zones.peakHr')}</p>
                  <p className="mt-1 text-xl font-extrabold">{PEAK_HR} bpm</p>
                </div>
              </div>
            </div>

            <div id="sleep" className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
              <div className="flex items-center gap-2">
                <Moon size={20} className="text-violet-300" />
                <h2 className="text-lg font-bold">{t('sleep.title')}</h2>
              </div>
              <p className="mt-0.5 text-sm text-slate-400">{t('sleep.subtitle')}</p>
              <p className="mt-4 text-4xl font-extrabold">
                {fmtHours(sleepH)} <span className="text-lg font-semibold text-slate-400">{t('stats.sleepValue')}</span>
              </p>
              <p className="mt-1 text-sm text-slate-400">
                {t('sleep.goal')}: {SLEEP_GOAL_HOURS} {t('stats.sleepValue')} · {Math.round((sleepH / SLEEP_GOAL_HOURS) * 100)}%
              </p>
              <div className="mt-5 flex h-3 overflow-hidden rounded-full">
                {SLEEP_STAGES.map((s, i) => (
                  <div
                    key={s.id}
                    className={i === 0 ? 'bg-violet-400' : i === 1 ? 'bg-sky-400' : 'bg-emerald-400'}
                    style={{ width: `${(s.hours / sleepH) * 100}%` }}
                  />
                ))}
              </div>
              <div className="mt-4 flex flex-col gap-3">
                {SLEEP_STAGES.map((s, i) => (
                  <div key={s.id} className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 font-semibold">
                      <span
                        className={`h-3 w-3 rounded-full ${i === 0 ? 'bg-violet-400' : i === 1 ? 'bg-sky-400' : 'bg-emerald-400'}`}
                      />
                      {t(`sleep.${s.id}`)}
                    </span>
                    <span className="text-slate-400">
                      {fmtHours(s.hours)} {t('stats.sleepValue')} · {Math.round((s.hours / sleepH) * 100)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Workouts + log form */}
          <section id="workouts" className="mt-4 grid gap-4 lg:grid-cols-5">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 lg:col-span-3">
              <h2 className="text-lg font-bold">{t('workouts.title')}</h2>
              <p className="mt-0.5 text-sm text-slate-400">
                {t('workouts.subtitle')} · {t('workouts.total')}: {totalWorkoutMinutes(workouts)} {t('workouts.minutes')} ·{' '}
                {fmt(totalWorkoutCalories(workouts))} {t('workouts.calories')}
              </p>
              <ul className="mt-5 flex flex-col divide-y divide-slate-800">
                {workouts.map((w) => {
                  const Icon = TYPE_ICONS[w.type]
                  return (
                    <li key={w.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-emerald-300">
                        <Icon size={20} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold">{w.name}</p>
                        <p className="text-xs text-slate-400">
                          {t(`types.${w.type}`)} · {w.date} · {w.durationMin} {t('workouts.minutes')}
                        </p>
                      </div>
                      <span className="shrink-0 text-sm font-bold">{fmt(w.calories)} {t('workouts.calories')}</span>
                      <button
                        type="button"
                        onClick={() => removeWorkout(w.id)}
                        aria-label={t('workouts.delete')}
                        className="shrink-0 rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-rose-300"
                      >
                        <Trash size={18} />
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>

            <form
              className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 lg:col-span-2"
              onSubmit={(e) => {
                e.preventDefault()
                addWorkout()
              }}
            >
              <h2 className="text-lg font-bold">{t('form.title')}</h2>
              <p className="mt-0.5 text-sm text-slate-400">{t('form.subtitle')}</p>
              <div className="mt-5 flex flex-col gap-4">
                <label className="flex flex-col gap-1.5 text-sm font-semibold">
                  {t('form.type')}
                  <select
                    value={formType}
                    onChange={(e) => setFormType(e.target.value as WorkoutType)}
                    className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm font-normal text-white"
                  >
                    {WORKOUT_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {t(`types.${type}`)}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1.5 text-sm font-semibold">
                  {t('form.name')}
                  <input
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm font-normal text-white placeholder:text-slate-500"
                  />
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1.5 text-sm font-semibold">
                    {t('form.duration')}
                    <input
                      type="number"
                      min={1}
                      max={300}
                      value={formDuration}
                      onChange={(e) => setFormDuration(e.target.value)}
                      className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm font-normal text-white"
                    />
                  </label>
                  <label className="flex flex-col gap-1.5 text-sm font-semibold">
                    {t('form.calories')}
                    <input
                      type="number"
                      min={1}
                      max={3000}
                      value={formCalories}
                      onChange={(e) => setFormCalories(e.target.value)}
                      className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm font-normal text-white"
                    />
                  </label>
                </div>
                <button
                  type="submit"
                  className="mt-1 flex items-center justify-center gap-2 rounded-lg bg-emerald-400 px-4 py-2.5 text-sm font-bold text-slate-950 hover:bg-emerald-300"
                >
                  <Plus size={18} weight="bold" />
                  {t('form.add')}
                </button>
                {justAdded && <p className="text-sm font-semibold text-emerald-300">{t('form.added')}</p>}
              </div>
            </form>
          </section>

          {/* Goals */}
          <section id="goals" className="mt-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
            <h2 className="text-lg font-bold">{t('goals.title')}</h2>
            <p className="mt-0.5 text-sm text-slate-400">{t('goals.subtitle')}</p>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              {goals.map((g) => {
                const pct = Math.min(100, Math.round((g.value / g.goal) * 100))
                return (
                  <div key={g.label}>
                    <div className="flex items-baseline justify-between text-sm">
                      <span className="font-semibold">{g.label}</span>
                      <span className="text-slate-400">
                        {g.label === t('goals.sleep') ? fmtHours(g.value) : fmt(g.value)} / {fmt(g.goal)} · {pct}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-slate-800">
                      <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: g.color }} />
                    </div>
                  </div>
                )
              })}
            </div>
          </section>

          <footer className="mt-6 border-t border-slate-800 pt-4 pb-2 text-center text-xs leading-relaxed text-slate-500">
            <p>{t('footer.demo')}</p>
            <p className="mt-1">{t('footer.madeWith')}</p>
          </footer>
        </main>
      </div>
    </div>
  )
}
