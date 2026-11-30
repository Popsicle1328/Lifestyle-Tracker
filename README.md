# Daymark TEST v0.8.8 — COMPLETE STAGING VISUAL TEST BUILD

**Scope:** A complete self-contained, offline-capable QA test application with Home, Sleep, Workout, Nutrition, Skincare and Settings/Backup. This version applies the requested visual corrections and does not alter your production app.

**Important provenance note:** Earlier Daymark v0.8.6 release source ZIP files and the final UI patch are referenced in this project's history, but their raw bytes could not be retrieved into this working environment. This archive is a **new staging reconstruction**, not a verified merge of the earlier full v0.8.6 release source. Do not promote this archive directly to release or assume every previous advanced feature and record-schema compatibility has been preserved.

## Changes to verify

- Home: exactly one “Your day in one place” card, **no larger enclosing hero** and **no floating Sleep/Nutrition bubbles**. Date chip precedes a consistent 2- or 3-column grid of Sleep, Protein, Water, Calories, Workout and Skincare stats.
- Workout: same hero height, radius, spacing and typography as Sleep. Dumbbell SVG stays inside the right decorative zone rather than being a giant graphic.
- Nutrition: same proportions and no mismatched food emoji/icons. Uses consistent vector line-art.
- Skincare: native tab on desktop and mobile, simple completion action, month navigation, *all dates gray by default*, only done dates lavender, no missed-night penalties; 04:00 local rollover.
- Testing: a visible purple banner at top; local-first offline design, no API calls or paid dependencies. Production database is never opened.

## How to use this ZIP with a separate STAGING repository

1. Back up the testing repository/branch, and keep your production `main` untouched. **Do not replace production files** with this package.
2. Extract all contents of this ZIP to the **root of a dedicated staging repository** (not inside an extra nested folder). This reconstructed source intentionally replaces the prior staging app files when deployed.
3. Run:

   ```sh
   node --version  # requires Node 18+
   npm test
   npm run build:staging
   npm run preview
   ```

4. Open `http://localhost:4173` and check mobile and desktop screens. `dist/` contains the built static site.
5. For Cloudflare Workers Assets, `wrangler.jsonc` names `lifestyle-tracker`, which is the **previously observed test Worker**. Verify in your Cloudflare dashboard that this name still points to the test environment before using `npx wrangler deploy --config wrangler.jsonc`.
6. The included GitHub Actions workflow runs tests + build on `staging` / `Staging` but **never deploys to release**. You can separately publish `dist/` through your existing staging pipeline.

There is no `npm install` requirement: the full app is self-contained and uses no third-party runtime dependencies. There are no secrets or tokens in the package.

## Data safety and limitations

- IndexedDB database: `daymark-test-sandbox-v088`. It is distinct from the legacy production `daymark-local-v1` and known previous staging `daymark-staging-isolated-v1`.
- This means prior test data **does not appear automatically** in the reconstructed QA app. Production and earlier staging records are not deleted or migrated.
- Settings contains JSON export/import for this new QA format. Import only files exported from this build. Existing previous-version backups have not been validated for compatibility.
- Do not judge release parity from the reconstructed QA baseline: these are reconstructed equivalents for visual and interaction testing. To truly bring staging ahead of release without feature regression, the missing v0.8.6 source must be retrieved and the requested changes implemented into it; this archive is not a substitute for that source-level merge.

## Functional QA checklist

1. Home has one hero, date bubble, and ordered stats grid. No floating bubbles.
2. Sleep, Workout, Nutrition, Skincare heroes share height/radius/padding and remain usable at 360px wide.
3. Workout hero dumbbell fits its decorative area; Nutrition has matching line-art instead of food emoji.
4. Skincare: mark a day done, change month, refresh, verify done stays purple; undo returns gray; other dates remain gray; future dates blocked.
5. Sleep: use Start bedtime / Wake-up, manual log, edit/delete, inspect 14-day chart and adjusted -45min line.
6. Workout: choose split, record sets/reps/weight, view last 3 sessions, cardio record, muscle priority.
7. Nutrition: log food and water, add custom foods, set arbitrary nutrition goals.
8. Settings: use export and import with test backup, switch dark/light, add body weight.
9. Offline: after first successful visit, turn off network and reload. IndexedDB records should persist.
10. Test on a *different origin* to production to ensure browser storage isolation.
