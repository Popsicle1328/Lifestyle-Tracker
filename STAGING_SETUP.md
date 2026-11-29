# Daymark: safe test deployment (start here)

## Existing production must remain untouched
Production currently lives at `https://popsicle1328.github.io/Lifestyle-Tracker/` and uses `daymark-local-v1` IndexedDB. Do not delete site data, uninstall that PWA, overwrite its live branch, or import any test backup into it.

**Important:** Two GitHub Pages project URLs under `popsicle1328.github.io` share the same browser origin. A different path is NOT a strong isolation boundary for IndexedDB. Use a different hostname for testing.

## One-time staging setup (free)
1. **Back up the current production app before any future promotion.** Do not touch production while setting up staging.
2. On Windows, open **GitHub Desktop** and clone `Popsicle1328/Lifestyle-Tracker` if not already cloned. Choose **Current branch -> New branch**, name it `staging`, and create it **from `main`**. Remain on `staging` throughout these steps.
3. Unzip the supplied `daymark-staging-branch-overlay.zip`. Copy everything INSIDE `UPLOAD_TO_STAGING_BRANCH_ROOT` into the local `Lifestyle-Tracker` root, preserving folder structure. In particular, `src/stagingConfig.ts`, `src/stagingFixtures.ts`, `src/StorageSafetyPanel.tsx`, `.env.staging`, and `.github/workflows/staging-check.yml` must be next to the existing source folders. **Do not create `src/src`**. Leave `.github/workflows/deploy.yml` unchanged.
4. GitHub Desktop should show changed files on `staging` (not `main`). Commit them with a message such as `Create isolated Daymark staging + synthetic fixtures + safety tests`, then **Publish branch/Push origin**.
5. In a free Cloudflare account, open **Workers & Pages -> Create -> Pages -> Connect to Git**. Connect your GitHub repository `Popsicle1328/Lifestyle-Tracker`.
6. Choose a project name such as `daymark-staging-popsicle1328` (subject to availability) and select Cloudflare's **production branch = `staging`**. This is the deployment branch for the TEST site only; it does not alter GitHub Pages production.
7. Framework preset: **React (Vite)**. Build command: `npm run test && npm run build:staging`. Output directory: `dist`. Root directory: `/` (repository root). Deploy.
8. Once deployment succeeds, open the URL Cloudflare assigns ending in `.pages.dev` on your desktop and phone. You must see the prominent **DAYMARK TEST ENVIRONMENT** banner. Do NOT install the test app over the live app: its different name and separate origin make it a second installation.
9. The first visit to the test site creates synthetic sleep, workout, food, and water records in database `daymark-staging-isolated-v1` on that device only. Test it freely; test records are not uploaded to GitHub.

## Ongoing workflow
- **Develop/test** in branch `staging`; commits automatically deploy to the Cloudflare test URL.
- Inspect test UI at 360, 393 and 412 px widths in Chrome Device Mode and on a real Android phone.
- Run `npm run check:source`, `npm run test`, `npm run build:staging`, and `npm run build` in CI, plus the manual migration/backup test checklist.
- Only after passing release gates, create a pull request for changes to `main`. Review it for staging-only fixtures, scripts, and CSS, and ensure production build has no demo seeding. Do not blindly copy the whole staging folder over production.
- Merge only when the production backup has been saved and verified outside the browser. This triggers existing GitHub Pages deployment to production.
- If staging fails, do not merge it. Your phone continues to use production unchanged.

## Safety invariants implemented in code
- When `vite build --mode staging` is used, `.env.staging` sets `VITE_DAYMARK_ENV=staging`; test database = `daymark-staging-isolated-v1`.
- A staging build refuses to open at a `github.io` hostname.
- Normal production build defaults to `daymark-local-v1`, and the fixture routine exits before adding any synthetic records.
- Each fixture is labelled and generated only on staging. Production demo entries left by old versions will NOT be silently deleted; they require a separate, backup-first clean-up.
- Staging JSON exports are explicitly tagged `environment: staging`. Production import rejects staged backups.
- Restores are merge-only (existing IDs preserved); use a verified off-device JSON export for full recovery.
- OPFS automatic snapshots are browser-private, NOT independent protection against clearing site data.

## If the build fails
Open Cloudflare Pages deployment logs and the GitHub Actions `Daymark TEST - verify without production deployment` job. Share the **first failing step** and the exact error. Do not modify the live branch to fix staging.
