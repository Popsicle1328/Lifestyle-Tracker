# Daymark data safety, backup, Google Drive sync — design baseline

## Terms: what is saved where?
- **IndexedDB/Dexie**: primary database on the device, written directly during every log action. This is already local storage on the phone, but it is *browser-managed website storage*, not a user-visible file in Downloads. Do not move record data to `window.localStorage` (a smaller synchronous API, also cleared with website data).
- **Cache Storage/service worker**: caches application files to permit offline operation; not a database or a backup.
- **OPFS**: browser-private file system. This staging build can save timestamped, checksummed JSON snapshots there while the app is open. OPFS has the same origin clearing/eviction risk as IndexedDB; snapshots can help if a database table is accidentally modified, but they are NOT independent disaster recovery.
- **Downloads / user-visible file or cloud Drive**: an independent backup once saved outside site storage.

## Tested staging baseline (implemented)
- Separate staging site origin and IndexedDB database, visible TEST banner.
- Extensive, deterministic synthetic fixture data for every module; never automatic in production.
- Backup reads all tracker tables in one read-only Dexie transaction for snapshot consistency.
- Staging snapshots on initial open, at intervals while visible, and when hidden (last event is best-effort only). OPFS snapshots include SHA-256 checksum, and recent daily/pre-import copies are retained.
- Manual export button for independent JSON Downloads. **Cannot know whether the user retained the download; verify it manually.**
- `navigator.storage.persist()` available via user-driven button. This requests protection from eviction, not from user deletion or browser corruption.
- Backup restore now validates data and merges only missing IDs; it never calls `.clear()` or overwrites existing records by default. Old v1/v2/v3 import schemas remain supported for production; TEST site imports only `environment:staging` files.
- Storage panel shows counts, storage status and latest internal snapshot download; no account login or cloud sync yet.

## Next safety changes before any production release
1. Complete dependency-backed build/test and run browser integration tests with populated v0.6.2 DB -> upgraded DB, checking record IDs/counts/values on both sides.
2. Add explicit *restore preview* with counts of existing, new, duplicate, conflicting records; no silent skip of different values.
3. Before schema upgrades, verify an off-device backup exists and is restorable, with human confirmation; do not treat an OPFS snapshot as independent.
4. Add weekly external-backup reminders and an emergency read-only export path even if a module crashes.
5. Audit `demo` flags and historic sample records from the real database; remove only with a verified user-confirmed backup, never during automatic startup.
6. Add an immutable data change log (id, profileId, type, action, local revision, deviceId, UTC updatedAt, tombstone), atomic write + logs in one Dexie transaction, plus idempotent migrations.
7. Add automated multi-tab, offline, corrupted-backup and interrupted-write tests.

## Automatic local visible backups — feasibility
- Desktop Chrome and some Android/Chromium configurations offer a File System Access API after the user chooses a file or folder. When permission is retained, the app can rewrite backup files during foreground use. **Feature-detect** `showDirectoryPicker`/`showSaveFilePicker` at runtime; availability varies across Android/browser versions. Permissions may expire or be revoked. The app cannot silently choose an arbitrary Downloads folder without permission.
- On browsers without a writable user-visible file handle, foreground automatic OPFS snapshots + a clear reminder to export a JSON file are feasible. Downloads often require user action; background operation after the PWA is closed is not guaranteed.
- A native Android wrapper using SAF could provide stronger permission-managed direct file writing, but is a separate development path, not part of the current PWA.

## Google account + Drive for no-backend sync — proposed, NOT IMPLEMENTED
1. Create a Google Cloud project and OAuth web application; enable Google Drive API. Authorize the production (`https://popsicle1328.github.io`) and staging (`https://<your-project>.pages.dev`) origins separately.
2. Use Google Identity Services (GIS) in the browser. For Drive app-specific storage request only the non-sensitive `https://www.googleapis.com/auth/drive.appdata` scope. Do not put access tokens or refresh tokens in IndexedDB/localStorage. Drive `appDataFolder` is hidden in user's own Drive and cannot be browsed in the ordinary Drive UI. Google quota and consent setup still apply.
3. Each Google account must map to a **separate local IndexedDB profile**, based on stable Google `sub` identifier. Guest data remains its own profile. Explicitly ask whether to import guest records into an account, never merge silently. Switching accounts reloads data from that profile; no cross-account reads in the UI.
4. Sync record IDs and event changes, not a destructive whole-database overwrite. Every mutation has UUID, profileId, updatedAt, deviceId, version/revision and tombstone for deletes.
5. On reconnect/app open: obtain user-granted access token, read Drive state, merge remote + local events by ID/revision, surface concurrent-edit conflicts, write local transaction, upload new changes using conditional ETags/versions and retry on collisions. Deletions must not resurrect on another device.
6. Sync on edits while app is open; on resume and when network returns. **A backend-free PWA cannot promise unattended always-on background sync** when the app is closed or Google access token expires. Google token model may require a new user gesture to renew. Initial Drive sync is opt-in.
7. Drive sync alone isn't backup: keep dated immutable Drive snapshots in addition to change logs, and permit user-visible JSON export. Offer optional client-side passphrase encryption; loss of the passphrase could make backups unrecoverable.

## Proposed rollout and quality gate
A. Secure test deployment, synthetic fixtures, migration and backup tests.
B. Browser-visible automatic snapshots and opt-in external backup destination.
C. Optional account-based Google Drive sync + multi-profile support, tested between two real devices, including offline conflict scenarios.
D. UI decluttering one page/card at a time, behind the same staging tests.
E. Production promotion only with backups, no test fixtures and versioned migration verification.
