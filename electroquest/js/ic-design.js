/**
 * ElectroQuest — Interactive IC Design & Virtual Silicon Fabrication Controller
 * Supports drag-move logic gates, real-time Boolean propagation, auto truth table,
 * IndexedDB autosave + Firestore cloud saving, and 7-stage fabrication + 3D chip viewer.
 */

import * as THREE from 'three';
import { subscribeAuthState, logoutUser } from './auth.js';
import { saveIcDesignToCloud, saveProjectToCloud, getProjectById } from './database.js';
import { createAutosaveController, loadLocalDraft, saveLocalProject, listLocalProjects } from './autosave.js';
import { renderSidebar, showToast, escapeHtml } from './app.js';

let currentUser = null;
let currentProjectId = null;
const DRAFT_KEY = 'active_ic_design';
const autosave = createAutosaveController({
  draftKey: DRAFT_KEY,
  getUser: () => currentUser,
  statusEl: document.getElementById('icSyncPill')
});

subscribeAuthState((user) => {
  currentUser = user;
  renderSidebar('ic', user, logoutUser);
});

/* ---------------- Logic Gate Simulation Engine ---------------- */
let nodes = []; // { id, type, label, x, y, value }
let wires = []; // { id, fromNode, toNode, toPin }
let pendingFromNode = null;
let dragNode = null;
let dragOffX = 0;
let dragOffY = 0;

const canvasEl = document.getElementById('icCanvas');
const wireSvg = document.getElementById('icWireSvg');

const GATE_INPUTS = {
  INPUT: 0, OUTPUT: 1, NOT: 1,
  AND: 2, OR: 2, NAND: 2, NOR: 2, XOR: 2, XNOR: 2
};

function evalGate(type, ins) {
  const a = ins[0] ? 1 : 0;
  const b = ins[1] ? 1 : 0;
  switch (type) {
    case 'OUTPUT': return a;
    case 'NOT': return a ? 0 : 1;
    case 'AND': return a & b;
    case 'OR': return a | b;
    case 'NAND': return (a & b) ? 0 : 1;
    case 'NOR': return (a | b) ? 0 : 1;
    case 'XOR': return a ^ b;
    case 'XNOR': return (a ^ b) ? 0 : 1;
    default: return 0;
  }
}

function evaluateCircuit(inputOverride = null) {
  const values = {};
  nodes.forEach((n) => {
    if (n.type === 'INPUT') {
      values[n.id] = inputOverride && n.id in inputOverride ? inputOverride[n.id] : (n.value ? 1 : 0);
    } else {
      values[n.id] = 0;
    }
  });
  // Iterate to propagate signals cleanly through DAG
  for (let pass = 0; pass < nodes.length + 2; pass++) {
    nodes.forEach((n) => {
      if (n.type === 'INPUT') return;
      const pinCount = GATE_INPUTS[n.type] || 0;
      const ins = [];
      for (let p = 0; p < pinCount; p++) {
        const w = wires.find((x) => x.toNode === n.id && x.toPin === p);
        ins.push(w ? (values[w.fromNode] || 0) : 0);
      }
      values[n.id] = evalGate(n.type, ins);
    });
  }
  return values;
}

function addNode(type, x, y, customLabel = null) {
  const count = nodes.filter((n) => n.type === type).length + 1;
  const label = customLabel || (type === 'INPUT' ? `IN${String.fromCharCode(64 + count)}` : type === 'OUTPUT' ? `OUT${count}` : `${type}`);
  const node = {
    id: `n_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
    type,
    label,
    x,
    y,
    value: 0
  };
  nodes.push(node);
  renderWorkspace();
  autosave.scheduleSave(() => ({ nodes, wires }));
  return node;
}

function renderWorkspace() {
  const values = evaluateCircuit();

  // Remove old node DOMs
  canvasEl.querySelectorAll('.ic-node').forEach((el) => el.remove());

  nodes.forEach((n) => {
    const val = values[n.id] || 0;
    const el = document.createElement('div');
    el.className = `ic-node ${val ? 'high' : ''}`;
    el.style.left = `${n.x}px`;
    el.style.top = `${n.y}px`;
    el.dataset.id = n.id;

    const pinCount = GATE_INPUTS[n.type] || 0;
    let html = `<button class="ic-node-del" title="Remove block">✕</button>
      <div class="ic-node-title">${escapeHtml(n.label)}</div>
      <div class="ic-node-sub">${n.type === 'OUTPUT' ? `STATE: ${val}` : n.type}</div>`;

    if (n.type === 'INPUT') {
      html += `<button type="button" class="ic-toggle ${n.value ? 'on' : ''}">${n.value ? 'HIGH (1)' : 'LOW (0)'}</button>`;
    }

    // Input pins on left
    for (let p = 0; p < pinCount; p++) {
      const topPct = pinCount === 1 ? 50 : (p === 0 ? 30 : 70);
      const w = wires.find((x) => x.toNode === n.id && x.toPin === p);
      const isHi = w && values[w.fromNode];
      html += `<div class="ic-pin ${isHi ? 'high' : ''}" data-role="in" data-pin="${p}" style="left:-7px;top:calc(${topPct}% - 6.5px)" title="Input ${p + 1}"></div>`;
    }
    // Output pin on right
    if (n.type !== 'OUTPUT') {
      const isPending = pendingFromNode === n.id;
      html += `<div class="ic-pin ${val ? 'high' : ''} ${isPending ? 'active' : ''}" data-role="out" style="right:-7px;top:calc(50% - 6.5px)" title="Output"></div>`;
    }
    el.innerHTML = html;

    // Delete node
    el.querySelector('.ic-node-del').addEventListener('click', (e) => {
      e.stopPropagation();
      nodes = nodes.filter((x) => x.id !== n.id);
      wires = wires.filter((w) => w.fromNode !== n.id && w.toNode !== n.id);
      if (pendingFromNode === n.id) pendingFromNode = null;
      renderWorkspace();
      autosave.scheduleSave(() => ({ nodes, wires }));
    });

    // Toggle input switch
    el.querySelector('.ic-toggle')?.addEventListener('click', (e) => {
      e.stopPropagation();
      n.value = n.value ? 0 : 1;
      renderWorkspace();
      autosave.scheduleSave(() => ({ nodes, wires }));
    });

    // Pin wiring
    el.querySelectorAll('.ic-pin').forEach((pinEl) => {
      pinEl.addEventListener('click', (e) => {
        e.stopPropagation();
        if (pinEl.dataset.role === 'out') {
          pendingFromNode = n.id;
          showToast(`Wire started from ${n.label}. Click an input pin!`, 'info', 1800);
          renderWorkspace();
        } else if (pendingFromNode && pendingFromNode !== n.id) {
          const pinIdx = Number(pinEl.dataset.pin);
          wires = wires.filter((w) => !(w.toNode === n.id && w.toPin === pinIdx));
          wires.push({ id: `iw_${Date.now()}`, fromNode: pendingFromNode, toNode: n.id, toPin: pinIdx });
          pendingFromNode = null;
          renderWorkspace();
          autosave.scheduleSave(() => ({ nodes, wires }));
        }
      });
    });

    // Drag move
    el.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button') || e.target.closest('.ic-pin')) return;
      const rect = el.getBoundingClientRect();
      dragNode = n;
      dragOffX = e.clientX - rect.left;
      dragOffY = e.clientY - rect.top;
    });

    canvasEl.appendChild(el);
  });

  drawWires(values);
  renderTruthTable();
}

function drawWires(values) {
  const cRect = canvasEl.getBoundingClientRect();
  wireSvg.setAttribute('viewBox', `0 0 ${Math.max(1, cRect.width)} ${Math.max(1, cRect.height)}`);
  let paths = '';
  wires.forEach((w) => {
    const fromEl = canvasEl.querySelector(`.ic-node[data-id="${w.fromNode}"] .ic-pin[data-role="out"]`);
    const toEl = canvasEl.querySelector(`.ic-node[data-id="${w.toNode}"] .ic-pin[data-pin="${w.toPin}"]`);
    if (!fromEl || !toEl) return;
    const fR = fromEl.getBoundingClientRect();
    const tR = toEl.getBoundingClientRect();
    const x1 = fR.left - cRect.left + fR.width / 2;
    const y1 = fR.top - cRect.top + fR.height / 2;
    const x2 = tR.left - cRect.left + tR.width / 2;
    const y2 = tR.top - cRect.top + tR.height / 2;
    const dx = Math.max(40, Math.abs(x2 - x1) * 0.5);
    const hi = values[w.fromNode];
    paths += `<path d="M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}" fill="none" stroke="${hi ? '#00e5ff' : '#475569'}" stroke-width="${hi ? 3 : 2}" stroke-linecap="round" />`;
  });
  wireSvg.innerHTML = paths;
}

window.addEventListener('pointermove', (e) => {
  if (!dragNode) return;
  const cRect = canvasEl.getBoundingClientRect();
  dragNode.x = Math.max(8, Math.min(cRect.width - 110, e.clientX - cRect.left - dragOffX));
  dragNode.y = Math.max(8, Math.min(cRect.height - 68, e.clientY - cRect.top - dragOffY));
  const el = canvasEl.querySelector(`.ic-node[data-id="${dragNode.id}"]`);
  if (el) {
    el.style.left = `${dragNode.x}px`;
    el.style.top = `${dragNode.y}px`;
  }
  drawWires(evaluateCircuit());
});
window.addEventListener('pointerup', () => {
  if (dragNode) {
    dragNode = null;
    autosave.scheduleSave(() => ({ nodes, wires }));
  }
});

function renderTruthTable() {
  const host = document.getElementById('truthTableHost');
  const inputs = nodes.filter((n) => n.type === 'INPUT');
  const outputs = nodes.filter((n) => n.type === 'OUTPUT');
  if (!inputs.length || !outputs.length) {
    host.innerHTML = 'Place at least one <strong>INPUT</strong> and one <strong>OUTPUT</strong> block and wire them to generate the Boolean truth table.';
    return;
  }
  if (inputs.length > 4) {
    host.innerHTML = 'Truth table limited to 4 inputs (16 rows) for readability.';
    return;
  }

  const rows = 1 << inputs.length;
  let html = `<div class="table-wrap"><table class="data-table"><thead><tr>`;
  inputs.forEach((i) => (html += `<th>${escapeHtml(i.label)}</th>`));
  outputs.forEach((o) => (html += `<th class="text-cyan">${escapeHtml(o.label)}</th>`));
  html += `</tr></thead><tbody>`;

  for (let r = 0; r < rows; r++) {
    const override = {};
    html += '<tr>';
    inputs.forEach((inp, idx) => {
      const bit = (r >> (inputs.length - 1 - idx)) & 1;
      override[inp.id] = bit;
      html += `<td class="bit-${bit}">${bit}</td>`;
    });
    const vals = evaluateCircuit(override);
    outputs.forEach((out) => {
      const bit = vals[out.id] ? 1 : 0;
      html += `<td class="bit-${bit}">${bit}</td>`;
    });
    html += '</tr>';
  }
  html += '</tbody></table></div>';
  host.innerHTML = html;
}

/* ---------------- Presets ---------------- */
function loadHalfAdderPreset() {
  nodes = [
    { id: 'inA', type: 'INPUT', label: 'A', x: 26, y: 90, value: 1 },
    { id: 'inB', type: 'INPUT', label: 'B', x: 26, y: 250, value: 1 },
    { id: 'gXor', type: 'XOR', label: 'XOR', x: 205, y: 95, value: 0 },
    { id: 'gAnd', type: 'AND', label: 'AND', x: 205, y: 255, value: 0 },
    { id: 'outS', type: 'OUTPUT', label: 'SUM', x: 385, y: 95, value: 0 },
    { id: 'outC', type: 'OUTPUT', label: 'CARRY', x: 385, y: 255, value: 0 }
  ];
  wires = [
    { id: 'w1', fromNode: 'inA', toNode: 'gXor', toPin: 0 },
    { id: 'w2', fromNode: 'inB', toNode: 'gXor', toPin: 1 },
    { id: 'w3', fromNode: 'inA', toNode: 'gAnd', toPin: 0 },
    { id: 'w4', fromNode: 'inB', toNode: 'gAnd', toPin: 1 },
    { id: 'w5', fromNode: 'gXor', toNode: 'outS', toPin: 0 },
    { id: 'w6', fromNode: 'gAnd', toNode: 'outC', toPin: 0 }
  ];
  renderWorkspace();
}

function loadNandPreset() {
  nodes = [
    { id: 'inA', type: 'INPUT', label: 'A', x: 36, y: 120, value: 0 },
    { id: 'inB', type: 'INPUT', label: 'B', x: 36, y: 260, value: 1 },
    { id: 'gNand', type: 'NAND', label: 'NAND', x: 215, y: 190, value: 0 },
    { id: 'outY', type: 'OUTPUT', label: 'Y', x: 390, y: 190, value: 0 }
  ];
  wires = [
    { id: 'w1', fromNode: 'inA', toNode: 'gNand', toPin: 0 },
    { id: 'w2', fromNode: 'inB', toNode: 'gNand', toPin: 1 },
    { id: 'w3', fromNode: 'gNand', toNode: 'outY', toPin: 0 }
  ];
  renderWorkspace();
}

document.querySelectorAll('[data-add]').forEach((btn) => {
  btn.addEventListener('click', () => {
    addNode(btn.dataset.add, 60 + Math.random() * 240, 60 + Math.random() * 280);
  });
});
document.getElementById('presetHalfAdderBtn').addEventListener('click', loadHalfAdderPreset);
document.getElementById('presetNandBtn').addEventListener('click', loadNandPreset);
document.getElementById('clearIcBtn').addEventListener('click', () => {
  nodes = []; wires = []; renderWorkspace();
  autosave.scheduleSave(() => ({ nodes, wires }));
});
document.getElementById('genTruthBtn').addEventListener('click', renderTruthTable);

document.getElementById('saveIcBtn').addEventListener('click', async () => {
  const name = prompt('Enter a name for your IC Design:', 'Custom Half Adder IC');
  if (!name) return;
  const designId = currentProjectId || `ic_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const design = { id: designId, name, gates: nodes, wires, packageType: 'DIP-14' };
  const projPayload = {
    id: designId,
    name,
    type: 'ic-design',
    experimentName: 'IC Design Studio',
    status: 'completed',
    icDesign: design
  };
  try {
    await saveLocalProject(projPayload);
    currentProjectId = designId;
    if (currentUser?.uid) {
      await saveIcDesignToCloud(currentUser.uid, design);
      await saveProjectToCloud(currentUser.uid, projPayload);
      showToast('IC Design saved to Cloud & IndexedDB!', 'success');
    } else {
      showToast('IC Design saved locally in IndexedDB!', 'success');
    }
    await autosave.saveNow({ nodes, wires });
  } catch (err) {
    showToast(err.message, 'error');
  }
});

/* ---------------- Tabs & 7-Stage Silicon Fabrication ---------------- */
document.querySelectorAll('.ic-tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.ic-tab-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    const isFab = btn.dataset.panel === 'fab';
    document.getElementById('panel-designer').classList.toggle('hidden', isFab);
    document.getElementById('panel-fab').classList.toggle('hidden', !isFab);
    if (isFab) renderFabStage(activeStage);
    else drawWires(evaluateCircuit());
  });
});

let activeStage = 0;
let chipRenderer = null;
let chipAnimId = null;

const FAB_STAGES = [
  {
    title: 'Stage 1: Digital Logic Design (RTL)',
    desc: 'Engineers describe the chip’s behavior using Boolean equations or Hardware Description Languages (Verilog / VHDL). Synthesis tools verify functional correctness via truth tables and simulation.',
    points: ['Boolean expression optimization', 'Functional verification against testbench', () => `Current design has ${nodes.length} placed logic block(s)`],
    render: () => `<svg viewBox="0 0 360 220" width="100%" style="max-width:420px"><rect x="20" y="20" width="320" height="180" rx="14" fill="#040d1d" stroke="#00e5ff" stroke-opacity="0.4"/><text x="180" y="65" fill="#00e5ff" font-family="monospace" font-size="15" text-anchor="middle">module half_adder(a,b,s,c);</text><text x="180" y="105" fill="#6ee7b7" font-family="monospace" font-size="14" text-anchor="middle">  assign s = a ^ b;</text><text x="180" y="135" fill="#fcd34d" font-family="monospace" font-size="14" text-anchor="middle">  assign c = a &amp; b;</text><text x="180" y="172" fill="#94a3b8" font-family="monospace" font-size="14" text-anchor="middle">endmodule</text></svg>`
  },
  {
    title: 'Stage 2: Gate-Level Circuit Netlist',
    desc: 'The RTL code is mapped onto standard logic cells (NAND, NOR, XOR, Flip-Flops) creating a structural netlist defining every transistor connection and timing path.',
    points: ['Standard-cell library mapping', 'Static timing & power estimation', 'Fan-out / propagation delay checks'],
    render: () => `<svg viewBox="0 0 360 220" width="100%" style="max-width:420px"><rect x="20" y="20" width="320" height="180" rx="14" fill="#040d1d" stroke="#3b82f6" stroke-opacity="0.5"/><line x1="60" y1="80" x2="135" y2="80" stroke="#00e5ff" stroke-width="2.5"/><line x1="60" y1="140" x2="135" y2="140" stroke="#00e5ff" stroke-width="2.5"/><rect x="135" y="60" width="90" height="44" rx="6" fill="#0f2547" stroke="#00e5ff"/><text x="180" y="86" fill="#fff" font-family="monospace" font-size="12" text-anchor="middle">XOR2_X1</text><rect x="135" y="122" width="90" height="44" rx="6" fill="#0f2547" stroke="#10b981"/><text x="180" y="148" fill="#fff" font-family="monospace" font-size="12" text-anchor="middle">AND2_X1</text><line x1="225" y1="82" x2="300" y2="82" stroke="#6ee7b7" stroke-width="2.5"/><line x1="225" y1="144" x2="300" y2="144" stroke="#fcd34d" stroke-width="2.5"/></svg>`
  },
  {
    title: 'Stage 3: CMOS Physical Layout (GDSII)',
    desc: 'Logic gates are converted into microscopic geometric polygons representing P-diffusion, N-diffusion, polysilicon gates, and copper interconnect routing.',
    points: ['Design Rule Checks (DRC) prevent shorts', 'Layout vs Schematic (LVS) verification', 'Exported as GDSII photomask data'],
    render: () => `<svg viewBox="0 0 360 220" width="100%" style="max-width:420px"><rect x="20" y="20" width="320" height="180" rx="12" fill="#050c19" stroke="#334155"/><rect x="46" y="42" width="268" height="60" rx="4" fill="rgba(16,185,129,0.2)" stroke="#10b981"/><rect x="46" y="118" width="268" height="60" rx="4" fill="rgba(245,158,11,0.18)" stroke="#f59e0b"/><rect x="108" y="34" width="16" height="152" fill="rgba(244,63,94,0.6)"/><rect x="198" y="34" width="16" height="152" fill="rgba(244,63,94,0.6)"/><rect x="60" y="64" width="240" height="14" fill="rgba(0,229,255,0.65)"/><rect x="60" y="142" width="240" height="14" fill="rgba(59,130,246,0.75)"/><text x="180" y="209" fill="#94a3b8" font-family="monospace" font-size="10" text-anchor="middle">N-Well · Active · Polysilicon · Metal 1</text></svg>`
  },
  {
    title: 'Stage 4: Virtual 300mm Silicon Wafer',
    desc: 'Ultra-pure monocrystalline silicon ingots are sliced and polished into mirror-smooth 300mm wafers capable of carrying hundreds of identical IC dies simultaneously.',
    points: ['99.9999999% (9N) electronic-grade silicon', 'Hundreds of dies fabricated per wafer', 'Orientation notch marks crystal axis'],
    render: () => {
      let dies = '';
      for (let y = -5; y <= 5; y++) {
        for (let x = -5; x <= 5; x++) {
          if (x * x + y * y <= 24) {
            dies += `<rect x="${170 + x * 16}" y="${102 + y * 16}" width="13" height="13" rx="1.5" fill="rgba(0,229,255,0.32)" stroke="#00e5ff" stroke-opacity="0.7" stroke-width="0.6"/>`;
          }
        }
      }
      return `<svg viewBox="0 0 360 220" width="100%" style="max-width:340px"><defs><radialGradient id="wg"><stop offset="0%" stop-color="#38bdf8" stop-opacity="0.35"/><stop offset="100%" stop-color="#0f172a"/></radialGradient></defs><circle cx="178" cy="110" r="98" fill="url(#wg)" stroke="#94a3b8" stroke-width="3"/>${dies}</svg>`;
    }
  },
  {
    title: 'Stage 5: Photolithography Exposure',
    desc: 'Deep-UV / EUV light shines through patterned chrome photomasks onto light-sensitive photoresist coating the wafer, optically etching nanoscale transistor patterns.',
    points: ['Photoresist spin coating & soft bake', 'Optical projection through quartz mask', 'Developing & plasma etching steps repeated 40+ times'],
    render: () => `<svg viewBox="0 0 360 220" width="100%" style="max-width:400px"><polygon points="100,26 260,26 218,120 142,120" fill="rgba(139,92,246,0.28)" stroke="#a78bfa"/><rect x="115" y="72" width="130" height="10" fill="#1e293b" stroke="#00e5ff"/><rect x="148" y="72" width="18" height="10" fill="#c4b5fd"/><rect x="194" y="72" width="18" height="10" fill="#c4b5fd"/><rect x="55" y="138" width="250" height="44" rx="5" fill="#1e293b" stroke="#64748b"/><rect x="55" y="128" width="250" height="10" fill="#00e5ff" fill-opacity="0.55"/><text x="180" y="18" fill="#c4b5fd" font-family="monospace" font-size="11" text-anchor="middle">UV / EUV Light Source</text><text x="180" y="206" fill="#94a3b8" font-family="monospace" font-size="10" text-anchor="middle">Mask → Photoresist → Silicon Wafer</text></svg>`
  },
  {
    title: 'Stage 6: Multi-Layer Stack Visualization',
    desc: 'Modern chips stack insulating oxides, transistor gates, tungsten vias, and copper metal routing layers. Toggle layers below to inspect the cross-section.',
    points: ['P-type substrate & N-well doping', 'Gate oxide & polysilicon control gate', 'Multiple copper Metal routing layers'],
    interactiveLayers: true
  },
  {
    title: 'Stage 7: Final 3D Packaged IC Chip',
    desc: 'Verified dies are diced from the wafer, wire-bonded onto a leadframe, and encapsulated inside an epoxy DIP/QFP package ready for PCB soldering.',
    points: ['Die attach & gold/copper wire bonding', 'Epoxy molding protects silicon die', 'Automated electrical final test (ATE)'],
    threeChip: true
  }
];

function renderLayerCrossSection(layers) {
  return `<svg viewBox="0 0 360 220" width="100%" style="max-width:440px">
    ${layers.passivation ? '<rect x="30" y="26" width="300" height="20" rx="4" fill="rgba(148,163,184,0.35)" stroke="#cbd5e1"/><text x="180" y="40" fill="#f1f5f9" font-size="9" font-family="monospace" text-anchor="middle">Passivation (Si3N4)</text>' : ''}
    ${layers.metal2 ? '<rect x="56" y="54" width="248" height="22" rx="3" fill="rgba(0,229,255,0.45)" stroke="#00e5ff"/><text x="180" y="69" fill="#041020" font-weight="bold" font-size="9" font-family="monospace" text-anchor="middle">Metal 2 (Global Copper)</text>' : ''}
    ${layers.metal1 ? '<rect x="44" y="88" width="110" height="22" rx="3" fill="rgba(59,130,246,0.55)" stroke="#60a5fa"/><rect x="206" y="88" width="110" height="22" rx="3" fill="rgba(59,130,246,0.55)" stroke="#60a5fa"/><text x="180" y="103" fill="#93c5fd" font-size="9" font-family="monospace" text-anchor="middle">Metal 1</text>' : ''}
    ${layers.poly ? '<rect x="148" y="120" width="64" height="18" rx="2" fill="rgba(244,63,94,0.65)" stroke="#fb7185"/><text x="180" y="133" fill="#fff" font-size="8.5" font-family="monospace" text-anchor="middle">Poly Gate</text>' : ''}
    ${layers.nwell ? '<rect x="196" y="144" width="114" height="30" rx="6" fill="rgba(16,185,129,0.45)" stroke="#10b981"/><text x="253" y="162" fill="#d1fae5" font-size="9" font-family="monospace" text-anchor="middle">N-Well</text>' : ''}
    ${layers.substrate ? '<rect x="30" y="144" width="300" height="58" rx="5" fill="rgba(71,85,105,0.35)" stroke="#64748b"/><text x="112" y="182" fill="#cbd5e1" font-size="10" font-family="monospace" text-anchor="middle">P-Type Silicon Substrate</text>' : ''}
  </svg>`;
}

const layerState = { substrate: true, nwell: true, poly: true, metal1: true, metal2: true, passivation: true };

function mount3DChip() {
  if (chipAnimId) cancelAnimationFrame(chipAnimId);
  const host = document.getElementById('chip3dWrap');
  if (!host) return;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(host.clientWidth || 460, 320);
  host.innerHTML = '';
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, (host.clientWidth || 460) / 320, 0.1, 50);
  camera.position.set(3.2, 2.7, 3.8);
  camera.lookAt(0, 0, 0);

  scene.add(new THREE.HemisphereLight(0xdbeafe, 0x0f172a, 1.1));
  const dir = new THREE.DirectionalLight(0x00e5ff, 1.3);
  dir.position.set(4, 6, 4);
  scene.add(dir);

  const chip = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 0.44, 1.6),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.32, metalness: 0.25 })
  );
  chip.add(body);
  // Exposed glowing silicon die window
  const die = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 0.08, 0.8),
    new THREE.MeshStandardMaterial({ color: 0x00e5ff, emissive: 0x00e5ff, emissiveIntensity: 0.45, metalness: 0.8, roughness: 0.18 })
  );
  die.position.y = 0.23;
  chip.add(die);

  const pinMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.9, roughness: 0.2 });
  for (let i = -3; i <= 3; i++) {
    [-0.92, 0.92].forEach((z) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.38, 0.14), pinMat);
      leg.position.set(i * 0.35, -0.18, z);
      chip.add(leg);
    });
  }
  scene.add(chip);
  chipRenderer = renderer;

  const spin = () => {
    chipAnimId = requestAnimationFrame(spin);
    chip.rotation.y += 0.008;
    renderer.render(scene, camera);
  };
  spin();
}

function renderFabStage(idx) {
  activeStage = idx;
  document.querySelectorAll('.fab-step-btn').forEach((b, i) => b.classList.toggle('active', i === idx));
  const stage = FAB_STAGES[idx];
  const vis = document.getElementById('fabVisualHost');
  const info = document.getElementById('fabInfoHost');

  if (stage.interactiveLayers) {
    const draw = () => {
      vis.innerHTML = renderLayerCrossSection(layerState) + `
        <div class="layer-toggles">
          ${[
            ['passivation', 'Passivation', '#cbd5e1'],
            ['metal2', 'Metal 2', '#00e5ff'],
            ['metal1', 'Metal 1', '#3b82f6'],
            ['poly', 'Polysilicon', '#f43f5e'],
            ['nwell', 'N-Well', '#10b981'],
            ['substrate', 'Substrate', '#64748b']
          ].map(([k, lbl, col]) => `
            <button type="button" class="layer-chip" data-layer="${k}" style="opacity:${layerState[k] ? 1 : 0.4}">
              <span class="layer-swatch" style="background:${col}"></span>${lbl}
            </button>`).join('')}
        </div>`;
      vis.querySelectorAll('[data-layer]').forEach((btn) => {
        btn.addEventListener('click', () => {
          layerState[btn.dataset.layer] = !layerState[btn.dataset.layer];
          draw();
        });
      });
    };
    draw();
  } else if (stage.threeChip) {
    vis.innerHTML = `<div id="chip3dWrap"></div><span class="text-muted" style="font-size:0.76rem;margin-top:10px">Interactive Three.js DIP-14 package with glowing silicon die</span>`;
    setTimeout(mount3DChip, 30);
  } else {
    vis.innerHTML = stage.render();
  }

  info.innerHTML = `
    <span class="badge badge-cyan" style="margin-bottom:10px">Step ${idx + 1} of 7</span>
    <h3 style="margin-bottom:12px">${escapeHtml(stage.title)}</h3>
    <p class="text-muted" style="font-size:0.9rem;margin-bottom:18px">${escapeHtml(stage.desc)}</p>
    <ul class="clean-list" style="margin-bottom:22px">
      ${stage.points.map((p) => `<li>${escapeHtml(typeof p === 'function' ? p() : p)}</li>`).join('')}
    </ul>
    <div style="display:flex;justify-content:space-between;gap:10px">
      <button class="btn btn-secondary btn-sm" ${idx === 0 ? 'disabled' : ''} id="fabPrevBtn">← Previous</button>
      <button class="btn btn-primary btn-sm" ${idx === FAB_STAGES.length - 1 ? 'disabled' : ''} id="fabNextBtn">Next Stage →</button>
    </div>`;

  info.querySelector('#fabPrevBtn')?.addEventListener('click', () => renderFabStage(idx - 1));
  info.querySelector('#fabNextBtn')?.addEventListener('click', () => renderFabStage(idx + 1));
}

document.querySelectorAll('.fab-step-btn').forEach((btn) => {
  btn.addEventListener('click', () => renderFabStage(Number(btn.dataset.stage)));
});

window.addEventListener('resize', () => {
  drawWires(evaluateCircuit());
  if (chipRenderer) {
    const host = document.getElementById('chip3dWrap');
    if (host && host.clientWidth > 0) chipRenderer.setSize(host.clientWidth, 320);
  }
});

window.addEventListener('beforeunload', () => {
  autosave.saveNow({ nodes, wires });
});

/* ---------------- Boot, Saved Project Load & Draft Recovery ---------------- */
const icParams = new URLSearchParams(window.location.search);

function applySavedIcProject(proj) {
  const design = proj?.icDesign;
  if (!design?.gates?.length) return false;
  currentProjectId = proj.id;
  nodes = design.gates;
  wires = design.wires || [];
  renderWorkspace();
  showToast(`Loaded IC design: ${proj.name}`, 'success');
  return true;
}

subscribeAuthState(async (user) => {
  const pid = icParams.get('projectId');
  if (!pid || currentProjectId === pid || !user?.uid) return;
  const cloudProj = await getProjectById(user.uid, pid).catch(() => null);
  if (cloudProj) applySavedIcProject(cloudProj);
});

(async () => {
  const pid = icParams.get('projectId');
  if (pid) {
    const localList = await listLocalProjects().catch(() => []);
    const found = localList.find((p) => p.id === pid);
    if (found && applySavedIcProject(found)) return;
  }
  const draft = await loadLocalDraft(DRAFT_KEY);
  if (draft?.nodes?.length) {
    nodes = draft.nodes;
    wires = draft.wires || [];
    renderWorkspace();
  } else {
    loadHalfAdderPreset();
  }
})();
