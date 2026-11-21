# Daymark v0.6.1 — Sleep, Workout, Nutrition & Water PWA

Daymark is a local-first React/TypeScript PWA for personal lifestyle tracking. IndexedDB data stays on the browser/device and does not synchronize automatically between desktop and Android.

**Important:** Export a JSON backup from **Settings & data** before any code update. Never uninstall the PWA or clear browser data to refresh the app.

## What's new in v0.6.1 and v0.6
- New **daily calorie-intake goal** in Settings, Nutrition and the Today dashboard; deliberately blank until you set it.
- 21 locally seeded Indian food entries, including specific branded paneer, muesli and oats. Brand-specific values have source links and variant notes.
- Locally bundled thumbnail illustrations for every starter food, cached by the PWA for offline viewing.
- Presets are only inserted once, preserve existing custom foods, can be edited/archived, and store nutrients by specified units (e.g. per gram / per slice / per egg).
- For 1 g presets, food logging defaults to 100 g; milk defaults to 250 mL; you can override any amount.
- Source table and assumptions: `FOOD_SOURCES.md`.

## Also included from v0.6
- Log workout sets directly to a chosen calendar date, without any running timer.
- Volume and repetition analysis alongside peak loads; history and muscle-group breakdowns.
- Mandatory-field validation focuses/highlights a missing unit or load and clearly tells you nothing was saved.
- Training suggestions moved to a separate Recommendations tab, reflecting upper-body physique priorities.
- Logged-day averages exclude missing Sleep and Water dates.
- Water chart uses a point-and-line trend.
- Energy estimates no longer depend on a started/stopped workout timer; resistance kcal is a very rough proxy derived from sets/reps and assumed effort/cadence. It cannot substitute for a metabolic measurement.

See `CHANGELOG.md`, `TESTING.md`, and `README_v0.6_UPDATE.txt` for change details and the safe GitHub update procedure.

## Local commands (after npm packages are installed)

```bash
npm install
npm run test
npm run build
npm run dev
```

GitHub Actions deploys builds to GitHub Pages. PWA updates need the deployed site to load and the service worker to detect changed assets; the user can then apply the update. Neither the source ZIP nor GitHub itself stores the device's IndexedDB records.
