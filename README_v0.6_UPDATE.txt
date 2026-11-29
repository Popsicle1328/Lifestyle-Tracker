Daymark v0.6.0 — Safe update to Popsicle1328/Lifestyle-Tracker

1. On your phone or desktop, open Daymark > Settings & data > Export complete JSON backup.
2. Extract daymark-v0.6-github-patch.zip.
3. Open your local clone of the Lifestyle-Tracker repository in GitHub Desktop.
4. COPY THE CONTENTS of UPLOAD_TO_REPOSITORY_ROOT into your repository root, keeping the src/ directory. Do not copy the UPLOAD_TO_REPOSITORY_ROOT parent folder or create src/src/.
5. In GitHub Desktop review the changed files and confirm src/Workout.tsx, src/workoutMetrics.ts, src/workoutFocus.ts, src/recordedAverages.ts, src/TodayDashboard.tsx, src/Nutrition.tsx and src/styles.polish.css all appear.
6. Commit to main, then Push origin.
7. Check the newest GitHub Actions run. Both npm run test and npm run build must pass before checking the installed PWA.
8. Reopen Daymark. If asked, choose Update now; verify the UI shows v0.6.
9. Test one logged workout set and check the success notice, history, volume chart and muscle breakdown. Verify an omitted unit triggers a visible red error and focus, not a silent failure.
10. Confirm your previous sleep, workout, food and water records are still available. Keep your JSON backup until verified.

If an Actions build fails, copy the first TS error rather than retrying old workflow runs.
Do not clear site data, uninstall the Android app, or change the browser storage origin to force an update.
