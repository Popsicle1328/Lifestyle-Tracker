# Daymark v0.8.0 TEST — storage safety and cleaner Today

**STAGING ONLY.** Upload only to the `Staging` branch. Do not merge this release into `main` or update the GitHub Pages production app. This update is a staging candidate, not a completed production release.

## Install on the existing working Cloudflare Worker
1. Export a backup from Settings on the existing staging site if you have manually added test records that matter.
2. Copy all patch files, preserving their paths, into the ROOT of the GitHub `Staging` branch, replacing the existing versions. Avoid creating a nested `daymark-v080-staging` folder.
3. Keep the existing `.env.staging` file containing `VITE_DAYMARK_ENV=staging` in repository root.
4. Keep Cloudflare build: `npm run test -- --mode staging && npm run build:staging`.
5. Keep Cloudflare deploy: `npx wrangler deploy --config wrangler.jsonc`.
6. Check new deployment source is `Staging`, not `main`.
7. Check `vite build --mode staging`, no second `bun run build`, new version 0.8.0 TEST, and `daymark-staging-isolated-v1` IndexedDB.

## Backup choice: external files, plus browser-private emergency copies
- Settings > **Automatic backups > Choose backup folder**: select a folder on your phone or PC. This is a user-visible folder independent of the website's IndexedDB. If supported, Android Chrome's directory picker can select a folder; availability and permission persistence vary by device and file provider.
- **Immediately** write and read-verify the first full `daymark-test-YYYY-MM-DD.json` snapshot. Then, while the app is in use, update today's file every ~5 minutes and on focus/visibility changes. Only the newest FIVE days' external JSON files are retained.
- Files are **not automatically synced to a Google account**. If a selected folder is synced by your own cloud software, syncing is controlled by that software. Google Drive account login/API integration is NOT included in this patch.
- If browser write permission lapses, automatic external backup pauses until reauthorized by user action.
- To restore, Settings > Automatic backups > select a dated copy > Restore missing records. This uses the existing merge-only importer and does not delete/overwrite present record IDs. JSON file export/import remains available.
- Anti-regression guard: if the live database has fewer records than the most recent external backup, the new copy is **blocked** instead of overwriting a recoverable file. This may also pause after intentional deletions; do not bypass until the data difference has been reviewed.
- New browser-private OPFS snapshots are separate, limited to FIVE rolling daily files plus at most two pre-import emergency snapshots. Legacy prior-version recent snapshots are preserved rather than automatically deleted. Clearing browser website data removes OPFS and the remembered external-folder permission, but **not** the externally saved files.
- No browser-only PWA can guarantee backups after the browser/PWA is closed. JSON files are not encrypted; choose a private folder and avoid sharing them.

## Daily overview
- Only **Daily overview** and current date at top. Promotional hero and planned-module text are removed.
- Optional training target card is hidden until configured; workout energy is hidden until there is a value or target.
- Protein/water/calories use a single green-completed/red-remaining 0–100% progress bar.
- Default goals: **protein 1.7 g/kg**, **calories 30.8 kcal/kg**, **water 40 mL/kg**, using the body weight saved in Settings (initial reference 60 kg: 102 g, 1848 kcal, 2.40 L). Each can be switched to Custom. Existing legacy non-null goals without explicit auto/custom mode are preserved as user overrides.
- Sleep bar: 12-hour scale, ideal 8–10h zone around 75%: under 7h red; 7 to under 8h yellow; 8–10h green; over 10h red. Four thin, contrasting threshold markers at 7/8/10/11h.
- Rolling windows are kept, without explanatory paragraphs.
- Five scrollable charts, stacked vertically: Sleep (time in bed + latency-adjusted estimate), Protein, Water, Calories, and Workout Sets. Every chart includes gridlines, light/dark colours and a month filter. Default shows up to 30 most recent **logged entries** with newest seven visible; scroll left to older records. Missing days are not filled with fictitious zeros.

## QA gates
1. `npm run test -- --mode staging`: previous 42 tests plus newly added target/retention/regression tests.
2. `npm run build:staging`: TypeScript and Vite/PWA build.
3. Chrome mobile: verify Today on narrow width, date, text removed, target bars, sleep zone markers and chart horizontal scroll.
4. Settings: choose backup folder; confirm the JSON exists outside browser storage. Make a new test log and use Back up now. Check today's file is updated, and restore on an isolated empty TEST database if possible.
5. Simulate five older fake backup files and verify only Daymark TEST backup files are rotated; never delete any unrelated files.
6. Verify staging DB and test-site hostname guard. Do not promote to production until storage, browser UI and recovery have been manually verified.

## Build verification limitation
The patch is source-syntax checked and its standalone target/retention functions are exercised in this workspace. This workspace did not have cached npm packages nor outbound npm registry access, so the full Vitest and Vite compilation cannot be independently run here. **Cloudflare must complete the full suite and build before treating this as a working staging release.**
