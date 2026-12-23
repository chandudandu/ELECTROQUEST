/**
 * ElectroQuest — IndexedDB Local Autosave, Crash Recovery & Cloud Sync
 * Ensures unfinished 3D lab & IC designs are never lost on refresh,
 * accidental close, navigation, or offline sessions.
 */

import { saveDraftToCloud, loadDraftFromCloud } from './database.js';

const DB_NAME = 'electroquest_local_db';
const DB_VERSION = 1;
const STORE_DRAFTS = 'drafts';
const STORE_LOCAL_PROJECTS = 'local_projects';
const STORE_PROGRESS = 'progress';

let dbPromise = null;

function openDB() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) {
      reject(new Error('IndexedDB is not supported in this browser.'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_DRAFTS)) {
        db.createObjectStore(STORE_DRAFTS, { keyPath: 'key' });
      }
      if (!db.objectStoreNames.contains(STORE_LOCAL_PROJECTS)) {
        db.createObjectStore(STORE_LOCAL_PROJECTS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_PROGRESS)) {
        db.createObjectStore(STORE_PROGRESS, { keyPath: 'key' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

export async function idbPut(storeName, value) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    tx.objectStore(storeName).put(value);
    tx.oncomplete = () => resolve(value);
    tx.onerror = () => reject(tx.error);
  });
}

export async function idbGet(storeName, key) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const req = tx.objectStore(storeName).get(key);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error);
  });
}

export async function idbGetAll(storeName) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const req = tx.objectStore(storeName).getAll();
    req.onsuccess = () => resolve(req.result || []);
    req.onerror = () => reject(req.error);
  });
}

export async function idbDelete(storeName, key) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    tx.objectStore(storeName).delete(key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

/* ---------------- Draft Autosave & Recovery ---------------- */

export async function saveLocalDraft(draftKey, payload) {
  const record = {
    key: draftKey,
    ...payload,
    updatedAt: new Date().toISOString()
  };
  await idbPut(STORE_DRAFTS, record);
  return record;
}

export async function loadLocalDraft(draftKey) {
  try {
    return await idbGet(STORE_DRAFTS, draftKey);
  } catch {
    return null;
  }
}

export async function clearLocalDraft(draftKey) {
  try {
    await idbDelete(STORE_DRAFTS, draftKey);
  } catch {}
}

/**
 * Restore the most recent draft by comparing IndexedDB and Firestore timestamps.
 */
export async function restoreBestDraft(draftKey, user) {
  const local = await loadLocalDraft(draftKey);
  let cloud = null;
  if (user?.uid) {
    cloud = await loadDraftFromCloud(user.uid, draftKey).catch(() => null);
  }
  if (!local && !cloud) return null;
  if (local && !cloud) return { source: 'local', data: local };
  if (!local && cloud) return { source: 'cloud', data: cloud };

  const localTime = new Date(local.updatedAt || 0).getTime();
  const cloudTime = new Date(cloud.updatedAt || 0).getTime();
  return cloudTime >= localTime
    ? { source: 'cloud', data: cloud }
    : { source: 'local', data: local };
}

/**
 * Debounced autosave controller with IndexedDB + optional Firestore sync
 * and live status pill updates.
 */
export function createAutosaveController({ draftKey, getUser, statusEl, onError }) {
  let localTimer = null;
  let cloudTimer = null;

  const setStatus = (mode, text) => {
    if (!statusEl) return;
    statusEl.className = `sync-pill ${mode}`;
    const textEl = statusEl.querySelector('.sync-text') || statusEl;
    textEl.textContent = text;
  };

  const saveNow = async (state) => {
    setStatus('saving', 'Saving...');
    try {
      const record = await saveLocalDraft(draftKey, state);
      const user = typeof getUser === 'function' ? getUser() : null;
      if (user?.uid && navigator.onLine) {
        try {
          await saveDraftToCloud(user.uid, draftKey, record);
          setStatus('', 'Synced to cloud');
        } catch (err) {
          setStatus('local', 'Saved locally');
          onError?.(err);
        }
      } else {
        setStatus('local', 'Saved locally');
      }
      return record;
    } catch (err) {
      setStatus('offline', 'Autosave error');
      onError?.(err);
      return null;
    }
  };

  const scheduleSave = (getStateFn) => {
    setStatus('saving', 'Unsaved changes...');
    clearTimeout(localTimer);
    clearTimeout(cloudTimer);

    localTimer = setTimeout(async () => {
      try {
        const state = getStateFn();
        await saveLocalDraft(draftKey, state);
        const user = typeof getUser === 'function' ? getUser() : null;
        if (!user?.uid || !navigator.onLine) {
          setStatus('local', 'Autosaved locally');
        } else {
          setStatus('saving', 'Syncing cloud...');
        }
      } catch (err) {
        setStatus('offline', 'Local save error');
        onError?.(err);
      }
    }, 650);

    cloudTimer = setTimeout(async () => {
      const user = typeof getUser === 'function' ? getUser() : null;
      if (!user?.uid || !navigator.onLine) return;
      try {
        const state = getStateFn();
        await saveDraftToCloud(user.uid, draftKey, state);
        setStatus('', 'Synced to cloud');
      } catch {
        setStatus('local', 'Saved locally (offline)');
      }
    }, 2400);
  };

  return { scheduleSave, saveNow, setStatus };
}

/* ---------------- Local Project Backup (IndexedDB) ---------------- */

export async function saveLocalProject(project) {
  const id = project.id || `local_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const now = new Date().toISOString();
  const record = {
    ...project,
    id,
    createdAt: project.createdAt || now,
    updatedAt: now,
    storage: project.storage || 'local'
  };
  await idbPut(STORE_LOCAL_PROJECTS, record);
  return record;
}

export async function listLocalProjects() {
  try {
    const items = await idbGetAll(STORE_LOCAL_PROJECTS);
    return items.sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0));
  } catch {
    return [];
  }
}

export async function deleteLocalProject(id) {
  await idbDelete(STORE_LOCAL_PROJECTS, id);
}

/* ---------------- Local Explored Components Progress ---------------- */

export async function addLocalExploredComponent(componentId) {
  const rec = (await idbGet(STORE_PROGRESS, 'explored_components').catch(() => null)) || {
    key: 'explored_components',
    ids: []
  };
  if (!rec.ids.includes(componentId)) {
    rec.ids.push(componentId);
    rec.updatedAt = new Date().toISOString();
    await idbPut(STORE_PROGRESS, rec).catch(() => {});
  }
  return rec.ids;
}

export async function getLocalExploredComponents() {
  const rec = await idbGet(STORE_PROGRESS, 'explored_components').catch(() => null);
  return rec?.ids || [];
}

export async function clearAllLocalData() {
  const db = await openDB();
  for (const name of [STORE_DRAFTS, STORE_LOCAL_PROJECTS, STORE_PROGRESS]) {
    await new Promise((resolve) => {
      const tx = db.transaction(name, 'readwrite');
      tx.objectStore(name).clear();
      tx.oncomplete = resolve;
      tx.onerror = resolve;
    });
  }
}
