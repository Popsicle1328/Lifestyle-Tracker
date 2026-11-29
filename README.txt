DAYMARK v0.8.2 - STAGING-ONLY TypeScript Test Fixture Hotfix

Cause:
  The 65 Vitest tests passed, but TypeScript rejected a test-only
  WorkoutSession mock because required model fields were missing.

Files to change:
  src/sleepPresentation.test.ts (ONLY)

Instructions:
  1. On GitHub, switch to branch 'Staging' (capital S).
  2. Open the 'src' directory.
  3. Replace src/sleepPresentation.test.ts with the matching file from this ZIP.
  4. Commit directly to the Staging branch.
  5. Wait for Cloudflare to build the new Staging commit, using unchanged commands:
       Build: npm run test -- --mode staging && npm run build:staging
       Deploy: npx wrangler deploy --config wrangler.jsonc

What changed:
  - Typed workout-session fixture with bodyWeightKg, notes, createdAt, updatedAt.
  - Typed WorkoutSet and CardioInterval fixtures with all required fields.
  - Removed unsafe type assertions from these fixtures.
  - No application code, database schema, backup settings or production code changes.

Validation:
  - TypeScript strict fixture type-check: PASS.
  - TypeScript syntax check: PASS.
  - Full 65 tests / build not executed locally: npm dependency install timed out.
    Cloudflare is the final build gate.
