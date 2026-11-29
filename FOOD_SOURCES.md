# Daymark Food Starter Library — Sources and Conventions

Research snapshot: 2026-11-21. All macros are **per the portion stated** in `src/foodCatalog.ts`. Calories, protein, carbohydrates, and fats are stored independently; label rounding can prevent exact 4/4/9 calorie reconciliation. **These are starting estimates, not your actual package data.** Edit a preset to reflect your packet, cooked state and household serving size. Historical food logs preserve the original values.

## Generic Indian references

| Starter entry | Quantity used in the app | Basis / notes |
|---|---|---|
| Whole egg | 1 large egg (about 50 g edible) | ~72 kcal, 6.3 g protein, 0.4 g carbs, 4.8 g fat; cooking oil excluded. [Egg nutrition comparison](https://www.swastya.ai/blog/how-much-protein-per-day). |
| Brown bread / whole wheat bread | 1 slice (assumed 30 g) | Approx. 75–76 kcal, 3.2–3.7 g protein. Bread packaging varies substantially. [Indian nutrition examples](https://suhri.in/nutrition/calories-in-indian-foods). |
| Chicken breast — raw, skinless | 1 g raw | USDA-derived reference: 120 kcal, 22.5 g protein, 2.6 g fat per 100 g. [USDA FoodData Central](https://fdc.nal.usda.gov/) (SR Legacy FDC 171077). |
| Chicken breast — cooked, roasted | 1 g cooked | USDA-derived reference: 165 kcal, 31 g protein, 3.6 g fat per 100 g. [USDA FoodData Central](https://fdc.nal.usda.gov/) (SR Legacy FDC 171477). Cooking oils/sauces excluded. |
| Cheese — processed | 1 g | Generic heuristic: 310 kcal, 18 g protein, 2 g carbs and 26 g fat per 100 g. Change to your exact cheese brand/type. |
| Paneer — generic | 1 g | Generic full-fat approximation: 295 kcal, 18 g protein, 4 g carbs, 23 g fat per 100 g. |
| Soya chunks | 1 g **dry** | Typical Indian dry product: ~345 kcal, 52 g protein, 33 g carbs, 0.5 g fat per 100 g; check pack. [Indian food examples](https://www.swastya.ai/blog/how-much-protein-per-day). |
| White rice | 1 g **cooked** | 129 kcal, 2.7 g protein, 28 g carbs, 0.3 g fat per 100 g. [Indian food table](https://suhri.in/nutrition/calories-in-indian-foods). |
| Brown rice | 1 g **cooked** | 123 kcal, 2.4 g protein, 25.8 g carbs, 1.1 g fat per 100 g. [Indian food table](https://suhri.in/nutrition/calories-in-indian-foods). |
| Chapati — plain | 1 medium (~40 g cooked) | Approx. 107 kcal, 3.2 g protein, 21.4 g carbs, 0.3 g fat, no oil/ghee. Calculated from the government table: 267 kcal/100 g, 8 g protein/100 g for wheat chapati. [Indian PM POSHAN reference, Annexure 5](https://pmposhan.education.gov.in/Files/Guidelines/10.FINAL_Guidelines_MDM_19_sept.pdf). |
| Banana | 1 medium peeled fruit (~118 g) | ~105 kcal, 1.3 g protein, 27 g carbs, 0.4 g fat, common reference serving. |
| Toned milk | 100 mL | Approx. 60 kcal, 3.2 g protein, 4.8 g carbs, 3 g fat. Whole, buffalo, skim and high-protein milk differ. |

## Branded data (specific product variants)

| Food / variant | kcal/100 g | Protein | Carbs | Fat | Source |
|---|---:|---:|---:|---:|---|
| Amul Fresh Paneer | 312 | 20 g | 4 g | 24 g | [Amul cooperative product listing](https://dudhsagardairy.coop/dairy/products/amul-fresh-paneer/). Other retail packs report 296 kcal / 100 g; use your label. |
| Chitale Paneer | 346 | 20.3 g | 5.1 g | 27.1 g | [FatSecret Chitale paneer entry](https://www.fatsecret.co.in/calories-nutrition/chitale/paneer/100g); third-party, check own pack. |
| Milky Mist High Protein Low-Fat Paneer, 7 g fat variant | 189.8 | 25 g | 6.7 g | 7 g | [Retail product nutrition panel](https://www.bigbasket.com/pd/40358421/milky-mist-high-protein-paneer-500-g/). Another variant/label shows ~204 kcal with 9 g fat / 100 g, so check the pack. |
| Yoga Bar High Protein Muesli — Fruits, Nuts & Seeds | 384 | 23.2 g | 55 g | 10.8 g | [Healthify nutrition database](https://www.healthifyme.com/web/nutrifacts/high-protein-muesli-fruits-nuts-seeds-yoga-bar-85b4b5a869) for this flavour, dry, without milk. |
| Yoga Bar High Protein Muesli — Choco Almond & Cranberry | 386 | 23 g | 53.1 g | 10.7 g | [FatSecret flavour listing](https://www.fatsecret.co.in/calories-nutrition/yoga-bar/high-protein-muesli-choco-almond-cranberry/100g). |
| Pintola High Protein Muesli — Dark Chocolate | 390 | 25 g | 55 g | 8 g | [BigBasket variant nutrition panel](https://www.bigbasket.com/pd/40333339/pintola-dark-chocolate-cranberry-high-protein-muesli-400-g/). |
| Yoga Bar High Protein Oats — Dark Chocolate | 364 | 26 g | 57.3 g | 5.9 g | [Nutrition panel analysis](https://cleanplate.in/product/yoga-bar-high-protein-oats-dark-chocolate); [manufacturer product page](https://www.yogabars.in/products/26g-high-protein-oats-dark-chocolate). |
| Pintola High Protein Oats — Chocolate | 392 | 25 g | 54.6 g | 8 g | [FatSecret nutrition entry](https://www.fatsecret.co.in/calories-nutrition/pintola/high-protein-oats/100g); variants and new packaging can differ. |

**Notes about measurements:** 1 gram of a dry cereal is NOT 1 gram of cooked cereal. For oats or muesli, enter the dry amount (for example, 50) and log any milk separately. Similarly, choose raw or cooked chicken based on when you weighed it. Rice presets refer to rice **after cooking**, while soya chunks refer to **dry weight before soaking**. The app stores branded cereal and paneer records per gram to allow arbitrary quantities; milk uses portions of 100 mL. For 1 g entries, the logging form defaults to 100 g, rather than accidentally adding 1 g.

## Images

All thumbnails in `public/food/` are locally generated original illustrative assets. They are not photographs of any branded product, do not reproduce packaging or logos, and are bundled with the PWA for offline use. They do not indicate specific products or nutritional guarantees.


### New branded protein entries (29 November 2026)

- **MB Yeast Protein, Rich Chocolate (MuscleBlaze)** — 36 g (one scoop): 149.49 kcal, 26 g protein, 6.49 g carbohydrate, 2.2 g fat. Third-party product nutritional panel: https://www.myntra.com/proteins/muscleblaze/muscleblaze-yeast-protein-powder-rich-chocolate---1kg/45124620/buy . Scoop size is corroborated by the Flipkart listing for model NUT10463-01. Dry powder only; milk logged separately.
- **Amul Protein Shake, Blueberry (200 mL)** — 200 mL bottle: 138 kcal, 20 g protein, 19 g carbohydrate, 1.5 g fat. Manufacturer listing for kcal and protein: https://shop.amul.com/en/product/amul-high-protein-blueberry-shake-200-ml-or-pack-of-30 . Retailer full panel for macronutrients: https://www.bigbasket.com/pd/40361195/amul-blueberry-protein-shake-200-ml/ . Values reproduced as on label; declared energy differs from simple 4/4/9 macro calculation, so do not replace the labelled kcal with a formula.

Both entries are inserted only when no food of the same stable ID or exact name is already present. Existing food records and historical food-log snapshots remain untouched. The illustrated thumbnails are visual aids, not photographs of the exact packaging.

## Daymark v0.8.6 Release quantity-entry convention

- **MuscleBlaze Yeast Protein, Rich Chocolate**: nutrient reference stays per **36 g of dry powder** (26 g protein); the food logger now asks for **total grams consumed**. A 18 g entry records 0.5 reference servings without changing the source values.
- **Amul Blueberry Protein Shake**: nutrient reference stays per **200 mL ready-to-drink shake** (20 g protein); the logger now asks for **total mL consumed**. A 100 mL entry records 0.5 reference servings.
- Other foods with unit `g` or `mL` also accept direct measured quantities; count-based foods retain unit counting. Existing saved library items with the legacy units `g scoop` and `mL bottle` are treated as measured grams and mL in the logger without changing their saved records.
- All food presets are editable. Library modifications change future logging only; historical entries retain their stored nutrient snapshots. Product labels and ingredients can change, so compare presets with the package you actually use.
