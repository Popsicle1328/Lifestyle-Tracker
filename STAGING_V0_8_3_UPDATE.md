# Daymark v0.8.3 - three-section layout and Sleep chart/calendar refinement

**STAGING ONLY.** Apply to the GitHub branch `Staging` (capital S). Do not upload to `main`.

## What changed

- Sleep, Workout and Nutrition share one top-of-page layout: a colourful hero card followed immediately by four metric cards. The hero dimensions match at normal phone widths (243px minimum height) and desktop widths (264px minimum height); the four metric cards use a unified grid, border radius, padding and minimum height (130px on mobile). Each section retains its distinct colour palette; the original lavender Sleep artwork is preserved.
- Nutrition's selected logging date now appears **after** its four overview cards, so its structure matches the other trackers. Logging behavior and date state are unchanged.
- The excess empty space in Sleep duration and rhythm graph headers is removed by overriding an incorrect `170px` flex basis. Chart headings, date controls, legends and graphs now sit together naturally.
- Sleep graphs use a fixed, non-scrolling Y-axis column. Only the data plot/X-axis dates scroll horizontally. Both duration and bedtime/wake-time graphs share matched axes, reference/grid lines, scale and hover behavior.
- Mobile Sleep monthly calendar fills **80dvh** (80 percent of dynamic viewport height) with evenly distributed rows. The existing sleep-grade colors, workout markers, and selection behavior remain unchanged.
- Bumped the version to 0.8.3. Includes the earlier v0.8.2 typed test-fixture hotfix (`src/sleepPresentation.test.ts`) so older staging branches that missed that one-file correction can still pass TypeScript compilation.

## Files included

- `src/App.tsx`
- `src/Workout.tsx`
- `src/Nutrition.tsx`
- `src/SleepInsights.tsx`
- `src/styles.sleep-v082.css` (same filename, already imported by `src/main.tsx`)
- `src/sleepPresentation.test.ts` (v0.8.2 test hotfix)
- `package.json`

## How to install

1. Confirm the GitHub branch is **Staging**.
2. Upload/replace these seven files at their exact relative paths. Do not place the ZIP contents inside an extra subfolder.
3. **Do not replace** `.env.staging`, `wrangler.jsonc`, `src/stagingConfig.ts`, `src/db.ts`, `src/externalBackups.ts`, `src/StorageSafetyPanel.tsx`, or any application data.
4. Commit directly to Staging.
5. Cloudflare settings should remain:
   - Build: `npm run test -- --mode staging && npm run build:staging`
   - Deploy: `npx wrangler deploy --config wrangler.jsonc`
6. Open `https://lifestyle-tracker.mahireharsh1.workers.dev`, verify the `DAYMARK TEST ENVIRONMENT` banner, and confirm the displayed version is v0.8.3. Accept an in-app update prompt if one appears. Never clear site data merely to refresh the app.

## Manual validation

- In Sleep, Workout and Nutrition, compare hero card widths/heights, followed by a two-column/four-metric layout on mobile. The workout-energy card on Home remains unchanged.
- In Sleep > duration and rhythm, there should be no unexplained blank region between the description and date controls. Scroll the graph left/right: Y-axis numbers/times should remain fixed at the card's left edge while day labels move.
- In Sleep > Monthly snapshot, the full grid from weekdays to last row should occupy approximately 80% of the mobile viewport height and be accessible by ordinary page scrolling. Select a date and verify its sleep/workout details.
- Confirm the bottom navigation remains fixed and unobscured in both light and dark modes.
- Confirm no horizontal overflow of the overall page on common phone widths (320px to 430px).
- Confirm Settings and backup/restore buttons work with existing staging test data. Do not test destructive recovery operations against production.

## Verification limits

- JSX/TypeScript syntax checks and repository-relative import checks passed in the preparation environment.
- A static Chromium layout fixture was checked in light/dark at 390x844 and in viewports 320, 360, 390, 430, 768, 1100, 1280 and 1440 pixels. It showed equal hero dimensions, no horizontal page overflow, a pinned Y-axis when horizontally scrolling, and a calendar ~80% of the phone viewport.
- The preview uses mocked markup, not a compiled full app. Full Vite/TypeScript build and Vitest still require Cloudflare CI; deployment is not guaranteed by these checks.

This patch does not change storage schemas, DB names, backup schedules, data mutations or data migration.
