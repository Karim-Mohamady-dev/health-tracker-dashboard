export type WorkoutType = 'run' | 'walk' | 'cycling' | 'swimming' | 'strength' | 'yoga'

export interface Workout {
  id: string
  date: string // ISO date, 2026-11-23 .. 2026-11-29
  type: WorkoutType
  name: string
  durationMin: number
  calories: number
}

export interface DaySteps {
  date: string
  label: string // Mon .. Sun
  steps: number
}

export interface HeartZone {
  id: 'resting' | 'fatburn' | 'cardio' | 'peak'
  minutes: number
  bpmLow: number
  bpmHigh: number
}

export interface SleepStage {
  id: 'deep' | 'light' | 'rem'
  hours: number
}

export const TODAY = '2026-11-29' // Sunday, end of the demo week
export const WEEK_LABEL = '23 – 29 November 2026'

export const STEPS_GOAL = 10000
export const WORKOUTS_GOAL = 5
export const SLEEP_GOAL_HOURS = 8
export const WATER_GOAL = 8 // glasses

// Steps per day, Mon 23 Nov – Sun 29 Nov 2026. Sunday (today) is 9,000.
export const WEEK_STEPS: DaySteps[] = [
  { date: '2026-11-23', label: 'Mon', steps: 8200 },
  { date: '2026-11-24', label: 'Tue', steps: 10400 },
  { date: '2026-11-25', label: 'Wed', steps: 7800 },
  { date: '2026-11-26', label: 'Thu', steps: 11200 },
  { date: '2026-11-27', label: 'Fri', steps: 9600 },
  { date: '2026-11-28', label: 'Sat', steps: 12300 },
  { date: '2026-11-29', label: 'Sun', steps: 9000 },
]

// Four workouts this week, including today's morning yoga.
export const SEED_WORKOUTS: Workout[] = [
  { id: 'w1', date: '2026-11-23', type: 'run', name: 'Morning Run', durationMin: 32, calories: 310 },
  { id: 'w2', date: '2026-11-25', type: 'strength', name: 'Strength Training', durationMin: 45, calories: 275 },
  { id: 'w3', date: '2026-11-27', type: 'cycling', name: 'Evening Cycling', durationMin: 50, calories: 410 },
  { id: 'w4', date: '2026-11-29', type: 'yoga', name: 'Morning Yoga', durationMin: 30, calories: 140 },
]

// Sleep last night: 8.0 h in total (deep 1.8 + light 4.4 + REM 1.8).
export const SLEEP_STAGES: SleepStage[] = [
  { id: 'deep', hours: 1.8 },
  { id: 'light', hours: 4.4 },
  { id: 'rem', hours: 1.8 },
]

export const WATER_GLASSES = 8 // of 8

// Heart-rate zones, minutes spent in each zone today (tracked 8 h = 480 min).
export const HEART_ZONES: HeartZone[] = [
  { id: 'resting', minutes: 412, bpmLow: 50, bpmHigh: 99 },
  { id: 'fatburn', minutes: 38, bpmLow: 100, bpmHigh: 129 },
  { id: 'cardio', minutes: 22, bpmLow: 130, bpmHigh: 154 },
  { id: 'peak', minutes: 8, bpmLow: 155, bpmHigh: 180 },
]

export const RESTING_HR = 58
export const AVG_HR = 72
export const PEAK_HR = 168

// Estimated steps a logged workout adds to today's step count, per minute.
export const STEPS_PER_MIN: Record<WorkoutType, number> = {
  run: 150,
  walk: 100,
  cycling: 60,
  swimming: 80,
  strength: 40,
  yoga: 20,
}

export const WORKOUT_TYPES: WorkoutType[] = ['run', 'walk', 'cycling', 'swimming', 'strength', 'yoga']

export function sleepHours(): number {
  return SLEEP_STAGES.reduce((sum, s) => sum + s.hours, 0)
}

export function stepsToday(extraSteps: number): number {
  const base = WEEK_STEPS.find((d) => d.date === TODAY)?.steps ?? 0
  return base + extraSteps
}

export function caloriesToday(workouts: Workout[], steps: number): number {
  const todayWorkouts = workouts.filter((w) => w.date === TODAY)
  const workoutKcal = todayWorkouts.reduce((sum, w) => sum + w.calories, 0)
  const stepKcal = Math.round(steps * 0.04)
  return stepKcal + workoutKcal
}

export interface ScoreParts {
  steps: number
  workouts: number
  sleep: number
  water: number
  total: number
}

/**
 * Activity score (0–100), live-computed from today's data:
 *   40 × (steps / steps goal) + 30 × (workouts this week / workouts goal)
 * + 20 × (sleep hours / sleep goal) + 10 × (water glasses / water goal),
 * each ratio capped at 1, result rounded.
 *
 * Seeded demo data: 40 × 0.9 + 30 × 0.8 + 20 × 1.0 + 10 × 1.0
 * = 36 + 24 + 20 + 10 = 90 exactly on first load.
 */
export function activityScore(args: {
  steps: number
  workoutCount: number
  sleepH: number
  water: number
}): ScoreParts {
  const stepsPart = 40 * Math.min(1, args.steps / STEPS_GOAL)
  const workoutsPart = 30 * Math.min(1, args.workoutCount / WORKOUTS_GOAL)
  const sleepPart = 20 * Math.min(1, args.sleepH / SLEEP_GOAL_HOURS)
  const waterPart = 10 * Math.min(1, args.water / WATER_GOAL)
  return {
    steps: stepsPart,
    workouts: workoutsPart,
    sleep: sleepPart,
    water: waterPart,
    total: Math.round(stepsPart + workoutsPart + sleepPart + waterPart),
  }
}

export function weekStepsTotal(week: DaySteps[]): number {
  return week.reduce((sum, d) => sum + d.steps, 0)
}

export function weekAvgSteps(week: DaySteps[]): number {
  return Math.round(weekStepsTotal(week) / week.length)
}

export function totalWorkoutMinutes(workouts: Workout[]): number {
  return workouts.reduce((sum, w) => sum + w.durationMin, 0)
}

export function totalWorkoutCalories(workouts: Workout[]): number {
  return workouts.reduce((sum, w) => sum + w.calories, 0)
}
