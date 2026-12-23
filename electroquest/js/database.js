/**
 * ElectroQuest — Real Firebase Firestore Database Module
 * Strict per-student ownership under users/{uid}/...
 * Never stores passwords.
 */

import { loadFirebaseServices } from './firebase-config.js';

async function getDbAndSdk() {
  const bundle = await loadFirebaseServices();
  if (!bundle.configured || !bundle.db) {
    throw new Error('Firebase Firestore is not configured. Configure Firebase to sync data to the cloud.');
  }
  return { db: bundle.db, dbMod: bundle.sdk.dbMod, auth: bundle.auth };
}

export async function ensureUserProfile(user, extra = {}) {
  if (!user?.uid) return null;
  const { db, dbMod } = await getDbAndSdk();
  const ref = dbMod.doc(db, 'users', user.uid);
  const snap = await dbMod.getDoc(ref);
  const now = new Date().toISOString();

  if (!snap.exists()) {
    const profile = {
      uid: user.uid,
      displayName: extra.displayName || user.displayName || user.email?.split('@')[0] || 'Student',
      email: user.email || '',
      photoURL: user.photoURL || '',
      department: extra.department || 'ECE',
      college: extra.college || '',
      yearOfStudy: extra.yearOfStudy || '',
      exploredComponents: [],
      completedExperiments: [],
      createdAt: now,
      lastLoginAt: now,
      updatedAt: now
    };
    await dbMod.setDoc(ref, profile);
    return profile;
  } else {
    const patch = { lastLoginAt: now };
    if (extra.displayName) patch.displayName = extra.displayName;
    if (extra.department) patch.department = extra.department;
    await dbMod.updateDoc(ref, patch);
    return { ...snap.data(), ...patch };
  }
}

export async function getUserProfile(uid) {
  if (!uid) return null;
  const { db, dbMod } = await getDbAndSdk();
  const snap = await dbMod.getDoc(dbMod.doc(db, 'users', uid));
  return snap.exists() ? snap.data() : null;
}

export async function updateUserProfile(uid, updates) {
  if (!uid) throw new Error('User ID is required.');
  const { db, dbMod } = await getDbAndSdk();
  const sanitized = { ...updates, updatedAt: new Date().toISOString() };
  delete sanitized.password;
  delete sanitized.passwordHash;
  await dbMod.updateDoc(dbMod.doc(db, 'users', uid), sanitized);
  return sanitized;
}

export async function markComponentExplored(uid, componentId) {
  if (!uid || !componentId) return;
  const { db, dbMod } = await getDbAndSdk();
  const ref = dbMod.doc(db, 'users', uid);
  await dbMod.updateDoc(ref, {
    exploredComponents: dbMod.arrayUnion(componentId),
    updatedAt: new Date().toISOString()
  }).catch(async () => {
    await dbMod.setDoc(ref, {
      uid,
      exploredComponents: [componentId],
      updatedAt: new Date().toISOString()
    }, { merge: true });
  });
}

export async function markExperimentCompleted(uid, experimentId, title = '') {
  if (!uid || !experimentId) return;
  const { db, dbMod } = await getDbAndSdk();
  const ref = dbMod.doc(db, 'users', uid);
  await dbMod.updateDoc(ref, {
    completedExperiments: dbMod.arrayUnion(experimentId),
    updatedAt: new Date().toISOString()
  });
  await logExperimentHistory(uid, {
    experimentId,
    experimentTitle: title || experimentId,
    action: 'completed',
    status: 'completed',
    notes: 'Completed inside ElectroQuest 3D Practice Lab'
  });
}

/* ---------------- Projects CRUD ---------------- */

export async function saveProjectToCloud(uid, project) {
  if (!uid) throw new Error('Sign in required to save to cloud.');
  const { db, dbMod } = await getDbAndSdk();
  const id = project.id || `proj_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const now = new Date().toISOString();
  const payload = {
    id,
    ownerId: uid,
    name: (project.name || 'Untitled Circuit').slice(0, 150),
    type: project.type || '3d-lab',
    experimentId: project.experimentId || null,
    experimentName: project.experimentName || 'Custom Sandbox Circuit',
    status: project.status || 'in-progress',
    notes: project.notes || '',
    components: project.components || [],
    wires: project.wires || [],
    icDesign: project.icDesign || null,
    simulationResult: project.simulationResult || null,
    createdAt: project.createdAt || now,
    updatedAt: now
  };
  await dbMod.setDoc(dbMod.doc(db, 'users', uid, 'projects', id), payload, { merge: true });
  return payload;
}

export async function listUserProjects(uid) {
  if (!uid) return [];
  const { db, dbMod } = await getDbAndSdk();
  const col = dbMod.collection(db, 'users', uid, 'projects');
  const q = dbMod.query(col, dbMod.orderBy('updatedAt', 'desc'));
  const snap = await dbMod.getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function getProjectById(uid, projectId) {
  if (!uid || !projectId) return null;
  const { db, dbMod } = await getDbAndSdk();
  const snap = await dbMod.getDoc(dbMod.doc(db, 'users', uid, 'projects', projectId));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

export async function deleteProjectFromCloud(uid, projectId) {
  if (!uid || !projectId) return;
  const { db, dbMod } = await getDbAndSdk();
  await dbMod.deleteDoc(dbMod.doc(db, 'users', uid, 'projects', projectId));
}

/* ---------------- Experiment History ---------------- */

export async function logExperimentHistory(uid, entry) {
  if (!uid) return null;
  const { db, dbMod } = await getDbAndSdk();
  const id = `hist_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const payload = {
    id,
    ownerId: uid,
    experimentId: entry.experimentId || null,
    experimentTitle: entry.experimentTitle || 'Experiment',
    action: entry.action || 'opened',
    status: entry.status || 'in-progress',
    notes: entry.notes || '',
    metrics: entry.metrics || null,
    timestamp: new Date().toISOString()
  };
  await dbMod.setDoc(dbMod.doc(db, 'users', uid, 'history', id), payload);
  return payload;
}

export async function listUserHistory(uid, maxItems = 100) {
  if (!uid) return [];
  const { db, dbMod } = await getDbAndSdk();
  const col = dbMod.collection(db, 'users', uid, 'history');
  const q = dbMod.query(col, dbMod.orderBy('timestamp', 'desc'), dbMod.limit(maxItems));
  const snap = await dbMod.getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function deleteHistoryEntry(uid, historyId) {
  if (!uid || !historyId) return;
  const { db, dbMod } = await getDbAndSdk();
  await dbMod.deleteDoc(dbMod.doc(db, 'users', uid, 'history', historyId));
}

/* ---------------- IC Designs ---------------- */

export async function saveIcDesignToCloud(uid, design) {
  if (!uid) throw new Error('Sign in required to save IC designs to cloud.');
  const { db, dbMod } = await getDbAndSdk();
  const id = design.id || `ic_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const now = new Date().toISOString();
  const payload = {
    id,
    ownerId: uid,
    name: (design.name || 'Custom Digital IC').slice(0, 150),
    description: design.description || '',
    gates: design.gates || [],
    wires: design.wires || [],
    truthTable: design.truthTable || null,
    packageType: design.packageType || 'DIP-14',
    createdAt: design.createdAt || now,
    updatedAt: now
  };
  await dbMod.setDoc(dbMod.doc(db, 'users', uid, 'icDesigns', id), payload, { merge: true });
  return payload;
}

export async function listUserIcDesigns(uid) {
  if (!uid) return [];
  const { db, dbMod } = await getDbAndSdk();
  const col = dbMod.collection(db, 'users', uid, 'icDesigns');
  const q = dbMod.query(col, dbMod.orderBy('updatedAt', 'desc'));
  const snap = await dbMod.getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

/* ---------------- Active Autosave Draft ---------------- */

export async function saveDraftToCloud(uid, draftId, state) {
  if (!uid || !draftId) return;
  const { db, dbMod } = await getDbAndSdk();
  await dbMod.setDoc(dbMod.doc(db, 'users', uid, 'drafts', draftId), {
    ...state,
    ownerId: uid,
    updatedAt: new Date().toISOString()
  }, { merge: true });
}

export async function loadDraftFromCloud(uid, draftId) {
  if (!uid || !draftId) return null;
  const { db, dbMod } = await getDbAndSdk();
  const snap = await dbMod.getDoc(dbMod.doc(db, 'users', uid, 'drafts', draftId));
  return snap.exists() ? snap.data() : null;
}
