# Daymark TEST v0.8.9 — full source (built from Lifestyle-Tracker-main.zip)

**TEST REPOSITORY ONLY — do not upload this ZIP to the release site at `https://popsicle1328.github.io/Lifestyle-Tracker/`.**

This ZIP contains the actual, complete v0.8.6 source supplied by the user, with additive v0.8.9 testing changes. It retains Sleep, Workout, Nutrition, exercise history, muscle map, editable food library, trend charts, settings and backups. It is **not** the smaller re-created testing demo previously provided.

## What is changed

- **Today:** The inner "Your day, in one place" card becomes the one true overview card. The second outer container and floating Sleep/Hydration/Nutrition/Workout bubbles are removed. Current date sits above a structured 3-by-2 desktop / 2-by-3 mobile stats grid (Sleep, Protein, Water, Calories, Workout, Skincare). Workout energy and optional training target remain in compact text below the grid.
- **Workout:** Hero matches Sleep's dimensions, with a single restrained dumbbell in the upper-right instead of the oversized lower illustration and ring.
- **Nutrition:** Hero matches Sleep's dimensions. Mixed emoji/food symbols are replaced with consistent line-art utensils, leaf and water icons.
- **Skincare:** A native fifth tracker tab (desktop AND mobile), lavender/rose theme, simple `Mark skincare done` / `Undo completion`, month navigation, past-date edits and a gray calendar. Completed nights alone turn purple. An absent entry is neutral, not considered missed. Night attribution uses the configured sleep day-cutoff hour.
- **Persistence:** New additive Dexie schema version 4 adds `skincare`; existing `daymark-staging-isolated-v1` database remains in place. No old stores or user records are deleted.
- **Backups:** JSON export/restore upgraded to v4 including skincare; old v1-v3 backups remain importable. Recovery's record-regression guard now counts skincare entries as well.
- **Test protection:** `npm run dev`, `npm run build` and `npm run build:staging` all use staging mode. The test build is blocked on unapproved hosts and retains the isolated staging database name. The top TEST banner is visible.

## Deploy to the TEST repository (source ZIP)

1. In the current TEST app, **Settings → Data ownership → Export complete JSON backup**. Keep the backup somewhere outside the browser. Do **not** clear any site data.
2. Extract this ZIP on your PC. It is root-structured: `src/`, `public/`, `.github/`, `package.json`, `.env.staging`, etc. Upload **the contents** directly to your **testing repository root**. Do not create a containing folder in the repo. Replace files that have the same paths; keep additional unrelated user files.
3. The included GitHub Actions workflow builds **staging mode** on `main` or `staging` in the TEST repository. For a Cloudflare Worker test deployment, set the build command to `npm run build` or `npm run build:staging` and the output folder to `dist`. Do not connect this test build to your release URL.
4. After deploying, look for the visible **DAYMARK TEST ... v0.8.9** banner. If the previous interface remains, check the build logs and use the PWA's *Update now* prompt. Reload the correct test URL. **Never wipe IndexedDB, uninstall the PWA, or clear browser data to force an update.**

## Local commands

```bash
npm install --no-audit --no-fund
npm run check:staging
npm run test:staging
npm run build:staging
npm run preview
```

`npm run dev` also selects staging. The live/production build is available only through the explicit `npm run build:production` script for reference; **do not run it for the testing repository**.

## Confirm before accepting the UI

1. Home: one overview card, no random floating bubbles; date chip, six evenly arranged stats; existing trends and workout-muscle calendar remain below.
2. Sleep: its existing hero, records, charts and monthly calendar still work.
3. Workout: compact hero art top-right, all tabs, editing, muscle map and workout history remain functional.
4. Nutrition: matched hero sizing, uniform line-art icons, existing food log/editor/counters remain functional.
5. Skincare: on a new browser the whole calendar is gray; marking a night makes it purple; undo restores gray; switching months and re-opening the app preserves completed nights.
6. Settings: backups include `schemaVersion: 4` with a `skincare` array. Old test backups remain merge-importable without overwriting existing entries.
7. Confirm light and dark modes and narrow Android portrait widths, then review before release.

## Storage boundaries and verification

Release (`daymark-local-v1`) and Test (`daymark-staging-isolated-v1`) must remain separate. The packaged code uses exactly the existing TEST database name to retain prior test records. Staging is allowed on localhost, `mahireharsh1.github.io`, Cloudflare Pages preview origins, and the established test Workers host. It is **not** allowed on the release GitHub Pages host.

**Verification note:** The package has passed local TypeScript/TSX syntax checks and `npm run check:staging` source-contract checks. Full `npm install`, Vitest execution and Vite bundle verification could not be performed in the packaging environment because npm registry DNS was unavailable. The included CI is configured to run them on the TEST repository. Do not assume the deployment has succeeded until its tests and build are green.

The original release README is saved as `README_v0.8.6_ORIGINAL.md`, with its release instructions retained for comparison only.
