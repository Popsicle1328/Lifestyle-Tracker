# Why your Test screenshot was older than Release

**Observed from screenshots and uploaded source:**

- Screenshot labelled TEST displayed "Daily overview" and a six-card grid including "Workout energy", without Skincare. Its banner read "DAYMARK TEST ENVIRONMENT - SYNTHETIC DATA ONLY".
- Screenshot labelled Release displayed the **v0.8.6** nested "Your day, in one place" hero, floating Sleep/Hydration/Nutrition/Workout badges, and the legacy bottom navigation.
- v0.8.9 source was inspected: it has **one** "Your day, in one place" card with a date and metrics underneath, **plus Skincare** and a different TEST banner. Therefore the TEST screenshot is **not a rendering of the v0.8.9 source**.

**Causes consistent with that evidence (not yet verified live):**

1. The TEST hosting service still builds an older commit/repo/branch, perhaps the earlier rebuilt demo.
2. An older deployment is still serving the URL you are opening (e.g. updating GitHub Pages while actually viewing a Cloudflare Worker URL).
3. A PWA service worker is serving a previously cached app shell.
4. Previous TEST GitHub Pages workflow listened to both `main` and `staging` while deploying to the **same** Pages environment; subsequent commits from either branch could replace the same site.

**What is corrected in this package:**

- The source is a copy of your uploaded **v0.8.6 release** with the requested UI fixes, Skincare and its migration. Not a recreated app.
- GitHub Pages deploys TEST from **main only**, refuses production-mode builds, and verifies output build metadata and UI strings before publishing.
- A visible build ID (`version + Git SHA`) appears in the TEST banner. `daymark-build.json` reveals the version served by the hosting service independently of the PWA's cached UI. It is intentionally not in the PWA's default precache file glob.

**How to tell which problem it is:**

1. Deploy this ZIP **to the TEST repository**, at its root, and see a successful build/deploy job.
2. Open the exact URL that you consider the test app, adding `/daymark-build.json?validate=1` after the site's base path. Verify `environment: staging`, `version: 0.9.0-test`. Do **not** inspect the release URL.
3. If that file is missing or older, your hosting settings are publishing a different repository, branch, path or old artifact. Updating the TEST GitHub Pages workflow does not update an independently connected Cloudflare Worker.
4. If that file is correct but the UI is older, check in a **private window** to avoid your installed service worker and compare. If current there, accept the PWA's update prompt on your normal app. **Do not clear site data or IndexedDB**: your logs are local.
5. In the TEST app, confirm the banner prints `v0.9.0-test`, shows Skincare, and Home has no floating badges. The release app will retain its existing UI until you approve a subsequent release.

We could not verify the live hosting connection from the supplied screenshots or ZIP alone. A testing build cannot be reliably called "ahead" until its hosted commit ID and app version are confirmed on the TEST URL.
