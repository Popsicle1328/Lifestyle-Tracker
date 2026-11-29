DAYMARK v0.8.0 -- STAGING BRANCH PATCH (NOT PRODUCTION)

1. Do NOT change GitHub branch main or the existing github.io production site.
2. On https://github.com/Popsicle1328/Lifestyle-Tracker, select branch Staging (capital S).
3. Unzip this file and upload/replace ONLY its repository-relative files into the Staging branch root. Keep the src/ folder paths. Do NOT create a nested staging-v080 folder in GitHub.
4. DO NOT remove .env.staging, wrangler.jsonc or any current file not listed in this patch.
5. Cloudflare build: npm run test -- --mode staging && npm run build:staging
6. Cloudflare deploy: npx wrangler deploy --config wrangler.jsonc
7. The new Cloudflare build should run 15 test files, 51 tests (42 existing + 9 new). Check v0.8.0 TEST on the test site.
8. Visit Settings > Automatic backups > Choose backup folder to activate external file backups. The app cannot auto-backup to a user-visible folder before you explicitly choose one and grant permission.
9. Verify exported file and restore a test backup. Production remains unchanged.

Full details: STAGING_V0_8_UPDATE.md

NOTE: The complete Vite/npm test and build suite could not run locally due unavailable package downloads. Only after Cloudflare passes both commands should this be treated as a built staging release.
