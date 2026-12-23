/**
 * ElectroQuest — Firebase Configuration & SDK Loader
 * ---------------------------------------------------------------------
 * To connect your real Firebase project:
 *   1. Open https://console.firebase.google.com/ and create a project.
 *   2. Enable Authentication -> Sign-in method -> Email/Password & Google.
 *   3. Create a Cloud Firestore database and publish firestore.rules.
 *   4. Paste your Web App config below OR enter it inside the in-app
 *      "Configure Firebase" dialog on login.html / profile.html.
 *
 * ElectroQuest NEVER fakes login success or database writes.
 */

export const FIREBASE_CONFIG = {
  apiKey: "YOUR_FIREBASE_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

const STORAGE_KEY = 'electroquest_firebase_config_v1';

export function getActiveFirebaseConfig() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (isValidConfigObject(parsed)) return parsed;
    }
  } catch (err) {
    console.warn('Could not read saved Firebase config:', err);
  }
  return FIREBASE_CONFIG;
}

export function isValidConfigObject(cfg) {
  if (!cfg || typeof cfg !== 'object') return false;
  const required = ['apiKey', 'authDomain', 'projectId', 'appId'];
  return required.every((k) => {
    const v = cfg[k];
    return typeof v === 'string' && v.trim().length > 6 && !v.includes('YOUR_');
  });
}

export function isFirebaseConfigured() {
  return isValidConfigObject(getActiveFirebaseConfig());
}

export function saveRuntimeFirebaseConfig(cfg) {
  if (!isValidConfigObject(cfg)) {
    throw new Error('Invalid Firebase configuration. Please provide valid apiKey, authDomain, projectId, and appId.');
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify({
    apiKey: cfg.apiKey.trim(),
    authDomain: cfg.authDomain.trim(),
    projectId: cfg.projectId.trim(),
    storageBucket: (cfg.storageBucket || `${cfg.projectId.trim()}.appspot.com`).trim(),
    messagingSenderId: (cfg.messagingSenderId || '').trim(),
    appId: cfg.appId.trim()
  }));
}

export function clearRuntimeFirebaseConfig() {
  localStorage.removeItem(STORAGE_KEY);
}

// Singleton Firebase module cache (loaded dynamically from official CDN)
let firebaseBundlePromise = null;

export async function loadFirebaseServices() {
  if (!isFirebaseConfigured()) {
    return { configured: false, app: null, auth: null, db: null, sdk: null };
  }
  if (firebaseBundlePromise) return firebaseBundlePromise;

  firebaseBundlePromise = (async () => {
    try {
      const cfg = getActiveFirebaseConfig();
      const [appMod, authMod, dbMod] = await Promise.all([
        import('https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js'),
        import('https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js'),
        import('https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js')
      ]);

      const existing = appMod.getApps();
      const app = existing.length ? existing[0] : appMod.initializeApp(cfg);
      const auth = authMod.getAuth(app);
      const db = dbMod.getFirestore(app);

      return {
        configured: true,
        app,
        auth,
        db,
        sdk: { appMod, authMod, dbMod }
      };
    } catch (error) {
      firebaseBundlePromise = null;
      console.error('Firebase initialization failed:', error);
      return { configured: false, error, app: null, auth: null, db: null, sdk: null };
    }
  })();

  return firebaseBundlePromise;
}
