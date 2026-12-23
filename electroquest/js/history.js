/**
 * ElectroQuest — Experiment History Controller
 */

import { requireAuth, logoutUser } from './auth.js';
import { listUserHistory, deleteHistoryEntry } from './database.js';
import { renderSidebar, hidePageLoader, escapeHtml, formatDateTime, showToast } from './app.js';

let currentUser = null;
let historyItems = [];
let chart = null;

async function refresh() {
  historyItems = await listUserHistory(currentUser.uid, 120).catch(() => []);
  render();
  renderChart();
}

function render() {
  const f = document.getElementById('histFilter').value;
  const rows = historyItems.filter((h) => f === 'All' || h.status === f);
  const tbody = document.getElementById('histTableBody');
  const empty = document.getElementById('histEmpty');

  if (!rows.length) {
    tbody.innerHTML = '';
    empty.classList.remove('hidden');
    return;
  }
  empty.classList.add('hidden');
  tbody.innerHTML = rows.map((h) => `
    <tr>
      <td><strong>${escapeHtml(h.experimentTitle)}</strong></td>
      <td class="mono text-muted" style="font-size:0.78rem">${escapeHtml(h.action)}</td>
      <td><span class="badge ${h.status === 'completed' ? 'badge-emerald' : 'badge-cyan'}">${escapeHtml(h.status)}</span></td>
      <td class="text-muted" style="font-size:0.8rem">${formatDateTime(h.timestamp)}</td>
      <td style="text-align:right">
        <button class="btn btn-ghost btn-sm" data-del="${escapeHtml(h.id)}" style="color:#fda4af">✕</button>
      </td>
    </tr>`).join('');

  tbody.querySelectorAll('[data-del]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      await deleteHistoryEntry(currentUser.uid, btn.dataset.del).catch(() => {});
      showToast('History entry removed', 'info');
      refresh();
    });
  });
}

function renderChart() {
  const completed = historyItems.filter((h) => h.status === 'completed').length;
  const opened = historyItems.filter((h) => h.status !== 'completed').length;
  const ctx = document.getElementById('histChart');
  if (!ctx || !window.Chart) return;
  if (chart) chart.destroy();
  chart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['Completed Runs', 'Viewed / In-Progress'],
      datasets: [{
        label: 'Entries',
        data: [completed, opened],
        backgroundColor: ['#10b981', '#00e5ff'],
        borderRadius: 8
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { ticks: { color: '#94a3b8' }, grid: { display: false } },
        y: { beginAtZero: true, ticks: { color: '#64748b', stepSize: 1 }, grid: { color: 'rgba(56,189,248,0.08)' } }
      }
    }
  });
}

document.getElementById('histFilter').addEventListener('change', render);

(async () => {
  currentUser = await requireAuth();
  if (!currentUser) return;
  renderSidebar('history', currentUser, logoutUser);
  await refresh();
  hidePageLoader();
})();
