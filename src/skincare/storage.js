/** Self-contained offline skincare data. Existing Daymark stores are never opened. */
import { parseNight, validRecord } from './logic.js';

const DB_NAME = 'daymark-skincare-v1';
const DB_VERSION = 1;

function openDB() {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in globalThis)) return reject(new Error('IndexedDB is unavailable. Use a modern browser.'));
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains('nights')) db.createObjectStore('nights', { keyPath: 'night' });
      if (!db.objectStoreNames.contains('settings')) db.createObjectStore('settings', { keyPath: 'key' });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Could not open skincare data.'));
    request.onblocked = () => reject(new Error('Close other Daymark tabs and retry.'));
  });
}

async function txRequest(stores, mode, callback) {
  const db = await openDB();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(stores, mode);
      let request;
      try { request = callback(tx); } catch (err) { tx.abort(); reject(err); return; }
      let result;
      if (request) {
        request.onsuccess = () => { result = request.result; };
        request.onerror = () => reject(request.error || new Error('Skincare storage failed.'));
      }
      tx.oncomplete = () => resolve(result);
      tx.onerror = () => reject(tx.error || new Error('Skincare save failed.'));
      tx.onabort = () => reject(tx.error || new Error('Skincare write cancelled.'));
    });
  } finally { db.close(); }
}

export async function loadSkincare() {
  const rows = await txRequest(['nights'], 'readonly', tx => tx.objectStore('nights').getAll());
  return rows.filter(validRecord).sort((a,b) => a.night.localeCompare(b.night));
}

export async function setDone(night) {
  parseNight(night);
  await txRequest(['nights'], 'readwrite', tx => tx.objectStore('nights').put({night, status:'done', updatedAt:new Date().toISOString()}));
}

export async function clearNight(night) {
  parseNight(night);
  await txRequest(['nights'], 'readwrite', tx => tx.objectStore('nights').delete(night));
}

export async function exportBackup() {
  const nights = await loadSkincare();
  return {app:'daymark-skincare', format:2, exportedAt:new Date().toISOString(), nights};
}

/** Replace only skincare records atomically; never touch unrelated app data. */
export async function importBackup(data) {
  if (data?.app !== 'daymark-skincare' || ![1, 2].includes(data.format) || !Array.isArray(data.nights)) {
    throw new Error('Not a Daymark skincare backup.');
  }
  if (data.nights.length > 20000) throw new Error('Backup is unexpectedly large.');
  const seen = new Set();
  const nights = [];
  for (const row of data.nights) {
    // Legacy v1 backups may have explicitly missed nights. Those are gray now.
    if (row?.status === 'missed' && data.format === 1) {
      parseNight(row.night);
      continue;
    }
    if (!validRecord(row) || seen.has(row.night)) throw new Error('Backup contains invalid or duplicated dates.');
    seen.add(row.night);
    nights.push({night:row.night, status:'done', updatedAt:typeof row.updatedAt==='string'?row.updatedAt:new Date().toISOString()});
  }
  await txRequest(['nights'], 'readwrite', tx => {
    const store = tx.objectStore('nights');
    store.clear();
    for (const row of nights) store.put(row);
    return null;
  });
}
