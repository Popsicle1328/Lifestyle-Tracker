# Staging acceptance checklist: do not promote until complete

## Isolation and safety
- [ ] Opening test URL shows purple TEST banner on all pages.
- [ ] Staging origin ends with `.pages.dev`; production is `popsicle1328.github.io`.
- [ ] `daymark-staging-isolated-v1` exists in staging, not `daymark-local-v1`.
- [ ] Staging data remains when page reopens, and does not appear in the production URL on the same device.
- [ ] Production's existing data count is unchanged by installing/opening staging.
- [ ] Staging JSON backup has `environment: staging`, and production rejects it.
- [ ] Staging restore merges rather than replacing/clearing existing records.

## Seed data and analytics
- [ ] More than 80 synthetic sleep nights, including gaps and overnight bedtimes.
- [ ] More than 40 workout sessions and 450 sets; contains a dropset, superset and treadmill intervals.
- [ ] More than 400 food entries and 300 water entries across a mixture of logged/missed days.
- [ ] Sleep charts plot two connected curves, proper tooltips, gridlines and visible value ranges.
- [ ] Nutrition averages ignore unlogged days.
- [ ] Workout filtering, progress tables, exercise volume and suggestions render without blank screens.
- [ ] Simulate no internet and verify existing records still appear.

## Backup recovery tests
- [ ] Press Create internal snapshot. Verify a new entry appears in Storage diagnostics.
- [ ] Press Download latest internal snapshot and ensure a JSON file is visible outside the PWA.
- [ ] Press Request persistent storage. Verify approved or denied status is shown honestly.
- [ ] Take an external backup, add a TEST record, refresh and verify it persists.
- [ ] Import the earlier STAGING backup: newly added records must remain; nothing is deleted.
- [ ] Reject an invalid JSON file without damaging records.
- [ ] Open developer tools to verify `daymark-staging-isolated-v1` table counts.
- [ ] Confirm real app displays no *new* synthetic data from this update. Pre-existing historical demo entries must be handled separately.

## Release discipline
- [ ] GitHub Actions test job green (unit tests and staging build).
- [ ] Cloudflare test deployment green.
- [ ] Production-mode build green in CI.
- [ ] Test mobile widths 360, 393, 412 and one real Android phone.
- [ ] Keep screenshots of each page and resolve visible issues before approval.
- [ ] Export + verify an independent production JSON backup before merging.
- [ ] No staging-only flag enables fixtures in the production build.
