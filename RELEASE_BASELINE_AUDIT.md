# Release baseline integrity audit

This TEST repository began with the user-supplied `Lifestyle-Tracker-main.zip` v0.8.6. Only the files below were changed; the remaining files are **byte-for-byte identical** to the uploaded release source at packaging time. No original files were removed.

- Uploaded release ZIP SHA-256: `df177dc4e92acf88703d082a2e6e213031500c06a47904d28ac415a2da8580b4`
- Unchanged original files: **80**
- Modified original files: **17**
- Removed original files: **0**
- New staging-only files: **12**

## Modified original paths

- `.github/workflows/deploy.yml`
- `README.md`
- `package.json`
- `src/App.tsx`
- `src/Nutrition.tsx`
- `src/TodayDashboard.tsx`
- `src/Workout.tsx`
- `src/dataSafety.integration.test.ts`
- `src/db.ts`
- `src/externalBackups.test.ts`
- `src/externalBackups.ts`
- `src/main.tsx`
- `src/models.ts`
- `src/stagingConfig.test.ts`
- `src/stagingConfig.ts`
- `src/vite-env.d.ts`
- `vite.config.ts`

## Notable unchanged release modules

- `src/AnatomyMap.tsx`
- `src/ExerciseHistoryComparison.tsx`
- `src/FoodThumb.tsx`
- `src/GoalsSettings.tsx`
- `src/MuscleSymbols.tsx`
- `src/SleepInsights.tsx`
- `src/StorageSafetyPanel.tsx`
- `src/WorkoutMuscleCalendar.tsx`
- `src/demo.ts`
- `src/exerciseCatalog.ts`
- `src/exerciseHistory.ts`
- `src/foodCatalog.ts`
- `src/foodQuantity.ts`
- `src/logic.ts`
- `src/muscleCalendarLogic.ts`
- `src/nutritionLogic.ts`
- `src/recordedAverages.ts`
- `src/sleepAnalysis.ts`
- `src/sleepChartScale.ts`
- `src/sleepPresentation.ts`
- `src/stagingFixtures.ts`
- `src/targetLogic.ts`
- `src/trendScale.ts`
- `src/workoutEntry.ts`
- `src/workoutFocus.ts`
- `src/workoutLogic.ts`
- `src/workoutMetrics.ts`

This audit proves only the source snapshot was derived from the uploaded release ZIP. It does not establish which version is presently deployed on the remote TEST website.
