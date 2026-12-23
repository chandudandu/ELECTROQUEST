/**
 * ElectroQuest — Real Firebase Authentication Module
 * Never fakes login success. Uses official Firebase Auth v10 modular SDK.
 * Never stores passwords in Firestore or localStorage.
 */

import { loadFirebaseServices, isFirebaseConfigured } from './firebase-config.js';
import { ensureUserProfile } from './database.js';

const AUTH_ERRORS = {
  'auth/invalid-email': 'Please enter a valid email address.',
  'auth/user-disabled': 'This student account has been disabled.',
  'auth/user-not-found': 'No account found with this email. Please register first.',
  'auth/wrong-password': 'Incorrect password. Please try again or reset your password.',
  'auth/invalid-credential': 'Invalid email or password. Please check your credentials.',
  'auth/email-already-in-use': 'An account already exists with this email address.',
  'auth/weak-password': 'Password is too weak. Use at least 6 characters.',
  'auth/popup-closed-by-user': 'Google sign-in popup was closed before completing.',
  'auth/popup-blocked': 'Browser blocked the sign-in popup. Please allow popups for this site.',
  'auth/unauthorized-domain': 'This domain is not authorized in Firebase Console -> Authentication -> Settings -> Authorized domains.',
  'auth/operation-not-allowed': 'This sign-in method is not enabled in Firebase Console.',
  'auth/network-request-failed': 'Network error. Check your internet connection and try again.',
  'auth/too-many-requests': 'Too many attempts. Please wait a moment before trying again.'
};

export function mapAuthError(err) {
  if (!err) return 'Authentication error occurred.';
  if (AUTH_ERRORS[err.code]) return AUTH_ERRORS[err.code];
  return err.message || 'Authentication failed. Please try again.';
}

export async function getAuthState() {
  const bundle = await loadFirebaseServices();
  if (!bundle.configured) {
    return { configured: false, user: null };
  }
  const { auth, sdk } = bundle;
  return new Promise((resolve) => {
    const unsub = sdk.authMod.onAuthStateChanged(auth, (user) => {
      unsub();
      resolve({ configured: true, user });
    }, () => {
      resolve({ configured: true, user: null });
    });
  });
}

export async function subscribeAuthState(callback) {
  const bundle = await loadFirebaseServices();
  if (!bundle.configured) {
    callback(null, { configured: false });
    return () => {};
  }
  return bundle.sdk.authMod.onAuthStateChanged(bundle.auth, (user) => {
    callback(user, { configured: true });
  });
}

/**
 * Guard protected pages (Dashboard, Projects, History, Profile).
 * Redirects unauthenticated users to login.html with return path.
 */
export async function requireAuth() {
  const state = await getAuthState();
  if (!state.configured) {
    const next = encodeURIComponent(window.location.pathname.split('/').pop() || 'dashboard.html');
    window.location.replace(`login.html?reason=firebase_setup&redirect=${next}`);
    return null;
  }
  if (!state.user) {
    const next = encodeURIComponent(window.location.pathname.split('/').pop() || 'dashboard.html');
    window.location.replace(`login.html?reason=auth_required&redirect=${next}`);
    return null;
  }
  await ensureUserProfile(state.user).catch(() => {});
  return state.user;
}

export async function registerWithEmail({ name, email, password, department = 'ECE' }) {
  if (!isFirebaseConfigured()) {
    throw new Error('Firebase is not configured yet. Please add your Firebase project config first.');
  }
  const cleanName = (name || '').trim();
  const cleanEmail = (email || '').trim();
  if (cleanName.length < 2) throw new Error('Please enter your full name.');
  if (!cleanEmail.includes('@')) throw new Error('Please enter a valid email address.');
  if (!password || password.length < 6) throw new Error('Password must be at least 6 characters long.');

  const { auth, sdk } = await loadFirebaseServices();
  try {
    const cred = await sdk.authMod.createUserWithEmailAndPassword(auth, cleanEmail, password);
    await sdk.authMod.updateProfile(cred.user, { displayName: cleanName });
    await ensureUserProfile(cred.user, { displayName: cleanName, department });
    return cred.user;
  } catch (err) {
    throw new Error(mapAuthError(err));
  }
}

export async function loginWithEmail({ email, password }) {
  if (!isFirebaseConfigured()) {
    throw new Error('Firebase is not configured yet. Please add your Firebase project config first.');
  }
  const cleanEmail = (email || '').trim();
  if (!cleanEmail.includes('@')) throw new Error('Please enter a valid email address.');
  if (!password) throw new Error('Please enter your password.');

  const { auth, sdk } = await loadFirebaseServices();
  try {
    const cred = await sdk.authMod.signInWithEmailAndPassword(auth, cleanEmail, password);
    await ensureUserProfile(cred.user);
    return cred.user;
  } catch (err) {
    throw new Error(mapAuthError(err));
  }
}

export async function loginWithGoogle() {
  if (!isFirebaseConfigured()) {
    throw new Error('Firebase is not configured yet. Please add your Firebase project config first.');
  }
  const { auth, sdk } = await loadFirebaseServices();
  try {
    const provider = new sdk.authMod.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    const cred = await sdk.authMod.signInWithPopup(auth, provider);
    await ensureUserProfile(cred.user);
    return cred.user;
  } catch (err) {
    throw new Error(mapAuthError(err));
  }
}

export async function sendPasswordReset(email) {
  if (!isFirebaseConfigured()) {
    throw new Error('Firebase is not configured yet. Please add your Firebase project config first.');
  }
  const cleanEmail = (email || '').trim();
  if (!cleanEmail.includes('@')) throw new Error('Please enter a valid email address.');

  const { auth, sdk } = await loadFirebaseServices();
  try {
    await sdk.authMod.sendPasswordResetEmail(auth, cleanEmail);
    return true;
  } catch (err) {
    throw new Error(mapAuthError(err));
  }
}

export async function updateStudentAuthProfile({ displayName, photoURL }) {
  const { auth, sdk } = await loadFirebaseServices();
  if (!auth?.currentUser) throw new Error('You must be signed in to update your profile.');
  const payload = {};
  if (typeof displayName === 'string' && displayName.trim()) payload.displayName = displayName.trim();
  if (typeof photoURL === 'string') payload.photoURL = photoURL.trim();
  await sdk.authMod.updateProfile(auth.currentUser, payload);
  return auth.currentUser;
}

export async function logoutUser() {
  const bundle = await loadFirebaseServices();
  if (bundle.configured && bundle.auth) {
    await bundle.sdk.authMod.signOut(bundle.auth);
  }
  window.location.href = 'index.html';
}
