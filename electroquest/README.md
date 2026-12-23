# ElectroQuest — Electronics Learning & Virtual 3D Practical Lab Platform

ElectroQuest is a responsive, modular educational web application built for **ECE, EEE, Electrical Engineering**, and electronics students. It combines a 29-category real-photo Electronic Components Library, 20 college practical experiments, an interactive **Three.js 3D Virtual Electronics Lab** with real terminal-to-terminal wire routing and circuit simulation, an **IC Design & 7-Stage Virtual Silicon Fabrication Lab**, real **Firebase Authentication & Firestore**, and **IndexedDB crash recovery / autosave**.

---

## Project Structure

```
electroquest/
├── index.html              # Futuristic landing page
├── login.html              # Real Firebase Auth (Email/Password, Google, Reset, Setup modal)
├── dashboard.html          # Protected student dashboard & Chart.js progress analytics
├── components.html         # 29-category electronic components library + detail modals
├── experiments.html        # 20 complete practical manuals + SVG schematics + Chart.js waves
├── practice-lab.html       # Interactive Three.js 3D virtual electronics workbench
├── ic-design.html          # Digital logic gate designer, truth tables & 7-stage silicon fab
├── projects.html           # Saved projects manager (Cloud Firestore + IndexedDB + Export/Import)
├── history.html            # Chronological experiment activity timeline
├── profile.html            # Account settings, profile picture, password reset, cache control
├── firestore.rules         # Strict per-user Firebase Firestore security rules
├── css/
│   ├── style.css           # Master design system, dark navy/cyan glassmorphism, landing page
│   ├── dashboard.css       # App shell, sidebar navigation, dashboard cards, tables
│   ├── components.css      # Components library cards, filters, SVG boxes, specs grid
│   ├── experiments.css     # Experiment cards, procedure steps, waveform containers
│   ├── lab.css             # Full-viewport 3D workbench layout
│   ├── ic-design.css       # Logic canvas, truth table, wafer fabrication stepper
│   └── responsive.css      # Tablet & mobile breakpoints
├── js/
│   ├── firebase-config.js  # Firebase configuration & dynamic v10 modular SDK loader
│   ├── app.js              # Shared utilities, icons, sidebar shell, toasts, SVG fallbacks
│   ├── auth.js             # Real Firebase Authentication & route protection
│   ├── database.js         # Real Firestore CRUD (users, projects, history, icDesigns, drafts)
│   ├── autosave.js         # IndexedDB local autosave & crash recovery + cloud sync
│   ├── data/
│   │   ├── components-data.js   # All 29 component categories with SVG symbols/circuits/pinouts
│   │   └── experiments-data.js  # All 20 complete experiments + guided 3D lab presets
│   ├── components.js       # Components library UI & detail modal
│   ├── experiments.js      # Experiments library UI & Chart.js expected waveforms
│   ├── dashboard.js        # Protected student dashboard controller
│   ├── models3d.js         # Procedural Three.js models (breadboard, scope, DMM, parts, textures)
│   ├── wire-system.js      # Raycast terminal-to-terminal 3D TubeGeometry wire system
│   ├── circuit-engine.js   # Connectivity validator & analytical electronics simulation engine
│   ├── lab3d.js            # Complete 3D Practice Lab controller (Undo/Redo, scope, autosave)
│   ├── ic-design.js        # Interactive logic gate designer + 7-stage silicon fab + 3D chip
│   ├── projects.js         # Projects CRUD, merge, JSON export/import
│   ├── history.js          # History timeline & Chart.js summary
│   └── profile.js          # Profile editor & local cache management
└── assets/
    ├── icons/logo.svg      # ElectroQuest vector brand mark
    └── images/             # Studio photography (hero workbench, resistor, capacitor, inductor, diode)
```

---

## Quick Start (Local Server Required for ES Modules)

Because ElectroQuest uses native JavaScript ES Modules (`type="module"`), run it over HTTP rather than opening HTML files directly with `file://`.

Using **VS Code Live Server**, **Node**, or **Python**:
```bash
# Option A: Python
python -m http.server 8080

# Option B: Node
npx serve .
```
Then open `http://localhost:8080`.

---

## Real Firebase Setup Instructions

ElectroQuest **never** uses fake login success or fake cloud database saving.

1. Open [Firebase Console](https://console.firebase.google.com/) and create a new project (e.g., `electroquest-app`).
2. Register a **Web App** (`</>` icon) and copy your `firebaseConfig` object.
3. Go to **Build → Authentication → Sign-in method** and enable:
   - **Email/Password**
   - **Google** (select a support email)
4. Go to **Authentication → Settings → Authorized domains** and make sure `localhost` (and your deployed domain) is listed.
5. Go to **Build → Firestore Database → Create database** (Production mode).
6. Open the **Rules** tab and paste the contents of [`firestore.rules`](firestore.rules), then click **Publish**.
7. Connect your config in **either** way:
   - **Option A (Code):** Paste your config into `FIREBASE_CONFIG` inside `js/firebase-config.js`.
   - **Option B (In-App):** Open `login.html`, click **Firebase Setup**, paste your keys, and click **Save & Connect Firebase**.

> **Security Note:** Student passwords are handled exclusively by Firebase Authentication and are **never** stored in Firestore or localStorage. `firestore.rules` enforces strict `request.auth.uid == userId` access control.

---

## Testing Status Checklist

### Verified Locally (Zero Console Errors, Zero Broken Requests)
- [x] Landing page (`index.html`) loads with floating component cards, hero workbench visual, and responsive desktop/tablet/mobile navigation.
- [x] Protected pages (`dashboard.html`, etc.) redirect unauthenticated users cleanly to `login.html`.
- [x] Login/Register tab toggle & **Firebase Setup** modal work cleanly with honest setup warning (no fake login).
- [x] All 29 component categories render in `components.html` with real component photography (including verified Wikimedia Commons photos for NE555, LM7805, HC-05, Jumper Wires, LEDs, Transformer, 8085, HC-SR04, 1N4007, Toroid Coil), SVG symbols, circuit diagrams, pinouts, and search filtering.
- [x] All 20 practical experiments render in `experiments.html` with Chart.js waveforms (including Transistor Switching), observation tables, and direct links to the 3D Practice Lab.
- [x] In the 3D Practice Lab (`practice-lab.html`): Three.js wooden workbench, breadboard, components, oscilloscope & multimeter props render; terminal-to-terminal wire routing, guided Auto-Wire, interactive 3D push-button switch toggle (OPEN/CLOSED), live simulation (`5.00 V`, `13.6 mA`, `220 Ω`, glowing LED, live oscilloscope CH1/CH2 traces), local IndexedDB project saving, and refresh **Draft found! Restore** recovery all verified.
- [x] In `ic-design.html`: Half Adder live Boolean simulation & truth table update on toggle; all 7 virtual silicon fabrication stages & Stage 7 spinning 3D DIP-14 chip render cleanly.
- [x] All 18 JavaScript modules pass `node --check` syntax validation and all 20 experiment `requiredConnections` map to valid 3D component terminals.

### Requires Your Real Firebase Project Credentials to Test
- [ ] Register a new student account, sign out, and sign back in.
- [ ] Test Google Sign-In and Forgot Password email flow.
- [ ] Verify Cloud Firestore save, cross-device sync, export/import, and delete in `projects.html`, `history.html`, and `profile.html`.
