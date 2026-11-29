Daymark v0.5.0 — Safe update instructions

1. Export a JSON backup from the existing Daymark app before updating.
2. Extract the PATCH zip. Open UPLOAD_TO_REPOSITORY_ROOT.
3. Using GitHub Desktop, copy the CONTENTS of that folder into the root of your cloned Lifestyle-Tracker repo.
4. Replace existing src/App.tsx, src/Workout.tsx, src/styles.polish.css, package.json, and CHANGELOG.md; add the five new helper/test files. Existing src/workoutFocus.ts is included to ensure the canonical module exists.
5. Ensure the layout has exactly src/Workout.tsx and src/workoutFocus.ts (NOT src/src/Workout.tsx).
6. Commit and Push origin in GitHub Desktop. Check the newest Actions build; do not rerun an old commit.
7. Reopen installed PWA after a successful deployment, apply Update now if offered, and verify old records remain.

Do NOT uninstall the PWA or clear IndexedDB/site data.

Regression checks:
- Choose wide-grip pronated lat pulldown in Workout > Live session: view 3 completed-session tables and related pull-up/chin-up history (when records exist).
- Record a set, save it, reopen and confirm latest session only appears in the previous-history tables after the workout is FINISHED.
- In Sleep, switch 14/30/60-day ranges; check Y extrema are one hour beyond plotted duration/times and axes scroll with the data.
- Hover/tap points and verify bedtime, wake-up time and both durations in dark and light mode.
- Leave demo records intact; no database migration is required.
