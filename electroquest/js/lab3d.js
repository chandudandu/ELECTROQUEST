/**
 * ElectroQuest — Interactive 3D Virtual Electronics Lab Controller
 * Three.js workbench + drag/drop placement + move/rotate/delete +
 * real terminal-to-terminal wire builder + Undo/Redo + guided steps +
 * live Chart.js oscilloscope + IndexedDB autosave & Firestore cloud sync.
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { buildLabEnvironment, createComponent3D, LAB_COMPONENT_CATALOG } from './models3d.js';
import { WireSystem, WIRE_COLORS } from './wire-system.js';
import { simulateCircuit, evaluateConnectionProgress } from './circuit-engine.js';
import { EXPERIMENTS_DATA } from './data/experiments-data.js';
import { subscribeAuthState, logoutUser } from './auth.js';
import {
  saveProjectToCloud,
  getProjectById,
  markExperimentCompleted,
  logExperimentHistory
} from './database.js';
import {
  createAutosaveController,
  loadLocalDraft,
  saveLocalDraft,
  saveLocalProject,
  listLocalProjects
} from './autosave.js';
import { showToast, escapeHtml } from './app.js';

/* ---------------- State ---------------- */
let currentUser = null;
let currentExperiment = null;
let currentProjectId = null;
let mode = 'select'; // 'select' | 'wire' | 'delete'
let placedComponents = []; // THREE.Group array
let selectedGroup = null;
let draggingGroup = null;
let isSimulating = false;
let simResult = null;
let simStartTime = 0;
let scopeTimer = null;

// Undo / Redo snapshot stacks
let undoStack = [];
let redoStack = [];
let isRestoringHistory = false;

const DRAFT_KEY = 'active_3d_lab';
const autosavePill = document.getElementById('autosavePill');
const autosave = createAutosaveController({
  draftKey: DRAFT_KEY,
  getUser: () => currentUser,
  statusEl: autosavePill
});

/* ---------------- Three.js Scene Setup ---------------- */
const canvas = document.getElementById('labCanvas');
const viewport = document.getElementById('viewportWrap');

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x061022);
scene.fog = new THREE.Fog(0x061022, 18, 38);

const camera = new THREE.PerspectiveCamera(44, 1, 0.1, 80);
camera.position.set(0, 6.2, 8.2);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.07;
controls.maxPolarAngle = Math.PI * 0.48;
controls.minDistance = 3.2;
controls.maxDistance = 17;
controls.target.set(0, 0.3, 0);

// Studio Electronics Lab Lighting
const hemiLight = new THREE.HemisphereLight(0xcbe8ff, 0x1e1610, 0.85);
scene.add(hemiLight);

const keyLight = new THREE.DirectionalLight(0xfff4e6, 1.55);
keyLight.position.set(5, 11, 6);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.camera.left = -8;
keyLight.shadow.camera.right = 8;
keyLight.shadow.camera.top = 6;
keyLight.shadow.camera.bottom = -6;
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(0x00e5ff, 0.55);
rimLight.position.set(-7, 5, -5);
scene.add(rimLight);

buildLabEnvironment(scene);

// Invisible horizontal drag plane on table surface
const tablePlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.18);
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

const componentsGroup = new THREE.Group();
componentsGroup.name = 'placedComponents';
scene.add(componentsGroup);

const wireSystem = new WireSystem(scene, () => {
  renderWireList();
  updateGuidanceUI();
  if (!isRestoringHistory) {
    pushUndoSnapshot();
    autosave.scheduleSave(serializeLabState);
  }
});

/* ---------------- Resize Observer ---------------- */
function resizeViewport() {
  const w = viewport.clientWidth || 800;
  const h = viewport.clientHeight || 500;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h, false);
}
new ResizeObserver(resizeViewport).observe(viewport);
resizeViewport();

/* ---------------- Oscilloscope (Chart.js) ---------------- */
const SCOPE_POINTS = 48;
const scopeDataVin = Array(SCOPE_POINTS).fill(0);
const scopeDataVout = Array(SCOPE_POINTS).fill(0);

const scopeChart = window.Chart
  ? new Chart(document.getElementById('scopeCanvas'), {
      type: 'line',
      data: {
        labels: Array.from({ length: SCOPE_POINTS }, (_, i) => i),
        datasets: [
          { label: 'Vin', data: scopeDataVin, borderColor: '#fcd34d', borderWidth: 1.7, pointRadius: 0, tension: 0.25 },
          { label: 'Vout', data: scopeDataVout, borderColor: '#00e5ff', borderWidth: 2.2, pointRadius: 0, tension: 0.2, backgroundColor: 'rgba(0,229,255,0.09)', fill: true }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        scales: {
          x: { display: false },
          y: { ticks: { color: '#64748b', font: { size: 9 } }, grid: { color: 'rgba(0,229,255,0.09)' } }
        },
        plugins: { legend: { display: false } }
      }
    })
  : null;

/* ---------------- Serialization & Undo/Redo ---------------- */
function serializeLabState() {
  return {
    experimentId: currentExperiment?.id || null,
    projectId: currentProjectId,
    notes: document.getElementById('labNotes').value || '',
    components: placedComponents.map((g) => ({
      id: g.userData.componentId,
      type: g.userData.type,
      label: g.userData.label,
      value: g.userData.value,
      color: g.userData.color,
      isClosed: g.userData.type === 'switch' ? g.userData.isClosed !== false : undefined,
      x: +g.position.x.toFixed(3),
      z: +g.position.z.toFixed(3),
      rotY: +g.rotation.y.toFixed(3)
    })),
    wires: wireSystem.serialize()
  };
}

function pushUndoSnapshot() {
  if (isRestoringHistory) return;
  const snap = JSON.stringify(serializeLabState());
  if (undoStack[undoStack.length - 1] !== snap) {
    undoStack.push(snap);
    if (undoStack.length > 35) undoStack.shift();
    redoStack = [];
  }
}

function applyLabState(state) {
  isRestoringHistory = true;
  clearSceneOnly();
  if (state.experimentId) {
    currentExperiment = EXPERIMENTS_DATA.find((e) => e.id === state.experimentId) || null;
    document.getElementById('labExpSelector').value = currentExperiment?.id || '';
  } else {
    currentExperiment = null;
    document.getElementById('labExpSelector').value = '';
  }
  if (typeof state.notes === 'string') {
    document.getElementById('labNotes').value = state.notes;
  }
  (state.components || []).forEach((spec) => addComponentToScene(spec, false));
  (state.wires || []).forEach((w) => {
    wireSystem.addWire(w.from, w.to, w.color || '#00e5ff', placedComponents, w.id);
  });
  renderWireList();
  updateGuidanceUI();
  isRestoringHistory = false;
}

function clearSceneOnly() {
  stopSimulation();
  wireSystem.clearAll();
  placedComponents.forEach((g) => componentsGroup.remove(g));
  placedComponents = [];
  selectComponent(null);
}

/* ---------------- Component Management ---------------- */
function addComponentToScene(spec, recordHistory = true) {
  const id = spec.id || `${spec.type}_${Math.random().toString(36).slice(2, 6)}`;
  const group = createComponent3D({
    id,
    type: spec.type,
    label: spec.label || spec.type.toUpperCase(),
    value: spec.value,
    color: spec.color,
    isClosed: spec.isClosed
  });
  group.position.set(spec.x ?? (Math.random() * 2 - 1), 0.18, spec.z ?? (Math.random() * 1.4 - 0.5));
  group.rotation.y = spec.rotY || 0;
  componentsGroup.add(group);
  placedComponents.push(group);

  if (recordHistory && !isRestoringHistory) {
    pushUndoSnapshot();
    autosave.scheduleSave(serializeLabState);
    updateGuidanceUI();
  }
  return group;
}

function selectComponent(group) {
  selectedGroup = group;
  const bar = document.getElementById('selectionBar');
  const info = document.getElementById('selectedInfoContent');
  if (!group) {
    bar.classList.add('hidden');
    info.innerHTML = 'Drag or click any component to place it on the wooden workbench. Click terminals in <strong>Wire</strong> mode to route real jumper wires.';
    return;
  }
  bar.classList.remove('hidden');
  const swStateText = group.userData.type === 'switch'
    ? ` &bull; <strong style="color:${group.userData.isClosed !== false ? 'var(--emerald)' : 'var(--amber)'}">${group.userData.isClosed !== false ? 'CLOSED (ON)' : 'OPEN (OFF)'}</strong>`
    : '';
  document.getElementById('selName').textContent = `${group.userData.label} (${group.userData.type})`;
  const pins = (group.userData.terminals || []).map((t) => `<span class="badge badge-blue" style="margin:2px;font-size:0.62rem;text-transform:none">${escapeHtml(t.userData.pinKey)}</span>`).join('');
  info.innerHTML = `<div><strong>${escapeHtml(group.userData.label)}</strong> &bull; <span class="mono">${escapeHtml(group.userData.componentId)}</span>${swStateText}</div><div style="margin-top:6px">Terminals: ${pins}</div>${group.userData.type === 'switch' ? '<div style="margin-top:6px;font-size:0.72rem;color:var(--cyan)">Tip: Click the round button cap on the switch to toggle OPEN/CLOSED.</div>' : ''}`;
}

function deleteComponent(group) {
  if (!group) return;
  wireSystem.removeWiresForComponent(group.userData.componentId);
  componentsGroup.remove(group);
  placedComponents = placedComponents.filter((g) => g !== group);
  if (selectedGroup === group) selectComponent(null);
  pushUndoSnapshot();
  autosave.scheduleSave(serializeLabState);
  updateGuidanceUI();
}

/* ---------------- Palette & Wire Color Swatches ---------------- */
function renderPalette(filter = '') {
  const q = filter.trim().toLowerCase();
  const grid = document.getElementById('paletteGrid');
  const items = LAB_COMPONENT_CATALOG.filter((c) => c.name.toLowerCase().includes(q) || c.sub.toLowerCase().includes(q));
  grid.innerHTML = items.map((c) => `
    <div class="palette-item" draggable="true" data-type="${c.type}">
      <div class="palette-icon">${c.icon}</div>
      <div class="palette-name">${escapeHtml(c.name)}</div>
      <div class="palette-sub">${escapeHtml(c.sub)}</div>
    </div>`).join('');

  grid.querySelectorAll('.palette-item').forEach((el) => {
    const meta = LAB_COMPONENT_CATALOG.find((x) => x.type === el.dataset.type);
    el.addEventListener('click', () => {
      const grp = addComponentToScene({
        type: meta.type,
        label: meta.defaultLabel,
        value: meta.defaultValue,
        color: meta.color,
        x: +(Math.random() * 3 - 1.5).toFixed(2),
        z: +(Math.random() * 1.6 - 0.6).toFixed(2)
      });
      selectComponent(grp);
      showToast(`Placed ${meta.name} on workbench`, 'info', 1800);
    });
    el.addEventListener('dragstart', (ev) => {
      ev.dataTransfer.setData('text/plain', meta.type);
    });
  });
}

// Drag & Drop from Left Panel onto 3D Workbench
viewport.addEventListener('dragover', (e) => e.preventDefault());
viewport.addEventListener('drop', (e) => {
  e.preventDefault();
  const type = e.dataTransfer.getData('text/plain');
  const meta = LAB_COMPONENT_CATALOG.find((x) => x.type === type);
  if (!meta) return;
  updatePointer(e);
  raycaster.setFromCamera(pointer, camera);
  const hit = new THREE.Vector3();
  if (raycaster.ray.intersectPlane(tablePlane, hit)) {
    const grp = addComponentToScene({
      type: meta.type,
      label: meta.defaultLabel,
      value: meta.defaultValue,
      color: meta.color,
      x: THREE.MathUtils.clamp(hit.x, -4.6, 4.6),
      z: THREE.MathUtils.clamp(hit.z, -1.6, 2.2)
    });
    selectComponent(grp);
    showToast(`Dropped ${meta.name}`, 'info', 1600);
  }
});

const swatchHost = document.getElementById('wireColorSwatches');
swatchHost.innerHTML = WIRE_COLORS.map((c, i) =>
  `<button type="button" class="color-swatch ${i === 1 ? 'active' : ''}" data-color="${c.hex}" title="${c.name}" style="background:${c.hex}"></button>`
).join('');
swatchHost.querySelectorAll('.color-swatch').forEach((btn) => {
  btn.addEventListener('click', () => {
    swatchHost.querySelectorAll('.color-swatch').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    wireSystem.setColor(btn.dataset.color);
  });
});

/* ---------------- Pointer & Raycasting Interactions ---------------- */
function updatePointer(e) {
  const rect = canvas.getBoundingClientRect();
  pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
}

function findParentComponent(obj) {
  let cur = obj;
  while (cur) {
    if (cur.userData?.isComponent) return cur;
    cur = cur.parent;
  }
  return null;
}

function allTerminalMeshes() {
  return placedComponents.flatMap((g) => g.userData.terminals || []);
}

canvas.addEventListener('pointerdown', (e) => {
  if (e.button !== 0) return;
  updatePointer(e);
  raycaster.setFromCamera(pointer, camera);

  // WIRE MODE: click terminal -> cursor preview -> click second terminal
  if (mode === 'wire') {
    const termHits = raycaster.intersectObjects(allTerminalMeshes(), false);
    if (termHits.length) {
      const term = termHits[0].object;
      if (!wireSystem.startTerminal) {
        wireSystem.startWire(term);
        document.getElementById('hudMessage').textContent = `Wiring from ${term.userData.label} — click target terminal!`;
      } else {
        const res = wireSystem.completeWire(term, placedComponents);
        if (res.ok) {
          showToast(`Connected ${res.from} → ${res.to}`, 'success', 2000);
          document.getElementById('hudMessage').textContent = 'Wire connected! Click another terminal to keep wiring.';
        } else {
          showToast(res.reason, 'warn', 2400);
        }
      }
      return;
    }
    if (wireSystem.startTerminal) {
      wireSystem.cancelPreview();
      document.getElementById('hudMessage').textContent = 'Wire cancelled. Click any terminal to start.';
    }
    return;
  }

  // DELETE MODE: delete wire or component
  if (mode === 'delete') {
    const wireHits = raycaster.intersectObjects(wireSystem.group.children, false);
    if (wireHits.length && wireHits[0].object.userData?.isWire) {
      wireSystem.removeWire(wireHits[0].object.userData.wireId);
      showToast('Wire removed', 'info', 1400);
      return;
    }
    const compHits = raycaster.intersectObjects(placedComponents, true);
    if (compHits.length) {
      const grp = findParentComponent(compHits[0].object);
      if (grp) {
        deleteComponent(grp);
        showToast('Component removed', 'info', 1400);
      }
    }
    return;
  }

  // SELECT / MOVE MODE
  // 1) Check terminals first so pin clicks always cleanly start wiring
  const termHits = raycaster.intersectObjects(allTerminalMeshes(), false);
  if (termHits.length) {
    setMode('wire');
    wireSystem.startWire(termHits[0].object);
    document.getElementById('hudMessage').textContent = `Wiring from ${termHits[0].object.userData.label} — click destination terminal!`;
    return;
  }

  // 2) Check interactive 3D switch button caps to toggle OPEN / CLOSED
  const switchCaps = placedComponents
    .filter((g) => g.userData.type === 'switch' && g.userData.switchCap)
    .map((g) => g.userData.switchCap);
  const capHits = raycaster.intersectObjects(switchCaps, false);
  if (capHits.length) {
    const grp = findParentComponent(capHits[0].object);
    if (grp) {
      grp.userData.isClosed = grp.userData.isClosed === false ? true : false;
      const closed = grp.userData.isClosed;
      grp.userData.switchCap.position.y = closed ? 0.41 : 0.49;
      grp.userData.switchCapMaterial.color.setHex(closed ? 0x10b981 : 0x00e5ff);
      grp.userData.switchCapMaterial.emissive.setHex(closed ? 0x10b981 : 0x001a2a);
      grp.userData.switchCapMaterial.emissiveIntensity = closed ? 0.65 : 0.15;
      selectComponent(grp);
      pushUndoSnapshot();
      autosave.scheduleSave(serializeLabState);
      showToast(`${grp.userData.label} is now ${closed ? 'CLOSED (ON)' : 'OPEN (OFF)'}`, closed ? 'success' : 'warn', 1800);
      if (isSimulating) runSimulation();
      return;
    }
  }

  const hits = raycaster.intersectObjects(placedComponents, true);
  if (hits.length) {
    const grp = findParentComponent(hits[0].object);
    if (grp) {
      selectComponent(grp);
      draggingGroup = grp;
      controls.enabled = false;
      return;
    }
  }
  selectComponent(null);
});

canvas.addEventListener('pointermove', (e) => {
  updatePointer(e);
  raycaster.setFromCamera(pointer, camera);

  if (mode === 'wire' && wireSystem.startTerminal) {
    const hit = new THREE.Vector3();
    if (raycaster.ray.intersectPlane(tablePlane, hit)) {
      hit.y = 0.45;
      wireSystem.updatePreview(hit);
    }
    return;
  }

  if (draggingGroup) {
    const hit = new THREE.Vector3();
    if (raycaster.ray.intersectPlane(tablePlane, hit)) {
      draggingGroup.position.x = THREE.MathUtils.clamp(hit.x, -4.8, 4.8);
      draggingGroup.position.z = THREE.MathUtils.clamp(hit.z, -1.65, 2.35);
      wireSystem.refreshAllWires(placedComponents);
    }
  }
});

window.addEventListener('pointerup', () => {
  if (draggingGroup) {
    draggingGroup = null;
    controls.enabled = true;
    pushUndoSnapshot();
    autosave.scheduleSave(serializeLabState);
  }
});

/* ---------------- Mode Switch & Toolbar ---------------- */
function setMode(newMode) {
  mode = newMode;
  wireSystem.cancelPreview();
  document.querySelectorAll('.mode-btn').forEach((b) => b.classList.toggle('active', b.dataset.mode === newMode));
  const msg = {
    select: 'Select/Move Mode — Drag components or orbit workbench. Click any pin to wire.',
    wire: 'Wire Mode — Click a component terminal, then click another terminal to connect.',
    delete: 'Delete Mode — Click any wire or component to remove it.'
  };
  document.getElementById('hudMessage').textContent = msg[newMode];
}
document.querySelectorAll('.mode-btn').forEach((btn) => btn.addEventListener('click', () => setMode(btn.dataset.mode)));

document.getElementById('rotateSelBtn').addEventListener('click', () => {
  if (!selectedGroup) return;
  selectedGroup.rotation.y += Math.PI / 4;
  wireSystem.refreshAllWires(placedComponents);
  pushUndoSnapshot();
  autosave.scheduleSave(serializeLabState);
});
document.getElementById('deleteSelBtn').addEventListener('click', () => deleteComponent(selectedGroup));

document.getElementById('undoBtn').addEventListener('click', () => {
  if (undoStack.length <= 1) return;
  const cur = undoStack.pop();
  redoStack.push(cur);
  applyLabState(JSON.parse(undoStack[undoStack.length - 1]));
  autosave.scheduleSave(serializeLabState);
});
document.getElementById('redoBtn').addEventListener('click', () => {
  if (!redoStack.length) return;
  const next = redoStack.pop();
  undoStack.push(next);
  applyLabState(JSON.parse(next));
  autosave.scheduleSave(serializeLabState);
});

document.getElementById('zoomInBtn').addEventListener('click', () => {
  camera.position.lerp(controls.target, 0.2);
  controls.update();
});
document.getElementById('zoomOutBtn').addEventListener('click', () => {
  const dir = new THREE.Vector3().subVectors(camera.position, controls.target).multiplyScalar(1.22);
  camera.position.copy(controls.target).add(dir);
  controls.update();
});

document.getElementById('resetLabBtn').addEventListener('click', () => {
  if (!confirm('Reset the 3D workbench? Unsaved wire changes will be cleared.')) return;
  currentProjectId = null;
  if (currentExperiment) loadExperimentPreset(currentExperiment.id);
  else {
    clearSceneOnly();
    pushUndoSnapshot();
    autosave.scheduleSave(serializeLabState);
  }
});

/* ---------------- Wire List & Experiment Guidance UI ---------------- */
function renderWireList() {
  const listEl = document.getElementById('wireListEl');
  document.getElementById('wireCountText').textContent = wireSystem.wires.length;
  if (!wireSystem.wires.length) {
    listEl.innerHTML = `<span class="text-muted" style="font-size:0.74rem">No wires connected yet.</span>`;
    return;
  }
  listEl.innerHTML = wireSystem.wires.map((w) => `
    <div class="wire-chip">
      <span><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${w.color};margin-right:5px"></span>${escapeHtml(w.from)} → ${escapeHtml(w.to)}</span>
      <button type="button" data-del-wire="${escapeHtml(w.id)}" title="Delete wire">✕</button>
    </div>`).join('');
  listEl.querySelectorAll('[data-del-wire]').forEach((b) => {
    b.addEventListener('click', () => wireSystem.removeWire(b.dataset.delWire));
  });
}

function updateGuidanceUI() {
  const listEl = document.getElementById('guideStepsList');
  const pctEl = document.getElementById('guidePct');
  const barEl = document.getElementById('guideBar');
  const autoBtn = document.getElementById('autoWireBtn');

  if (!currentExperiment) {
    pctEl.textContent = 'FREE';
    barEl.style.width = '0%';
    autoBtn.classList.add('hidden');
    wireSystem.clearHighlights();
    listEl.innerHTML = `<p class="text-muted" style="font-size:0.75rem">Free Sandbox Mode. Choose one of the 20 experiments above for guided connections &amp; validated simulations.</p>`;
    return;
  }

  const prog = evaluateConnectionProgress(currentExperiment, wireSystem.serialize());
  pctEl.textContent = `${prog.percent}%`;
  barEl.style.width = `${prog.percent}%`;

  const req = currentExperiment.labPreset.requiredConnections;
  listEl.innerHTML = req.map(([a, b]) => {
    const done = wireSystem.hasConnection(a, b);
    const isNext = !done && prog.nextPair && prog.nextPair[0] === a && prog.nextPair[1] === b;
    return `<div class="guide-step ${done ? 'done' : isNext ? 'next' : ''}">
      <span>${done ? '✓' : isNext ? '→' : '○'}</span>
      <span class="mono">${escapeHtml(a)} ↔ ${escapeHtml(b)}</span>
    </div>`;
  }).join('');

  if (prog.nextPair) {
    wireSystem.highlightTerminals(prog.nextPair, placedComponents);
    autoBtn.classList.remove('hidden');
    autoBtn.textContent = `Connect Next (${prog.nextPair[0]} → ${prog.nextPair[1]})`;
  } else {
    wireSystem.clearHighlights();
    autoBtn.classList.add('hidden');
  }
}

document.getElementById('autoWireBtn').addEventListener('click', () => {
  if (!currentExperiment) return;
  const prog = evaluateConnectionProgress(currentExperiment, wireSystem.serialize());
  if (!prog.nextPair) return;
  const [a, b] = prog.nextPair;
  const color = a.includes('pos') || a.includes('vcc') ? '#ef4444' : b.includes('neg') || b.includes('gnd') ? '#3b82f6' : wireSystem.activeColor;
  wireSystem.addWire(a, b, color, placedComponents);
  showToast(`Connected ${a} → ${b}`, 'success', 1500);
});

/* ---------------- Experiment Selector ---------------- */
const expSelect = document.getElementById('labExpSelector');
EXPERIMENTS_DATA.forEach((exp) => {
  const opt = document.createElement('option');
  opt.value = exp.id;
  opt.textContent = `#${String(exp.number).padStart(2, '0')} ${exp.title}`;
  expSelect.appendChild(opt);
});

function loadExperimentPreset(expId, keepProjectId = false) {
  const exp = EXPERIMENTS_DATA.find((e) => e.id === expId);
  if (!exp) {
    currentExperiment = null;
    updateGuidanceUI();
    return;
  }
  if (!keepProjectId) currentProjectId = null;
  currentExperiment = exp;
  expSelect.value = exp.id;
  clearSceneOnly();
  (exp.labPreset.components || []).forEach((spec) => addComponentToScene(spec, false));
  pushUndoSnapshot();
  updateGuidanceUI();
  document.getElementById('simMessageBox').className = 'alert alert-info';
  document.getElementById('simMessageBox').textContent = `Loaded "${exp.title}". Connect the highlighted terminals to complete the circuit!`;
  if (currentUser?.uid) {
    logExperimentHistory(currentUser.uid, {
      experimentId: exp.id,
      experimentTitle: exp.title,
      action: 'opened_3d_lab',
      status: 'in-progress'
    }).catch(() => {});
  }
  autosave.scheduleSave(serializeLabState);
}

expSelect.addEventListener('change', (e) => {
  if (!e.target.value) {
    currentExperiment = null;
    updateGuidanceUI();
  } else {
    loadExperimentPreset(e.target.value);
  }
});

/* ---------------- Simulation Runner ---------------- */
function setSimVisuals(res, elapsed) {
  placedComponents.forEach((g) => {
    if (g.userData.type === 'led' && g.userData.ledMaterial) {
      const active = isSimulating && res?.valid && res.activeLedIds.includes(g.userData.componentId);
      const blinkOn = active && (!res.blinkHz || Math.sin(elapsed * Math.PI * 2 * res.blinkHz) >= 0);
      g.userData.ledMaterial.emissiveIntensity = blinkOn ? 2.6 : 0.16;
      g.userData.ledLight.intensity = blinkOn ? 2.4 : 0;
    }
    if (g.userData.type === 'motor' && g.userData.motorRotor) {
      const active = isSimulating && res?.valid && res.activeMotorIds.includes(g.userData.componentId);
      if (active) g.userData.motorRotor.rotation.x += 0.28;
    }
  });
}

function runSimulation() {
  const state = serializeLabState();
  const res = simulateCircuit({
    components: state.components,
    wires: state.wires,
    experiment: currentExperiment
  });
  simResult = res;

  const badge = document.getElementById('simStateBadge');
  const msgBox = document.getElementById('simMessageBox');
  document.getElementById('readVoltage').textContent = `${Number(res.readings.voltage || 0).toFixed(2)} V`;
  document.getElementById('readCurrent').textContent = `${Number(res.readings.currentMa || 0).toFixed(1)} mA`;
  document.getElementById('readResistance').textContent = `${res.readings.resistance || 0} Ω`;
  msgBox.textContent = res.message;

  if (!res.supported) {
    isSimulating = false;
    clearInterval(scopeTimer);
    setSimVisuals(null, 0);
    document.getElementById('runSimBtn').disabled = false;
    document.getElementById('stopSimBtn').disabled = true;
    badge.textContent = res.status;
    badge.className = 'badge badge-amber';
    msgBox.className = 'alert alert-warn';
    showToast(res.status, 'warn');
    return;
  }
  if (!res.valid) {
    isSimulating = false;
    clearInterval(scopeTimer);
    setSimVisuals(null, 0);
    document.getElementById('runSimBtn').disabled = false;
    document.getElementById('stopSimBtn').disabled = true;
    badge.textContent = res.status;
    badge.className = 'badge badge-rose';
    msgBox.className = 'alert alert-error';
    showToast(res.message, 'error', 3500);
    return;
  }

  isSimulating = true;
  simStartTime = performance.now() / 1000;
  badge.textContent = 'LIVE';
  badge.className = 'badge badge-emerald';
  msgBox.className = 'alert alert-success';
  document.getElementById('runSimBtn').disabled = true;
  document.getElementById('stopSimBtn').disabled = false;

  if (currentExperiment && currentUser?.uid) {
    markExperimentCompleted(currentUser.uid, currentExperiment.id, currentExperiment.title).catch(() => {});
  }

  clearInterval(scopeTimer);
  scopeTimer = setInterval(() => {
    if (!isSimulating || !simResult?.sampleAt || !scopeChart) return;
    const t = performance.now() / 1000 - simStartTime;
    const s = simResult.sampleAt(t);
    scopeDataVin.shift();
    scopeDataVin.push(s.vin);
    scopeDataVout.shift();
    scopeDataVout.push(s.vout);
    scopeChart.update('none');
  }, 65);
  showToast('Simulation running!', 'success', 2000);
}

function stopSimulation() {
  isSimulating = false;
  clearInterval(scopeTimer);
  setSimVisuals(null, 0);
  document.getElementById('simStateBadge').textContent = 'STOPPED';
  document.getElementById('simStateBadge').className = 'badge badge-cyan';
  document.getElementById('runSimBtn').disabled = false;
  document.getElementById('stopSimBtn').disabled = true;
}

document.getElementById('runSimBtn').addEventListener('click', runSimulation);
document.getElementById('stopSimBtn').addEventListener('click', stopSimulation);
document.getElementById('paletteSearch').addEventListener('input', (e) => renderPalette(e.target.value));
document.getElementById('labNotes').addEventListener('input', () => autosave.scheduleSave(serializeLabState));

/* ---------------- Save Project Modal ---------------- */
const saveModal = document.getElementById('saveModal');
document.getElementById('saveProjectBtn').addEventListener('click', () => {
  document.getElementById('saveProjName').value = currentExperiment
    ? `${currentExperiment.title} — Practice`
    : 'Custom 3D Circuit';
  document.getElementById('saveStorageNote').textContent = currentUser
    ? `Saving to your Firebase Cloud account (${currentUser.email}) AND local IndexedDB backup.`
    : 'Local Sandbox Mode: Saving to browser IndexedDB. Sign in with Firebase to sync projects across devices.';
  saveModal.classList.add('open');
});
const closeSaveModal = () => saveModal.classList.remove('open');
document.getElementById('closeSaveModal').addEventListener('click', closeSaveModal);
document.getElementById('cancelSaveModal').addEventListener('click', closeSaveModal);

document.getElementById('confirmSaveBtn').addEventListener('click', async () => {
  const name = document.getElementById('saveProjName').value.trim() || 'Untitled Circuit';
  const status = document.getElementById('saveProjStatus').value;
  const payload = {
    id: currentProjectId || undefined,
    name,
    type: '3d-lab',
    experimentId: currentExperiment?.id || null,
    experimentName: currentExperiment?.title || 'Custom Sandbox Circuit',
    status,
    ...serializeLabState(),
    simulationResult: simResult
      ? { status: simResult.status, readings: simResult.readings, message: simResult.message }
      : null
  };

  try {
    const localSaved = await saveLocalProject(payload);
    currentProjectId = localSaved.id;
    if (currentUser?.uid) {
      const cloudSaved = await saveProjectToCloud(currentUser.uid, { ...payload, id: currentProjectId });
      currentProjectId = cloudSaved.id;
      showToast('Project saved to Cloud & IndexedDB!', 'success');
    } else {
      showToast('Project saved locally in IndexedDB!', 'success');
    }
    await autosave.saveNow(serializeLabState());
    closeSaveModal();
  } catch (err) {
    showToast(err.message || 'Save failed', 'error');
  }
});

/* ---------------- Mobile Drawer Toggles ---------------- */
function checkMobileLabButtons() {
  const isMobile = window.innerWidth <= 900;
  document.getElementById('mobileLeftToggle').classList.toggle('hidden', !isMobile);
  document.getElementById('mobileRightToggle').classList.toggle('hidden', !isMobile);
}
window.addEventListener('resize', checkMobileLabButtons);
checkMobileLabButtons();
document.getElementById('mobileLeftToggle').addEventListener('click', () => {
  document.getElementById('leftPanel').classList.toggle('mobile-open');
  document.getElementById('rightPanel').classList.remove('mobile-open');
});
document.getElementById('mobileRightToggle').addEventListener('click', () => {
  document.getElementById('rightPanel').classList.toggle('mobile-open');
  document.getElementById('leftPanel').classList.remove('mobile-open');
});

/* ---------------- Keyboard Shortcuts ---------------- */
window.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
    e.preventDefault();
    document.getElementById('undoBtn').click();
  } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
    e.preventDefault();
    document.getElementById('redoBtn').click();
  } else if (e.key === 'Delete' && selectedGroup) {
    deleteComponent(selectedGroup);
  } else if (e.key === 'Escape') {
    wireSystem.cancelPreview();
    setMode('select');
  }
});

// Guarantee local IndexedDB autosave before tab close / refresh / tab switch
window.addEventListener('beforeunload', () => {
  saveLocalDraft(DRAFT_KEY, serializeLabState()).catch(() => {});
});
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') {
    autosave.saveNow(serializeLabState());
  }
});

/* ---------------- Render Loop ---------------- */
const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const elapsed = clock.getElapsedTime();
  controls.update();
  wireSystem.animateHighlights(elapsed);
  if (isSimulating && simResult) setSimVisuals(simResult, performance.now() / 1000 - simStartTime);
  renderer.render(scene, camera);
}
animate();

/* ---------------- Boot & Auth / Recovery ---------------- */
renderPalette();
const params = new URLSearchParams(window.location.search);

subscribeAuthState(async (user) => {
  currentUser = user;
  const authBtn = document.getElementById('labAuthBtn');
  if (user) {
    authBtn.textContent = 'Dashboard';
    authBtn.href = 'dashboard.html';
    autosave.setStatus('', 'Cloud autosave');
  } else {
    authBtn.textContent = 'Sign In';
    authBtn.href = 'login.html?redirect=practice-lab.html';
    autosave.setStatus('local', 'Local autosave');
  }

  // Load requested saved project
  const projectId = params.get('projectId');
  if (projectId) {
    const localList = await listLocalProjects();
    let proj = localList.find((p) => p.id === projectId);
    if (!proj && user?.uid) proj = await getProjectById(user.uid, projectId).catch(() => null);
    if (proj) {
      currentProjectId = proj.id;
      applyLabState(proj);
      pushUndoSnapshot();
      showToast(`Loaded project: ${proj.name}`, 'success');
      return;
    }
  }
});

(async () => {
  const expId = params.get('exp');
  const projectId = params.get('projectId');
  const forceRestore = params.get('restore') === '1';
  const draft = await loadLocalDraft(DRAFT_KEY);

  if (projectId) {
    // Wait for projectId restore in subscribeAuthState; load local project right away if present
    const localList = await listLocalProjects().catch(() => []);
    const localProj = localList.find((p) => p.id === projectId);
    if (localProj) {
      currentProjectId = localProj.id;
      applyLabState(localProj);
      pushUndoSnapshot();
      showToast(`Loaded project: ${localProj.name}`, 'success');
    }
    return;
  }

  if (expId) {
    loadExperimentPreset(expId);
  } else if (forceRestore && draft?.components?.length) {
    applyLabState(draft);
    pushUndoSnapshot();
    showToast('Restored your unfinished 3D lab draft!', 'success');
  } else {
    // Default friendly starter circuit (LED Blink preset) if workbench empty
    loadExperimentPreset('led-blink');
    if (draft?.components?.length && !forceRestore) {
      const pill = document.getElementById('hudRecoveryPill');
      pill.style.display = 'flex';
      document.getElementById('restoreDraftBtn').addEventListener('click', () => {
        applyLabState(draft);
        pushUndoSnapshot();
        pill.style.display = 'none';
        showToast('Draft recovered from IndexedDB!', 'success');
      });
      document.getElementById('dismissDraftBtn').addEventListener('click', () => {
        pill.style.display = 'none';
      });
    }
  }
})();
