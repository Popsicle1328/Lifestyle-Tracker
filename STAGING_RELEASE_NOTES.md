# Daymark test environment: v0.7.0 candidate

Prepared from the last available full v0.6.1 source plus the v0.6.2 Workout resilience update. This is not a claim that the live GitHub repository or user's phone was modified.

**Not a production release.** Keep GitHub Pages production on `main` and deploy `staging` via a separate `.pages.dev` origin. Staging and production use different IndexedDB databases, PWA caches, and service worker scopes because they live on different origins.

Included changes: environment-gated demo records (90 sleep nights, 45 workout sessions, 540 sets, 23 treadmill sessions, 440 food logs, 348 water logs), non-destructive merge-only backup import, one-transaction backup reads, browser-private OPFS snapshots with integrity hashes, persistent-storage request/diagnostics, visible TEST banner, source import checks, and integration tests using a mock IndexedDB.

This package **does not** yet implement Google account login, Drive sync, reliable unattended off-site backups, or the UI cleanup. Their development proposals are recorded in `DATA_SAFETY_AND_SYNC_DESIGN.md`.

Validation in the authoring environment: all 40 TS/TSX source files parsed successfully, no missing relative imports, synthetic fixture IDs and references checked, 6 data category counts verified, ZIP integrity checked. npm dependency installation was unavailable, so the full React/Vite build and browser integration tests must pass in GitHub Actions/Cloudflare before treating staging as verified.

Staging deployment verification — December 1, 2026
