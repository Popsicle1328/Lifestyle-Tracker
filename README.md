# Daymark TEST v0.9.0 — release-based source with verifiable deployment

This is the complete **testing** repository, derived from the user-uploaded `Lifestyle-Tracker-main.zip` (Daymark v0.8.6) and including Home, Workout, Nutrition and Skincare updates. **Not a rebuild and not a production release.**

## First: diagnose the wrong version on your TEST URL

The screenshot showing "Daily overview" and no Skincare tab is **not this source**. This package renders "Your day, in one place." and a Skincare tab, with a prominent top line:

`DAYMARK TEST · v0.9.0-test · build <commit> · RELEASE BASELINE v0.8.6`

When this package builds, it also generates `/daymark-build.json` as a network-addressable version fingerprint. The build information is intentionally excluded from the PWA precache to help distinguish an old deployed artifact from an old installed app shell.

After deploying, open `<your exact test URL>/daymark-build.json?check=1` in a normal browser and verify `environment: staging` and `version: 0.9.0-test`. For repositories served from a subpath, append `/daymark-build.json` after the repository's site base path.

If that JSON is missing or shows the wrong version, the correct source was **not deployed to the URL you are viewing**. Check **which repository and branch the hosting provider builds**, and inspect its latest deployment commit SHA. Do not fix this by clearing site data. If the JSON is current but the app still looks old, the PWA app shell is cached: close/reopen, accept the Daymark update prompt, or verify in a new private window. Never clear IndexedDB/browser storage as an update workaround.

## Deploy to the TEST repository only

1. Make a JSON backup of any test records (Settings -> Export complete JSON backup) before changing deployments. Do **not** delete site data.
2. Extract ZIP. Copy the **contents of the root** (`src/`, `.github/`, `package.json`, `public/`, etc.) over the **TEST repository root**, not into a subfolder. Remove unrelated files from a previous test-only application before committing; otherwise they may coexist. Keep your stored browser data.
3. On TEST GitHub Pages, use this repository's `main` branch. The included workflow builds only `main`; it no longer allows `staging` pushes to overwrite the same published site. `npm run check:artifact` validates the actual Vite bundle before deployment.
4. If you view a **Cloudflare Worker** URL instead of GitHub Pages, you must also confirm that **Cloudflare** is connected to this TEST repository's `main` branch. The GitHub Pages workflow will NOT update a Cloudflare Worker automatically. Configure build command `npm run build:staging` and output directory `dist`, or deploy `dist` through your explicit Cloudflare Worker deployment flow. Keep release and test workers separate.
5. Check `/daymark-build.json` at the **same domain/path you are opening**, then visually check the TEST banner, SkinCare tab, Home layout and data records.

> The hosting provider's actual repository/branch connection and live service-worker state cannot be verified from this ZIP alone. This package does not directly change your hosted app.

## Install/build/test

```bash
npm install --no-audit --no-fund
npm run check:staging
npm run test:staging
npm run build:staging
npm run check:artifact
npm run check:live -- https://YOUR-EXACT-TEST-URL/
```

**Production-mode builds are disabled in this TEST-only repository.** The release repository should remain untouched. This test package retains the isolated IndexedDB name `daymark-staging-isolated-v1`, makes no destructive migrations, and includes Skincare in its version 4 backup format. Do not upload to your release URL.

## Release-versus-Test UI baseline

- **Today**: one "Your day, in one place" card, no nested second container or floating bubbles; orderly stats below the date (Sleep, Protein, Water, Calories, Workout, Skincare).
- **Workout**: same hero proportions as Sleep, dumbbell top right.
- **Nutrition**: same proportions, cohesive line-art instead of unrelated food emojis.
- **Skincare**: native mobile/desktop tab, neutral gray days that turn purple only when logged; undo and past-date editing.
- **Existing modules**: original Sleep charts and analysis, exercise history, muscle map, nutrition library, settings and backups preserved from uploaded v0.8.6.

## Verification limitations

Code-based validations are included and may be run without installing dependencies. Full Vite build and Vitest require npm dependencies; the packaging environment could not reach the npm registry, so neither is claimed as passed here. GitHub Actions must be green before considering deployment successful.
