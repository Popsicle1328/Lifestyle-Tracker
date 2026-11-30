# Daymark Skincare | TESTING REPOSITORY ONLY

This package is a **safe, complete skincare add-on** for the existing Daymark React/Vite PWA. It is NOT a replacement for the main application or a reconstructed copy of your old source. Your production repo and existing tracker data must remain intact.

## What is included

- `src/skincare/` - original source for the new skincare section: UI, theme, date logic and offline IndexedDB storage
- `public/skincare/` - independent staging preview page (automatically copied into `dist/skincare/` by standard Vite builds)
- `scripts/install-skincare.mjs` - idempotent one-time integration with the existing app's `index.html`
- `tests/skincare.logic.test.mjs` - completion-calendar tests (built-in Node test runner; no additional packages)

## Installation into the TESTING repo

1. Download the ZIP, extract it, and copy its CONTENTS into the root of your **testing** repository. Existing `index.html`, `package.json`, `vite.config.*`, `src/*` and GitHub Actions are intentionally NOT replaced.
2. From the testing repo root, run:

   ```sh
   node scripts/install-skincare.mjs
   node --test tests/skincare.logic.test.mjs
   npm install
   npm run build:staging
   ```

   If your testing repo does not have `build:staging`, use `npm run build`. To run the existing test suite, use `npm test` (when present).
3. Commit and push `index.html`, `src/skincare`, `public/skincare`, `scripts/install-skincare.mjs`, and `tests/skincare.logic.test.mjs` **only to the testing repository/branch**. The existing deployment workflow handles staging as before.
4. Open the existing test app: a **Skincare** launch button appears at the bottom-right. Or visit `<your-staging-URL>/skincare/` for the standalone preview page.

### Important: Simply uploading the ZIP is not enough to add the launch button

The installer must be run once, and its change to the existing root `index.html` must be committed. This is necessary because the previous application's source ZIP is not accessible in this session. We deliberately did not guess at or replace your app's `App.tsx`, navigation, package manifest, data model, or deployment files.

### What the installer modifies

It adds exactly two Vite-managed references (stylesheet and module script) to the current `index.html` within removable markers. It does not replace original markup, alter dependencies, or change GitHub Actions. Existing Daymark screens stay as they are. It is repeatable without duplicate insertion.

To verify: `node scripts/install-skincare.mjs --check`

To remove only the integration: `node scripts/install-skincare.mjs --uninstall`

The separate skincare records are intentionally not deleted by uninstall.

## Your updated calendar requirements

- ALL dates initially display the SAME neutral gray background.
- Only nights explicitly marked **Done** get a lavender/purple fill and a small tick.
- No red days, no 'missed' labels, no failure counts, and no automatic negative marking of unlogged days.
- You may mark any past date done or clear a previous completion.
- Future dates cannot be completed.
- From 00:00 to 03:59 local time, a new completion is assigned to the previous evening.
- Calendar is Monday-first, with previous/next month navigation. Day numbers in adjacent months stay gray until marked.

## Storage, safety and backup

Completion records use a separate `daymark-skincare-v1` IndexedDB database in the browser. Existing sleep/workout/nutrition databases are not opened or migrated. Skincare data is local to the current browser/profile and origin; testing and production origins do not share it automatically.

Use **Export skincare data** and **Restore a backup** from the screen to migrate it. Import explicitly requests confirmation and atomically replaces skincare records only. If a v1 skincare backup included 'missed' records, they are ignored, so previously unmarked days remain gray.

For security, do not overwrite or clear production browser data during test deployments. Do not point a staging build at a production URL.

## Testing checklist

- Test desktop and Android mobile view, and Daymark's light/dark theme.
- Click today's completion, close/reopen page, and confirm purple persists offline.
- Mark an older day; navigate forward/backward one month; ensure other dates remain gray.
- Clear one marked date; confirm it returns to gray.
- Check calendar at 03:59 and 04:00 local time on a test device (night rollover).
- Export/restore skincare history. Verify sleep, workouts, nutrition, and other existing tracker data did not change.
- Run current repo tests/build and verify navigation, dashboard and PWA install behavior before any release.

## Limitations

This package is deliberately an additive layer, not a full copy of Daymark v0.8.6. Exact integration into the existing app's sidebar/dashboard could not be validated because the previously generated release ZIP cannot be accessed as source in this session. The standalone `/skincare/` page is usable without modifying the main app, while the installer adds a button to the current app. To integrate it as a first-class native React tab with exact in-app styles, the current repository source is needed.
