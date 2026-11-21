DAYMARK v0.6.1 — UPGRADE FROM THE CURRENT v0.5 APPLICATION
===========================================================

This is a SINGLE combined update: all pending v0.6 Workout, Sleep and Water changes
plus v0.6.1 Calorie Target + Indian Food Catalog. You do NOT need to deploy v0.6 first.

IMPORTANT: BACK UP YOUR REAL DATA BEFORE UPDATING.
Open Daymark on your Android device/desktop, select Settings & Data and export the
complete JSON backup. Do not clear browser site storage or uninstall the PWA.

Using GitHub Desktop:
1. Extract daymark-v0.6.1-github-update.zip.
2. Open your local Popsicle1328/Lifestyle-Tracker repository folder.
3. Copy the CONTENTS INSIDE "UPLOAD_TO_REPOSITORY_ROOT" into the repository ROOT.
   Overwrite matching files. Verify the path is src/Nutrition.tsx, NOT src/src/Nutrition.tsx.
4. In GitHub Desktop: commit your changes to main, then Push origin.
5. Check https://github.com/Popsicle1328/Lifestyle-Tracker/actions
   The new run MUST pass tests/build/deploy before you use the application.
6. Open https://popsicle1328.github.io/Lifestyle-Tracker/
   On Android, reopen the installed PWA and tap Update now when shown.
7. Confirm footer version v0.6.1, Sleep/Workout history, and Nutrition starter foods.
8. Select a preset (e.g. raw chicken, per g), log 150 g and confirm 180 kcal.
9. In Settings set your OWN calorie target (left blank by default). Confirm it in
   Today and Nutrition. Exercise calorie burn remains a SEPARATE target.

Food preset nutrient values are initial estimates and product-label snapshots;
read FOOD_SOURCES.md and edit values to match the actual package you purchase.
For cereal and soya chunks, use dry weight. For rice, use cooked weight.

Backup and restore will continue using schemaVersion 3. The database name and
IndexedDB table schema are unchanged; new food fields are optional. Existing
food logs and user-modified foods are not overwritten by starter seeding.

If a GitHub Actions build fails, share the newest build error rather than clearing
storage or modifying the PWA installation on the phone.
