/**
 * ElectroQuest — Shared UI Utilities, Icons, Sidebar Shell & Toasts
 */

export const ICONS = {
  dashboard: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9" rx="2"/><rect x="14" y="3" width="7" height="5" rx="2"/><rect x="14" y="12" width="7" height="9" rx="2"/><rect x="3" y="16" width="7" height="5" rx="2"/></svg>`,
  components: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="7" width="10" height="10" rx="2"/><path d="M9 3v4M15 3v4M9 17v4M15 17v4M3 9h4M3 15h4M17 9h4M17 15h4"/></svg>`,
  experiments: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6M10 3v6.5L5 19a2 2 0 0 0 1.8 2.9h10.4A2 2 0 0 0 19 19l-5-9.5V3"/><path d="M7.5 15h9"/></svg>`,
  lab3d: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L3 7v10l9 5 9-5V7l-9-5z"/><path d="M3 7l9 5 9-5M12 22V12"/></svg>`,
  ic: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="6" width="12" height="12" rx="1.5"/><path d="M9 2v4M12 2v4M15 2v4M9 18v4M12 18v4M15 18v4M2 9h4M2 12h4M2 15h4M18 9h4M18 12h4M18 15h4"/><rect x="10" y="10" width="4" height="4" rx=".5"/></svg>`,
  projects: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z"/></svg>`,
  history: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/></svg>`,
  settings: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
  logout: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>`,
  menu: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>`,
  close: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
  search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.2" y2="16.2"/></svg>`,
  bolt: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
  check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
  trash: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6m5 0V4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v2"/></svg>`,
  download: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
  play: `<svg viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>`,
  arrowRight: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>`
};

export const SIDEBAR_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', href: 'dashboard.html', icon: 'dashboard' },
  { id: 'components', label: 'Components Library', href: 'components.html', icon: 'components' },
  { id: 'experiments', label: 'Experiments', href: 'experiments.html', icon: 'experiments' },
  { id: 'lab3d', label: '3D Practice Lab', href: 'practice-lab.html', icon: 'lab3d' },
  { id: 'ic', label: 'IC Design & Fab Lab', href: 'ic-design.html', icon: 'ic' },
  { id: 'projects', label: 'My Projects', href: 'projects.html', icon: 'projects' },
  { id: 'history', label: 'My History', href: 'history.html', icon: 'history' },
  { id: 'profile', label: 'Account Settings', href: 'profile.html', icon: 'settings' }
];

export function renderSidebar(activeId, user, onLogout) {
  const host = document.getElementById('sidebar-root');
  if (!host) return;

  const initials = getInitials(user?.displayName || user?.email || 'ST');
  const avatarHtml = user?.photoURL
    ? `<img class="avatar" src="${escapeHtml(user.photoURL)}" alt="Student Avatar" referrerpolicy="no-referrer" />`
    : `<div class="avatar">${escapeHtml(initials)}</div>`;

  const displayName = user ? (user.displayName || user.email?.split('@')[0] || 'Student') : 'Guest Learner';
  const displayEmail = user ? (user.email || '') : 'Sign in for cloud sync';

  host.innerHTML = `
    <div class="sidebar-overlay" id="sidebarOverlay"></div>
    <aside class="sidebar" id="appSidebar" aria-label="Primary navigation">
      <div class="sidebar-header">
        <a href="index.html" class="brand">
          <img src="assets/icons/logo.svg" alt="ElectroQuest Logo" />
          <span>ElectroQuest</span>
        </a>
        <button class="btn-icon btn-ghost menu-toggle" id="sidebarCloseBtn" aria-label="Close sidebar">${ICONS.close}</button>
      </div>
      <nav class="sidebar-nav">
        <div class="sidebar-section-label">Learning & Labs</div>
        ${SIDEBAR_ITEMS.slice(0, 5).map((item) => `
          <a class="sidebar-link ${activeId === item.id ? 'active' : ''}" href="${item.href}">
            ${ICONS[item.icon]}
            <span>${item.label}</span>
          </a>`).join('')}
        <div class="sidebar-section-label">Workspace</div>
        ${SIDEBAR_ITEMS.slice(5).map((item) => `
          <a class="sidebar-link ${activeId === item.id ? 'active' : ''}" href="${item.href}">
            ${ICONS[item.icon]}
            <span>${item.label}</span>
          </a>`).join('')}
        <button type="button" class="sidebar-link logout-btn" id="sidebarLogoutBtn">
          ${ICONS.logout}
          <span>${user ? 'Logout' : 'Sign In / Register'}</span>
        </button>
      </nav>
      <a href="${user ? 'profile.html' : 'login.html'}" class="sidebar-profile" title="Account Profile">
        ${avatarHtml}
        <div class="profile-meta">
          <div class="pm-name">${escapeHtml(displayName)}</div>
          <div class="pm-email">${escapeHtml(displayEmail)}</div>
        </div>
      </a>
    </aside>
  `;

  const sidebar = document.getElementById('appSidebar');
  const overlay = document.getElementById('sidebarOverlay');
  const closeBtn = document.getElementById('sidebarCloseBtn');
  const openBtn = document.getElementById('sidebarOpenBtn');

  const close = () => {
    sidebar?.classList.remove('open');
    overlay?.classList.remove('open');
  };
  openBtn?.addEventListener('click', () => {
    sidebar?.classList.add('open');
    overlay?.classList.add('open');
  });
  closeBtn?.addEventListener('click', close);
  overlay?.addEventListener('click', close);

  document.getElementById('sidebarLogoutBtn')?.addEventListener('click', () => {
    if (user && typeof onLogout === 'function') {
      onLogout();
    } else {
      window.location.href = 'login.html';
    }
  });
}

export function showToast(message, type = 'info', duration = 3600) {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  const color = type === 'success' ? '#10b981' : type === 'error' ? '#f43f5e' : type === 'warn' ? '#f59e0b' : '#00e5ff';
  el.innerHTML = `<span style="width:8px;height:8px;border-radius:50%;background:${color};box-shadow:0 0 8px ${color};flex-shrink:0"></span><span>${escapeHtml(message)}</span>`;
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateX(20px)';
    el.style.transition = 'all 0.25s ease';
    setTimeout(() => el.remove(), 260);
  }, duration);
}

export function hidePageLoader() {
  const loader = document.getElementById('pageLoader');
  if (loader) loader.classList.add('hidden');
}

export function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function getInitials(name) {
  if (!name) return 'EQ';
  const parts = name.trim().split(/[\s@._-]+/).filter(Boolean);
  return (parts[0]?.[0] || 'E').toUpperCase() + (parts[1]?.[0] || '').toUpperCase();
}

export function formatDate(value) {
  if (!value) return '—';
  const d = value?.toDate ? value.toDate() : new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function formatDateTime(value) {
  if (!value) return '—';
  const d = value?.toDate ? value.toDate() : new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
}

export function downloadJson(filename, data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function createComponentSvgFallback(name, category = '') {
  const safeName = escapeHtml((name || 'Component').slice(0, 22));
  const safeCat = escapeHtml((category || 'Electronics').slice(0, 20));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#07152e"/><stop offset="100%" stop-color="#040914"/>
      </linearGradient>
    </defs>
    <rect width="640" height="400" fill="url(#bg)"/>
    <g stroke="#00e5ff" stroke-opacity="0.14" stroke-width="1">
      <path d="M0 80h640M0 160h640M0 240h640M0 320h640M80 0v400M160 0v400M240 0v400M320 0v400M400 0v400M480 0v400M560 0v400"/>
    </g>
    <rect x="230" y="130" width="180" height="100" rx="14" fill="#0d2042" stroke="#00e5ff" stroke-width="2.5"/>
    <path d="M170 180h60M410 180h60M280 100v30M320 100v30M360 100v30M280 230v30M320 230v30M360 230v30" stroke="#38bdf8" stroke-width="4" stroke-linecap="round"/>
    <text x="320" y="186" fill="#00e5ff" font-family="monospace" font-size="18" font-weight="bold" text-anchor="middle">ELECTROQUEST</text>
    <text x="320" y="305" fill="#f1f5f9" font-family="sans-serif" font-size="24" font-weight="bold" text-anchor="middle">${safeName}</text>
    <text x="320" y="335" fill="#94a3b8" font-family="monospace" font-size="14" text-anchor="middle">${safeCat}</text>
  </svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

// Public landing page mobile nav helper
export function initPublicNav() {
  const toggle = document.getElementById('navMobileToggle');
  const links = document.getElementById('navLinks');
  toggle?.addEventListener('click', () => links?.classList.toggle('open'));
}
