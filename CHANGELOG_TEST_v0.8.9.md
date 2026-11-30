# Daymark TEST v0.8.9 — changes from the supplied v0.8.6 source

This staging-only package preserves the user-provided `Lifestyle-Tracker-main.zip` source as its baseline and adds only test-targeted features and improvements.

## Core changes

- Today hero: removed extra nested shell and all floating tracker badges; date pill and six stat cards share a single hero with stable grid layout.
- Workout hero: same geometry as Sleep, with a single small dumbbell in the upper-right; oversized graphic/ring removed.
- Nutrition hero: same geometry as Sleep, with uniform line-art icons, no food emoji.
- New Skincare nav: desktop + mobile tab; night-based completion; neutral gray monthly grid with purple for completed nights only; undo and earlier-date editing.
- Storage: Dexie v4 additive table; new `skincare` included in complete backup and merge-only restore; v1-v3 backups remain supported.
- Test version label and banner; staging build is the default; production release code is not deployed by this ZIP.
- CLI static verification and added Vitest coverage of skincare storage/restore and staging/environment semantics.

## Important build caveat

The packaging environment did not have external npm registry DNS access. Syntax checks and local source contract tests passed; CI must run Vitest and TypeScript/Vite build before treating the deployment as verified.
