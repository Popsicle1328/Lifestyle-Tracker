# Daymark v0.8.6 — Release app

An offline-first personal fitness journal with Sleep, Workout, Nutrition and Water.

## Release and Test are separate apps

- **Release app:** GitHub `main` branch, at `https://popsicle1328.github.io/Lifestyle-Tracker/`. This ZIP is a complete Release app source tree for `main`.
- **Test app:** Cloudflare Workers site at `https://lifestyle-tracker.mahireharsh1.workers.dev` built separately from the GitHub `Staging` branch. Do **not** upload this ZIP to that branch.
- Internal database names and backup format tags remain unchanged for compatibility with earlier Daymark installations. The Release and Test browser storage are isolated.

## Before updating the Release app

1. Open your existing Daymark Release app and go to **Settings → Data ownership → Export complete JSON backup**. Save the file outside your browser.
2. Never clear site data, delete IndexedDB, or uninstall the PWA to force an update; doing so may destroy local history.
3. Extract this ZIP. **Upload the contents of the extracted ZIP** (`src/`, `public/`, `.github/`, `package.json`, etc.) to the GitHub `main` repository root. Do **not** upload a containing `daymark-fitness/` directory.
4. Commit to `main`, then check **GitHub Actions → Deploy PWA to GitHub Pages**. Tests, TypeScript, Vite build, and deployment must all succeed.
5. Reopen the existing Release website and check existing records. Follow its update prompt if shown. Do not clear storage.

## What's new in v0.8.6

- **All nutrition foods are editable**, including pre-saved brand and generic entries. Use **Edit this food** on the selected food or **Edit** in the food library to change the name, serving reference, nutrition values, category, or units. Changes are saved under the existing food ID, preserving future lookup and history links.
- **MB Yeast Protein, Rich Chocolate:** enter total grams. Reference is **36 g → 26 g protein**, so entering 18 g records 13 g protein.
- **Amul Protein Shake, Blueberry:** enter total mL. Reference is **200 mL → 20 g protein**, so entering 100 mL records 10 g protein.
- Other gram/mL foods also accept real measured quantities. Count-based foods (e.g. eggs and bread slices) continue to accept units or counts.
- The edit form remains tied to the selected food and can also edit archived items. The food library never overwrites user-edited presets on startup.
- Existing food logs preserve their recorded reference serving and nutrient snapshot even if you edit the library later. Existing branded entries saved with older units ("g scoop" or "mL bottle") remain compatible.
- The user-facing app name and installed PWA name are **Daymark**, without a Release suffix. The isolated Cloudflare Test app can display **Daymark TEST**. Accepted Sleep, Workout, Nutrition interface, back-up functionality, and colour themes remain intact.

## No synthetic activity history

On a fresh installation the Release app has no invented sleep nights, workout sessions, exercise sets, cardio, meals or water logs. It provides only a starter **food library** and **exercise catalogue** for you to select from. Compatibility files at `src/demo.ts` and `src/stagingFixtures.ts` do not generate user history.

## Backup and recovery

Daymark data is held in your browser, not GitHub. Configure **Settings → Automatic backups → Choose backup folder** to write verified daily JSON files to a folder you choose, or use **Download JSON backup** if your browser cannot select a folder. The original verified backup file must remain outside browser-private storage. See `CLOUDFLARE_BACKUP_TEST_GUIDE.md` for a safe backup/recovery trial on the Test app.

**Build verification:** complete dependency-based tests and bundling must pass on GitHub Actions before you rely on the updated Release app. The internal `.env.production` and `.env.test` values are retained intentionally for compatibility.
