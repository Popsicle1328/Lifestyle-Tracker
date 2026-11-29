# Daymark v0.8.6 — Complete Release

This full source ZIP installs directly at the root of GitHub branch `main` and deploys the **Release app** at `https://popsicle1328.github.io/Lifestyle-Tracker/`.

It includes the approved Sleep, Workout and Nutrition interface, workout volume charts, muscle map improvements, automatic backup and recovery tools, and the food library.

## v0.8.6 food editing and measured quantities

- Every starter and custom food has visible edit actions from both the selected-food card and library list.
- Editing stores changes under the same ID without overwriting or recalculating historical food logs.
- MB Yeast Protein powder (Rich Chocolate) uses grams entered, proportional to its 36 g reference serving with 26 g protein.
- Amul Blueberry Protein Shake uses millilitres entered, proportional to its 200 mL reference serving with 20 g protein.
- Old saved versions of these two foods using `g scoop` and `mL bottle` are accepted without converting or deleting database records.
- Other measured foods use real grams/mL; items such as eggs and slices remain count-based.

## App separation and data safety

- GitHub `main` is the Release app; Cloudflare on the separate `Staging` branch is the Test app.
- Existing Release database ID `daymark-local-v1`, its schema (v3), backup destination handle storage, historic backup JSON environment labels and daily-file prefixes are intentionally preserved for backward compatibility.
- The Release source creates **no fabricated sleep/workout/cardio/nutrition/water history**. Starter catalogue entries are not personal activity.
- No code automatically wipes or migrates old user records. Keep a downloaded independent backup before deploying.

## Verification required

Source and logic checks are provided with the release. **GitHub Actions must still complete `npm run test` and `npm run build` successfully** before considering the deployment verified. See `README.md` for installation.
