/**
 * ElectroQuest — Practical Experiments Library Controller
 */

import { subscribeAuthState, logoutUser } from './auth.js';
import { getUserProfile, logExperimentHistory } from './database.js';
import { EXPERIMENT_CATEGORIES, EXPERIMENTS_DATA } from './data/experiments-data.js';
import { renderSidebar, escapeHtml } from './app.js';

let currentUser = null;
let completedIds = new Set();
let activeCat = 'All';
let activeDiff = 'All';
let query = '';
let waveformChart = null;

subscribeAuthState(async (user) => {
  currentUser = user;
  renderSidebar('experiments', user, logoutUser);
  if (user?.uid) {
    const profile = await getUserProfile(user.uid).catch(() => null);
    completedIds = new Set(profile?.completedExperiments || []);
    renderCards();
  }
});

const chipsEl = document.getElementById('expCategoryChips');
const gridEl = document.getElementById('experimentsGrid');
const modalEl = document.getElementById('expDetailModal');

function renderChips() {
  chipsEl.innerHTML = EXPERIMENT_CATEGORIES.map((cat) =>
    `<button type="button" class="chip ${cat === activeCat ? 'active' : ''}" data-cat="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`
  ).join('');
  chipsEl.querySelectorAll('.chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCat = btn.dataset.cat;
      renderChips();
      renderCards();
    });
  });
}

function renderCards() {
  const q = query.trim().toLowerCase();
  const list = EXPERIMENTS_DATA.filter((e) => {
    if (activeCat !== 'All' && e.category !== activeCat) return false;
    if (activeDiff !== 'All' && e.difficulty !== activeDiff) return false;
    if (!q) return true;
    return (
      e.title.toLowerCase().includes(q) ||
      e.aim.toLowerCase().includes(q) ||
      e.category.toLowerCase().includes(q) ||
      e.requiredComponents.some((r) => r.toLowerCase().includes(q))
    );
  });

  document.getElementById('expCountBadge').textContent = `${list.length} Lab${list.length === 1 ? '' : 's'}`;

  if (!list.length) {
    gridEl.innerHTML = `<div class="empty-state" style="grid-column:1/-1"><h4>No experiments found</h4><p>Try adjusting your search or filter.</p></div>`;
    return;
  }

  gridEl.innerHTML = list.map((exp) => {
    const done = completedIds.has(exp.id);
    return `
      <article class="glass-card exp-card interactive">
        <div class="exp-thumb">
          <img src="${escapeHtml(exp.thumbnail)}" alt="${escapeHtml(exp.title)}" loading="lazy" />
          <span class="exp-num-pill">EXP #${String(exp.number).padStart(2, '0')}</span>
          ${done ? '<span class="badge badge-emerald exp-completed-pill">Completed ✓</span>' : ''}
        </div>
        <div class="exp-body">
          <div class="exp-meta-row">
            <span class="badge ${exp.difficulty === 'Beginner' ? 'badge-cyan' : 'badge-amber'}">${escapeHtml(exp.difficulty)}</span>
            <span>${escapeHtml(exp.duration)}</span>
          </div>
          <h3>${escapeHtml(exp.title)}</h3>
          <p>${escapeHtml(exp.aim)}</p>
          <div class="exp-actions">
            <button type="button" class="btn btn-secondary btn-sm" data-open="${escapeHtml(exp.id)}">View Manual</button>
            <a href="practice-lab.html?exp=${encodeURIComponent(exp.id)}" class="btn btn-primary btn-sm">Practice</a>
          </div>
        </div>
      </article>`;
  }).join('');

  gridEl.querySelectorAll('[data-open]').forEach((btn) => {
    btn.addEventListener('click', () => openExperiment(btn.dataset.open));
  });
}

function buildWaveformSeries(type) {
  const N = 64;
  const labels = Array.from({ length: N }, (_, i) => i);
  let vin = [];
  let vout = [];
  let xLabel = 'Time (ms)';

  switch (type) {
    case 'half_wave':
      vin = labels.map((i) => +(12 * Math.sin((i / N) * Math.PI * 4)).toFixed(2));
      vout = vin.map((v) => +(v > 0.7 ? v - 0.7 : 0).toFixed(2));
      break;
    case 'full_wave':
      vin = labels.map((i) => +(12 * Math.sin((i / N) * Math.PI * 4)).toFixed(2));
      vout = vin.map((v) => +Math.max(0, Math.abs(v) - 0.7).toFixed(2));
      break;
    case 'bridge':
      vin = labels.map((i) => +(12 * Math.sin((i / N) * Math.PI * 4)).toFixed(2));
      vout = vin.map((v) => +Math.max(0, Math.abs(v) - 1.4).toFixed(2));
      break;
    case 'regulated_psu':
      vin = labels.map((i) => +(10 + 1.4 * Math.abs(Math.sin((i / N) * Math.PI * 4))).toFixed(2));
      vout = labels.map(() => 5.0);
      break;
    case 'timer_555':
    case 'led_blink':
      vin = labels.map((i) => +(2.5 + 1.6 * Math.sin((i / N) * Math.PI * 6)).toFixed(2));
      vout = labels.map((i) => (Math.floor(i / 8) % 2 === 0 ? 5.0 : 0.0));
      break;
    case 'logic_square':
      vin = labels.map((i) => (Math.floor(i / 8) % 2 === 0 ? 0 : 5));
      vout = labels.map((i) => (Math.floor(i / 16) % 2 === 1 && Math.floor(i / 8) % 2 === 1 ? 5 : 0));
      break;
    case 'ce_amp':
    case 'opamp_inv':
      vin = labels.map((i) => +(0.6 * Math.sin((i / N) * Math.PI * 4)).toFixed(2));
      vout = vin.map((v) => +(-8 * v).toFixed(2));
      break;
    case 'cb_amp':
    case 'opamp_non_inv':
      vin = labels.map((i) => +(0.5 * Math.sin((i / N) * Math.PI * 4)).toFixed(2));
      vout = vin.map((v) => +(9 * v).toFixed(2));
      break;
    case 'cc_amp':
      vin = labels.map((i) => +(3.0 * Math.sin((i / N) * Math.PI * 4)).toFixed(2));
      vout = vin.map((v) => +(0.96 * v).toFixed(2));
      break;
    case 'schmitt':
      vin = labels.map((i) => +(8 * Math.sin((i / N) * Math.PI * 4)).toFixed(2));
      vout = vin.map((v) => (v > 2 ? -10 : v < -2 ? 10 : 0));
      break;
    case 'zener_iv':
      xLabel = 'Reverse Voltage (V)';
      vin = labels.map((i) => +((i / N) * 12).toFixed(1));
      vout = vin.map((v) => +(v < 5.1 ? 0.02 : (v - 5.1) * 4.5).toFixed(2));
      break;
    case 'transistor_sw':
      vin = labels.map((i) => (Math.floor(i / 10) % 2 === 0 ? 5.0 : 0.0));
      vout = labels.map((i) => (Math.floor(i / 10) % 2 === 0 ? 0.2 : 9.0));
      break;
    case 'pn_iv':
      xLabel = 'Forward Voltage (V)';
      vin = labels.map((i) => +((i / N) * 1.0).toFixed(2));
      vout = vin.map((v) => +(v < 0.5 ? 0.05 : Math.min(25, Math.exp((v - 0.5) * 12))).toFixed(2));
      break;
    default:
      vin = labels.map((i) => (Math.floor(i / 10) % 2 === 0 ? 5 : 0));
      vout = labels.map((i) => (Math.floor(i / 10) % 2 === 0 ? 4.8 : 0.2));
  }
  return { labels, vin, vout, xLabel };
}

function openExperiment(id) {
  const exp = EXPERIMENTS_DATA.find((e) => e.id === id);
  if (!exp) return;

  if (currentUser?.uid) {
    logExperimentHistory(currentUser.uid, {
      experimentId: exp.id,
      experimentTitle: exp.title,
      action: 'viewed_manual',
      status: completedIds.has(exp.id) ? 'completed' : 'in-progress'
    }).catch(() => {});
  }

  document.getElementById('expMdBadge').textContent = `EXP #${String(exp.number).padStart(2, '0')} · ${exp.category} · ${exp.difficulty}`;
  document.getElementById('expMdTitle').textContent = exp.title;
  document.getElementById('practiceLaunchBtn').href = `practice-lab.html?exp=${encodeURIComponent(exp.id)}`;

  document.getElementById('expModalBody').innerHTML = `
    <div class="detail-section" style="margin-top:0">
      <h4>Aim</h4>
      <p style="font-size:0.93rem;color:var(--text-primary)">${escapeHtml(exp.aim)}</p>
    </div>

    <div class="detail-section">
      <h4>Required Components</h4>
      <div style="display:flex;flex-wrap:wrap;gap:8px">
        ${exp.requiredComponents.map((c) => `<span class="badge badge-blue" style="text-transform:none;font-weight:500">${escapeHtml(c)}</span>`).join('')}
      </div>
    </div>

    <div class="detail-section">
      <h4>Circuit Schematic Diagram</h4>
      <div class="svg-box">${exp.circuitSvg}</div>
    </div>

    <div class="detail-section">
      <h4>Theory</h4>
      <p style="font-size:0.9rem;color:var(--text-secondary)">${escapeHtml(exp.theory)}</p>
    </div>

    <div class="detail-section">
      <h4>Pin Connections</h4>
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>From Terminal</th><th>To Terminal</th><th>Purpose</th></tr></thead>
          <tbody>
            ${exp.pinConnections.map((p) => `<tr><td><span class="wire-dot" style="background:${p.color}"></span>${escapeHtml(p.from)}</td><td class="text-cyan">${escapeHtml(p.to)}</td><td class="text-muted">${escapeHtml(p.note)}</td></tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>

    <div class="detail-section">
      <h4>Step-by-Step Procedure</h4>
      <ol class="exp-procedure">
        ${exp.procedure.map((step) => `<li>${escapeHtml(step)}</li>`).join('')}
      </ol>
    </div>

    <div class="detail-section">
      <h4>Expected Output Waveform / Characteristic Curve</h4>
      <div class="waveform-box"><canvas id="expWaveCanvas"></canvas></div>
      <p class="text-muted" style="font-size:0.86rem;margin-top:8px">${escapeHtml(exp.expectedOutput)}</p>
    </div>

    <div class="detail-section">
      <h4>Observation Table</h4>
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr>${exp.observationTable.headers.map((h) => `<th>${escapeHtml(h)}</th>`).join('')}</tr></thead>
          <tbody>
            ${exp.observationTable.rows.map((r) => `<tr>${r.map((cell) => `<td class="mono">${escapeHtml(cell)}</td>`).join('')}</tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>

    <div class="detail-section">
      <h4>Sample Calculations</h4>
      <div class="alert alert-info mono" style="font-size:0.82rem">${escapeHtml(exp.calculations)}</div>
    </div>

    <div class="detail-section">
      <h4>Result</h4>
      <p style="font-size:0.9rem;color:#a7f3d0">${escapeHtml(exp.result)}</p>
    </div>

    <div class="detail-section bullet-cols">
      <div>
        <h4 style="color:var(--blue)">Applications</h4>
        <ul class="clean-list">${exp.applications.map((a) => `<li>${escapeHtml(a)}</li>`).join('')}</ul>
      </div>
      <div>
        <h4 style="color:var(--amber)">Precautions</h4>
        <ul class="clean-list warn">${exp.precautions.map((a) => `<li>${escapeHtml(a)}</li>`).join('')}</ul>
      </div>
    </div>
  `;

  modalEl.classList.add('open');

  // Render Chart.js expected waveform
  setTimeout(() => {
    if (waveformChart) {
      waveformChart.destroy();
      waveformChart = null;
    }
    const canvas = document.getElementById('expWaveCanvas');
    if (!canvas || !window.Chart) return;
    const { labels, vin, vout, xLabel } = buildWaveformSeries(exp.waveformType);
    const isIV = exp.waveformType === 'zener_iv' || exp.waveformType === 'pn_iv';
    waveformChart = new Chart(canvas, {
      type: 'line',
      data: {
        labels: isIV ? vin : labels,
        datasets: isIV
          ? [{
              label: 'Current I (mA)',
              data: vout,
              borderColor: '#00e5ff',
              backgroundColor: 'rgba(0, 229, 255, 0.14)',
              fill: true,
              tension: 0.3,
              pointRadius: 0,
              borderWidth: 2.2
            }]
          : [
              { label: 'Input (Vin)', data: vin, borderColor: '#f59e0b', borderDash: [4, 4], tension: 0.25, pointRadius: 0, borderWidth: 1.8 },
              { label: 'Output (Vout)', data: vout, borderColor: '#00e5ff', backgroundColor: 'rgba(0, 229, 255, 0.12)', fill: true, tension: 0.18, pointRadius: 0, borderWidth: 2.3 }
            ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 400 },
        scales: {
          x: { title: { display: true, text: xLabel, color: '#64748b' }, ticks: { color: '#64748b', maxTicksLimit: 8 }, grid: { color: 'rgba(56,189,248,0.08)' } },
          y: { ticks: { color: '#64748b' }, grid: { color: 'rgba(56,189,248,0.08)' } }
        },
        plugins: {
          legend: { labels: { color: '#cbd5e1', font: { size: 11 } } }
        }
      }
    });
  }, 60);
}

const closeModal = () => modalEl.classList.remove('open');
document.getElementById('closeExpModal').addEventListener('click', closeModal);
document.getElementById('closeExpModalFooter').addEventListener('click', closeModal);
modalEl.addEventListener('click', (e) => { if (e.target === modalEl) closeModal(); });

document.getElementById('expSearch').addEventListener('input', (e) => { query = e.target.value; renderCards(); });
document.getElementById('expDifficulty').addEventListener('change', (e) => { activeDiff = e.target.value; renderCards(); });

renderChips();
renderCards();

const params = new URLSearchParams(window.location.search);
if (params.get('id')) openExperiment(params.get('id'));
