/* TNT Market — shared helpers and page frames.
   Loaded after domain.js and before the page's page.js. Renders the frame
   named by <body data-frame="…"> into #frame-top, highlights the nav entry
   matching <body data-page="…">, and renders the mock bar into #mock.
   Frame markup is copied verbatim from the mockup recorded in the site
   README (Frames); the frame's CSS lives in shared/frames/<frame>.css. */
(function () {
'use strict';

const SITE = window.SITE;
const W = SITE.world;

/* ------------------------------------------------------------- helpers */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const el = (h) => { const d = document.createElement('div'); d.innerHTML = h.trim(); return d.firstElementChild; };
// Use esc() whenever fake data is interpolated into HTML.
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const param = (name) => new URLSearchParams(location.search).get(name);

// Pages of the site. built: false = planned (« à venir »): links to it
// lead to its site map entry (#p-<id>). Flip to true when a call builds it.
const PAGES = {
  home: { path: '/home/', built: false },
  search: { path: '/search/', built: false },
  card: { path: '/card/', built: false },
  cart: { path: '/cart/', built: false },
  dashboard: { path: '/admin/', built: false },
  'stock-entry': { path: '/admin/stock-entry/', built: true },
  stock: { path: '/admin/stock/', built: true },
  orders: { path: '/admin/orders/', built: false },
  journal: { path: '/admin/stock/journal/', built: true },
  // Back-office section outside the prototype scope for now.
  'pricing-rules': { path: '/admin/pricing-rules/', built: false, anchor: 'p-out' },
};

// link('/card/', { id: 'mh2-130' }) -> '/card/?id=mh2-130'. A planned
// page resolves to its site map entry.
function link(path, params) {
  const id = Object.keys(PAGES).find((k) => PAGES[k].path === path);
  if (id && !PAGES[id].built) return '/#' + (PAGES[id].anchor || 'p-' + id);
  const qs = new URLSearchParams(params || {}).toString();
  return path + (qs ? '?' + qs : '');
}

let toastT;
// toast('Ajouté', { label: 'Annuler', onClick: undo })
function toast(msg, action) {
  const t = $('#toast');
  if (!t) return;
  t.innerHTML = '';
  t.append(document.createTextNode(msg));
  if (action) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = action.label;
    b.addEventListener('click', () => { t.classList.remove('on'); action.onClick(); });
    t.append(b);
  }
  t.classList.add('on');
  clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.remove('on'), action ? 10000 : 2600);
}

/* -------------------------------------------------------------- motion */

// Animations run unless the system asks for reduced motion or the viewer
// turned them off in the « Proto » panel (per browser, localStorage: a
// viewer convenience, not part of the shared world).
const MOTION_KEY = 'tnt-proto-motion';
const reducedMq = window.matchMedia('(prefers-reduced-motion: reduce)');
function motionPref() { try { return localStorage.getItem(MOTION_KEY) !== 'off'; } catch (_) { return true; } }
function applyMotion() { document.documentElement.dataset.motion = motionPref() ? 'on' : 'off'; }
const motion = () => motionPref() && !reducedMq.matches;
// Motion tokens of base.css, read once, for the Web Animations API.
let TOK = null;
function tok() {
  if (TOK) return TOK;
  const cs = getComputedStyle(document.documentElement);
  const ms = (n, d) => parseFloat(cs.getPropertyValue(n)) || d;
  const v = (n, d) => cs.getPropertyValue(n).trim() || d;
  TOK = {
    fast: ms('--tnt-duration-fast', 120), base: ms('--tnt-duration-base', 180), slow: ms('--tnt-duration-slow', 320), settle: ms('--tnt-duration-settle', 1600),
    easeOut: v('--tnt-ease-out', 'ease-out'), easeIn: v('--tnt-ease-in', 'ease-in'), easeInOut: v('--tnt-ease-in-out', 'ease-in-out'),
  };
  return TOK;
}
applyMotion();

/* --------------------------------------------------------------- icons */

// SVG sprite of the back-office mockups, injected once per page.
const SPRITE = `
<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
  <symbol id="i-search" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></symbol>
  <symbol id="i-lock" viewBox="0 0 24 24"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></symbol>
  <symbol id="i-unlock" viewBox="0 0 24 24"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.5-2"/></symbol>
  <symbol id="i-chevron" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></symbol>
  <symbol id="i-x" viewBox="0 0 24 24"><path d="M18 6 6 18M6 6l12 12"/></symbol>
  <symbol id="i-undo" viewBox="0 0 24 24"><path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></symbol>
  <symbol id="i-menu" viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16"/></symbol>
  <symbol id="i-plus" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></symbol>
  <symbol id="i-minus" viewBox="0 0 24 24"><path d="M5 12h14"/></symbol>
  <symbol id="i-alert" viewBox="0 0 24 24"><path d="M12 3 2 21h20L12 3z"/><path d="M12 10v5M12 18h.01"/></symbol>
  <symbol id="i-check" viewBox="0 0 24 24"><path d="m5 12 5 5 9-10"/></symbol>
  <symbol id="i-keyboard" viewBox="0 0 24 24"><rect x="2.5" y="6" width="19" height="12" rx="2"/><path d="M6.5 10h.01M10 10h.01M14 10h.01M17.5 10h.01M8 14h8"/></symbol>
  <symbol id="i-help" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17h.01"/></symbol>
  <symbol id="i-trend-up" viewBox="0 0 24 24"><path d="M3.5 17l6-6 4 4 7-8"/><path d="M15 7h5.5v5.5"/></symbol>
  <symbol id="i-trend-down" viewBox="0 0 24 24"><path d="M3.5 7l6 6 4-4 7 8"/><path d="M15 17h5.5v-5.5"/></symbol>
  <symbol id="i-trend-flat" viewBox="0 0 24 24"><path d="M4 12h16"/><path d="M16 8l4 4-4 4"/></symbol>
  <symbol id="i-eye" viewBox="0 0 24 24"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></symbol>
  <symbol id="i-list" viewBox="0 0 24 24"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></symbol>
  <symbol id="i-pencil" viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="m13.5 6.5 4 4"/></symbol>
  <symbol id="i-history" viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/></symbol>
  <symbol id="i-sliders" viewBox="0 0 24 24"><path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/></symbol>
  <symbol id="i-filter" viewBox="0 0 24 24"><path d="M4 5h16l-6 7.5V19l-4 2v-8.5L4 5z"/></symbol>
  <symbol id="i-sort" viewBox="0 0 24 24"><path d="m8 9 4-4 4 4M8 15l4 4 4-4"/></symbol>
  <symbol id="i-sort-desc" viewBox="0 0 24 24"><path d="M12 5v14M6 13l6 6 6-6"/></symbol>
  <symbol id="i-sort-asc" viewBox="0 0 24 24"><path d="M12 19V5M6 11l6-6 6 6"/></symbol>
  <symbol id="i-tag" viewBox="0 0 24 24"><path d="M3 12V4h8l10 10-8 8L3 12z"/><circle cx="7.5" cy="8.5" r="1"/></symbol>
  <symbol id="i-stack" viewBox="0 0 24 24"><path d="M12 3 3 8l9 5 9-5-9-5zM3 13l9 5 9-5"/></symbol>
  <symbol id="i-trash" viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></symbol>
</svg>`;
const icon = (id, cls) => `<svg class="se-icon${cls ? ' ' + cls : ''}" aria-hidden="true"><use href="#i-${id}"/></svg>`;

/* -------------------------------------------------------------- frames */

// One function per frame, returning the frame's header/nav markup copied
// verbatim from its source mockup. Every link uses a real page path.
const FRAMES = {
  // Back-office top bar: specs/mockup/tnt/dashboard/consolidated/default.html
  // (stock-management bar + "Accueil" first). Live parts: orders count,
  // current staff member, "Règles de prix" for admins only (8.13).
  backoffice(s) {
    const me = W.currentStaff(s);
    const isAdmin = me.role === 'admin';
    const n = W.ordersToPrepare(s);
    const current = { dashboard: 'Accueil', 'stock-entry': 'Saisie', stock: 'Stock', orders: 'Commandes', 'pricing-rules': 'Règles de prix', journal: 'Journal' }[document.body.dataset.page] || '';
    return `
<a class="se-skip" href="#app">Aller au contenu</a>
<header class="se-topbar">
  <button class="se-menu-btn" type="button" aria-expanded="false" aria-controls="se-nav" aria-label="Ouvrir le menu des sections" data-menu>${icon('menu')}</button>
  <a class="se-brand" href="${link('/admin/')}" aria-label="TNT Back-office, accueil"><img class="se-brand-logo" src="/shared/assets/logo.png" alt="" width="1315" height="1197"><span class="se-brand-mark">TNT</span><span class="se-brand-tag">Back-office</span>${current ? `<span class="se-nav-current">· ${esc(current)}</span>` : ''}</a>
  <nav id="se-nav" class="se-nav" aria-label="Sections du back-office">
    <a class="se-nav-link" href="${link('/admin/')}" data-nav="dashboard">Accueil</a>
    <a class="se-nav-link" href="${link('/admin/stock-entry/')}" data-nav="stock-entry">Saisie</a>
    <a class="se-nav-link" href="${link('/admin/stock/')}" data-nav="stock">Stock</a>
    <a class="se-nav-link" href="${link('/admin/orders/')}" data-nav="orders">Commandes${n ? ` <span class="se-count" aria-label="${n} commande${n > 1 ? 's' : ''} à préparer" data-testid="orders-to-prepare-count">${n}</span>` : ''}</a>
    ${isAdmin ? `<a class="se-nav-link" href="${link('/admin/pricing-rules/')}" data-nav="pricing-rules">Règles de prix</a>` : ''}
    <a class="se-nav-link" href="${link('/admin/stock/journal/')}" data-nav="journal">Journal</a>
  </nav>
  <div class="se-topbar-actions">
    <button class="se-palette-btn" type="button" data-testid="command-palette-trigger" aria-label="Rechercher ou agir (Ctrl+K)" data-palette>
      ${icon('search')}<span class="se-palette-label">Rechercher ou agir…</span><kbd class="se-kbd">Ctrl K</kbd>
    </button>
    <button class="se-tool-btn se-help-btn" type="button" aria-label="Raccourcis clavier (?)" data-help>${icon('keyboard')}<span class="se-tool-label">Raccourcis</span><kbd class="se-kbd">?</kbd></button>
    <button class="se-tool-btn" type="button" aria-label="Menu utilisateur : ${esc(me.name)}, ${isAdmin ? 'admin' : 'équipe'}" data-user><span class="se-avatar" aria-hidden="true">${esc(me.initials)}</span><span class="se-user-name">${esc(me.name)}</span><span class="se-role">${isAdmin ? 'Admin' : 'Équipe'}</span></button>
  </div>
</header>`;
  },
};

// Mobile section menu (< 768px). Motion (batch C): the list drops in with
// its links one after the other; on close it fades up, keeping
// .is-menu-open (its display) until the exit ends.
function setMenu(bar, on) {
  const menu = $('[data-menu]', bar);
  const nav = $('.se-nav', bar);
  menu.setAttribute('aria-expanded', String(on));
  menu.setAttribute('aria-label', on ? 'Fermer le menu des sections' : 'Ouvrir le menu des sections');
  if (nav && nav._fx) { nav._fx.cancel(); nav._fx = null; }
  const shown = nav && nav.offsetHeight > 0 && getComputedStyle(nav).position === 'absolute';
  if (on) {
    bar.classList.add('is-menu-open');
    if (!motion() || !nav || getComputedStyle(nav).position !== 'absolute') return;
    const T = tok();
    nav.animate([{ opacity: 0, transform: 'translateY(-0.5rem)' }, { opacity: 1, transform: 'none' }], { duration: T.base, easing: T.easeOut });
    $$('.se-nav-link', nav).forEach((a, i) => a.animate([{ opacity: 0, transform: 'translateX(-0.5rem)' }, { opacity: 1, transform: 'none' }], { duration: T.base, delay: 30 + i * 30, easing: T.easeOut, fill: 'backwards' }));
  } else {
    if (!motion() || !shown) { bar.classList.remove('is-menu-open'); return; }
    const T = tok();
    nav._fx = nav.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-0.5rem)' }], { duration: T.base - 40, easing: T.easeIn, fill: 'forwards' });
    nav._fx.finished.then(() => { bar.classList.remove('is-menu-open'); nav._fx.cancel(); nav._fx = null; }, () => {});
  }
}

// Faked: the command palette, the shortcuts panel and the user menu are
// not built yet; their triggers only say so.
function wireFrame(slot) {
  const bar = $('.se-topbar', slot);
  if (!bar) return;
  const menu = $('[data-menu]', bar);
  menu.addEventListener('click', () => setMenu(bar, menu.getAttribute('aria-expanded') !== 'true'));
  $('[data-palette]', bar).addEventListener('click', () => toast('Palette de commandes : à venir dans le prototype.'));
  $('[data-help]', bar).addEventListener('click', () => SITE.emit('help'));
  $('[data-user]', bar).addEventListener('click', () => toast('Menu utilisateur : changez de membre de l’équipe avec le panneau « Proto ».'));
}

document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && document.body.dataset.frame === 'backoffice') {
    e.preventDefault();
    toast('Palette de commandes : à venir dans le prototype.');
  }
  if (e.key === 'Escape') {
    const btn = $('.se-topbar [data-menu][aria-expanded="true"]');
    if (btn) { setMenu(btn.closest('.se-topbar'), false); btn.focus(); }
  }
});

function renderFrame() {
  const name = document.body.dataset.frame;
  const slot = $('#frame-top');
  if (!name || !slot || !FRAMES[name]) return;
  slot.innerHTML = FRAMES[name](SITE.state());
  const page = document.body.dataset.page;
  $$('[data-nav]', slot).forEach((a) => {
    if (a.dataset.nav === page) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  wireFrame(slot);
}

/* ------------------------------------------------------------ mock bar */

// Prototype-only controls, outside the designed UI: site map, who is
// signed in to the back-office, reset, plus the page's own mock actions
// registered with SITE.addMock(label, fn).
const pageMocks = [];
function renderMock() {
  const slot = $('#mock');
  if (!slot) return;
  const s = SITE.state();
  slot.innerHTML = `
    <button class="mock-toggle" type="button" aria-expanded="${slot.classList.contains('mock--open')}" aria-controls="mock-panel">Proto</button>
    <div class="mock-panel" id="mock-panel">
      <div class="mock-head"><p>Contrôles du prototype, hors interface.</p><button type="button" class="mock-close" data-mock-close aria-label="Fermer le panneau Proto">Fermer</button></div>
      <a href="/">Plan du site</a>
      <label>Équipe connectée
        <select data-staff>${s.staff.map((u) => `<option value="${u.id}"${u.id === s.session.staffId ? ' selected' : ''}>${esc(u.name)} (${u.role === 'admin' ? 'admin' : 'équipe'})</option>`).join('')}</select>
      </label>
      <button type="button" data-motion-toggle aria-pressed="${motionPref()}">Animations : ${motionPref() ? 'activées' : 'désactivées'}${reducedMq.matches ? ' (réduites par le système)' : ''}</button>
      ${pageMocks.map((m, i) => `<button type="button" data-mock="${i}">${esc(m.label)}</button>`).join('')}
      <button type="button" data-reset>Réinitialiser les données</button>
    </div>`;
  const toggle = $('.mock-toggle', slot);
  toggle.addEventListener('click', () => setMockOpen(!slot.classList.contains('mock--open')));
  // Always closable: the « Fermer » button, Escape and a click outside.
  $('[data-mock-close]', slot).addEventListener('click', () => setMockOpen(false, true));
  $('[data-staff]', slot).addEventListener('change', (e) => {
    SITE.update((st) => { st.session.staffId = e.target.value; });
    toast('Connecté en tant que ' + W.currentStaff(SITE.state()).name);
  });
  $('[data-motion-toggle]', slot).addEventListener('click', () => {
    try { localStorage.setItem(MOTION_KEY, motionPref() ? 'off' : 'on'); } catch (_) {}
    applyMotion();
    renderMock();
    toast(motionPref() ? 'Animations activées' : 'Animations désactivées');
  });
  $$('[data-mock]', slot).forEach((b) => b.addEventListener('click', () => {
    slot.classList.remove('mock--open');
    pageMocks[Number(b.dataset.mock)].fn();
    renderMock();
  }));
  $('[data-reset]', slot).addEventListener('click', () => {
    try { sessionStorage.clear(); } catch (_) {}
    SITE.reset();
    toast('Prototype réinitialisé');
  });
}
function setMockOpen(on, refocus) {
  const slot = $('#mock');
  if (!slot) return;
  slot.classList.toggle('mock--open', on);
  const toggle = $('.mock-toggle', slot);
  toggle.setAttribute('aria-expanded', String(on));
  if (on) { const first = $('.mock-panel a, .mock-panel button, .mock-panel select', slot); if (first) first.focus(); }
  else if (refocus) toggle.focus();
}
document.addEventListener('keydown', (e) => {
  const slot = $('#mock');
  if (e.key !== 'Escape' || !slot || !slot.classList.contains('mock--open')) return;
  e.stopPropagation();
  setMockOpen(false, slot.contains(document.activeElement));
}, true);
document.addEventListener('pointerdown', (e) => {
  const slot = $('#mock');
  if (slot && slot.classList.contains('mock--open') && !slot.contains(e.target)) setMockOpen(false);
});
function addMock(label, fn) { pageMocks.push({ label, fn }); renderMock(); }

// Tiny event bus between the frame and the page (help button…).
const bus = {};
function on(name, fn) { (bus[name] = bus[name] || []).push(fn); }
function emit(name, data) { (bus[name] || []).forEach((fn) => fn(data)); }

Object.assign(SITE, { $, $$, el, esc, param, link, toast, icon, renderFrame, addMock, on, emit, PAGES, motion, tok });

if (!document.getElementById('i-search')) document.body.insertAdjacentHTML('afterbegin', SPRITE);
renderFrame();
renderMock();
SITE.subscribe(() => { renderFrame(); renderMock(); });

})();
