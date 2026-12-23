/**
 * ElectroQuest — Protected Student Dashboard Controller
 */

import { requireAuth, logoutUser } from './auth.js';
import { getUserProfile, listUserProjects, listUserHistory } from './database.js';
import { loadLocalDraft, listLocalProjects, getLocalExploredComponents } from './autosave.js';
import { COMPONENTS_DATA } from './data/components-data.js';
import { EXPERIMENTS_DATA } from './data/experiments-data.js';
import { renderSidebar, hidePageLoader, escapeHtml, getInitials, formatDateTime, showToast } from './app.js';

async function initDashboard() {
  const user = await requireAuth();
  if (!user) return;

  renderSidebar('dashboard', user, logoutUser);

  // Welcome banner
  const name = user.displayName || user.email?.split('@')[0] || 'Student';
  document.getElementById('welcomeHeading').textContent = `Welcome back, ${name}`;
  const avatarHost = document.getElementById('welcomeAvatar');
  avatarHost.innerHTML = user.photoURL
    ? `<img class="avatar" style="width:56px;height:56px;border-radius:14px" src="${escapeHtml(user.photoURL)}" alt="Avatar" referrerpolicy="no-referrer" />`
    : `<div class="avatar" style="width:56px;height:56px;border-radius:14px;font-size:1.25rem">${escapeHtml(getInitials(name))}</div>`;

  let profile = null;
  let cloudProjects = [];
  let history = [];
  let localProjects = [];
  let localDraft = null;
  let localExplored = [];

  try {
    [profile, cloudProjects, history, localProjects, localDraft, localExplored] = await Promise.all([
      getUserProfile(user.uid).catch(() => null),
      listUserProjects(user.uid).catch(() => []),
      listUserHistory(user.uid, 12).catch(() => []),
      listLocalProjects().catch(() => []),
      loadLocalDraft('active_3d_lab').catch(() => null),
      getLocalExploredComponents().catch(() => [])
    ]);
  } catch (err) {
    showToast('Some cloud metrics could not be loaded.', 'warn');
  }

  if (profile?.department) {
    document.getElementById('deptBadge').textContent = `${profile.department} Department`;
  }

  // Compute merged stats
  const exploredSet = new Set([...(profile?.exploredComponents || []), ...localExplored]);
  const completedSet = new Set(profile?.completedExperiments || []);
  const totalProjects = cloudProjects.length + localProjects.filter((lp) => !cloudProjects.some((cp) => cp.id === lp.id)).length;
  const totalExps = EXPERIMENTS_DATA.length;
  const pendingCount = Math.max(0, totalExps - completedSet.size);

  document.getElementById('statComponents').textContent = exploredSet.size;
  document.getElementById('statCompleted').textContent = completedSet.size;
  document.getElementById('statProjects').textContent = totalProjects;
  document.getElementById('statPending').textContent = pendingCount;

  // Progress %
  const compPct = Math.min(100, Math.round((exploredSet.size / COMPONENTS_DATA.length) * 100));
  const expPct = Math.min(100, Math.round((completedSet.size / totalExps) * 100));
  const overallPct = Math.round((compPct + expPct) / 2);
  document.getElementById('progressPctLabel').textContent = `${overallPct}%`;

  // Chart.js Doughnut / Bar Chart
  const ctx = document.getElementById('progressChart');
  if (ctx && window.Chart) {
    new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['Experiments Completed', 'Pending Experiments', 'Components Explored'],
        datasets: [{
          data: [completedSet.size || 0, pendingCount, exploredSet.size || 0],
          backgroundColor: ['#10b981', 'rgba(245, 158, 11, 0.35)', '#00e5ff'],
          borderColor: '#070f20',
          borderWidth: 3
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '66%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: { color: '#94a3b8', font: { size: 11 }, padding: 12 }
          }
        }
      }
    });
  }

  // Continue Learning section (autosave draft + in-progress projects)
  const continueEl = document.getElementById('continueContainer');
  const continueItems = [];
  if (localDraft?.components?.length) {
    continueItems.push(`
      <div class="list-row" style="border-color:rgba(0,229,255,0.38);background:rgba(0,229,255,0.06)">
        <div class="list-row-info">
          <div class="list-row-title">⚡ Unfinished 3D Lab Draft (${localDraft.components.length} components, ${(localDraft.wires || []).length} wires)</div>
          <div class="list-row-sub">Auto-saved ${formatDateTime(localDraft.updatedAt)} &bull; Ready to resume</div>
        </div>
        <a href="practice-lab.html?restore=1" class="btn btn-primary btn-sm">Resume Draft</a>
      </div>`);
  }
  cloudProjects.slice(0, 3).forEach((p) => {
    continueItems.push(`
      <div class="list-row">
        <div class="list-row-info">
          <div class="list-row-title">${escapeHtml(p.name)}</div>
          <div class="list-row-sub">${escapeHtml(p.experimentName || 'Custom Circuit')} &bull; ${escapeHtml(p.status)} &bull; ${formatDateTime(p.updatedAt)}</div>
        </div>
        <a href="${p.type === 'ic-design' ? `ic-design.html?projectId=${encodeURIComponent(p.id)}` : `practice-lab.html?projectId=${encodeURIComponent(p.id)}`}" class="btn btn-secondary btn-sm">Continue</a>
      </div>`);
  });

  if (!continueItems.length) {
    continueEl.innerHTML = `
      <div class="empty-state" style="padding:28px 16px">
        <h4>No unfinished circuits yet</h4>
        <p style="font-size:0.86rem;margin-bottom:14px">Start any experiment in the 3D Practice Lab — ElectroQuest automatically saves your work.</p>
        <a href="practice-lab.html?exp=led-blink" class="btn btn-primary btn-sm">Start LED Blinking Lab</a>
      </div>`;
  } else {
    continueEl.innerHTML = continueItems.join('');
  }

  // Recently opened experiments
  const recentEl = document.getElementById('recentList');
  if (history.length) {
    recentEl.innerHTML = history.slice(0, 5).map((h) => `
      <div class="list-row">
        <div class="list-row-info">
          <div class="list-row-title">${escapeHtml(h.experimentTitle)}</div>
          <div class="list-row-sub">${escapeHtml(h.action)} &bull; ${formatDateTime(h.timestamp)}</div>
        </div>
        <span class="badge ${h.status === 'completed' ? 'badge-emerald' : 'badge-cyan'}">${escapeHtml(h.status)}</span>
      </div>`).join('');
  } else {
    recentEl.innerHTML = `<div class="empty-state" style="padding:24px 12px"><p style="font-size:0.86rem">Open or complete experiments to build your learning history.</p></div>`;
  }

  // Recommended next experiments (pending)
  const recEl = document.getElementById('recommendedList');
  const recommended = EXPERIMENTS_DATA.filter((e) => !completedSet.has(e.id)).slice(0, 5);
  recEl.innerHTML = recommended.map((exp) => `
    <div class="list-row">
      <div class="list-row-info">
        <div class="list-row-title">#${exp.number} ${escapeHtml(exp.title)}</div>
        <div class="list-row-sub">${escapeHtml(exp.category)} &bull; ${escapeHtml(exp.difficulty)} &bull; ${escapeHtml(exp.duration)}</div>
      </div>
      <a href="practice-lab.html?exp=${encodeURIComponent(exp.id)}" class="btn btn-outline btn-sm">Practice</a>
    </div>`).join('');

  hidePageLoader();
}

initDashboard();
