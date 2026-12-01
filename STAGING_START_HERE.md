# START HERE — Daymark TEST v0.9.0

**This ZIP is a complete SOURCE repository, not an already deployed website.** It is derived from the uploaded Daymark release v0.8.6 source, with the requested Home/Workout/Nutrition redesign and a native Skincare section. Your release app is not changed by this ZIP.

1. Backup existing TEST records inside the app (Settings → Export JSON backup). Do not clear browser/site data.
2. Upload **all extracted files and folders** to the ROOT of the TEST GitHub repository `main` branch (`.github/`, `.env.staging`, `src/`, `public/`, `scripts/`, `package.json`, etc.). Do **not** use the release repository and do not leave an extra `Daymark_TEST...` parent folder.
3. Verify GitHub Actions `Deploy Daymark TEST to GitHub Pages` passed. If you use the Cloudflare Worker URL for testing, independently verify the Cloudflare Worker build settings point to the same TEST repository's `main` branch and build `dist` via `npm run build:staging`. A GitHub Pages deployment by itself does NOT update Cloudflare Workers.
4. Visit the EXACT URL you use for TEST and open its `daymark-build.json?check=1` file after the site's base path. It must show `"environment": "staging"` and `"version": "0.9.0-test"`.
5. The TEST screen must visibly display `DAYMARK TEST · v0.9.0-test · build ...`, and the Skincare tab. If the JSON is newer but the screen older, check in a private browser window, then accept the PWA update prompt on the normal app. Never delete IndexedDB to refresh.

If the build metadata is still wrong or missing, this is a hosting source/branch/deployment problem, **not** a missing skincare component. Inspect `DEPLOYMENT_DIAGNOSTICS.md` for the checklist.

**Release remains v0.8.6. Testing is now v0.9.0 in this source package; the hosted test app is only considered updated after you verify its deployed build ID.**
