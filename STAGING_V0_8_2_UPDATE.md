# Daymark v0.8.2 — Staging-only sleep and section design patch

**Applies on top of v0.8.1 STAGING.** Do not upload these files to GitHub `main` or the existing GitHub Pages production deployment. This package intentionally contains *only changed/new files*, not the entire project.

## Files to copy (preserve relative paths)
- `src/App.tsx` — simplified Sleep hero, navigation fix, compact horizontal Sleep charts, fixed 8–10h count for 30-day summary.
- `src/TodayDashboard.tsx` — enclosing sea-glass hero card around the Daily overview and its metric cards. Workout energy card remains.
- `src/SleepInsights.tsx` — compact last-seven-nights fluctuations and recovery panel, monthly sleep/workout calendar, filtered/scrollable history log.
- `src/sleepPresentation.ts` — read-only sleep categorisation, workout-day qualification, recovery-day detection, month-filter backfill.
- `src/sleepPresentation.test.ts` — regression tests for exact 7/8/10 boundaries, qualifying workouts, short sleep followed by next-day training, December-to-November history backfill.
- `src/styles.sleep-v082.css` — responsive section palettes (Home ocean, Sleep lavender unchanged, Workout coral, Nutrition mint), mobile fixed nav and new sleep controls.
- `src/main.tsx` — imports the new stylesheet after the existing polish stylesheet.
- `package.json` — version metadata only (0.8.2); all original scripts and dependencies retained.

## Deployment
1. Upload these files to the **`Staging`** branch of `Popsicle1328/Lifestyle-Tracker` using the same folder structure. Overwrite matching files, create new files, and commit **only to Staging**.
2. Do **not** delete or modify `.env.staging`, `wrangler.jsonc`, `src/stagingConfig.ts`, or `src/db.ts`. Do not reset your IndexedDB site data.
3. Cloudflare configuration remains:
   - Production branch: `Staging`
   - Build: `npm run test -- --mode staging && npm run build:staging`
   - Deploy: `npx wrangler deploy --config wrangler.jsonc`
4. Let Cloudflare's new build run the full test suite and staging build. Reject the release if tests or TypeScript checks fail. No live production changes are needed.
5. Open the test Worker URL, verify the Daymark TEST banner and current staging database; apply the PWA update prompt (if one appears). Check the browser console for runtime errors.

## Behaviour and interpretation
- Calendar colours use the **adjusted sleep estimate** (`time in bed` minus the configured adjustment): **red** under 7h or over 10h; **yellow** from 7h to under 8h; **green** from 8h through 10h; neutral when no complete record.
- Dumbbell overlay means a workout session was completed **and** contains at least one non-warmup set or a cardio interval. It does not count empty sessions or warm-up-only sessions.
- Sleep assigned to night **D** is compared with a workout on calendar day **D**. If you trained on day D, had under 7h that night, and also trained on D+1, the panel flags a **potential** low-energy/recovery concern, not a medical conclusion.
- The recovery and notable fluctuation windows cover the **past seven calendar nights** ending today. Missing sleep is reported as missing rather than recorded as zero.
- The logbook defaults to the current month. If that month has fewer than seven sleep records, earlier months are backfilled to show the seven most recent available entries. When the chosen month has more than seven entries, its scrollable view contains all entries for that month.
- The 30-day Sleep summary uses the same fixed 8–10h display band as the calendar. Your saved, custom Sleep preferences remain intact and continue to govern other underlying duration analysis and plots; no existing records are rewritten.
- Chart cards remain viewport-width; their time series scroll **inside** the card, initially displaying the most recent dates. The hero artwork retains the existing Sleep section's lavender appearance.
- The phone's navigation is fixed above page cards and scrolling plots. Dialogs and update notices remain above navigation.

## Manual QA checklist
- [ ] Staging banner visible; no real production entries imported.
- [ ] Home: sea-glass overview wrapper contains every metric, including Workout energy; rolling table and charts unchanged.
- [ ] Sleep: **one** lavender journal hero, no duplicate Add night button. Manual entry and bed/wake action work.
- [ ] On 360px and 390px mobile viewport, Sleep Duration and Sleep Rhythm plots scroll sideways, without horizontal page overflow.
- [ ] Notable fluctuations contains at most five visible rows before vertical scrolling; empty state is compact.
- [ ] Calendar month matches current month; no records remain neutral. Coloured sleep bands + separate workout icon show together on workout days.
- [ ] Recovery summary: missing nights not called low-sleep; day-after training alert only when qualifying workouts are logged on consecutive dates.
- [ ] Logbook: when December has two entries, November entries fill the default first seven; weekday bubbles correct; older entries accessible by vertical scroll, edit and delete still work.
- [ ] Bottom bar remains visible after scrolling to the bottom of Sleep and switching to Home/Workout/Nutrition/Settings.
- [ ] Light and dark mode contrast checked, especially hero action buttons, logbook date chips and calendar markers.
- [ ] Existing Settings → Automatic backups remains available unchanged.

## Verification performed prior to packaging
- All TypeScript and TSX source files parsed without syntax errors using TypeScript's transpile API.
- CSS parser reported no stylesheet syntax errors; relative imports were resolved.
- Targeted execution checks passed for colour boundaries, workout qualification, recovery alert and cross-month backfill.
- Headless Chromium tested a narrow mobile viewport in both themes: bottom navigation remained fixed and visible while scrolled, chart area scrolled horizontally, and the page width did not exceed the viewport.
- **Full Vite/Vitest npm install/build could not be performed in the current environment** (dependency installation timed out). The Cloudflare build and browser QA are required before treating this as a validated release.
