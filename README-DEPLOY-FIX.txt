DAYMARK STAGING WORKER DEPLOY FIX (NOV 29 2026)

WHY: Cloudflare successfully built staging, then Wrangler ran `bun run build` in production mode and deployed the resulting production-mode assets.

INSTALL: On GitHub branch `Staging` only, place these files at the exact paths:
  wrangler.jsonc
  src/stagingConfig.ts
Do not put them inside an extra folder. Do not change `main`.

CLOUDFLARE WORKERS BUILD SETTINGS:
  Production branch: Staging
  Root directory: /
  Build command: npm run test -- --mode staging && npm run build:staging
  Deploy command: npx wrangler deploy --config wrangler.jsonc

After committing the two files to Staging, trigger a NEW build (not Retry of an old commit).

VERIFY THE LOG: Must show staging build, then Wrangler static-assets upload. It must NOT run a second `bun run build` or `vite build` in production mode.

VERIFY THE SITE: Open https://lifestyle-tracker.mahireharsh1.workers.dev in a fresh/private browser context. Must show "DAYMARK TEST ENVIRONMENT" and "v0.7.0 TEST". Under DevTools > Application > IndexedDB, database must be `daymark-staging-isolated-v1`. Do not use the site if either check fails.

Your real production site stays on github.io and is NOT changed by this patch.
