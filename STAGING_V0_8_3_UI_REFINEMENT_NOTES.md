# Daymark v0.8.3 UI refinement patch

## Included changes
- Sleep graph decluttered: removed extra explanatory line under the chart, reduced left-side space, and added safer X-axis padding so date labels stay inside the plot.
- Sleep calendar made slightly shorter vertically to better fit one phone screen.
- Removed demo/explanatory bubbles from Sleep and Workout sections.
- Workout “Previous performance” section now includes a scrollable total-volume trend chart with a fixed Y-axis.
- Workout exercise library converted into a fixed-height scrollable list.
- Muscle map layout adjusted to reduce distortion.
- Cardio log improved with:
  - date filter
  - real-time filtered list for the selected day
  - edit action next to delete
  - cancel-edit flow
- Shared stat-card sizing kept aligned across sections through common min-height styling.

## Files changed
- src/App.tsx
- src/Workout.tsx
- src/ExerciseHistoryComparison.tsx
- src/styles.css
- src/styles.polish.css
- src/styles.sleep-v082.css
