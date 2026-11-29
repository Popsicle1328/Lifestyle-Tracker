# Daymark v0.8.5 — Staging-only workout palette + exercise library + two foods

**Upload only to the GitHub `Staging` branch. Do not upload to `main`.**

## Contents and installation

This ZIP is already arranged relative to the repository root:

    package.json
    FOOD_SOURCES.md
    src/App.tsx
    src/Workout.tsx
    src/FoodThumb.tsx
    src/foodCatalog.ts
    src/foodCatalog.test.ts
    src/dataSafety.integration.test.ts
    src/db.ts
    src/styles.sleep-v082.css
    public/food/mb-yeast-protein.webp
    public/food/amul-blueberry-protein.webp

**Do NOT upload a folder named `daymark-fitness`.** Open the extracted patch folder, select the files and folders *inside* it, and add them to the ROOT of your Staging branch. Replace existing matching files. The `src` and `public` directories merge into the ones already in the repository.

Do not change or replace these existing files:
- `.env.staging`
- `wrangler.jsonc`
- `src/stagingConfig.ts` (your workers.dev origin fix)
- `src/externalBackups.ts`
- `src/StorageSafetyPanel.tsx`

Cloudflare build command:
`npm run test -- --mode staging && npm run build:staging`

Cloudflare deploy command:
`npx wrangler deploy --config wrangler.jsonc`

## Feature updates

- Workout colors changed from coral/orange to cool berry/orchid (light and dark modes).
- Workout > Exercises: Add exercise is a prominent button ABOVE the exercise search/list. The editor expands above the search when clicked, and Edit mapping reuses the same editor.
- Adds two food library entries, each as one serving, with branded but illustrative local thumbnail:
  - **MB Yeast Protein — Rich Chocolate (MuscleBlaze)**: 36 g powder, 149.49 kcal, 26 g protein, 6.49 g carbohydrate, 2.2 g fat.
  - **Amul Protein Shake — Blueberry (200 mL)**: 200 mL bottle, 138 kcal, 20 g protein, 19 g carbohydrate, 1.5 g fat.
- The foods are added on application initialization even when the older starter-food batch was already installed. Exact existing food IDs and names are NOT replaced, and previously logged meals preserve their original nutrient snapshot. No schema migration is required.
- Includes a new food test plus an integration regression test for preservation of manual edits.

## Version/checking

App footer and package version are 0.8.5. Browse the refreshed TEST site at:
https://lifestyle-tracker.mahireharsh1.workers.dev

If a prior cached PWA is still showing, use Daymark's Update prompt (do not clear IndexedDB / site data).

## Verification and nutrition references

The source was checked for TypeScript/TSX parse errors, local import paths, CSS parse errors, exact nutrient values, unique IDs, and thumbnail file validity. A full Vite/Vitest install/build could not run in the authoring environment due to blocked npm registry access; Cloudflare's build remains the required final gate.

See FOOD_SOURCES.md for source links and variants. Verify your own product labels when different.
