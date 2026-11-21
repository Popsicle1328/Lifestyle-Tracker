# Daymark v0.6 acceptance tests

## A. Save and restore safety
- Export full JSON backup before the update; verify the file exists.
- Deploy update to the SAME GitHub Pages URL/origin; do not clear IndexedDB.
- Verify earlier Sleep, Workout, Nutrition and Water records survive.
- Test full backup export, then restoration **only on a disposable browser profile** to avoid overwriting actual data.

## B. Workout logging without a timer
1. Open Workout -> Log sets. There must be no Start, Pause, Resume or Stop workout button.
2. Set today's training date. Choose Push and a shoulder exercise. Choose kg per dumbbell, weight 5, reps 12. Tap Save set.
3. The screen must show a conspicuous saved message; History must show today's date and that set, even with no session clock ever started.
4. Save a second set and a paired superset. Confirm both members are written with their individual weights and repetitions.
5. Change training date to yesterday, save a set, and confirm history uses yesterday's assigned date.
6. Select Unit = Choose unit, tap Save. Verify a red error banner, red border and focus on the Unit field. No set should be saved until fixed.
7. Confirm neither 24-hour legacy session durations nor stored timestamps affect kcal. Legacy abandoned active/paused sessions with logged sets must still appear in workout-day history.

## C. Exercise/muscle volume
1. Log hammer curl 7.5 kg/hand x 15, 7.5 x 15, 10 x 10. In Progress, total should be 325 kg·reps per-hand convention and 40 reps.
2. Add a different date with a larger peak load but lower overall volume; graph should show the lower volume instead of suggesting strength improved automatically.
3. Log a machine-level set and confirm it appears in a separate series/metric rather than kg.
4. Log a drop set and verify all drop-stage products add to volume; warm-ups should not count toward working volume.
5. In Muscle map, choose biceps and review the breakdown by exercise and unit.

## D. Workout focus
- Recommendations live in their own tab; split selector is immediately above Quick Log.
- Fresh history or a return after a long break should recommend one manageable upper-body PPL focus, not every muscle and not exclusively legs.
- Leg exercises can still be recommended for proportion/maintenance after several upper-body sessions.
- Optional incline treadmill logging works without a timer, and contributes a separate estimated calorie value.

## E. Recorded-day averages and water
- Example 7-day water values [2000, missing, 2500, missing, 1500, missing, missing] should average 2000 mL over 3 recorded days, not ~857 mL over 7 days.
- A missing sleep night does not contribute a zero to averages.
- Water plot should connect recorded points with a line while leaving unrecorded dates as null rather than zero.

## F. Visual and deployment checks
- Verify legible validation errors in both light and dark themes, desktop and Android.
- Verify all 7 Workout tabs including Recommendations render; charts show actual data, no blank page.
- Check small Android screen forms and tab scrolling.
- GitHub Actions must report success for test, TypeScript and production build. Local full-build verification was unavailable during packaging.

## v0.6.1 acceptance tests — perform after GitHub Actions succeeds

1. From v0.5, update directly to v0.6.1 and verify Sleep/Workout/Nutrition history remains. Export a JSON backup first.
2. Open Settings and set a **daily calorie intake** target (e.g. 2,100 kcal for **testing only**); confirm it appears on Nutrition and Today. Clear it and confirm no hidden default is applied.
3. Check starter food catalog includes 21 distinct entries. Amul, Chitale and Milky Mist each have separate paneer values; Yoga Bar and Pintola cereals are listed independently.
4. Select Chicken breast (raw), enter 150 grams and confirm approximately 180 kcal and 33.75 g protein; select 1 banana and confirm 105 kcal.
5. Select dry Yoga Bar oats and enter 50 grams; confirm milk is **not** included. Add 250 mL milk separately and check combined totals.
6. Verify food thumbnails appear both online and offline after initial PWA cache installation; if not, check the `webp` glob in `vite.config.ts`.
7. Edit an existing starter food, save new nutrient values, log an entry and verify earlier food logs retain their original macro snapshot.
8. Archive a starter food, restart app and confirm it remains archived (catalog should not reinsert or overwrite it).
9. Export/restore a version-3 JSON backup and check the source fields, food logos and new calorie target survive. Also test a backup made before v0.6.1.
10. Inspect light/dark mode on mobile: thumbnail borders, brand citations, food input cards and calorie progress bars must be readable.
