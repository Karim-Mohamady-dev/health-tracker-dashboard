# Vitalis — Health Tracker Dashboard

An original dark-themed health tracker desktop dashboard, written from
scratch in React 19 + TypeScript + Vite + Tailwind CSS v4. All code, copy,
and demo content in this project is original. Brand name "Vitalis" was
chosen to be distinct from the batch-1 health apps Vivra and Carevo.

## Honest note on the source

This project was inspired by a Code & Chill Facebook reel titled
"Health Tracker Dashboard 90" (133k views). Only the reel's title was
visible — Facebook's login wall blocked watching the video itself — so this
is **not a frame-by-frame copy**. It is a faithful interpretation of that
kind of dashboard (a health tracker dashboard headlined by an activity
score of 90) rebuilt in a clean dark house style, with the headline figure
reproduced exactly as the title stated.

## What it does

- **Activity score 90** — live-computed from today's data, never
  hard-coded. Formula (`src/data/health.ts`, `activityScore`):
  `40 × (steps / 10,000 goal) + 30 × (workouts this week / 5 goal) + 20 ×
  (sleep hours / 8 h goal) + 10 × (water glasses / 8 goal)`, each ratio
  capped at 1, result rounded. Seeded demo data: 40 × 0.9 + 30 × 0.8 +
  20 × 1.0 + 10 × 1.0 = 36 + 24 + 20 + 10 = **90 exactly** on first
  load. The hero ring and the score breakdown (36/40 steps, 24/30
  workouts, 20/20 sleep, 10/10 water) all come from the same computation.
- **Steps today** — 9,000 of a 10,000 goal, with a progress bar; calories
  burned today (500 kcal) computed as `round(steps × 0.04)` plus today's
  workout calories (360 + 140 from the morning yoga).
- **Workouts this week** — 4 seeded sessions (Mon run, Wed strength, Fri
  cycling, Sun morning yoga) with durations and calories, totals, and a
  remove button per workout.
- **Log-a-workout form** — type, name, duration and calories. Logging
  adds the workout to the list, updates the workout count and the score,
  adds estimated steps to today (per-type steps/minute, e.g. run 150,
  yoga 20) so today's step count, the calories and the Sunday bar of the
  weekly chart all update live. Workouts persist in `localStorage`
  (`health-tracker-workouts`); a "Reset demo data" button restores the
  four seeded workouts.
- **Heart-rate zones** — Resting 412 min, Fat burn 38 min, Cardio 22 min,
  Peak 8 min, with bars and bpm ranges, plus resting 58, average 72 and
  peak 168 bpm.
- **Sleep last night** — 8.0 h total (deep 1.8 h, light 4.4 h, REM 1.8 h)
  with a stacked stage bar and per-stage percentages.
- **Weekly activity chart** — hand-drawn SVG bars, steps per day Mon–Sun
  (8,200 / 10,400 / 7,800 / 11,200 / 9,600 / 12,300 / 9,000), with week
  total (68,500) and daily average (9,786) computed from the same data.
  Today (Sunday) is highlighted.
- **Goals** — progress bars for steps (9,000/10,000), workouts (4/5),
  sleep (8.0/8 h) and water (8/8 glasses).
- **Bilingual EN / عربي** — full language toggle (saved in `localStorage`
  under `health-tracker-lang`); switches the whole UI to Arabic with RTL
  layout.

## Demo data

All activity, workouts, sleep and heart-rate figures are **fictional
sample data** for one demo week (23–29 November 2026) for a made-up user
("Alex"). The footer labels the page as demo data, and logged workouts
are stored only in the visitor's own browser — nothing is sent anywhere.

## Run it

```bash
npm run build   # tsc + vite build -> dist/
npm run dev     # local dev server
npm run preview # serve the production build
```

## Tech

- React 19, TypeScript (strict), Vite 8
- Tailwind CSS v4 (`@tailwindcss/vite`)
- Phosphor icons (`@phosphor-icons/react`)
- Hand-rolled JSON i18n (`src/i18n.ts`, `locales/en/common.json`,
  `locales/ar/common.json`) — no i18n library
