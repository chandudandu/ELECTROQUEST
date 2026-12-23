/**
 * ElectroQuest — Electronic Components Library Controller
 */

import { subscribeAuthState, logoutUser } from './auth.js';
import { markComponentExplored } from './database.js';
import { addLocalExploredComponent } from './autosave.js';
import { COMPONENT_CATEGORIES, COMPONENTS_DATA } from './data/components-data.js';
import { EXPERIMENTS_DATA } from './data/experiments-data.js';
import { renderSidebar, escapeHtml, createComponentSvgFallback, showToast } from './app.js';

let currentUser = null;
let activeCategory = 'All';
let searchQuery = '';

const params = new URLSearchParams(window.location.search);
if (params.get('cat') && COMPONENT_CATEGORIES.includes(params.get('cat'))) {
  activeCategory = params.get('cat');
}

subscribeAuthState((user) => {
  currentUser = user;
  renderSidebar('components', user, logoutUser);
});

const chipsEl = document.getElementById('categoryChips');
const selectEl = document.getElementById('compCategorySelect');
const gridEl = document.getElementById('componentsGrid');
const searchEl = document.getElementById('compSearch');
const modalEl = document.getElementById('compDetailModal');

function renderFilters() {
  chipsEl.innerHTML = COMPONENT_CATEGORIES.map((cat) =>
    `<button type="button" class="chip ${cat === activeCategory ? 'active' : ''}" data-cat="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`
  ).join('');

  selectEl.innerHTML = COMPONENT_CATEGORIES.map((cat) =>
    `<option value="${escapeHtml(cat)}" ${cat === activeCategory ? 'selected' : ''}>${escapeHtml(cat)}</option>`
  ).join('');

  chipsEl.querySelectorAll('.chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.cat;
      renderFilters();
      renderCards();
    });
  });
}

function renderCards() {
  const q = searchQuery.trim().toLowerCase();
  const filtered = COMPONENTS_DATA.filter((c) => {
    const matchCat = activeCategory === 'All' || c.category === activeCategory;
    if (!matchCat) return false;
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      c.category.toLowerCase().includes(q) ||
      c.workingPrinciple.toLowerCase().includes(q) ||
      c.applications.some((a) => a.toLowerCase().includes(q))
    );
  });

  document.getElementById('compCountBadge').textContent = `${filtered.length} Component${filtered.length === 1 ? '' : 's'}`;

  if (!filtered.length) {
    gridEl.innerHTML = `<div class="empty-state" style="grid-column:1/-1"><h4>No matching components</h4><p>Try clearing your search or choosing another category.</p></div>`;
    return;
  }

  gridEl.innerHTML = filtered.map((c) => {
    const fallback = createComponentSvgFallback(c.name, c.category);
    return `
      <article class="glass-card comp-card interactive" data-id="${escapeHtml(c.id)}">
        <div class="comp-media">
          <img src="${escapeHtml(c.image)}" alt="${escapeHtml(c.name)}" loading="lazy"
               data-fallback="${escapeHtml(c.fallbackImage || '')}"
               data-svg-fallback="${escapeHtml(fallback)}" />
          <span class="comp-pkg-tag">${escapeHtml(c.package)}</span>
        </div>
        <div class="comp-body">
          <span class="badge badge-blue" style="align-self:flex-start">${escapeHtml(c.category)}</span>
          <h3>${escapeHtml(c.name)}</h3>
          <p>${escapeHtml(c.workingPrinciple)}</p>
          <div class="comp-symbol-strip">
            <div class="comp-symbol-mini">${c.symbolSvg}</div>
            <span class="text-cyan" style="font-size:0.82rem;font-weight:600">Inspect Details →</span>
          </div>
        </div>
      </article>`;
  }).join('');

  // Attach robust multi-tier image fallback (primary -> secondary Wikimedia -> crisp SVG)
  gridEl.querySelectorAll('img').forEach((img) => {
    img.addEventListener('error', function onImgError() {
      const fb = this.dataset.fallback;
      if (fb && !this.dataset.triedFb) {
        this.dataset.triedFb = '1';
        this.src = fb;
      } else {
        this.removeEventListener('error', onImgError);
        this.src = this.dataset.svgFallback;
      }
    });
  });

  gridEl.querySelectorAll('.comp-card').forEach((card) => {
    card.addEventListener('click', () => openComponentDetail(card.dataset.id));
  });
}

async function openComponentDetail(id) {
  const c = COMPONENTS_DATA.find((x) => x.id === id);
  if (!c) return;

  // Track explored progress locally + cloud
  addLocalExploredComponent(c.id).catch(() => {});
  if (currentUser?.uid) {
    markComponentExplored(currentUser.uid, c.id).catch(() => {});
  }

  document.getElementById('mdCat').textContent = `${c.category} · ${c.package}`;
  document.getElementById('mdTitle').textContent = c.name;

  const fallback = createComponentSvgFallback(c.name, c.category);
  const relatedHtml = (c.relatedExperiments || [])
    .map((expId) => EXPERIMENTS_DATA.find((e) => e.id === expId))
    .filter(Boolean)
    .map((e) => `<a href="experiments.html?id=${encodeURIComponent(e.id)}" class="badge badge-cyan" style="text-transform:none;padding:6px 12px">#${e.number} ${escapeHtml(e.title)}</a>`)
    .join('');

  document.getElementById('compModalBody').innerHTML = `
    <div class="detail-hero">
      <div class="detail-photo">
        <img id="modalCompImg" src="${escapeHtml(c.image)}" alt="${escapeHtml(c.name)}" />
      </div>
      <div style="display:grid;gap:12px">
        <div class="svg-box">
          <div class="svg-box-label">Electronic Symbol (IEEE / IEC)</div>
          ${c.symbolSvg}
        </div>
        <div class="svg-box">
          <div class="svg-box-label">Example Application Circuit</div>
          ${c.circuitSvg}
        </div>
      </div>
    </div>

    <div class="detail-section">
      <h4>Working Principle</h4>
      <p style="font-size:0.92rem;color:var(--text-secondary)">${escapeHtml(c.workingPrinciple)}</p>
    </div>

    <div class="detail-section">
      <h4>Pin Configuration</h4>
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>Pin</th><th>Name</th><th>Function / Description</th></tr></thead>
          <tbody>
            ${c.pinout.map((p) => `<tr><td class="mono text-cyan">${escapeHtml(p.pin)}</td><td><strong>${escapeHtml(p.name)}</strong></td><td class="text-muted">${escapeHtml(p.desc)}</td></tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>

    <div class="detail-section">
      <h4>Key Specifications</h4>
      <div class="spec-grid">
        ${c.specifications.map(([k, v]) => `<div class="spec-item"><span>${escapeHtml(k)}</span><span>${escapeHtml(v)}</span></div>`).join('')}
      </div>
    </div>

    <div class="detail-section">
      <h4>Applications</h4>
      <div style="display:flex;flex-wrap:wrap;gap:8px">
        ${c.applications.map((a) => `<span class="badge badge-blue" style="text-transform:none;font-weight:500">${escapeHtml(a)}</span>`).join('')}
      </div>
    </div>

    <div class="detail-section bullet-cols">
      <div>
        <h4 style="color:var(--emerald)">Advantages</h4>
        <ul class="clean-list">${c.advantages.map((a) => `<li>${escapeHtml(a)}</li>`).join('')}</ul>
      </div>
      <div>
        <h4 style="color:var(--amber)">Disadvantages</h4>
        <ul class="clean-list warn">${c.disadvantages.map((a) => `<li>${escapeHtml(a)}</li>`).join('')}</ul>
      </div>
    </div>

    ${relatedHtml ? `<div class="detail-section"><h4>Related Practical Experiments</h4><div style="display:flex;flex-wrap:wrap;gap:8px">${relatedHtml}</div></div>` : ''}
  `;

  const img = document.getElementById('modalCompImg');
  img.addEventListener('error', function onErr() {
    if (c.fallbackImage && !this.dataset.tried) {
      this.dataset.tried = '1';
      this.src = c.fallbackImage;
    } else {
      this.removeEventListener('error', onErr);
      this.src = fallback;
    }
  });

  modalEl.classList.add('open');
  if (currentUser) showToast(`Logged "${c.name}" as explored`, 'info', 2000);
}

const closeModal = () => modalEl.classList.remove('open');
document.getElementById('closeCompModal').addEventListener('click', closeModal);
document.getElementById('closeCompModalFooter').addEventListener('click', closeModal);
modalEl.addEventListener('click', (e) => { if (e.target === modalEl) closeModal(); });

selectEl.addEventListener('change', (e) => {
  activeCategory = e.target.value;
  renderFilters();
  renderCards();
});
searchEl.addEventListener('input', (e) => {
  searchQuery = e.target.value;
  renderCards();
});

renderFilters();
renderCards();

if (params.get('id')) {
  openComponentDetail(params.get('id'));
}
