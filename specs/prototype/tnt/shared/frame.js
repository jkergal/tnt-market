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
  home: { path: '/home/', built: true },
  search: { path: '/search/', built: true },
  card: { path: '/card/', built: true },
  cart: { path: '/cart/', built: true },
  dashboard: { path: '/admin/', built: true },
  'stock-entry': { path: '/admin/stock-entry/', built: true },
  stock: { path: '/admin/stock/', built: true },
  orders: { path: '/admin/orders/', built: true },
  journal: { path: '/admin/stock/journal/', built: true },
  // Back-office section outside the prototype scope for now.
  'pricing-rules': { path: '/admin/pricing-rules/', built: false, anchor: 'p-out' },
  // Storefront pages linked from the frame, not built yet.
  arrivals: { path: '/arrivals/', built: false },
  account: { path: '/account/', built: false },
  'condition-guide': { path: '/conditions/', built: false },
  // « Mes commandes » (8.6, no mockup): linked from the order confirmation.
  'my-orders': { path: '/account/orders/', built: false },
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
  <!-- Order preparation icons: specs/mockup/tnt/order-preparation/consolidated/partially-picked.html.
       Its trend arrows differ from the stock entry ones above, so they are renamed i-op-trend-*. -->
  <symbol id="i-zoom" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M11 8v6M8 11h6"/></symbol>
  <symbol id="i-back" viewBox="0 0 24 24"><path d="M19 12H5M11 6l-6 6 6 6"/></symbol>
  <symbol id="i-print" viewBox="0 0 24 24"><path d="M7 9V4h10v5"/><rect x="5" y="14" width="14" height="7" rx="1"/><path d="M5 17H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-1"/></symbol>
  <symbol id="i-external" viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></symbol>
  <symbol id="i-op-trend-strong-up" viewBox="0 0 24 24"><path d="m7 12 5-5 5 5M7 18l5-5 5 5"/></symbol>
  <symbol id="i-op-trend-up" viewBox="0 0 24 24"><path d="M7 17 17 7M9 7h8v8"/></symbol>
  <symbol id="i-op-trend-flat" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></symbol>
  <symbol id="i-op-trend-down" viewBox="0 0 24 24"><path d="M7 7l10 10M17 9v8H9"/></symbol>
  <symbol id="i-op-trend-strong-down" viewBox="0 0 24 24"><path d="m7 6 5 5 5-5M7 12l5 5 5-5"/></symbol>
  <!-- Dashboard icons: specs/mockup/tnt/dashboard/consolidated/default.html (its arrow is i-arrow-right, its trend arrows the i-op-trend-* above). -->
  <symbol id="i-clock" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></symbol>
  <symbol id="i-receipt" viewBox="0 0 24 24"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3zM9 8h6M9 12h6"/></symbol>
  <symbol id="i-copy" viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></symbol>
  <symbol id="i-box" viewBox="0 0 24 24"><path d="M3 7l9-4 9 4v10l-9 4-9-4V7z"/><path d="M3 7l9 4 9-4M12 11v10"/></symbol>
  <!-- Storefront icons: specs/mockup/tnt/search-results/consolidated/results.html and card-page/consolidated/in-stock.html.
       The storefront "sliders" icon is renamed i-sf-sliders (i-sliders is the back-office one). -->
  <symbol id="i-search-x" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M8.5 8.5l5 5M13.5 8.5l-5 5"/></symbol>
  <symbol id="i-chevron-left" viewBox="0 0 24 24"><path d="m15 6-6 6 6 6"/></symbol>
  <symbol id="i-chevron-right" viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></symbol>
  <symbol id="i-user" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/></symbol>
  <symbol id="i-cart" viewBox="0 0 24 24"><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.7 12.4a1 1 0 0 0 1 .8h8.7a1 1 0 0 0 1-.8L20 7H6"/></symbol>
  <symbol id="i-sf-sliders" viewBox="0 0 24 24"><path d="M4 6h8M18 6h2M4 12h2M12 12h8M4 18h10M20 18h0"/><circle cx="15" cy="6" r="2.5"/><circle cx="9" cy="12" r="2.5"/><circle cx="17" cy="18" r="2.5"/></symbol>
  <symbol id="i-info" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></symbol>
  <symbol id="i-pin" viewBox="0 0 24 24"><path d="M12 21s7-6.2 7-11a7 7 0 0 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/></symbol>
  <symbol id="i-mail" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></symbol>
  <symbol id="i-refresh" viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.5-5.8"/><path d="M20 4v5h-5"/></symbol>
  <symbol id="i-arrow-right" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></symbol>
  <symbol id="i-flip" viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.5-5.8"/><path d="M20 4v5h-5"/></symbol>
  <symbol id="m-w" viewBox="0 0 32 32"><circle cx="16" cy="16" r="16" style="fill:var(--sf-mana-bg)"/><circle cx="16" cy="16" r="4.5" style="fill:var(--tnt-sf-mana-ink)"/><path d="M16 5.5v3.5M16 23v3.5M5.5 16H9M23 16h3.5M8.600 8.600l2.500 2.500M20.900 20.900l2.500 2.500M23.400 8.600l-2.500 2.500M11.100 20.900l-2.500 2.500" fill="none" stroke="var(--tnt-sf-mana-ink)" stroke-width="2" stroke-linecap="round"/></symbol>
  <symbol id="m-u" viewBox="0 0 32 32"><circle cx="16" cy="16" r="16" style="fill:var(--sf-mana-bg)"/><path d="M16 5.500S9 13.700 9 18.300a7 7 0 0 0 14 0C23 13.700 16 5.500 16 5.500z" style="fill:var(--tnt-sf-mana-ink)"/></symbol>
  <symbol id="m-b" viewBox="0 0 32 32"><circle cx="16" cy="16" r="16" style="fill:var(--sf-mana-bg)"/><path d="M16 5.500a8 8 0 0 0-8 8c0 2.700 1.300 5 3.300 6.400V25h2.400v-2.300h4.600V25h2.400v-5.100c2-1.400 3.300-3.700 3.300-6.400a8 8 0 0 0-8-8z" style="fill:var(--tnt-sf-mana-ink)"/><circle cx="12.5" cy="14" r="2.3" style="fill:var(--sf-mana-bg)"/><circle cx="19.5" cy="14" r="2.3" style="fill:var(--sf-mana-bg)"/></symbol>
  <symbol id="m-r" viewBox="0 0 32 32"><circle cx="16" cy="16" r="16" style="fill:var(--sf-mana-bg)"/><path d="M17 5c.4 4.200 6 6.800 6 12.500a7 7 0 0 1-14 0c0-2.800 1.300-4.600 2.800-6 .1 1.800.9 3 2.100 3.400.2-3.900.3-6.900 3.100-9.900z" style="fill:var(--tnt-sf-mana-ink)"/></symbol>
  <symbol id="m-g" viewBox="0 0 32 32"><circle cx="16" cy="16" r="16" style="fill:var(--sf-mana-bg)"/><g style="fill:var(--tnt-sf-mana-ink)"><circle cx="16" cy="11" r="5.200"/><circle cx="11" cy="17" r="4.800"/><circle cx="21" cy="17" r="4.800"/><rect x="14.800" y="16" width="2.400" height="10"/></g></symbol>
  <symbol id="m-c" viewBox="0 0 32 32"><circle cx="16" cy="16" r="16" style="fill:var(--sf-mana-bg)"/><path d="M16 6 25 16 16 26 7 16z" style="fill:var(--tnt-sf-mana-ink)"/></symbol>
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
  <a class="se-brand" href="${link('/admin/')}" aria-label="Troc'n'Troll Back-office, accueil"><img class="se-brand-logo" src="/shared/assets/logo.png" alt="" width="1315" height="1197"><img class="se-brand-mark se-brand-wordmark" src="/shared/assets/wordmark.png" alt="Troc'n'Troll" width="253" height="240"><span class="se-brand-tag">Back-office</span>${current ? `<span class="se-nav-current">· ${esc(current)}</span>` : ''}</a>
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

  // Storefront header: specs/mockup/tnt/search-results/consolidated/results.html
  // (DOM order menu, brand, search, nav, actions, as in that mockup). Live
  // parts: the query of /search/ in the field (clear button only when it
  // has text), the cart badge (count of cart lines, ux.md 3).
  // Home (8.1, specs/mockup/tnt/home/consolidated/): one row without the
  // search, which is the centre of the page (sf-header--home).
  // The search form sits in .sf-combo (prototype addition), which also
  // holds the suggestion list of shared/autocomplete.js (4.1).
  storefront(s) {
    const home = document.body.dataset.page === 'home';
    const q = document.body.dataset.page === 'search' ? (param('q') || '') : '';
    const n = s.cart.lines.length;
    return `
<a class="se-skip" href="#sf-main">Aller au contenu</a>
<header class="sf-header${home ? ' sf-header--home' : ''}">
  <div class="sf-header-inner">
    <button class="sf-iconbtn sf-menu-btn" type="button" aria-expanded="false" aria-controls="sf-nav" aria-label="Ouvrir le menu" data-sf-menu>${icon('menu')}</button>
    <a class="sf-brand" href="${link('/home/')}"${home ? ' aria-current="page"' : ''}><img class="sf-brand-logo" src="/shared/assets/logo.png" alt="" width="1315" height="1197"><img class="sf-brand-wordmark" src="/shared/assets/wordmark.png" alt="Troc'n'Troll" width="253" height="240"></a>
    ${home ? '' : `<div class="sf-combo" data-sf-combo>
    <form class="sf-search" role="search" action="/search/" data-sf-search>
      ${icon('search')}
      <label class="se-visually-hidden" for="sf-q">Rechercher une carte</label>
      <input class="sf-search-input" id="sf-q" type="search" name="q" value="${esc(q)}" placeholder="Rechercher une carte, un set…" autocomplete="off" enterkeyhint="search" data-testid="search-field">
      <button class="sf-search-clear" type="button" aria-label="Effacer la recherche" data-sf-clear${q ? '' : ' hidden'}>${icon('x')}</button>
      <kbd class="se-kbd" aria-hidden="true">/</kbd>
      <button class="sf-search-submit" type="submit" aria-label="Rechercher">${icon('search')}<span>Rechercher</span></button>
    </form>
    </div>`}
    <nav id="sf-nav" class="sf-nav" aria-label="Navigation principale"><a class="sf-link" href="${link('/arrivals/')}" data-nav="arrivals">Arrivages</a></nav>
    <div class="sf-actions">
      <a class="sf-link" href="${link('/account/')}" data-testid="account-link" data-nav="account">${icon('user')}<span class="sf-link-label">Compte</span></a>
      <a class="sf-link" href="${link('/cart/')}" data-testid="cart-link" data-nav="cart" aria-label="Panier, ${n} article${n > 1 ? 's' : ''}" data-sf-cart>${icon('cart')}<span class="sf-link-label">Panier</span>${n ? `<span class="se-count" aria-hidden="true">${n}</span>` : ''}</a>
    </div>
  </div>
</header>`;
  },
};

// Footers, rendered into #frame-bottom. Storefront: search-results'
// footer; address, hours and contact come from the world (shop).
const FOOTERS = {
  storefront(s) {
    const shop = s.shop;
    const [street, city] = shop.address.split(', ');
    const conds = s.conditions.map((c) => `<span class="se-cond se-cond--${c.code.toLowerCase()}">${c.code}</span>`).join('');
    return `
<footer class="sf-footer">
  <div class="sf-footer-inner">
    <section aria-labelledby="sf-f-addr">
      <h2 id="sf-f-addr">Adresse</h2>
      <address>${esc(shop.name)}<br>${esc(street)}<br>${esc(city)}</address>
      <a class="sf-footer-link" href="https://www.openstreetmap.org/search?query=${encodeURIComponent(shop.address)}" target="_blank" rel="noopener">${icon('pin')}Itinéraire</a>
    </section>
    <section aria-labelledby="sf-f-hours">
      <h2 id="sf-f-hours">Horaires</h2>
      <dl>
        ${shop.hoursTable.map(([d, h]) => `<dt>${esc(d)}</dt><dd>${esc(h)}</dd>`).join('\n        ')}
      </dl>
    </section>
    <section aria-labelledby="sf-f-contact">
      <h2 id="sf-f-contact">Contact</h2>
      <p>${esc(shop.phone)}</p>
      <a class="sf-footer-link" href="mailto:${esc(shop.email)}">${icon('mail')}${esc(shop.email)}</a>
    </section>
    <section aria-labelledby="sf-f-guide">
      <h2 id="sf-f-guide">Guide des états</h2>
      <div class="sf-conds" aria-hidden="true">${conds}</div>
      <a class="sf-footer-link" href="${link('/conditions/')}">Comprendre les états des cartes</a>
      <div class="sf-lang" role="radiogroup" aria-label="Langue du site" data-testid="language-switch"><button type="button" role="radio" aria-checked="true">FR</button><button type="button" role="radio" aria-checked="false" data-sf-en>EN</button></div>
    </section>
    <p class="sf-footer-note">Réservation en ligne, paiement et retrait en boutique.</p>
  </div>
</footer>`;
  },
};

// Storefront wiring. The search form goes to /search/?q=… unless the page
// registered SITE.searchHandler (the search page refines in place).
function setSfMenu(header, on) {
  const btn = $('[data-sf-menu]', header);
  header.classList.toggle('is-menu-open', on);
  btn.setAttribute('aria-expanded', String(on));
  btn.setAttribute('aria-label', on ? 'Fermer le menu' : 'Ouvrir le menu');
}
// Opens the results of a query: in place on /search/ (searchHandler),
// else /search/?q=… (header field, home field, « Voir tous les résultats »).
function openResults(q) {
  if (SITE.searchHandler) SITE.searchHandler(q);
  else location.href = link('/search/', q ? { q } : {});
}
// A storefront search form (header or home): clear button shown only with
// text; clearing fires `input` so the suggestion list follows, then tells
// the page (SITE.searchCleared): /search/ drops `q` from the URL and shows
// the results without it, filters kept.
function wireSearchForm(form) {
  const input = $('input[type="search"]', form);
  const clear = $('[data-sf-clear]', form);
  input.addEventListener('input', () => { clear.hidden = !input.value; });
  clear.addEventListener('click', () => {
    input.value = ''; clear.hidden = true; input.focus();
    input.dispatchEvent(new Event('input', { bubbles: true }));
    if (SITE.searchCleared) SITE.searchCleared();
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    openResults(input.value.trim());
  });
}
function wireStorefront(slot) {
  const header = $('.sf-header', slot);
  if (!header) return;
  const menu = $('[data-sf-menu]', header);
  menu.addEventListener('click', () => setSfMenu(header, menu.getAttribute('aria-expanded') !== 'true'));
  const form = $('[data-sf-search]', header);
  if (form) wireSearchForm(form);
}
function wireStorefrontFooter(slot) {
  const en = $('[data-sf-en]', slot);
  // Faked: the English version is not part of the prototype.
  if (en) en.addEventListener('click', () => toast('Version anglaise : à venir dans le prototype.'));
}
document.addEventListener('keydown', (e) => {
  if (document.body.dataset.frame !== 'storefront') return;
  const t = e.target;
  const typing = t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
  // « / » focuses the search (the key cap of the field, ux.md 3).
  if (e.key === '/' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) {
    const input = $('#sf-q') || $('#hm-q');
    if (input) { e.preventDefault(); input.focus(); input.select(); }
  }
  if (e.key === 'Escape') {
    const header = $('.sf-header.is-menu-open');
    if (header) { setSfMenu(header, false); $('[data-sf-menu]', header).focus(); }
  }
});
// Live parts of the storefront header without re-rendering it (the field
// keeps its text and focus): the cart badge, bumped when it grows.
let lastCart = null;
function syncStorefront(s) {
  const a = $('[data-sf-cart]');
  if (!a) return;
  const n = s.cart.lines.length;
  a.setAttribute('aria-label', `Panier, ${n} article${n > 1 ? 's' : ''}`);
  let badge = $('.se-count', a);
  if (!n) { if (badge) badge.remove(); lastCart = n; return; }
  if (!badge) { badge = el('<span class="se-count" aria-hidden="true"></span>'); a.append(badge); }
  badge.textContent = n;
  if (lastCart != null && n > lastCart && motion()) { badge.classList.remove('is-bump'); void badge.offsetWidth; badge.classList.add('is-bump'); }
  lastCart = n;
}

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
  const bottom = $('#frame-bottom');
  if (name === 'storefront' && $('.sf-header', slot)) {
    // Already rendered: only the live parts change (keeps the typed query).
    syncStorefront(SITE.state());
    if (bottom && FOOTERS[name]) { bottom.innerHTML = FOOTERS[name](SITE.state()); wireStorefrontFooter(bottom); }
    return;
  }
  if (bottom && FOOTERS[name]) { bottom.innerHTML = FOOTERS[name](SITE.state()); wireStorefrontFooter(bottom); }
  slot.innerHTML = FRAMES[name](SITE.state());
  if (name === 'storefront') { wireStorefront(slot); lastCart = SITE.state().cart.lines.length; }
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
  const customer = s.session.customerId ? s.customers.find((c) => c.id === s.session.customerId) : null;
  slot.innerHTML = `
    <button class="mock-toggle" type="button" aria-expanded="${slot.classList.contains('mock--open')}" aria-controls="mock-panel">Proto</button>
    <div class="mock-panel" id="mock-panel">
      <div class="mock-head"><p>Contrôles du prototype, hors interface.</p><button type="button" class="mock-close" data-mock-close aria-label="Fermer le panneau Proto">Fermer</button></div>
      <a href="/">Plan du site</a>
      ${document.body.dataset.frame === 'storefront' ? `<button type="button" data-cart-empty>Vider le panier (${s.cart.lines.length} ligne${s.cart.lines.length > 1 ? 's' : ''})</button>
      ${customer ? `<button type="button" data-customer-out>Déconnecter le client (${esc(customer.firstName + ' ' + customer.lastName)})</button>` : '<p>Client : visiteur (non connecté)</p>'}` : `<label>Équipe connectée
        <select data-staff>${s.staff.map((u) => `<option value="${u.id}"${u.id === s.session.staffId ? ' selected' : ''}>${esc(u.name)} (${u.role === 'admin' ? 'admin' : 'équipe'})</option>`).join('')}</select>
      </label>`}
      <button type="button" data-motion-toggle aria-pressed="${motionPref()}">Animations : ${motionPref() ? 'activées' : 'désactivées'}${reducedMq.matches ? ' (réduites par le système)' : ''}</button>
      ${pageMocks.map((m, i) => `<button type="button" data-mock="${i}">${esc(typeof m.label === 'function' ? m.label() : m.label)}</button>`).join('')}
      <button type="button" data-reset>Réinitialiser les données</button>
    </div>`;
  const toggle = $('.mock-toggle', slot);
  toggle.addEventListener('click', () => setMockOpen(!slot.classList.contains('mock--open')));
  // Always closable: the « Fermer » button, Escape and a click outside.
  $('[data-mock-close]', slot).addEventListener('click', () => setMockOpen(false, true));
  const empty = $('[data-cart-empty]', slot);
  if (empty) empty.addEventListener('click', () => { SITE.update((st) => { st.cart.lines = []; }); toast('Panier vidé'); });
  // Faked sign-out (storefront): the cart goes back to the customer's
  // account (accountCarts) and the visitor starts with an empty cart, so the
  // sign-in merge of the cart page can be tried again.
  const out = $('[data-customer-out]', slot);
  if (out) out.addEventListener('click', () => {
    SITE.update((st) => {
      const id = st.session.customerId;
      st.accountCarts = st.accountCarts || {};
      if (id) st.accountCarts[id] = st.cart.lines;
      st.cart = { customerId: null, lines: [] };
      st.session.customerId = null;
    });
    toast('Client déconnecté : son panier reste sur son compte');
  });
  const staffSel = $('[data-staff]', slot);
  if (staffSel) staffSel.addEventListener('change', (e) => {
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
// label: a string, or a function for a label that follows a page state
// (a switch: « Premiers jours : 4 relevés sur 8 »).
function addMock(label, fn) { pageMocks.push({ label, fn }); renderMock(); }

// Tiny event bus between the frame and the page (help button…).
const bus = {};
function on(name, fn) { (bus[name] = bus[name] || []).push(fn); }
function emit(name, data) { (bus[name] || []).forEach((fn) => fn(data)); }

Object.assign(SITE, { $, $$, el, esc, param, link, toast, icon, renderFrame, addMock, on, emit, PAGES, motion, tok, openResults, wireSearchForm });

if (!document.getElementById('i-search')) document.body.insertAdjacentHTML('afterbegin', SPRITE);
renderFrame();
renderMock();
SITE.subscribe(() => { renderFrame(); renderMock(); });

})();
