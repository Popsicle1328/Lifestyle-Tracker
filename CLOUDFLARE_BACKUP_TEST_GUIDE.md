# Daymark — Cloudflare TEST backup verification

This procedure uses **the existing Cloudflare TEST site**, not the Release app. It tests the same external-folder backup and JSON recovery path without deleting the real account's local history.

## URLs and file isolation
- Cloudflare TEST: `https://lifestyle-tracker.mahireharsh1.workers.dev`
- Release (do not run destructive tests here): `https://popsicle1328.github.io/Lifestyle-Tracker/`
- TEST IndexedDB: `daymark-staging-isolated-v1` on the Cloudflare origin.
- Release IndexedDB: `daymark-local-v1` on the GitHub Pages origin.
- TEST JSON: `daymark-test-YYYY-MM-DD.json`. Release JSON keeps its existing `daymark-live-YYYY-MM-DD.json` filename for continuity.
- A TEST export cannot be imported into Release, and vice versa.

## Before starting
1. Use current Chrome or Edge **desktop** for the folder picker (`showDirectoryPicker`). Not all browsers support it.
2. Close any old Daymark tabs on the Cloudflare test URL, then reopen that URL in the browser profile you normally use for testing.
3. Confirm the header says **Daymark TEST** and the address is exactly the expected `workers.dev` origin. If the site is white, fix that deployment/cache issue before testing.
4. Do **not** clear storage, uninstall the PWA, or change your Release settings. If you have existing test records you care about, download a JSON copy first.
5. Under **Settings → Sample data controls**, choose **Remove sample data** *only in Cloudflare TEST*. The test fixtures have `stage-` IDs and are removed without touching manual test entries. This also prevents the large synthetic data set from interfering with the backup test. Never perform this in Release.

## A. Create a controlled test dataset
1. Add a manual Sleep entry for a date not already present; write down the date, bedtime and wake-up. Avoid an in-progress night.
2. Under Workout → Log sets, choose the same day, select one known exercise, and log 1 working set (e.g. 8 kg × 10 reps).
3. Under Nutrition, log one food entry and one water entry on that date.
4. In Settings → Automatic backups, write down the **Records:** counts (sleep / workouts / sets / food / water).

## B. Test the external folder (real file on your PC)
1. In your file manager create a **new empty** folder, e.g. `Documents/Daymark-TEST-Backups`.
2. In the Cloudflare TEST app go to **Settings → Automatic backups → Choose backup folder**. Choose that folder and allow read/write permission.
3. The panel should say `Ready`, display a **Last verified backup** time, and show a file such as `daymark-test-2026-11-29.json` (date depends on your device's calendar).
4. Open the chosen folder in File Explorer/Finder. Confirm the actual JSON file exists. Do not confuse this with OPFS browser snapshots.
5. Open that JSON in a text editor; verify `"environment": "staging"` (historic internal format field for Test compatibility), `"schemaVersion": 3`, the test Sleep date, the workout set, and the food/water entries. It also includes the food and exercise catalogues.
6. Change an existing test entry or add a second distinguishable entry; click **Back up now**, then confirm **Last verified backup** and the file's modified time update. Reopen the JSON and confirm the new entry is present.
7. Leave Cloudflare TEST visible for at least six minutes. Add another test record before that period; verify the automatic backup writes the changed file without needing to click **Back up now**. Timing varies by browser visibility and permission.
8. Close and reopen the tab. If permission says **Access needs renewal**, click **Change / reauthorize folder** and choose the same folder; then click **Back up now**.

## C. Test restoration in a completely separate browser profile
1. Ensure the last verified TEST JSON from step B is safely outside the browser. Optionally also click **Download JSON backup** and keep a second copy in Downloads.
2. Open a **different Chrome profile** (best for this test) or a fresh Incognito window, and open the same Cloudflare TEST URL. It is a separate browser-storage context; do not clear the first profile.
3. If initial synthetic sample entries are shown, go to **Settings → Sample data controls → Remove sample data** in this new TEST profile as well. Confirm the current history is empty of your manually logged test entries.
4. In **Settings → Data ownership**, select **Restore from JSON** and choose the `daymark-test-YYYY-MM-DD.json` file you verified in B. Confirm the merge.
5. Check Sleep history, Workout history/sets, Nutrition and Water. The distinctive manual test entries, values and dates must match the source exactly.
6. Import **the same JSON again**. No duplicate entries should appear; the restore is merge-only, preserving existing IDs/dates.
7. For an optional conflict test, edit the restored test sleep note, then reimport the same JSON. The edited note should remain unchanged, verifying no overwrite. Do not run a conflict test on real Release data.

## D. Verify browser-private snapshots independently
1. In original Cloudflare TEST profile: **Settings → Automatic backups → Save browser snapshot**.
2. Confirm the status is verified and the number of internal snapshots increases to up to five dated copies.
3. Click **Download latest browser snapshot** and verify a JSON is downloaded.
4. Remember: OPFS snapshots live in the browser's origin-private storage. They are **not** sufficient protection against clearing site data or device loss.

## E. Pass/fail criteria
- A real `daymark-test-YYYY-MM-DD.json` exists in a folder you chose.
- It includes all five activity types recorded (sleep, workouts, sets, food, water) plus settings/catalogues.
- Manual and automatic writes can be verified by modified time and contents.
- Restoration to an isolated browser profile recreates the distinctive records and values.
- A repeated restore does not duplicate or overwrite existing records.
- Main Release records are never touched, no Release backup is selected on TEST, and no TEST JSON is imported into Release.

## Important limitations
- Folder backup uses File System Access and is not supported by all browsers. If the picker is unavailable, use **Download JSON backup** periodically; the fully automatic external-folder test cannot pass on that browser.
- If a backup detects **fewer records** than an older saved backup, it deliberately pauses instead of overwriting the good recovery copy. This can happen after intentional deletion; retain the previous copy and inspect the mismatch before continuing. You can select a **new empty** external folder for a new backup baseline after explicitly confirming the deletion was intentional.
- Five retained date files are a retention policy, not five versions within a single day. Each day’s file can be rewritten.
- A PWA that is closed is **not** guaranteed to run automatic backups.
- Daymark does not synchronize browser records to Cloudflare, GitHub, or Google Drive automatically. For off-device resilience, make a separate copy of your chosen backup folder in a trusted synced drive or other external location.
