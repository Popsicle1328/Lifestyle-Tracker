# Daymark v0.6.1 — Calorie-Intake Goal and Indian Food Starter Library (2026-11-21)

- User-editable calorie intake target alongside protein and water in **Settings → Personal goals**; no guessed default.
- Consumed/remaining calories and progress on Nutrition; calorie-intake metric and 3/7/30 logged-day averages on Today.
- 21 curated generic Indian and brand-specific entries: egg, bread, raw/cooked chicken, cheese, paneer (regular/Amul/Chitale/Milky Mist high-protein), dry soya chunks, cooked white/brown rice, chapati, banana, toned milk, Yoga Bar and Pintola muesli/oats.
- 14 original food illustrations delivered as ~50 KB offline-ready `.webp` assets (reused across product variants).
- Clear food source and preparation notes, correct per-unit and per-gram logging, editable values without overwriting past nutrition logs.
- Idempotent, non-destructive starter-data load; Zod backup schema accepts optional food metadata from this release and older version-3 backups.
- PWA precaches `.webp` images for offline use.
- **Deployment:** This patch incorporates all pending v0.6 changes because v0.6 had not yet been deployed. No GitHub workflow replacement required.

# Daymark v0.6.0 — Date-based Workout Logging, Volume & Goal-Based Recommendations (2026-11-21)

## Changes
- **Timer-free workouts:** No start, pause, stop or live clock. The chosen workout date receives a completed session automatically when a set or cardio entry is saved. Existing session records remain untouched.
- **Visible save validation:** Missing load unit or other mandatory fields produce a prominent error banner and focus the invalid field. A visible success message confirms a saved record.
- **New Recommendations tab:** Moves workout suggestions and muscles ranked by last training date out of Quick Log. Physique priorities: shoulders, arms, back; chest and core secondary; proportional leg maintenance. Optional cardio. Long breaks do not trigger an all-muscle catch-up.
- **Volume history:** Sum of logged load × repetitions across working sets, including dropset stages; added per-exercise volume chart and history/muscle breakdowns. Machine-level index, kilogram-per-hand and kilogram-total remain separate and are never combined as kg.
- **Calorie estimates:** Removed elapsed-session-time calorie calculation. Resistance-energy estimate is derived from exercise type, logged sets/reps, assumed repetition cadence and limited recovery assumptions. Low confidence; not a direct measurement. Treadmill estimate remains based on speed, incline, body weight and duration.
- **Sleep and water averages:** Only completed nights/recorded water days are included in 3, 7 and 30-day logged-day averages. No record means missing, not zero.
- **Water graph:** Changed to a point-and-line trend; missing days have null values and do not appear as zeros.
- **App version:** v0.6.0 in package and UI, to verify PWA update.

## Compatibility and data protection
- IndexedDB database name remains `daymark-local-v1` and schema remains version 3.
- Existing sessions, sets, nutrition, water and sleep records are not migrated or deleted.
- Backup JSON schema remains 3, so prior backup/restore works.
- Existing timed workout sessions remain readable; abandoned active/paused sessions that contain sets or cardio count as recorded workout days in calculations (read-only interpretation; saved status is unchanged). Their elapsed time is never used for calories.
- Export a full JSON backup before updating. Do not uninstall or clear site/app data to update.

## Verification
- TS/TSX syntax parsing: passed.
- Focused runtime assertions (volume, unit segregation, missing-day averages, abandoned-timer independence, upper-body recommendation): passed.
- Temporary local TypeScript check with substitute dependency type declarations: passed. This is NOT the full build.
- CSS parse: passed.
- `npm run build` and actual mobile visual testing: **not verified locally** because npm packages could not be installed in this environment. GitHub Actions must validate both `npm run test` and `npm run build`.
