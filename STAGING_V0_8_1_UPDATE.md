# Daymark v0.8.1 — Daily overview and workout muscle calendar

**STAGING ONLY.** This patch targets the already-working Daymark v0.8.0 Staging branch on Cloudflare Workers. Never merge or upload it into `main` during test. The patch does not change the IndexedDB schema, backups, import/restore logic, `.env.staging`, or Cloudflare deployment settings.

## Files in this patch

- `src/TodayDashboard.tsx` — workout energy always visible; compact rolling table; four target-line graphs with fixed Y-axis; workout calendar in place of workout sets graph.
- `src/WorkoutMuscleCalendar.tsx` — interactive month calendar with accessible dates, month selection, muscle symbols and per-day exercise breakdown.
- `src/MuscleSymbols.tsx` — original SVG pictogram library for chest, shoulders, biceps, triceps, forearms, back, quadriceps, hamstrings, glutes, calves, core, cardio and fallback.
- `src/muscleCalendarLogic.ts` — read-only aggregation of workout sessions and sets including primary **and secondary** muscles.
- `src/trendScale.ts` — evenly spaced chart ticks and target-inclusive axis domains.
- `src/muscleCalendarLogic.test.ts` and `src/trendScale.test.ts` — regression tests.
- `src/styles.polish.css` — targeted responsive table/chart/calendar styling for both themes.
- `src/App.tsx`, `package.json` — version label `0.8.1` only.

## Correct interpretation of the workout border colours

The user described both `number of sets` and `one/two/three exercises`. To follow the explicit one/two/three **exercise** thresholds, border intensity counts distinct exercise IDs per day **for which at least one non-warm-up set is logged**. Repeated sets of one exercise do not count as separate exercises. Every relevant compound movement counts once for each involved anatomical muscle group, whether primary or secondary. Total recorded sets are separately displayed in the selected-day panel:

- 1 distinct exercise => yellow border;
- 2 distinct exercises => light green border;
- 3+ distinct exercises => strong dark-green border (a brighter high-contrast green in dark mode).

Unknown/missing muscle taxonomy uses an `Other` pictogram. Cardio-only days use a blue cardio symbol. Calendar dates with no logged resistance sets or cardio are empty; completed but empty sessions do not imply a workout.

## Installation

1. From the existing TEST app, export a backup if you have any test records you want to retain.
2. Upload/unzip the patch **into the root of the GitHub `Staging` branch**, preserving paths. Do not place everything under a new top-level folder. Replace the matching existing files.
3. Do not change `.env.staging`, `wrangler.jsonc`, the database name, or the `main` branch.
4. Keep Cloudflare Build command: `npm run test -- --mode staging && npm run build:staging`.
5. Keep Cloudflare Deploy command: `npx wrangler deploy --config wrangler.jsonc`.
6. Confirm the Cloudflare deployment uses `Staging`, shows the `0.8.1 TEST` label, and performs no subsequent production-mode Vite build.

## QA checklist before considering production

- [ ] Check the `Workout energy` card remains visible with no workout logged and after a workout.
- [ ] In the Rolling windows card, all four columns (Metric, 3D, 7D, 30D) fit without horizontal scrolling on a 360-390px Android viewport. Verify text is not clipped.
- [ ] Each of Sleep, Protein, Water, Calories graph has its target line. Sleep has separate minimum and upper ideal guides at 8h/10h.
- [ ] Scroll a 30-entry graph horizontally while confirming that left Y-axis numbers remain fixed.
- [ ] Confirm month selection, tooltips, gridlines and graph colours in both light/dark modes.
- [ ] Calendar shows the correct month and empty rest days; arrows and month dropdown work.
- [ ] Multiple sets of one exercise produce a yellow border, not a green border.
- [ ] Two distinct exercises targeting a muscle produce light green, and 3+ produce dark green.
- [ ] Compound exercise secondary-muscle symbols are included (for example, a row can credit biceps as secondary).
- [ ] Select a workout date: all exercises, sets, and primary/secondary roles are listed, including icons hidden behind +N in narrow day cells.
- [ ] Confirm the new update does not alter the existing backup folder, snapshot retention, or the staging IndexedDB database.
- [ ] Re-run the automatic safety suite, test restore on separate TEST data only, and do not touch production records.

## Verification already completed in preparation

- All relative source imports resolve.
- All 50 TS/TSX source files parse without syntax errors.
- CSS parses successfully.
- The pure TypeScript muscle calendar and scale modules passed a strict type-check with a minimal external date library declaration (because full npm dependencies were unavailable).
- Independent runtime checks passed for primary+secondary classification, unique-exercise border levels, cardio-only activity, empty sessions, and target chart scale.
- Byte-for-byte comparison confirmed `src/db.ts`, `src/externalBackups.ts`, `src/stagingConfig.ts`, and `wrangler.jsonc` are unchanged from the v0.8.0 reference.
- **Not yet verified here:** full npm Vitest suite, full Vite build, and live Chrome mobile layout. A dependency install timed out in the workspace; Cloudflare must pass before this update is considered a functioning test deployment.
