/* {{SITE_TITLE}} — shared helpers and page frames.
   Loaded after store.js and before the page's page.js. Renders the frame
   named by <body data-frame="…"> into #frame-top, highlights the nav entry
   matching <body data-page="…">, and renders the mock bar into #mock.
   Frame markup is copied verbatim from the mockup recorded in the site
   README (Frames); the frame's CSS lives in shared/frames/<frame>.css. */
(function () {
'use strict';

const SITE = window.SITE;

/* ------------------------------------------------------------- helpers */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const el = (h) => { const d = document.createElement('div'); d.innerHTML = h.trim(); return d.firstElementChild; };
// Use esc() whenever fake data is interpolated into HTML.
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const param = (name) => new URLSearchParams(location.search).get(name);
// link('/card/', { id: 'mh2-130' }) -> '/card/?id=mh2-130'
function link(path, params) {
  const qs = new URLSearchParams(params || {}).toString();
  return path + (qs ? '?' + qs : '');
}

const euroFmt = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' });
const euro = (n) => euroFmt.format(n);
const dateFmt = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
const date = (iso) => dateFmt.format(new Date(iso));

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
  toastT = setTimeout(() => t.classList.remove('on'), action ? 5000 : 2200);
}

/* -------------------------------------------------------------- motion */

// Animations run unless the system asks for reduced motion or the viewer
// turned them off in the mock bar (per browser, localStorage: a viewer
// convenience, not part of the shared world). Pages ask SITE.motion()
// before animating; SITE.fx (fx.js) already does.
const MOTION_KEY = '{{SHOP}}-proto-motion';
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
    fast: ms('--duration-fast', 120), base: ms('--duration-base', 180), slow: ms('--duration-slow', 320), settle: ms('--duration-settle', 1600),
    easeOut: v('--ease-out', 'ease-out'), easeIn: v('--ease-in', 'ease-in'), easeInOut: v('--ease-in-out', 'ease-in-out'),
  };
  return TOK;
}
applyMotion();

/* -------------------------------------------------------------- frames */

// One function per frame, returning the frame's header/nav markup copied
// verbatim from its source mockup. Every link uses a real page path.
// Mark nav entries with data-nav="<page id>" so the active one gets
// aria-current="page". Read SITE.state() for live parts (cart count…).
const FRAMES = {
  // storefront(s) { return `<header class="…">…</header>`; },
  // backoffice(s) { return `<header class="…">…</header>`; },
};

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
}

/* ------------------------------------------------------------ mock bar */

// Prototype-only controls, outside the designed UI: back to the site map,
// the « Animations » switch, reset. Add a role switch here when pages depend on SITE.state().session.role.
// If this bar grows into a collapsible panel (a « Proto » tab), the open
// panel must keep a visible « Fermer » button, and Escape and a click
// outside must close it too (see SKILL.md, Constraints).
function renderMock() {
  const slot = $('#mock');
  if (!slot) return;
  slot.innerHTML = `
    <a href="/">Plan du site</a>
    <button type="button" data-motion-toggle aria-pressed="${motionPref()}">Animations : ${motionPref() ? 'activées' : 'désactivées'}${reducedMq.matches ? ' (réduites par le système)' : ''}</button>
    <button type="button" data-reset>Réinitialiser</button>
  `;
  $('[data-motion-toggle]', slot).addEventListener('click', () => {
    try { localStorage.setItem(MOTION_KEY, motionPref() ? 'off' : 'on'); } catch (_) {}
    applyMotion();
    renderMock();
    toast(motionPref() ? 'Animations activées' : 'Animations désactivées');
  });
  $('[data-reset]', slot).addEventListener('click', () => {
    SITE.reset();
    toast('Prototype réinitialisé');
  });
}

Object.assign(SITE, { $, $$, el, esc, param, link, euro, date, toast, renderFrame, motion, tok });

renderFrame();
renderMock();
SITE.subscribe(renderFrame);

})();
