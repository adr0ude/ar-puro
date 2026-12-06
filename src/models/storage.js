/*
 * Persistência dos registros.
 * Grava em dois lugares para não perder nada: IndexedDB (principal) e localStorage (espelho).
 * Na leitura fica com a cópia mais recente. Também pede ao navegador armazenamento
 * persistente, para que os dados não sejam apagados quando faltar espaço.
 */
const DB_NAME = 'arpuro';
const STORE = 'kv';
const KEY = 'state';
export const LS_KEY = 'arpuro-v2';
const LEGACY_KEY = 'arpuro-v1';

let dbPromise = null;
function openDB() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) return reject(new Error('IndexedDB indisponível'));
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

async function idb(mode, fn) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const req = fn(tx.objectStore(STORE));
    tx.oncomplete = () => resolve(req?.result);
    tx.onerror = () => reject(tx.error);
  });
}

const readLS = (key) => {
  try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
};

export async function loadState() {
  let fromIdb = null;
  try { fromIdb = await idb('readonly', (s) => s.get(KEY)); } catch { /* sem IndexedDB */ }
  const fromLs = readLS(LS_KEY);
  const candidates = [fromIdb, fromLs].filter(Boolean).sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0));
  return candidates[0] || readLS(LEGACY_KEY) || null;
}

export async function saveState(state) {
  const data = { ...state, savedAt: Date.now() };
  try { localStorage.setItem(LS_KEY, JSON.stringify(data)); } catch { /* cota cheia ou modo privado */ }
  try { await idb('readwrite', (s) => s.put(data, KEY)); } catch { /* fica o espelho */ }
}

export async function requestPersistence() {
  try {
    if (!navigator.storage?.persist) return false;
    if (await navigator.storage.persisted()) return true;
    return await navigator.storage.persist();
  } catch {
    return false;
  }
}

export function downloadBackup(state) {
  const blob = new Blob([JSON.stringify({ app: 'ar-puro', exportedAt: Date.now(), state }, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  const d = new Date();
  a.href = URL.createObjectURL(blob);
  a.download = `ar-puro-backup-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export async function readBackup(file) {
  const json = JSON.parse(await file.text());
  const state = json?.app === 'ar-puro' ? json.state : json;
  if (!state || typeof state !== 'object' || !('perDay' in state)) throw new Error('Arquivo de backup inválido');
  return state;
}
