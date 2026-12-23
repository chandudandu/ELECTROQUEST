/**
 * ElectroQuest — My Projects Page Controller
 * Merges cloud Firestore projects + IndexedDB local backups with Export/Import.
 */

import { requireAuth, logoutUser } from './auth.js';
import { listUserProjects, deleteProjectFromCloud, saveProjectToCloud } from './database.js';
import { listLocalProjects, deleteLocalProject, saveLocalProject, loadLocalDraft } from './autosave.js';
import { renderSidebar, hidePageLoader, escapeHtml, formatDateTime, downloadJson, showToast } from './app.js';

let currentUser = null;
let allProjects = [];

async function refreshProjects() {
  const [cloud, local, draft] = await Promise.all([
    listUserProjects(currentUser.uid).catch(() => []),
    listLocalProjects().catch(() => []),
    loadLocalDraft('active_3d_lab').catch(() => null)
  ]);

  if (draft?.components?.length) {
    const b = document.getElementById('draftBanner');
    b.classList.remove('hidden');
    document.getElementById('draftBannerText').innerHTML = `<strong>Unfinished 3D Lab Draft Recovered:</strong> ${draft.components.length} components &bull; ${(draft.wires || []).length} wires (autosaved ${formatDateTime(draft.updatedAt)})`;
  }

  const map = new Map();
  local.forEach((p) => map.set(p.id, { ...p, storageLabel: 'Local (IDB)' }));
  cloud.forEach((p) => map.set(p.id, { ...p, storageLabel: map.has(p.id) ? 'Cloud + Local' : 'Cloud (Firestore)' }));
  allProjects = Array.from(map.values()).sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0));
  renderTable();
}

function renderTable() {
  const q = document.getElementById('projSearch').value.trim().toLowerCase();
  const statusF = document.getElementById('projFilterStatus').value;

  const filtered = allProjects.filter((p) => {
    if (statusF !== 'All' && p.status !== statusF) return false;
    if (!q) return true;
    return (p.name || '').toLowerCase().includes(q) || (p.experimentName || '').toLowerCase().includes(q);
  });

  const tbody = document.getElementById('projectsTableBody');
  const empty = document.getElementById('projectsEmpty');

  if (!filtered.length) {
    tbody.innerHTML = '';
    empty.classList.remove('hidden');
    return;
  }
  empty.classList.add('hidden');

  tbody.innerHTML = filtered.map((p) => {
    const contUrl = p.type === 'ic-design'
      ? `ic-design.html?projectId=${encodeURIComponent(p.id)}`
      : `practice-lab.html?projectId=${encodeURIComponent(p.id)}`;
    return `
      <tr>
        <td><strong>${escapeHtml(p.name)}</strong></td>
        <td class="text-muted">${escapeHtml(p.experimentName || p.type || 'Circuit')}</td>
        <td><span class="badge ${p.status === 'completed' ? 'badge-emerald' : 'badge-amber'}">${escapeHtml(p.status || 'in-progress')}</span></td>
        <td><span class="mono" style="font-size:0.75rem;color:var(--cyan)">${escapeHtml(p.storageLabel)}</span></td>
        <td class="text-muted" style="font-size:0.82rem">${formatDateTime(p.updatedAt)}</td>
        <td style="text-align:right;white-space:nowrap">
          <a href="${contUrl}" class="btn btn-primary btn-sm" style="padding:5px 10px;font-size:0.75rem">Continue</a>
          <button type="button" class="btn btn-secondary btn-sm" data-export="${escapeHtml(p.id)}" style="padding:5px 10px;font-size:0.75rem">Export</button>
          <button type="button" class="btn btn-danger btn-sm" data-del="${escapeHtml(p.id)}" style="padding:5px 10px;font-size:0.75rem">Delete</button>
        </td>
      </tr>`;
  }).join('');

  tbody.querySelectorAll('[data-export]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const proj = allProjects.find((x) => x.id === btn.dataset.export);
      if (proj) {
        downloadJson(`${(proj.name || 'electroquest-project').replace(/[^a-z0-9-_]/gi, '_')}.json`, proj);
        showToast('Project exported as JSON!', 'success');
      }
    });
  });

  tbody.querySelectorAll('[data-del]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.dataset.del;
      if (!confirm('Delete this saved project?')) return;
      await deleteLocalProject(id).catch(() => {});
      await deleteProjectFromCloud(currentUser.uid, id).catch(() => {});
      showToast('Project deleted', 'info');
      refreshProjects();
    });
  });
}

document.getElementById('projSearch').addEventListener('input', renderTable);
document.getElementById('projFilterStatus').addEventListener('change', renderTable);

document.getElementById('importProjInput').addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    const parsed = JSON.parse(await file.text());
    const clean = {
      ...parsed,
      id: `imp_${Date.now()}`,
      name: parsed.name || file.name.replace('.json', '')
    };
    await saveLocalProject(clean);
    await saveProjectToCloud(currentUser.uid, clean);
    showToast('Project imported successfully!', 'success');
    refreshProjects();
  } catch {
    showToast('Invalid ElectroQuest JSON project file.', 'error');
  }
});

(async () => {
  currentUser = await requireAuth();
  if (!currentUser) return;
  renderSidebar('projects', currentUser, logoutUser);
  await refreshProjects();
  hidePageLoader();
})();
