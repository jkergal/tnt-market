/* Saisie du stock — page of the TNT Market prototype site.
   Source mockup: specs/mockup/tnt/stock-entry/consolidated/ (markup and
   classes of mixed-batch, set-lock, not-found, unlocked, unlocked-center,
   resume-session). Behaviour: .project/ux.md 4.1, 4.2, 4.5, 4.6, 4.8,
   4.12 and 8.9 (no real page exists yet).
   Reads the shared world with SITE.state(), changes it only with
   SITE.update(), and re-renders on SITE.subscribe() so actions from other
   pages or tabs show up live. Links to other pages use SITE.link(). */
(function () {
'use strict';

const SITE = window.SITE;
const W = SITE.world;
const { $, $$, esc, icon, toast } = SITE;

/* ------------------------------------------------------------ ui state */

// Page-local state (typed query, preview, popovers…). Everything another
// page must see (stock lines, session lines, locks) lives in SITE.state().
const ui = {
  view: 'entry',          // 'resume' | 'entry' | 'summary'
  summaryOf: null,        // id of the session just ended (summary view)
  query: '',
  chosenCardId: null,     // card picked in the suggestions
  selectedId: null,       // printing previewed on the stage (null = preselected)
  add: { cond: null, lang: null },   // "Pour cet ajout" values
  multi: { finish: 'normal', qty: 1 },
  priceOverride: null,    // manual price for the next adds of the stage printing
  editingPrice: false,
  suggest: { open: false, hi: -1 },
  pop: null,              // { type: 'tile', id } | { type: 'setlock' } | { type: 'cond' } | { type: 'lang' }
  popVals: { cond: null, lang: null },
  modal: null,            // below 1024px: 'stage' | 'session'
  lastTrigger: null,
  filterResolve: false,
  editLineId: null,
  edit: null,             // { cond, lang, finish, qty }
  note: '',
  failNext: false,        // mock: the next add fails (8.9 "Échec")
  closing: null,          // motion: the panel playing its exit ('stage' | 'session')
  qtyDir: null,           // motion: last stepper press (+1 / -1), read once by afterC()
  lockLoading: false,     // faked preload of a locked set (8.9 states)
  announce: '',
  sessionKey: null,
};

const mqOne = window.matchMedia('(max-width: 63.99rem)');
const RESUMED_KEY = 'tnt-entry-resumed-';
const isResumed = (id) => { try { return sessionStorage.getItem(RESUMED_KEY + id) === '1'; } catch (_) { return true; } };
const markResumed = (id) => { try { sessionStorage.setItem(RESUMED_KEY + id, '1'); } catch (_) {} };

/* ------------------------------------------------------------- the world */

const S = () => SITE.state();
const openSession = (s) => s.entrySessions.find((x) => x.staffId === s.session.staffId && !x.endedAt);
const lockGroup = (s, sess) => (sess && sess.setLock ? s.setLockGroups.find((g) => g.id === sess.setLock) : null);
const cardName = (s, p) => W.card(s, p.cardId).names.en;
const okLines = (sess) => sess.lines.filter((l) => l.kind === 'add' && l.status === 'ok');
const resolveLines = (sess) => sess.lines.filter((l) => l.kind === 'aside' || l.status === 'failed');
const lastOk = (sess) => { const a = okLines(sess); return a.length ? a.reduce((x, y) => (x.at >= y.at ? x : y)) : null; };
const unitPrice = (s, l) => {
  const sl = l.stockLineId && s.stockLines.find((x) => x.id === l.stockLineId);
  if (sl) return W.linePrice(s, sl);
  return l.price != null ? l.price : W.salePrice(s, l.printingId, l.finish, l.condition, l.language);
};
function totals(s, sess) {
  const ok = okLines(sess);
  return {
    cards: ok.reduce((n, l) => n + l.quantity, 0),
    lines: ok.length,
    value: ok.reduce((n, l) => n + (unitPrice(s, l) || 0) * l.quantity, 0),
    resolve: resolveLines(sess).length,
  };
}
const euroInt = (n) => new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(Math.round(n)) + ' €';

// Session with no open entry for the signed-in staff member: start one.
// Condition defaults to NM and language to French for a new session (A8).
function newSession(prev) {
  const s = S();
  const id = W.uid('es');
  SITE.update((st) => {
    st.entrySessions.push({ id, staffId: st.session.staffId, startedAt: W.nowIso(), lastAddAt: null, endedAt: null, setLock: null, stickyCondition: 'NM', stickyLanguage: 'FR', lines: [], undo: [] });
    st.auditLog.push({ id: W.uid('au'), at: W.nowIso(), staffId: st.session.staffId, type: 'session.start', detail: 'Session de saisie ouverte' + (prev ? ' (la précédente est terminée)' : '') });
  });
  markResumed(id);
  return openSession(S()) || s;
}

// "Pour cet ajout" values given by the locks: a locked value wins; an
// unlocked one keeps the current choice (or the last add's, 4.5).
function lockVals(sess, keepUnlocked) {
  const last = lastOk(sess);
  return {
    cond: sess.stickyCondition || (keepUnlocked ? ui.add.cond : null) || (last ? last.condition : null),
    lang: sess.stickyLanguage || (keepUnlocked ? ui.add.lang : null) || (last ? last.language : null),
  };
}
function syncAddFromLocks(sess, keepUnlocked) {
  Object.assign(ui.add, lockVals(sess, keepUnlocked));
}
// A value changed on the stage (état, langue) overrides the lock for the
// printing on the stage only: it stays for every add of that printing in a
// row, and the locks apply again once another version or card is shown
// (render() resets ui.add when the stage printing changes). Any other
// printing (a tile's +1, Entrée on a tile) adds with the lock values.
const addVals = (printingId) => (printingId && printingId === ui.addFor ? ui.add : lockVals(openSession(S()), true));

/* ------------------------------------------------------- search → model */

const releasedAt = (s, p) => (W.setOf(s, p.setCode) || {}).releasedAt || '';
const byRecency = (s) => (a, b) => releasedAt(s, b).localeCompare(releasedAt(s, a)) || a.number.localeCompare(b.number, 'fr', { numeric: true });

// 8.9 "Printing selection": a printing of the locked sets, else the one
// last chosen for that name in the session, else the most recent regular
// printing. Never automatic: it is only preselected.
function preselect(s, sess, list, lockCodes) {
  if (!list.length) return null;
  if (lockCodes) { const p = list.find((x) => lockCodes.includes(x.setCode)); if (p) return p; }
  const ids = new Set(list.map((p) => p.id));
  const chosen = sess.lines.filter((l) => l.kind === 'add' && ids.has(l.printingId)).sort((a, b) => b.at.localeCompare(a.at))[0];
  if (chosen) return list.find((p) => p.id === chosen.printingId);
  const regular = list.filter((p) => !p.treatment).sort(byRecency(s));
  return regular[0] || list.slice().sort(byRecency(s))[0];
}

function model(s, sess) {
  const group = lockGroup(s, sess);
  const lockCodes = group ? group.codes : null;
  const res = W.search(s, ui.query, { lockCodes });
  const m = { kind: res.kind, lockCodes, group, suggestions: [], printings: [], others: [], card: null, single: false, why: res.why };
  if (res.kind === 'printings') {
    // Number search: kept in the search order (exact number, then the
    // numbers that start with the typed digits); the first is preselected.
    m.printings = res.printings.slice();
    m.exact = res.exact;
    m.mixed = new Set(m.printings.map((p) => p.cardId)).size > 1;
    m.card = W.card(s, m.printings[0].cardId);
    m.single = m.printings.length === 1;
  } else if (res.kind === 'cards') {
    const pick = res.results.find((r) => r.card.id === ui.chosenCardId) || res.results[0];
    m.card = pick.card;
    m.suggestions = res.results.slice(0, 8);
    const all = W.printingsOf(s, m.card.id).slice().sort(byRecency(s));
    if (lockCodes) {
      m.printings = all.filter((p) => lockCodes.includes(p.setCode));
      m.others = all.filter((p) => !lockCodes.includes(p.setCode));
      // No printing of the card in the locked sets: say so, list the others.
      if (!m.printings.length) { m.printings = m.others; m.others = []; m.noneInLock = true; }
    } else m.printings = all;
  }
  if (m.printings.length) {
    const pre = m.kind === 'printings' ? m.printings[0] : preselect(s, sess, m.printings, lockCodes);
    m.pre = pre;
    m.printings = [pre].concat(m.printings.filter((p) => p !== pre));
    const every = m.printings.concat(m.others);
    m.selected = every.find((p) => p.id === ui.selectedId) || pre;
    m.count = every.length;
  } else m.count = 0;
  return m;
}

// The suggestions list stays open while typing, even for a single matching
// card: the card is loaded only once it is chosen (Entrée or a click).
const suggestOpen = (m) => ui.suggest.open && m.kind === 'cards' && m.suggestions.length > 0;

// Selected card glow: same colours and logic as the search-results colour
// glow (one colour → its glow; several colours or colourless → no glow).
const glowKey = (card) => (card && card.colors && card.colors.length === 1 && card.colors[0] !== 'C' ? card.colors[0].toLowerCase() : null);

/* ----------------------------------------------------------- formatting */

const setcode = (code) => `<span class="se-setcode">${esc(code)}</span>`;
const condBadge = (s, c) => `<span class="se-cond se-cond--${c.toLowerCase()}" title="${esc(W.condName(s, c))}">${c}</span>`;
const langBadge = (s, l) => `<span class="se-lang" title="${esc(W.langName(s, l))}">${l}</span>`;
const finishBadge = (s, f) => `<span class="se-finish${f !== 'normal' ? ' se-finish--' + f : ''}">${esc(W.finishLabel(s, f))}</span>`;
// Faked: « Simuler des images lentes » (« Proto » panel) delays every card
// image of the stage and the Versions grid by 0.5–1.3 s so the loading
// state can be seen (local images otherwise load instantly).
const BLANK = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
function cardImg(s, p, cls, eager) {
  const alt = `${cardName(s, p)} — ${p.setCode} #${p.number}`;
  if (p.image && ui.slowImages) return `<img class="se-card-img${cls ? ' ' + cls : ''}" src="${BLANK}" data-src="${p.image}" alt="${esc(alt)}" width="488" height="680">`;
  if (p.image) return `<img class="se-card-img${cls ? ' ' + cls : ''}" src="${p.image}" alt="${esc(alt)}" width="488" height="680" ${eager ? '' : 'loading="lazy" '}decoding="async">`;
  // Labelled 63:88 placeholder (8.9 "image not loaded yet").
  return `<span class="se-card-ph${cls ? ' ' + cls : ''}" role="img" aria-label="${esc(alt)}"><b>${esc(cardName(s, p))}</b><span>${esc(p.setCode)} #${esc(p.number)}</span></span>`;
}
const finishesOf = (p) => p.finishes;
const mainFinish = (p) => (p.finishes.includes('normal') ? 'normal' : p.finishes[0]);
// Second add target: Foil, else Etched (8.9 open point, proposed default).
const specialFinish = (p) => (p.finishes.includes('foil') ? 'foil' : p.finishes.includes('etched') ? 'etched' : null);
const addLabel = (f) => (f === 'normal' ? '+1' : f === 'foil' ? 'Foil +1' : 'Etched +1');
const valsText = (v) => (v.cond && v.lang ? `${v.cond} · ${v.lang}` : 'à préciser');

/* ---------------------------------------------------------------- views */

function viewResume(s, sess) {
  const t = totals(s, sess);
  const last = lastOk(sess);
  const lp = last && W.printing(s, last.printingId);
  const g = lockGroup(s, sess);
  const day = W.dayShort(sess.startedAt);
  return `
  <h1 class="se-visually-hidden">Saisie de stock</h1>
  <div class="se-body se-body--resume">
  <div class="se-left">
    <section class="se-search se-search--inert" aria-label="Saisie d'une carte" inert>
      <span class="se-setlock se-setlock--inert" aria-hidden="true">${icon('unlock')}<span class="se-setlock-label">Verrouiller un set</span><kbd class="se-kbd se-kbd--label">Alt+S</kbd>${icon('chevron')}</span>
      <div class="se-search-field">
        ${icon('search')}
        <input class="se-input" type="text" placeholder="Nom, numéro ou code + numéro (ex. MH3 123)" aria-label="Carte" autocomplete="off" disabled data-testid="stock-entry-field">
      </div>
    </section>
    <div class="se-resume-wrap">
    <section class="se-resume" aria-labelledby="se-resume-title">
      <div>
        <h2 class="se-resume-title" id="se-resume-title">Une session de saisie est en cours</h2>
        <p class="se-resume-text">Vous l'avez commencée le ${esc(W.dayTime(sess.startedAt))}.${sess.lastAddAt ? ` Dernier ajout le ${esc(W.dayTime(sess.lastAddAt))}.` : ''} La saisie reste en pause tant que vous ne l'avez pas reprise.</p>
      </div>
      <dl class="se-resume-facts">
        <dt>Cartes</dt><dd class="se-num">${t.cards}</dd>
        <dt>Lignes</dt><dd class="se-num">${t.lines}</dd>
        <dt>Valeur estimée</dt><dd class="se-num">${W.euro(t.value)}</dd>
        <dt>À résoudre</dt><dd>${t.resolve ? `<span class="se-status se-status--warning">${icon('alert')}${t.resolve} ligne${t.resolve > 1 ? 's' : ''}</span>` : 'Aucune'}</dd>
        <dt>Verrou de set</dt><dd>${g ? esc(g.label) : 'Aucun'}</dd>
        <dt>Valeurs verrouillées</dt><dd>${sess.stickyCondition ? condBadge(s, sess.stickyCondition) : ''}${sess.stickyLanguage ? langBadge(s, sess.stickyLanguage) : ''}${!sess.stickyCondition && !sess.stickyLanguage ? 'Aucune' : ''}</dd>
        <dt>Dernier ajout</dt><dd>${lp ? `${esc(cardName(s, lp))} ${setcode(lp.setCode)}<span class="se-print-num">#${esc(lp.number)}</span>` : 'Aucun'}</dd>
      </dl>
      <div class="se-resume-actions">
        <button class="se-btn-primary" type="button" data-act="resume" data-testid="session-resume" data-fk="resume">Reprendre la session du ${esc(day)} (${t.cards} carte${t.cards > 1 ? 's' : ''}) <kbd class="se-kbd">Entrée</kbd></button>
        <button class="se-btn-secondary" type="button" data-act="new-session" data-testid="session-new">Nouvelle session</button>
      </div>
      <p class="se-resume-note">Une nouvelle session termine celle du ${esc(day)}${day.endsWith('.') ? '' : '.'} Les cartes déjà ajoutées restent en stock et ses lignes à résoudre restent consultables.</p>
    </section>
    </div>
  </div>
  </div>`;
}

// Prototype addition (no anchor): the end-of-session summary of 8.9
// ("Terminer la session" shows cards, lines, value, lines left to resolve),
// built from the resume card.
function viewSummary(s, sess) {
  const t = totals(s, sess);
  return `
  <h1 class="se-visually-hidden">Saisie de stock</h1>
  <div class="se-body se-body--resume">
  <div class="se-left">
    <div class="se-resume-wrap">
    <section class="se-resume" aria-labelledby="se-sum-title">
      <div>
        <h2 class="se-resume-title" id="se-sum-title" tabindex="-1">Session terminée</h2>
        <p class="se-resume-text">Commencée le ${esc(W.dayTime(sess.startedAt))}, terminée le ${esc(W.dayTime(sess.endedAt))}. Les cartes ajoutées sont déjà en stock et visibles des clients.</p>
      </div>
      <dl class="se-resume-facts">
        <dt>Cartes</dt><dd class="se-num">${t.cards}</dd>
        <dt>Lignes</dt><dd class="se-num">${t.lines}</dd>
        <dt>Valeur estimée</dt><dd class="se-num">${W.euro(t.value)}</dd>
        <dt>À résoudre</dt><dd>${t.resolve ? `<span class="se-status se-status--warning">${icon('alert')}${t.resolve} ligne${t.resolve > 1 ? 's' : ''}</span>` : 'Aucune'}</dd>
      </dl>
      <div class="se-resume-actions">
        <button class="se-btn-primary" type="button" data-act="start-after-summary" data-fk="start">Nouvelle session <kbd class="se-kbd">Entrée</kbd></button>
        <a class="se-btn-secondary" href="${SITE.link('/admin/stock/')}">Voir le stock</a>
      </div>
    </section>
    </div>
  </div>
  </div>`;
}

function entryShell() {
  return `
  <h1 class="se-visually-hidden">Saisie de stock</h1>
  <div class="se-body">
  <div class="se-left">
    <section class="se-search" aria-label="Saisie d'une carte">
      <span class="se-slot" id="r-setlock"></span>
      <div class="se-search-field">
        ${icon('search')}
        <input id="se-entry" class="se-input" type="text" placeholder="Nom, numéro ou code + numéro (ex. MH3 123)" aria-label="Carte" autocomplete="off" spellcheck="false"
          role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="se-suggest" data-testid="stock-entry-field">
        <span class="se-search-count" id="r-count" aria-live="polite"></span>
      </div>
    </section>
    <span class="se-slot" id="r-float"></span>
    <div class="se-work">
      <section class="se-lockbar" id="r-lockbar" aria-label="Valeurs verrouillées pour les ajouts"></section>
      <section class="se-panel se-stage" id="se-stage"></section>
      <section class="se-panel se-picker" id="r-picker" aria-labelledby="se-picker-title"></section>
    </div>
  </div>
  <aside class="se-panel se-session" id="se-session" aria-labelledby="se-session-title"></aside>
  </div>`;
}

function setLockSlot(s, sess) {
  const g = lockGroup(s, sess);
  if (!g) {
    return `<button class="se-setlock" type="button" data-act="pop-setlock" data-fk="setlock" data-testid="set-lock" aria-haspopup="dialog" aria-expanded="${ui.pop && ui.pop.type === 'setlock'}" aria-label="Verrouiller un set (Alt+S)">${icon('unlock')}<span class="se-setlock-label">Verrouiller un set</span><kbd class="se-kbd se-kbd--label">Alt+S</kbd><span class="se-chev" aria-hidden="true">${icon('chevron')}</span></button>`;
  }
  return `<div class="se-setlock se-setlock--locked" data-testid="set-lock">${icon('lock')}<span class="se-setlock-label">${esc(g.label)}${ui.lockLoading ? '<span class="se-visually-hidden"> · chargement</span>' : ''}</span>${ui.lockLoading ? `<span class="se-setlock-progress" aria-hidden="true" style="animation-delay:-${Math.round(performance.now() - ui.lockLoadingAt)}ms"></span>` : ''}<button class="se-lock-remove" type="button" data-act="unlock-set" data-fk="unlock-set" aria-label="Retirer le verrou ${esc(g.label)}">${icon('x')}</button><button class="se-chev" type="button" data-act="pop-setlock" data-fk="setlock-chev" aria-haspopup="dialog" aria-expanded="${ui.pop && ui.pop.type === 'setlock'}" aria-label="Changer le set verrouillé">${icon('chevron')}</button></div>`;
}

function floats(s, sess, m) {
  let html = '';
  // Suggestions (4.1 combobox): open as soon as one card matches (D38).
  const showSuggest = suggestOpen(m);
  if (showSuggest) {
    html += `<div class="se-suggest" id="se-suggest" role="listbox" aria-label="Cartes trouvées">
      ${ui.suggest.hi >= 0 ? '<span class="se-suggest-ind" aria-hidden="true"></span>' : ''}
      <p class="se-suggest-head">${m.suggestions.length === 1
        ? '1 carte correspond · <kbd class="se-kbd se-kbd--mini">Entrée</kbd> pour la choisir'
        : `${m.suggestions.length} cartes correspondent · <kbd class="se-kbd se-kbd--mini">↓</kbd> pour parcourir, Entrée pour choisir`}</p>
      ${m.suggestions.map((r, i) => {
        const shown = r.card.names[r.lang] || r.card.names.en;
        const alt = r.card.names.fr && r.lang !== 'fr' ? r.card.names.fr : (r.lang === 'fr' ? r.card.names.en : '');
        const n = W.printingsOf(s, r.card.id).length;
        const isCur = m.card && m.card.id === r.card.id;
        return `<div class="se-suggest-row${i === ui.suggest.hi ? ' is-hi' : ''}" role="option" id="se-sg-${i}" aria-selected="${i === ui.suggest.hi}" data-act="choose-card" data-id="${r.card.id}">
          <span class="se-suggest-name">${esc(shown)}${alt && alt !== shown ? `<span class="se-muted"> · ${esc(alt)}</span>` : ''}</span>
          <span class="se-suggest-meta">${n} version${n > 1 ? 's' : ''}${isCur ? ' · affichée' : ''}</span>
          ${i === ui.suggest.hi ? '<kbd class="se-kbd se-kbd--mini">Entrée</kbd>' : ''}
        </div>`;
      }).join('')}
    </div>`;
  }
  if (ui.pop && ui.pop.type === 'setlock') {
    const g = lockGroup(s, sess);
    html += `<div class="se-popover se-popover--down se-popover--setlock" role="dialog" aria-label="Verrouiller un set" data-pop>
      <div class="se-pop-group"><span class="se-pop-label">Sets d’une même sortie, verrouillés ensemble</span>
      ${s.setLockGroups.map((x) => `<button class="se-btn-secondary se-pop-option${g && g.id === x.id ? ' is-current' : ''}" type="button" data-act="lock-set" data-id="${x.id}" data-fk="lockset-${x.id}"><span><b>${esc(x.label)}</b> <span class="se-muted">${esc(x.note)}</span></span>${g && g.id === x.id ? icon('check') : ''}</button>`).join('')}
      </div>
      ${g ? `<button class="se-btn-secondary" type="button" data-act="unlock-set">Retirer le verrou</button>` : ''}
    </div>`;
  }
  return html;
}

function lockbar(s, sess) {
  const cell = (kind) => {
    const isCond = kind === 'cond';
    const v = isCond ? sess.stickyCondition : sess.stickyLanguage;
    const label = isCond ? 'État' : 'Langue';
    const key = isCond ? 'Alt+1…7' : 'Alt+L';
    const open = !!(ui.pop && ui.pop.type === kind);
    const name = v ? (isCond ? W.condName(s, v) : W.langName(s, v)) : '';
    // The whole control is one dropdown: a hit button covers the badge and
    // the chevron (hover and click anywhere open the list); the badge is
    // display only. Only the clear cross sits above the hit button.
    const hit = `<button class="se-dd-hit" type="button" data-act="pop-${kind}" data-fk="dd-${kind}" aria-haspopup="dialog" aria-expanded="${open}" aria-labelledby="se-l-${kind} se-v-${kind}"></button>`;
    const chev = `<span class="se-chev" aria-hidden="true">${icon('chevron')}</span>`;
    const ctl = v
      ? `<div class="se-lockcell-ctl se-dd${open ? ' is-open' : ''}" data-testid="sticky-${isCond ? 'condition' : 'language'}">${hit}<span class="se-tag${isCond ? ' se-tag--cond se-cond--' + v.toLowerCase() : ''}" title="${esc(name)}"><span class="se-tag-value" id="se-v-${kind}"><b>${v}</b><span class="se-tag-name"> · ${esc(name)}</span></span><button class="se-tag-x" type="button" data-act="unlock-${kind}" data-fk="unlock-${kind}" aria-label="Déverrouiller ${isCond ? "l'état" : 'la langue'} (${esc(isCond ? v : name)})">${icon('x')}</button></span>${chev}</div>`
      : `<div class="se-lockcell-ctl se-dd${open ? ' is-open' : ''}" data-testid="sticky-${isCond ? 'condition' : 'language'}">${hit}<span class="se-tag se-tag--empty"><span class="se-tag-value" id="se-v-${kind}">Non verrouillé</span></span>${chev}</div>`;
    const list = isCond ? s.conditions : s.languages;
    const pop = open ? `<div class="se-popover se-popover--down" role="dialog" aria-label="${label} verrouillé${isCond ? '' : 'e'}" data-pop>
      <div class="se-pop-group"><span class="se-pop-label" id="se-pl-${kind}">${isCond ? 'Verrouiller l’état' : 'Verrouiller la langue'}</span>
      <div class="se-chipgrid${isCond ? '' : ' se-chipgrid--lang'}" role="radiogroup" aria-labelledby="se-pl-${kind}">${list.map((x) => `<button class="se-chip${isCond ? ' se-cond--' + x.code.toLowerCase() : ''}" type="button" role="radio" aria-checked="${v === x.code}" title="${esc(x.name)}" data-act="lock-${kind}" data-v="${x.code}" data-fk="lock-${kind}-${x.code}">${x.code}</button>`).join('')}</div></div>
      ${v ? `<button class="se-btn-secondary" type="button" data-act="unlock-${kind}">Déverrouiller</button>` : ''}
    </div>` : '';
    return `<div class="se-lockcell se-lockcell--anchor"><span class="se-control-label" id="se-l-${kind}">${icon(v ? 'lock' : 'unlock')}${label} <kbd class="se-kbd se-kbd--label">${key}</kbd></span>${ctl}${pop}</div>`;
  };
  return cell('cond') + '<span class="se-lockbar-rule" aria-hidden="true"></span>' + cell('lang');
}

function sparkSvg(series) {
  const pts = series.map((x, i) => ({ i, v: x.trend })).filter((x) => x.v != null);
  const xs = (i) => 8 + i * (202 / 7);
  const vals = pts.map((p) => p.v);
  // Minimum vertical span of 15 % of the last price, so a flat price does
  // not look like a big swing once scaled to the chart height.
  let min = Math.min.apply(null, vals), max = Math.max.apply(null, vals);
  const span = Math.max(max - min, vals[vals.length - 1] * 0.15);
  const mid = (max + min) / 2; min = mid - span / 2; max = mid + span / 2;
  const ys = (v) => 62 - ((v - min) / (max - min)) * 50;
  const line = pts.map((p) => xs(p.i).toFixed(1) + ',' + ys(p.v).toFixed(1)).join(' ');
  const first = pts[0], last = pts[pts.length - 1];
  const area = pts.length > 1 ? `<path class="se-spark-area" d="M${pts.map((p) => xs(p.i).toFixed(1) + ',' + ys(p.v).toFixed(1)).join(' L')} L${xs(last.i).toFixed(1)},66 L${xs(first.i).toFixed(1)},66 Z"/>` : '';
  return { svg: `<line class="se-spark-grid" x1="8" x2="210" y1="12" y2="12"/><line class="se-spark-grid" x1="8" x2="210" y1="37" y2="37"/><line class="se-spark-grid" x1="8" x2="210" y1="62" y2="62"/>${area}<polyline class="se-spark-line" points="${line}" pathLength="1" stroke-dasharray="1"/><circle class="se-spark-dot" cx="${xs(last.i).toFixed(1)}" cy="${ys(last.v).toFixed(1)}" r="3.5"/>`, first, last };
}

function trendCard(s, p, finish) {
  const t = W.trend(s, p.id, finish);
  const sp = sparkSvg(t.series);
  const fl = W.finishLabel(s, finish);
  let sentence;
  if (!t.available) {
    sentence = `<p class="se-trend se-trend--flat">${icon('trend-flat')}<span><b>Tendance indisponible</b> : prix ${fl.toLowerCase()} relevé depuis moins de 7 jours.</span></p>`;
  } else {
    const ic = t.key.includes('up') ? 'trend-up' : t.key.includes('down') ? 'trend-down' : 'trend-flat';
    sentence = `<p class="se-trend se-trend--${t.key}">${icon(ic)}<span><b>${t.level}</b> : ${W.signedEuro(t.delta)} (${W.signedPct(t.r)}) les 7 derniers jours.</span></p>`;
  }
  const from = t.available ? `J-7 · ${W.euro(t.p7)}` : `${W.dayShort(t.series[sp.first.i].date)} · ${W.euro(sp.first.v)}`;
  return `<section class="se-inset-card se-trendcard" aria-label="Évolution du prix sur 7 jours">
    <div class="se-trend-head"><b>Évolution du prix</b><span>7 derniers jours · ${esc(fl)}</span></div>
    <svg class="se-spark" viewBox="0 0 218 72" role="img" aria-label="Courbe du prix Cardmarket ${esc(fl.toLowerCase())}, de ${esc(W.euro(sp.first.v))} à ${esc(W.euro(sp.last.v))}">${sp.svg}</svg>
    <div class="se-trend-axis"><span>${from}</span><span>auj. · ${W.euro(sp.last.v)}</span></div>
    ${sentence}
  </section>`;
}

function chips(s, kind, current, act, fkPrefix) {
  const isCond = kind === 'cond';
  const list = isCond ? s.conditions : s.languages;
  return list.map((x) => `<button class="se-chip${isCond ? ' se-cond--' + x.code.toLowerCase() : ''}" type="button" role="radio" aria-checked="${current === x.code}" title="${esc(x.name)}" data-act="${act}" data-kind="${kind}" data-v="${x.code}" data-fk="${fkPrefix}-${kind}-${x.code}">${x.code}</button>`).join('');
}

function stageEmpty(s, sess, m) {
  if (m.kind === 'none') {
    return `<div class="se-sheet-bar"><span class="se-sheet-label">Mettre de côté</span><button class="se-sheet-close" type="button" data-close aria-label="Fermer">${icon('x')}</button></div>
      <div class="se-notfound">
        <h2 class="se-notfound-title" id="se-notfound-title">Aucune carte pour « ${esc(ui.query.trim())} »</h2>
        <p class="se-notfound-text">Mettez la carte de côté pour continuer la pile. Elle n'entre pas dans le stock et rejoint les lignes « À résoudre » de la session.</p>
        <div><label class="se-control-label" for="se-note">Note (facultative)</label><input id="se-note" class="se-note-input" type="text" placeholder="ex. promo japonaise, bord abîmé" autocomplete="off" value="${esc(ui.note)}" data-fk="note"></div>
        <button class="se-add-primary" type="button" data-act="set-aside" data-testid="set-aside" data-fk="set-aside"><span class="se-add-text"><span class="se-add-big">Mettre de côté</span><span class="se-add-sub">Texte saisi : « ${esc(ui.query.trim())} »</span></span><kbd class="se-kbd">Ctrl+Entrée</kbd></button>
      </div>`;
  }
  // Prototype addition: the empty field (start, after a set aside or once
  // the user clears it; an add keeps the card, D37) reuses the not-found
  // block layout.
  const g = lockGroup(s, sess);
  return `<div class="se-notfound">
      <h2 class="se-notfound-title" id="se-notfound-title">Carte suivante</h2>
      <p class="se-notfound-text">${g ? `Set verrouillé : ${esc(g.label)}. Tapez le numéro de collection (ou un nom), puis Entrée.` : 'Tapez quelques lettres du nom (dans l’une des 5 langues), un numéro de collection ou un code de set et un numéro, puis cliquez « +1 » sur la bonne version ou appuyez sur Entrée.'}</p>
    </div>`;
}

function stage(s, sess, m) {
  const p = m.selected;
  const editing = ui.editLineId && sess.lines.find((l) => l.id === ui.editLineId);
  const vals = editing ? { cond: ui.edit.cond, lang: ui.edit.lang } : ui.add;
  const shownFinish = editing ? ui.edit.finish : (p.finishes.includes(ui.multi.finish) ? ui.multi.finish : mainFinish(p));
  const sl = editing && s.stockLines.find((x) => x.id === editing.stockLineId);
  const manual = editing ? (sl && sl.priceMode === 'manual') : ui.priceOverride != null;
  const price = editing ? (sl ? W.linePrice(s, sl) : null) : (ui.priceOverride != null ? ui.priceOverride : W.salePrice(s, p.id, shownFinish, vals.cond || 'NM', vals.lang || 'FR'));
  const set = W.setOf(s, p.setCode);
  const locked = { cond: sess.stickyCondition, lang: sess.stickyLanguage };
  const ready = !!(vals.cond && vals.lang);
  const big = m.single && !editing;
  const overridden = !editing && ((locked.cond && vals.cond !== locked.cond) || (locked.lang && vals.lang !== locked.lang));

  let sub;
  if (editing) sub = 'Modification de la ligne de la session : état, langue, finition, quantité et prix.';
  else if (overridden) sub = `Différent du verrou (${[locked.cond, locked.lang].filter(Boolean).join(' · ')}) : gardé pour les ajouts suivants de cette version. Le verrou revient dès que vous changez de version ou de carte.`;
  else if (locked.cond && locked.lang) sub = `Modifiable à la volée : le changement reste pour les ajouts suivants de cette version. Le verrou (${locked.cond} · ${locked.lang}) revient à la version ou carte suivante.`;
  else if (locked.cond || locked.lang) sub = `Modifiable à la volée : le changement reste pour les ajouts suivants de cette version, puis le verrou (${locked.cond || locked.lang}) revient ; ${locked.cond ? 'la langue' : "l'état"} se choisit à chaque ajout.`;
  else if (ready) sub = `Rien n'est verrouillé : valeurs reprises du dernier ajout (${vals.cond} · ${vals.lang}), à confirmer à chaque ajout.`;
  else sub = "Rien n'est verrouillé : l'état et la langue se choisissent à chaque ajout.";
  const missing = !vals.cond && !vals.lang ? 'un état et une langue' : !vals.cond ? 'un état' : 'une langue';
  const prompt = ready ? '' : `<p class="se-quick-prompt" id="se-quick-prompt">${icon('alert')}<span>Choisissez ${missing} pour ajouter.</span></p>`;
  const dis = ready ? '' : ' disabled aria-describedby="se-quick-prompt"';

  const priceHtml = ui.editingPrice
    ? `<p class="se-price">Prix <input class="se-price-input" id="se-price-input" type="text" inputmode="decimal" value="${price != null ? String(price.toFixed(2)).replace('.', ',') : ''}" aria-label="Prix manuel en euros" data-fk="price-input"> € ${finishBadge(s, shownFinish)}</p>`
    : `<p class="se-price">Prix <strong class="se-num">${W.euro(price)}</strong> ${finishBadge(s, shownFinish)} <button class="se-price-mode" type="button" data-act="edit-price" data-fk="price-mode" aria-label="${manual ? 'Prix manuel, cliquer pour le modifier' : 'Prix calculé par la règle, cliquer pour le modifier'}">${manual ? '(manuel)' : 'règle'}</button>${manual && !editing ? ` <button class="se-price-mode" type="button" data-act="reset-price" data-fk="price-reset">revenir à la règle</button>` : ''}</p>`;

  const spec = specialFinish(p);
  const main = mainFinish(p);
  const ctas = [main, spec].filter((f, i, a) => f && a.indexOf(f) === i);
  const ctaHtml = ctas.map((f) => {
    const cls = f === 'normal' ? 'se-add-primary' : 'se-add-secondary';
    const key = f === main ? 'Entrée' : 'Maj+Entrée';
    return `<button class="${cls}" type="button" data-act="add" data-id="${p.id}" data-finish="${f}" data-qty="1" data-testid="${f === 'normal' ? 'add-sticky' : 'add-other-finish'}" data-fk="cta-${f}"${dis}>
      <span class="se-add-text"><span class="se-add-big">${addLabel(f)}</span><span class="se-add-sub">${esc(W.finishLabel(s, f))} · ${valsText(vals)}</span></span><kbd class="se-kbd">${key}</kbd>
    </button>`;
  }).join('');
  const multiFinish = p.finishes.includes(ui.multi.finish) ? ui.multi.finish : main;
  const editFinish = editing ? ui.edit.finish : multiFinish;
  const seg = p.finishes.map((f) => `<button class="se-segmented-btn${f !== 'normal' ? ' se-segmented-btn--foil' : ''}" type="button" role="radio" aria-checked="${f === editFinish}" data-act="${editing ? 'edit-finish' : 'multi-finish'}" data-v="${f}" data-fk="seg-${f}">${esc(W.finishLabel(s, f))}</button>`).join('');
  const qty = editing ? ui.edit.qty : ui.multi.qty;
  const stepper = `<div class="se-stepper" role="group" aria-labelledby="se-l-qty"><button class="se-stepper-btn" type="button" data-act="qty" data-d="-1" data-fk="qty-minus" aria-label="Retirer un exemplaire"${qty <= 1 ? ' disabled' : ''}>${icon('minus')}</button><span class="se-stepper-value" aria-live="polite">${qty}</span><button class="se-stepper-btn" type="button" data-act="qty" data-d="1" data-fk="qty-plus" aria-label="Ajouter un exemplaire">${icon('plus')}</button></div>`;

  const actions = editing
    ? `<div class="se-multi">
        <span class="se-multi-label" id="se-l-qty">Finition et quantité de la ligne</span>
        <div class="se-multi-ctl"><div class="se-segmented" role="radiogroup" aria-label="Finition de la ligne">${seg}</div>${stepper}</div>
      </div>
      <div class="se-edit-actions">
        <button class="se-btn-primary" type="button" data-act="save-edit" data-fk="save-edit"${dis}>Enregistrer la ligne</button>
        <button class="se-btn-secondary" type="button" data-act="cancel-edit" data-fk="cancel-edit">Fermer sans modifier</button>
      </div>`
    : `<div class="se-cta-stack${ctas.length === 1 ? ' se-cta-stack--one' : ''}">${ctaHtml}</div>
      <div class="se-multi">
        <span class="se-multi-label" id="se-l-qty">Plusieurs exemplaires</span>
        <div class="se-multi-ctl">
          <div class="se-segmented" role="radiogroup" aria-label="Finition des exemplaires">${seg}</div>
          ${stepper}
        </div>
        <button class="se-multi-btn" type="button" data-act="add" data-id="${p.id}" data-finish="${multiFinish}" data-qty="${qty}" data-testid="add-quantity" data-fk="multi-add"${dis}><span>Ajouter ×${qty}</span><span class="se-multi-sep" aria-hidden="true"></span><small>${esc(W.finishLabel(s, multiFinish))} · ${valsText(vals)}</small></button>
      </div>`;

  return { big, html: `<div class="se-sheet-bar"><span class="se-sheet-label">${editing ? 'Ligne de la session' : 'Carte sélectionnée'}</span><button class="se-sheet-close" type="button" data-close aria-label="Fermer la fiche">${icon('x')}</button></div>
    <div class="se-sg">
      <div class="se-lcol">
        ${cardImg(s, p, 'se-stage-card', true)}
      </div>
      <div class="se-info">
        <div class="se-info-top">
          <div>
            <h2 class="se-card-name" id="se-stage-title">${esc(cardName(s, p))}</h2>
            <p class="se-card-line">${setcode(p.setCode)}${esc(set ? set.name : p.setCode)} · <span class="se-print-num">#${esc(p.number)}</span> · ${esc(p.rarity)}${p.treatment ? ' · ' + esc(p.treatment) : ''}</p>
          </div>
          ${priceHtml}
        </div>
        <section class="se-inset-card se-quick${ready ? '' : ' se-inset-card--prompt'}" aria-labelledby="se-quick-title">
          <h3 class="se-quick-title" id="se-quick-title">${editing ? 'Ligne de la session' : 'Pour cet ajout'}</h3>
          <p class="se-quick-sub">${sub}</p>
          ${prompt}
          <span class="se-quick-label" id="se-q-cond">État</span>
          <div class="se-chipgrid" role="radiogroup" aria-labelledby="se-q-cond">${chips(s, 'cond', vals.cond, editing ? 'edit-val' : 'add-val', 'q')}</div>
          <span class="se-quick-label" id="se-q-lang">Langue</span>
          <div class="se-chipgrid se-chipgrid--lang" role="radiogroup" aria-labelledby="se-q-lang">${chips(s, 'lang', vals.lang, editing ? 'edit-val' : 'add-val', 'q')}</div>
        </section>
        ${actions}
      </div>
      ${trendCard(s, p, shownFinish)}
    </div>` };
}

function tile(s, sess, m, p) {
  const sel = m.selected && m.selected.id === p.id;
  const pre = m.pre && m.pre.id === p.id;
  const fullyLocked = sess.stickyCondition && sess.stickyLanguage;
  const v = addVals(p.id);
  const desc = `${p.setCode} #${p.number}${p.treatment ? ' ' + p.treatment : ''}${pre ? ', version présélectionnée' : ''}`;
  let actions;
  if (fullyLocked) {
    const fs = [mainFinish(p), specialFinish(p)].filter((f, i, a) => f && a.indexOf(f) === i);
    actions = `<div class="se-print-actions${fs.length === 1 ? ' se-print-actions--one' : ''}">${fs.map((f) => `<button class="se-add-mini${f !== 'normal' ? ' se-add-mini--foil' : ''}" type="button" data-act="add" data-id="${p.id}" data-finish="${f}" data-qty="1" data-testid="${f === 'normal' ? 'add-sticky' : 'add-other-finish'}" data-fk="tile-${p.id}-${f}" aria-label="${addLabel(f)} ${esc(p.setCode)} #${esc(p.number)} ${esc(W.finishLabel(s, f))}, ${v.cond}, ${v.lang}">${addLabel(f)}</button>`).join('')}</div>`;
  } else {
    const open = ui.pop && ui.pop.type === 'tile' && ui.pop.id === p.id;
    const pv = ui.popVals;
    const ready = pv.cond && pv.lang;
    const fs = [mainFinish(p), specialFinish(p)].filter((f, i, a) => f && a.indexOf(f) === i);
    actions = `<div class="se-print-actions se-print-actions--one"><button class="se-add-trigger" type="button" data-act="pop-tile" data-id="${p.id}" data-fk="trigger-${p.id}" aria-haspopup="dialog" aria-expanded="${open}" aria-label="Ajouter ${esc(p.setCode)} #${esc(p.number)}">${icon('plus', 'se-icon--plus')}<span>Ajouter</span>${icon('chevron')}</button>${open ? `<div class="se-popover" role="dialog" aria-label="Ajouter ${esc(p.setCode)} #${esc(p.number)}" data-testid="add-popover" data-pop>
        <div class="se-pop-group"><span class="se-pop-label" id="se-pop-cond">État</span><div class="se-chipgrid" role="radiogroup" aria-labelledby="se-pop-cond">${chips(s, 'cond', pv.cond, 'pop-val', 'p')}</div></div>
        <div class="se-pop-group"><span class="se-pop-label" id="se-pop-lang">Langue</span><div class="se-chipgrid se-chipgrid--lang" role="radiogroup" aria-labelledby="se-pop-lang">${chips(s, 'lang', pv.lang, 'pop-val', 'p')}</div></div>
        <div class="se-pop-actions">${fs.map((f, i) => `<button class="se-add-mini${f === 'normal' ? ' se-add-mini--primary' : ' se-add-mini--foil'}" type="button" data-act="pop-add" data-id="${p.id}" data-finish="${f}" data-testid="${f === 'normal' ? 'add-sticky' : 'add-other-finish'}" data-fk="popadd-${f}"${ready ? '' : ' disabled'}${fs.length === 1 && i === 0 ? ' style="grid-column: 1 / -1"' : ''}>${addLabel(f)}</button>`).join('')}</div>
      </div>` : ''}</div>`;
  }
  return `<li class="se-print${sel ? ' is-selected' : ''}" data-testid="printing-option" data-key="${p.id}">
    <div class="se-print-visual"><button class="se-print-select" type="button" data-act="select" data-id="${p.id}" data-fk="sel-${p.id}" aria-pressed="${sel}" aria-label="Aperçu : ${esc(desc)}">
      ${cardImg(s, p)}${sel ? `<span class="se-selected-tag" title="Sélectionnée">${icon('check')}</span>` : ''}
    </button><button class="se-peek" type="button" data-act="peek" data-id="${p.id}" data-fk="peek-${p.id}" aria-haspopup="dialog" aria-label="Voir la fiche : ${esc(desc)}">${icon('eye')}</button></div>
    <p class="se-print-caption">${setcode(p.setCode)}<span class="se-print-num">#${esc(p.number)}</span></p>
    <p class="se-treatment"${m.mixed ? ` title="${esc(cardName(s, p))}"` : ''}>${esc(m.mixed ? cardName(s, p) + (p.treatment ? ' · ' + p.treatment : '') : p.treatment)}</p>
    ${actions}
  </li>`;
}

const FORMS = `<div class="se-forms">
    <p class="se-forms-title">Formes de recherche reconnues</p>
    <ul class="se-forms-list">
      <li>Un nom ou son début, dans l'une des 5 langues : <span class="se-code">foudre</span> <span class="se-code">light bolt</span></li>
      <li>Un set suivi d'un nom : <span class="se-code">MH2 ragavan</span></li>
      <li>Un code de set et un numéro, ou son début : <span class="se-code">MH2 138</span> <span class="se-code">MH2 13</span></li>
      <li>Un numéro de collection ou son début, dans tous les sets : <span class="se-code">138</span> <span class="se-code">13</span></li>
    </ul>
    <p>Les fautes de frappe ne sont pas corrigées : vérifiez l'orthographe du nom.</p>
  </div>`;

const PICKER_HINT = `<p class="se-hint"><kbd class="se-kbd se-kbd--mini">↑</kbd><kbd class="se-kbd se-kbd--mini">↓</kbd><kbd class="se-kbd se-kbd--mini">←</kbd><kbd class="se-kbd se-kbd--mini">→</kbd><span class="se-hint-text"><span class="se-hint-wide">naviguer · clic : aperçu</span><span class="se-hint-narrow">œil : fiche</span></span></p>`;

function pickerEmpty(m) {
  const aside = m.kind === 'none' ? `<button class="se-aside-open" type="button" data-act="peek-aside" data-fk="aside-open" aria-haspopup="dialog" aria-expanded="${ui.modal === 'stage'}">Mettre de côté</button>` : '';
  return `<div class="se-panel-head"><h2 class="se-panel-title" id="se-picker-title">Versions <span class="se-muted">(0)</span></h2>${aside}</div>${FORMS}`;
}

const pickerHead = (m) => `<h2 class="se-panel-title" id="se-picker-title">Versions <span class="se-muted">(${m.count})</span></h2>${PICKER_HINT}`;

function pickerItems(s, sess, m) {
  const g = m.group;
  let notes = '';
  const num = m.kind === 'printings' ? ui.query.trim().split(/\s+/).pop() : '';
  let top = '';
  if (m.single && m.why === 'number' && g) notes = `<li class="se-picker-notes" data-key="note-single"><p>Seule version n° ${esc(m.printings[0].number)} dans ${esc(g.label)}. Entrée l'ajoute directement.</p></li>`;
  else if (m.single) notes = `<li class="se-picker-notes" data-key="note-single"><p>Une seule version correspond. Entrée l'ajoute directement.</p></li>`;
  else if (m.why === 'number-all') top = `<li class="se-picker-notes se-picker-notes--top" data-key="note-partial"><p>Tous les sets : ${m.exact ? `n° ${esc(num)} exact en premier, puis les numéros` : 'numéros'} commençant par ${esc(num)}. Choisissez la version (Entrée puis flèches) ou verrouillez un set (Alt+S).</p></li>`;
  else if (m.kind === 'printings' && m.exact === 1) notes = `<li class="se-picker-notes" data-key="note-partial"><p>Le n° ${esc(num)} exact est en premier : Entrée l'ajoute. Les autres numéros commençant par ${esc(num)} suivent.</p></li>`;
  else if (m.kind === 'printings' && !m.exact) top = `<li class="se-picker-notes se-picker-notes--top" data-key="note-partial"><p>Aucun n° ${esc(num)} exact : numéros commençant par ${esc(num)}. Choisissez la version (Entrée puis flèches).</p></li>`;
  else if (m.kind === 'printings') top = `<li class="se-picker-notes se-picker-notes--top" data-key="note-partial"><p>Plusieurs versions n° ${esc(num)} : choisissez la bonne (Entrée puis flèches).</p></li>`;
  const noneInLock = m.noneInLock ? `<li class="se-picker-notes se-picker-notes--top" data-key="note-none"><p>Aucune version dans ${esc(g.label)} : versions des autres sets.</p></li>` : '';
  const others = m.others.length ? `<li class="se-picker-notes" data-key="note-others"><p>Hors set verrouillé (${esc(g.label)})</p></li>${m.others.map((p) => tile(s, sess, m, p)).join('')}` : '';
  return noneInLock + top + m.printings.map((p) => tile(s, sess, m, p)).join('') + notes + others;
}

function sessionLine(s, l, latest) {
  if (l.kind === 'aside') {
    return `<li class="se-line se-line--resolve" data-testid="session-line" data-key="${l.id}">
      <div class="se-line-thumb se-line-thumb--empty" aria-hidden="true"></div>
      <div class="se-line-main"><span class="se-status se-status--warning">À résoudre</span><span class="se-line-name">« ${esc(l.text)} »</span></div>
      <div class="se-line-attrs"><span class="se-line-ref">${l.note ? 'Note : ' + esc(l.note) : 'Sans note'}</span></div>
      <div class="se-line-side"><button class="se-undo" type="button" data-act="remove-line" data-id="${l.id}" data-fk="undo-${l.id}" aria-label="Retirer la ligne à résoudre : ${esc(l.text)}">${icon('undo')}</button></div>
    </li>`;
  }
  const p = W.printing(s, l.printingId);
  const name = cardName(s, p);
  const thumb = p.image ? `<img class="se-line-thumb se-card-img" src="${p.image}" alt="" width="488" height="680">` : '<div class="se-line-thumb se-line-thumb--empty" aria-hidden="true"></div>';
  const failed = l.status === 'failed';
  const cls = failed ? ' se-line--failed' : latest ? ' se-line--new' : '';
  const editing = ui.editLineId === l.id;
  return `<li class="se-line${cls}${editing ? ' is-editing' : ''}" data-testid="session-line" data-key="${l.id}" data-qty="${l.quantity}">
    ${thumb}
    <div class="se-line-main"><span class="se-line-name" title="${esc(name)}">${esc(name)}</span>${failed ? `<span class="se-status se-status--danger">${icon('alert')}Échec</span>` : `<span class="se-line-price">${W.euro(unitPrice(s, l))}</span>`}</div>
    <div class="se-line-attrs"><span class="se-line-ref">${esc(p.setCode)} · #${esc(p.number)}</span>${condBadge(s, l.condition)}${langBadge(s, l.language)}${finishBadge(s, l.finish)}<span class="se-line-qty">×${l.quantity}</span></div>
    ${failed ? '' : `<button class="se-line-hit" type="button" data-act="edit-line" data-id="${l.id}" data-fk="edit-${l.id}" aria-label="Modifier la ligne : ${esc(name)}, ${esc(p.setCode)} #${esc(p.number)}"></button>`}
    <div class="se-line-side">${failed ? `<button class="se-retry" type="button" data-act="retry" data-id="${l.id}" data-fk="retry-${l.id}">Réessayer</button>` : `<button class="se-undo" type="button" data-act="remove-line" data-id="${l.id}" data-fk="undo-${l.id}" aria-label="Annuler l'ajout : ${esc(name)}">${icon('undo')}</button>`}</div>
  </li>`;
}

function sessionHead(s, sess) {
  const t = totals(s, sess);
  return `<div class="se-session-title-row"><h2 class="se-session-title" id="se-session-title">Session</h2><button class="se-sheet-close" type="button" data-close aria-label="Fermer la session">${icon('x')}</button></div>
      <div class="se-kpis"><div class="se-kpi"><b class="se-num" data-kpi="cards">${t.cards}</b>carte${t.cards > 1 ? 's' : ''}</div><div class="se-kpi"><b class="se-num" data-kpi="lines">${t.lines}</b>ligne${t.lines > 1 ? 's' : ''}</div><div class="se-kpi"><b class="se-num" data-kpi="value">${euroInt(t.value)}</b>estimés</div></div>
      <div class="se-session-actions">
        ${t.resolve || ui.filterResolve ? `<button class="se-resolve" type="button" data-act="filter-resolve" data-fk="filter-resolve" data-testid="to-resolve-counter" aria-pressed="${ui.filterResolve}">${icon('alert')}${ui.filterResolve ? 'Toutes les lignes' : 'À résoudre : ' + t.resolve}</button>` : ''}
        <button class="se-ghost-btn" type="button" data-act="end-session" data-fk="end-session">Terminer la session</button>
      </div>`;
}

function sessionLines(s, sess) {
  const latest = lastOk(sess);
  let lines = sess.lines.slice().sort((a, b) => b.at.localeCompare(a.at));
  if (ui.filterResolve) lines = lines.filter((l) => l.kind === 'aside' || l.status === 'failed');
  return lines.length ? lines.map((l) => sessionLine(s, l, latest && l.id === latest.id)).join('')
    : `<li class="se-line-empty" data-key="empty">${ui.filterResolve ? 'Aucune ligne à résoudre.' : 'Aucune carte ajoutée pour l’instant. Les ajouts apparaissent ici, le plus récent en premier.'}</li>`;
}

function footer(s, sess) {
  const t = totals(s, sess);
  const last = lastOk(sess);
  const p = last && W.printing(s, last.printingId);
  const canUndo = (sess.undo || []).length > 0;
  return `<button class="se-session-open" type="button" data-act="open-session" data-fk="open-session" aria-controls="se-session" aria-haspopup="dialog" aria-expanded="${ui.modal === 'session'}">${icon('list')}<span>Session</span><span class="se-count">${t.cards}</span><span class="se-visually-hidden"> cartes</span></button>
    <span class="se-visually-hidden" id="se-announce">${esc(ui.announce)}</span>
    <span class="se-last-label">${icon('check')}Dernier ajout</span>
    ${p ? `<span class="se-last-body"><span class="se-last-name">${esc(cardName(s, p))}</span>${setcode(p.setCode)}<span class="se-print-num">#${esc(p.number)}</span>${condBadge(s, last.condition)}${langBadge(s, last.language)}${finishBadge(s, last.finish)}<span class="se-last-qty">×${last.quantity}</span></span>`
      : '<span class="se-last-body"><span class="se-muted">Aucun ajout dans cette session</span></span>'}
    <button class="se-last-undo" type="button" data-act="undo" data-fk="last-undo" data-testid="last-added-undo"${canUndo ? '' : ' disabled'}>Annuler <kbd class="se-kbd">Ctrl+Z</kbd></button>
    <button class="se-last-undo-m" type="button" data-act="undo" data-fk="last-undo-m" aria-label="Annuler le dernier ajout"${canUndo ? '' : ' disabled'}>${icon('undo')}</button>`;
}

/* ----------------------------------------------------------- rendering */

// Replace a region's content, keeping focus on the element with the same
// data-fk (the region is rebuilt on every change).
function patch(node, html) {
  if (!node) return;
  const a = document.activeElement;
  const fk = a && node.contains(a) ? a.dataset.fk : null;
  node.innerHTML = html;
  if (fk) { const n = node.querySelector(`[data-fk="${CSS.escape(fk)}"]`); if (n) n.focus({ preventScroll: true }); }
}

function render() {
  const s = S();
  const app = $('#app');
  const foot = $('#se-last');
  let sess = openSession(s);

  if (ui.view === 'summary') {
    const done = s.entrySessions.find((x) => x.id === ui.summaryOf);
    if (done) { app.dataset.view = 'summary'; app.innerHTML = viewSummary(s, done); foot.hidden = true; return; }
    ui.view = 'entry';
  }
  if (!sess) sess = newSession(false);
  if (ui.sessionKey !== sess.id) { ui.sessionKey = sess.id; syncAddFromLocks(sess, false); }
  if (!isResumed(sess.id) && sess.lines.length) ui.view = 'resume';
  else if (ui.view === 'resume') ui.view = 'entry';

  if (ui.view === 'resume') {
    if (app.dataset.view !== 'resume') { app.dataset.view = 'resume'; app.innerHTML = viewResume(s, sess); }
    else patch(app, viewResume(s, sess));
    foot.hidden = true;
    return;
  }

  if (app.dataset.view !== 'entry') { app.dataset.view = 'entry'; app.innerHTML = entryShell(); wireInput(); }
  foot.hidden = false;
  const m = model(s, sess);
  // Editing a session line: its printing is on the stage (8.9 "Clicking a
  // line loads it on the stage to edit it").
  const editLine = ui.editLineId && sess.lines.find((l) => l.id === ui.editLineId);
  if (editLine) { m.selected = W.printing(s, editLine.printingId); m.single = false; }
  else if (ui.editLineId) { ui.editLineId = null; ui.edit = null; }
  // Another version or card on the stage: the locks apply again.
  if (!editLine) {
    const shown = m.selected ? m.selected.id : null;
    if (shown !== ui.addFor) { if (ui.addFor !== undefined) syncAddFromLocks(sess, true); ui.addFor = shown; }
  }
  ui.m = m;
  const input = $('#se-entry');
  if (input.value !== ui.query) input.value = ui.query;
  input.placeholder = m.lockCodes ? 'N° de collection (ou nom)…' : 'Nom, numéro ou code + numéro (ex. MH3 123)';
  const sugOpen = suggestOpen(m);
  input.setAttribute('aria-expanded', String(sugOpen));
  if (sugOpen && ui.suggest.hi >= 0) input.setAttribute('aria-activedescendant', 'se-sg-' + ui.suggest.hi); else input.removeAttribute('aria-activedescendant');
  if (m.kind === 'none') input.setAttribute('aria-describedby', 'se-notfound-title'); else input.removeAttribute('aria-describedby');

  const snap = snapB(m);
  patch($('#r-setlock'), setLockSlot(s, sess));
  $('#r-count').textContent = m.kind === 'empty' ? '' : `${m.count} version${m.count > 1 ? 's' : ''}`;
  patch($('#r-float'), floats(s, sess, m));
  patch($('#r-lockbar'), lockbar(s, sess));

  const st = $('#se-stage');
  const open = st.classList.contains('is-open');
  const glow = m.selected ? glowKey(W.card(s, m.selected.cardId)) : null;
  if (glow) st.dataset.glow = glow; else delete st.dataset.glow;
  if (m.selected) {
    const r = stage(s, sess, m);
    st.className = 'se-panel se-stage' + (r.big ? ' se-stage--large' : '') + (open ? ' is-open' : '');
    st.setAttribute('aria-labelledby', 'se-stage-title');
    patch(st, r.html);
  } else {
    st.className = 'se-panel se-stage se-stage--empty' + (open && m.kind === 'none' ? ' is-open' : '');
    st.setAttribute('aria-labelledby', 'se-notfound-title');
    patch(st, stageEmpty(s, sess, m));
  }
  const pk = $('#r-picker');
  pk.className = 'se-panel se-picker' + (m.single || !m.count ? ' se-picker--compact' : '');
  let addedTiles = [];
  if (m.count) {
    if (!pk.querySelector(':scope > .se-picker-grid')) pk.innerHTML = '<div class="se-panel-head"></div><ul class="se-picker-grid" id="se-picker-list"></ul>';
    patch(pk.querySelector('.se-panel-head'), pickerHead(m));
    const ul = pk.querySelector('.se-picker-grid');
    ul.setAttribute('aria-label', m.mixed ? 'Versions dont le numéro commence par ' + ui.query.trim().split(/\s+/).pop() : 'Versions de ' + m.card.names.en);
    addedTiles = keyedPatch(ul, pickerItems(s, sess, m), false);
    if (m.card.id !== ui.lastCardId) ul.scrollTop = 0;
  } else patch(pk, pickerEmpty(m));
  // Motion of the add loop (batch A): only after an action (ui.fx), never
  // while typing, and never under reduced motion or the « Animations » switch.
  const fx = ui.fx;
  ui.fx = null;
  const anim = !!fx && SITE.motion();
  const se = $('#se-session');
  if (!se.querySelector('.se-session-list')) se.innerHTML = '<div class="se-session-head"></div><ol class="se-session-list" tabindex="0" aria-label="Lignes de la session, la plus récente en premier"></ol>';
  patch(se.querySelector('.se-session-head'), sessionHead(s, sess));
  keyedPatch(se.querySelector('.se-session-list'), sessionLines(s, sess), anim);
  patchFooter(foot, footer(s, sess), anim ? fx : null);
  const t = totals(s, sess);
  if (anim) runFx(fx, t);
  afterC(t);
  ui.prevTotals = t;
  syncModal();
  placePopover();
  watchImages();
  afterB(snap, m, addedTiles);
  if (ui.editingPrice) { const pi = $('#se-price-input'); if (pi && document.activeElement !== pi) { pi.focus(); pi.select(); } }
}

// The tile popover opens upward inside the scrolling Versions grid; keep
// it inside the grid horizontally (right-aligned for the last columns)
// and scrolled into view. Below 1024px it is a bottom sheet (CSS).
function placePopover() {
  const pop = $('.se-print [data-pop]');
  if (!pop || mqOne.matches) return;
  const grid = pop.closest('.se-picker-grid');
  const g = grid.getBoundingClientRect();
  const r = pop.getBoundingClientRect();
  let dx = 0;
  if (r.right > g.right - 8) dx = g.right - 8 - r.right;
  if (r.left + dx < g.left + 8) dx = g.left + 8 - r.left;
  if (dx) pop.style.left = dx + 'px';
  pop.scrollIntoView({ block: 'nearest' });
}

/* -------------------------------------------------------------- motion */

// Prototype addition (no anchor): the mockup is frozen, every movement
// below is a proposal. Web Animations API on transform and opacity only,
// durations and easings from the motion tokens of base.css (SITE.tok()).
// Nothing here delays the add: the stock and the session are already
// updated and the field has focus when the animations start.

// Keyed update of a list: unchanged items keep their node (no image
// reload, running animations go on); moved items slide to their new place
// (FLIP); new items enter; removed items leave. Animated only when `anim`.
function keyedPatch(list, html, anim) {
  const a = document.activeElement;
  const fk = a && list.contains(a) ? a.dataset.fk : null;
  const T = SITE.tok();
  const tpl = document.createElement('template');
  tpl.innerHTML = html.trim();
  const next = Array.from(tpl.content.children);
  const old = new Map(Array.from(list.children).filter((n) => n.dataset.key && !n.classList.contains('fx-leaving')).map((n) => [n.dataset.key, n]));
  const before = new Map();
  const tops = new Map();
  if (anim) old.forEach((n, k) => { before.set(k, n.getBoundingClientRect().top); tops.set(k, n.offsetTop); });
  const nextKeys = new Set(next.map((n) => n.dataset.key));
  const added = [];
  const out = next.map((n) => {
    const sig = n.outerHTML;
    const o = old.get(n.dataset.key);
    if (o && o._sig === sig) return o;
    n._sig = sig;
    added.push(n);
    return n;
  });
  const leaving = anim ? [...old].filter(([k]) => !nextKeys.has(k)) : [];
  // Items already leaving finish their exit even if another render follows
  // right away (an action re-renders through subscribe() and then again).
  const stillLeaving = Array.from(list.children).filter((n) => n.classList.contains('fx-leaving'));
  list.replaceChildren(...out, ...stillLeaving);
  leaving.forEach(([k, n]) => {
    n.classList.add('fx-leaving');
    n.setAttribute('aria-hidden', 'true');
    n.inert = true;
    Object.assign(n.style, { position: 'absolute', left: '0', right: '0', top: tops.get(k) + 'px' });
    list.appendChild(n);
    n.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(2.5rem)' }], { duration: T.base + 40, easing: T.easeIn, fill: 'forwards' })
      .finished.then(() => n.remove(), () => n.remove());
  });
  if (anim) {
    out.forEach((n) => {
      const k = n.dataset.key;
      if (before.has(k)) {
        const dy = before.get(k) - n.getBoundingClientRect().top;
        if (Math.abs(dy) > 1) n.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: T.slow - 40, easing: T.easeOut });
      } else if (k !== 'empty') {
        n.animate([{ opacity: 0, transform: 'translateY(-0.75rem)' }, { opacity: 1, transform: 'none' }], { duration: T.slow - 40, easing: T.easeOut });
      }
    });
  }
  if (fk) { const n = list.querySelector(`[data-fk="${CSS.escape(fk)}"]`); if (n) n.focus({ preventScroll: true }); }
  return added;
}

// Footer "Dernier ajout": the old copy leaves, the new one enters (upward
// for an add, downward for an undo); an add also sweeps the success tint.
function patchFooter(foot, html, fx) {
  const oldBody = foot.querySelector('.se-last-body');
  let ghost = null, rect = null;
  if (fx && oldBody && oldBody.offsetWidth > 4) { rect = oldBody.getBoundingClientRect(); ghost = oldBody.cloneNode(true); }
  patch(foot, html);
  if (!fx) return;
  const T = SITE.tok();
  const dir = fx.type === 'undo' ? -1 : 1;
  const nb = foot.querySelector('.se-last-body');
  if (ghost && nb && nb.offsetWidth > 4) {
    ghost.classList.add('fx-footer-ghost');
    ghost.setAttribute('aria-hidden', 'true');
    Object.assign(ghost.style, { left: rect.left + 'px', top: rect.top + 'px', width: rect.width + 'px', height: rect.height + 'px' });
    document.body.appendChild(ghost);
    ghost.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateY(${-0.75 * dir}rem)` }], { duration: T.base - 40, easing: T.easeIn, fill: 'forwards' })
      .finished.then(() => ghost.remove(), () => ghost.remove());
    nb.animate([{ opacity: 0, transform: `translateY(${0.75 * dir}rem)` }, { opacity: 1, transform: 'none' }], { duration: T.base + 40, delay: Math.round(T.base * 0.6), easing: T.easeOut, fill: 'backwards' });
  }
  if (fx.type !== 'undo' && !fx.failed) {
    foot.classList.remove('is-flash');
    void foot.offsetWidth;
    foot.classList.add('is-flash');
    setTimeout(() => foot.classList.remove('is-flash'), 1000);
  }
}

// Where the add came from: the clicked button (or the stage target of the
// key pressed) and the card image to fly (tile, else stage, else the
// selected tile). Captured before the render that clears the field.
function captureSource(sourceEl, printingId, finish) {
  const visible = (n) => n && n.isConnected && n.offsetWidth > 0;
  const btn = visible(sourceEl) ? sourceEl : document.querySelector(`[data-fk="cta-${finish}"]`);
  const tileEl = visible(sourceEl) ? sourceEl.closest('.se-print') : null;
  let img = tileEl ? tileEl.querySelector('.se-print-select .se-card-img, .se-print-select .se-card-ph') : null;
  if (!visible(img)) img = document.querySelector('#se-stage .se-stage-card');
  if (!visible(img)) img = document.querySelector(`[data-fk="sel-${CSS.escape(printingId)}"] .se-card-img, [data-fk="sel-${CSS.escape(printingId)}"] .se-card-ph`);
  return {
    btnRect: visible(btn) ? btn.getBoundingClientRect() : null,
    imgRect: visible(img) ? img.getBoundingClientRect() : null,
    img: visible(img) ? img.cloneNode(true) : null,
    // The flying card keeps the colour glow of the stage.
    glow: getComputedStyle(document.querySelector('#se-stage') || document.body).getPropertyValue('--se-glow'),
  };
}

// A small "✓ +1" badge rises from the button that was used.
function burst(rect, label) {
  if (!rect || !rect.width) return;
  const T = SITE.tok();
  const b = document.createElement('span');
  b.className = 'fx-burst';
  b.setAttribute('aria-hidden', 'true');
  b.innerHTML = icon('check') + esc(label);
  b.style.left = rect.left + rect.width / 2 + 'px';
  b.style.top = rect.top + rect.height / 2 + 'px';
  document.body.appendChild(b);
  b.animate([
    { opacity: 0, transform: 'translate(-50%, -50%) scale(0.6)' },
    { opacity: 1, transform: 'translate(-50%, -50%) scale(1.06)', offset: 0.25 },
    { opacity: 1, transform: 'translate(-50%, -90%) scale(1)', offset: 0.65 },
    { opacity: 0, transform: 'translate(-50%, -150%) scale(1)' },
  ], { duration: T.slow * 2, easing: T.easeOut, fill: 'forwards' }).finished.then(() => b.remove(), () => b.remove());
}

// The card flies to its session line (or to the « Session » button below
// 1024px, where the session is a drawer); the thumbnail lands with a pop.
function fly(src, target, toRect) {
  if (!src || !src.img || !src.imgRect || !target || !target.isConnected) return;
  const to = toRect || target.getBoundingClientRect();
  if (!to.width) return;
  const T = SITE.tok();
  const f = src.imgRect;
  const g = src.img;
  g.className = (g.classList.contains('se-card-ph') ? 'se-card-ph' : 'se-card-img') + ' fx-ghost';
  g.removeAttribute('loading');
  g.setAttribute('aria-hidden', 'true');
  if (g.tagName === 'IMG') g.alt = '';
  Object.assign(g.style, { left: f.left + 'px', top: f.top + 'px', width: f.width + 'px', height: f.height + 'px' });
  if (src.glow) g.style.setProperty('--se-glow', src.glow);
  document.body.appendChild(g);
  const dx = to.left + to.width / 2 - (f.left + f.width / 2);
  const dy = to.top + to.height / 2 - (f.top + f.height / 2);
  const isThumb = target.classList.contains('se-line-thumb');
  const sc = isThumb ? to.width / f.width : Math.min(1, (to.height * 0.9) / f.height);
  if (isThumb) target.style.opacity = '0';
  const land = () => {
    g.remove();
    if (!isThumb) { target.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.06)' }, { transform: 'scale(1)' }], { duration: T.slow, easing: T.easeOut }); return; }
    target.style.opacity = '';
    target.animate([{ transform: 'scale(1.18)' }, { transform: 'none' }], { duration: T.base + 60, easing: T.easeOut });
  };
  g.animate([
    { transform: 'translate(0, 0) scale(1)', opacity: 1 },
    { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 28}px) scale(${(1 + sc) / 2})`, opacity: 1, offset: 0.5 },
    { transform: `translate(${dx}px, ${dy}px) scale(${sc})`, opacity: isThumb ? 1 : 0 },
  ], { duration: T.slow + 60, easing: T.easeInOut }).finished.then(land, land);
}

// KPIs count to their new value instead of jumping.
function tweenKpis(prev, next) {
  const T = SITE.tok();
  ['cards', 'lines', 'value'].forEach((k) => {
    if (!prev || prev[k] === next[k]) return;
    const from = prev[k], to = next[k];
    const fmt = k === 'value' ? euroInt : (n) => String(Math.round(n));
    const start = performance.now();
    const d = T.slow + 130;
    const step = (now) => {
      const p = Math.min(1, (now - start) / d);
      const e = 1 - Math.pow(1 - p, 3);
      const el = document.querySelector(`[data-kpi="${k}"]`);
      if (el) el.textContent = fmt(p < 1 ? from + (to - from) * e : to);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    const card = document.querySelector(`[data-kpi="${k}"]`);
    if (card) card.closest('.se-kpi').animate([{ transform: 'none' }, { transform: 'translateY(-2px)' }, { transform: 'none' }], { duration: T.slow, easing: T.easeOut });
  });
}

function runFx(fx, now) {
  const T = SITE.tok();
  const list = $('#se-session .se-session-list');
  const li = fx.lineId && list && list.querySelector(`[data-key="${CSS.escape(fx.lineId)}"]`);
  if (li && fx.type !== 'undo' && !fx.failed) {
    // Fresh tint: stronger at first, settles to the 13% of the mockup.
    li.classList.add('se-line--fresh');
    setTimeout(() => li.classList.remove('se-line--fresh'), T.settle + 50);
    if (fx.merged) { const q = li.querySelector('.se-line-qty'); if (q) q.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.35)' }, { transform: 'scale(1)' }], { duration: T.slow, easing: T.easeOut }); }
    if (list.scrollTop > 0) list.scrollTo({ top: 0, behavior: 'smooth' });
  }
  // Where the thumbnail lands: a line merged from far down the list is
  // still sliding from its old place (FLIP transform, maybe below the
  // visible part) and the list is scrolling back to the top, so aim at the
  // line's final place (layout position, list at the top), not its
  // current rect.
  let toRect = null;
  if (li && !mqOne.matches) {
    const thumb = li.querySelector('.se-line-thumb');
    if (thumb) {
      const lr = list.getBoundingClientRect();
      const tr = thumb.getBoundingClientRect();
      const dy = lr.top + list.clientTop + li.offsetTop - li.getBoundingClientRect().top;
      toRect = { left: tr.left, top: tr.top + dy, width: tr.width, height: tr.height };
    }
  }
  if (li && fx.failed) {
    // Failed add: the line shakes once and its « Échec » badge pops (batch C).
    li.animate([{ transform: 'none' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(-3px)' }, { transform: 'translateX(2px)' }, { transform: 'none' }], { duration: T.slow + 60, delay: T.slow - 40, easing: T.easeOut });
    const badge = li.querySelector('.se-status');
    if (badge) badge.animate([{ transform: 'scale(0.6)', opacity: 0 }, { transform: 'scale(1.12)', opacity: 1, offset: 0.6 }, { transform: 'none', opacity: 1 }], { duration: T.slow, delay: T.slow - 40, easing: T.easeOut, fill: 'backwards' });
  }
  if (fx.type === 'add' && !fx.failed && fx.src) {
    burst(fx.src.btnRect, fx.label);
    const target = mqOne.matches ? $('#se-last .se-session-open') : li && li.querySelector('.se-line-thumb');
    fly(fx.src, target, mqOne.matches ? null : toRect);
  }
  if (fx.type === 'aside' && fx.src) burst(fx.src.btnRect, 'Mis de côté');
  tweenKpis(ui.prevTotals, now);
  if (fx.type !== 'undo' && fx.type !== 'edit') {
    const c = $('#se-last .se-session-open .se-count');
    if (c) c.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.35)' }, { transform: 'scale(1)' }], { duration: T.slow, delay: mqOne.matches ? T.slow : 0, easing: T.easeOut });
  }
}

/* ------------------------------------------------- motion, batch C */

// « À résoudre » counter and stepper value. Prototype addition (no anchor).
function afterC(t) {
  const T = SITE.tok();
  const prev = ui.prevTotals;
  const dir = ui.qtyDir;
  ui.qtyDir = null;
  if (!SITE.motion()) return;
  // Counter: appears by growing in, then bumps whenever its count changes.
  // Deferred to a microtask: an action renders twice in a row (subscribe(),
  // then its own render) and the second one may replace the button.
  if (prev && prev.resolve !== t.resolve && !ui.filterResolve) {
    const appeared = t.resolve && !prev.resolve;
    queueMicrotask(() => {
      const b = $('#se-session .se-resolve');
      if (b && appeared) b.animate([{ transform: 'scale(0.7)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: T.slow, easing: T.easeOut });
      else if (b) b.animate([{ transform: 'none' }, { transform: 'scale(1.1)' }, { transform: 'none' }], { duration: T.slow, easing: T.easeOut });
    });
  }
  // Stepper: the new value rolls in from the side of the pressed button.
  if (dir) $$('.se-stepper-value').forEach((v) => v.animate([{ transform: `translateY(${dir > 0 ? 0.6 : -0.6}em)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: T.base, easing: T.easeOut }));
}

// Resume → entry: the summary card leaves, the entry blocks come up one
// after the other (search, locks, stage, versions, session).
function resumeToEntry(ghost) {
  if (!SITE.motion()) return;
  const T = SITE.tok();
  if (ghost) ghostOut(ghost, T.base, 5);
  ['.se-search', '#r-lockbar', '#se-stage', '#r-picker', '#se-session'].forEach((sel, i) => {
    const n = $(sel);
    if (n && n.offsetWidth) n.animate([{ transform: 'translateY(0.75rem)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: T.slow, delay: 60 + i * 45, easing: T.easeOut, fill: 'backwards' });
  });
}

/* ------------------------------------------------- motion, batch B */

// Search, versions, selection, stage, images, popovers, locks, price and
// trend. Prototype addition (no anchor). Search-side effects are skipped
// during a burst of typing (ui.burst); everything is skipped when
// SITE.motion() is false.
const popKeyOf = (p) => (p ? p.type + (p.id ? ':' + p.id : '') : null);

function ghostFrom(node) {
  if (!node || !node.offsetWidth) return null;
  return { node: node.cloneNode(true), rect: node.getBoundingClientRect() };
}
function ghostOut(g, duration, z) {
  if (!g) return;
  const n = g.node;
  n.removeAttribute('id');
  n.setAttribute('aria-hidden', 'true');
  n.inert = true;
  Object.assign(n.style, { position: 'fixed', left: g.rect.left + 'px', top: g.rect.top + 'px', width: g.rect.width + 'px', height: g.rect.height + 'px', right: 'auto', bottom: 'auto', margin: '0', transform: 'none', zIndex: String(z || 40), pointerEvents: 'none' });
  document.body.appendChild(n);
  n.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(0.98)' }], { duration, easing: SITE.tok().easeIn, fill: 'forwards' })
    .finished.then(() => n.remove(), () => n.remove());
}

// Before the render: what may leave the screen, and what is checked.
function snapB(m) {
  const P = { motion: SITE.motion() };
  if (!P.motion) return P;
  P.checked = new Set($$('.se-chip[aria-checked="true"], .se-segmented-btn[aria-checked="true"]').map((c) => c.dataset.fk));
  P.popKey = ui.lastPopKey;
  P.popGhost = ghostFrom($('[data-pop]'));
  P.hadSuggest = !!$('.se-suggest');
  P.sugGhost = P.hadSuggest ? ghostFrom($('.se-suggest')) : null;
  const nextStage = m.selected ? m.selected.id : null;
  if (!ui.burst && ui.lastStageId && nextStage && nextStage !== ui.lastStageId) P.stageGhost = ghostFrom($('#se-stage .se-stage-card'));
  return P;
}

function enterPop(node) {
  if (!node) return;
  const T = SITE.tok();
  const sheet = mqOne.matches;
  const up = node.closest('.se-print') && !sheet;
  const from = sheet ? 'translateY(1.5rem)' : up ? 'translateY(0.375rem) scale(0.97)' : 'translateY(-0.375rem) scale(0.97)';
  node.style.transformOrigin = up ? 'bottom left' : 'top left';
  node.animate([{ opacity: 0, transform: from }, { opacity: 1, transform: 'none' }], { duration: sheet ? T.slow - 60 : T.base, easing: T.easeOut });
}

// The trend line draws itself, then the area, the last point and the sentence.
function drawChart() {
  const c = $('#se-stage .se-trendcard');
  if (!c || !c.offsetWidth) return;
  const T = SITE.tok();
  const line = c.querySelector('.se-spark-line');
  const area = c.querySelector('.se-spark-area');
  const dot = c.querySelector('.se-spark-dot');
  const sentence = c.querySelector('.se-trend');
  if (line) line.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: T.slow * 1.6, easing: T.easeInOut });
  if (area) area.animate([{ opacity: 0 }, { opacity: 1 }], { duration: T.slow, delay: T.slow, easing: T.easeOut, fill: 'backwards' });
  if (dot) dot.animate([{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1.5)', opacity: 1, offset: 0.6 }, { transform: 'scale(1)', opacity: 1 }], { duration: T.slow, delay: T.slow * 1.4, easing: T.easeOut, fill: 'backwards' });
  if (sentence) sentence.animate([{ opacity: 0, transform: 'translateY(0.25rem)' }, { opacity: 1, transform: 'none' }], { duration: T.base + 40, delay: T.slow, easing: T.easeOut, fill: 'backwards' });
}

// Highlighted suggestion: one indicator slides from row to row (shape and
// background, not colour alone, 4.1).
function placeIndicator(anim) {
  const sg = $('.se-suggest');
  const ind = sg && sg.querySelector('.se-suggest-ind');
  const row = sg && sg.querySelector('.se-suggest-row.is-hi');
  if (!ind || !row) { ui.lastIndY = null; return; }
  const y = row.offsetTop;
  ind.style.height = row.offsetHeight + 'px';
  ind.style.transform = `translateY(${y}px)`;
  if (anim && ui.lastIndY != null && ui.lastIndY !== y) {
    const T = SITE.tok();
    ind.animate([{ transform: `translateY(${ui.lastIndY}px)` }, { transform: `translateY(${y}px)` }], { duration: T.fast + 40, easing: T.easeOut });
  }
  const top = row.offsetTop, bottom = top + row.offsetHeight;
  if (top < sg.scrollTop) sg.scrollTop = top - 8; else if (bottom > sg.scrollTop + sg.clientHeight) sg.scrollTop = bottom - sg.clientHeight + 8;
  ui.lastIndY = y;
}

// Images: fade in when loaded; shimmer on the tile while loading.
function watchImages() {
  $$('#se-stage .se-card-img, #r-picker .se-card-img').forEach((img) => {
    if (img._watched) return;
    img._watched = true;
    const box = img.closest('.se-print-select');
    const done = () => { img.classList.remove('is-loading'); if (box) box.classList.remove('is-loading'); };
    if (img.dataset.src) {
      img.classList.add('is-loading'); if (box) box.classList.add('is-loading');
      img.addEventListener('load', () => { if (img.src !== BLANK) done(); });
      setTimeout(() => { img.src = img.dataset.src; delete img.dataset.src; }, 500 + Math.random() * 800);
    } else if (!img.complete) {
      img.classList.add('is-loading'); if (box) box.classList.add('is-loading');
      img.addEventListener('load', done, { once: true });
      img.addEventListener('error', done, { once: true });
    }
  });
}

function afterB(snap, m, addedTiles) {
  const T = SITE.tok();
  const quiet = ui.burst;
  const popKey = popKeyOf(ui.pop);
  const stageId = m.selected ? m.selected.id : null;
  const editing = ui.editLineId && ui.edit;
  const vals = editing ? ui.edit : ui.add;
  const ready = !!(vals.cond && vals.lang);
  const sess = openSession(S());
  const sticky = sess ? (sess.stickyCondition || '') + '|' + (sess.stickyLanguage || '') : '';
  const lock = sess ? sess.setLock || '' : '';
  const finishShown = m.selected ? ($('#se-stage .se-price .se-finish') || {}).textContent : null;
  const trendKey = stageId ? stageId + '|' + finishShown : null;
  const priceEl = $('#se-stage .se-price strong');
  const price = priceEl ? priceEl.textContent : null;

  if (snap.motion) {
    // Popovers (set lock, État / Langue lists, tile "Ajouter"): enter from
    // their trigger, bottom sheets slide up; the closed one fades out.
    if (popKey && popKey !== snap.popKey) enterPop($('[data-pop]'));
    if (snap.popGhost && popKey !== snap.popKey) ghostOut(snap.popGhost, T.fast, 45);
    // Suggestions list.
    const sg = $('.se-suggest');
    if (sg && !snap.hadSuggest) sg.animate([{ opacity: 0, transform: 'translateY(-0.25rem)' }, { opacity: 1, transform: 'none' }], { duration: T.base, easing: T.easeOut });
    if (!sg && snap.sugGhost) ghostOut(snap.sugGhost, T.fast, 45);
    // Version count.
    const count = $('#r-count');
    if (!quiet && count && count.textContent && count.textContent !== ui.lastCount) count.animate([{ opacity: 0.2 }, { opacity: 1 }], { duration: T.base, easing: T.easeOut });

    // Versions grid: a new card's tiles come in one after the other.
    if (!quiet && m.card && m.card.id !== ui.lastCardId) {
      addedTiles.filter((n) => n.classList.contains('se-print')).forEach((n, i) => {
        n.animate([{ opacity: 0, transform: 'translateY(0.5rem)' }, { opacity: 1, transform: 'none' }], { duration: T.base + 60, delay: Math.min(i, 8) * 18, easing: T.easeOut, fill: 'backwards' });
      });
    } else if (stageId && stageId !== ui.lastStageId) {
      // Same card, another printing selected: the check pops on its tile.
      const tag = $(`[data-fk="sel-${CSS.escape(stageId)}"] .se-selected-tag`);
      if (tag) tag.animate([{ opacity: 0, transform: 'scale(0.3)' }, { opacity: 1, transform: 'scale(1.15)', offset: 0.6 }, { opacity: 1, transform: 'scale(1)' }], { duration: T.base + 60, easing: T.easeOut });
      const btn = $(`[data-fk="sel-${CSS.escape(stageId)}"]`);
      if (btn) btn.animate([{ transform: 'scale(0.97)' }, { transform: 'none' }], { duration: T.base, easing: T.easeOut });
    }

    // Stage: card cross-fade, title slides in, first card from an empty stage.
    if (!quiet && stageId && stageId !== ui.lastStageId) {
      const card = $('#se-stage .se-stage-card');
      if (snap.stageGhost) ghostOut(snap.stageGhost, T.base, 4);
      if (card) card.animate([{ opacity: 0, transform: 'scale(0.96)' }, { opacity: 1, transform: 'none' }], { duration: T.slow - 40, easing: T.easeOut });
      const top = $('#se-stage .se-info-top');
      if (top) top.animate([{ opacity: 0, transform: 'translateY(0.25rem)' }, { opacity: 1, transform: 'none' }], { duration: T.base + 40, delay: 40, easing: T.easeOut, fill: 'backwards' });
      if (!ui.lastStageId) { const sg2 = $('#se-stage .se-sg'); if (sg2) sg2.animate([{ opacity: 0, transform: 'translateY(0.375rem)' }, { opacity: 1, transform: 'none' }], { duration: T.slow - 40, easing: T.easeOut }); }
    }
    if (!quiet && !stageId && m.kind !== ui.lastKind) {
      const nf = $('#se-stage .se-notfound');
      if (nf) nf.animate([{ opacity: 0, transform: 'translateY(0.375rem)' }, { opacity: 1, transform: 'none' }], { duration: T.base + 60, easing: T.easeOut });
    }
    // Trend chart redraws for a new printing or finish.
    if (!quiet && trendKey && trendKey !== ui.lastTrendKey) drawChart();
    // Same printing, new price (finish, état, langue): the figure rolls in.
    else if (priceEl && stageId === ui.lastStageId && price !== ui.lastPrice) priceEl.animate([{ opacity: 0, transform: 'translateY(0.4em)' }, { opacity: 1, transform: 'none' }], { duration: T.base, easing: T.easeOut });
    const pin = $('#se-price-input');
    if (pin && !ui.lastPriceEditing) pin.animate([{ opacity: 0, transform: 'scale(0.94)' }, { opacity: 1, transform: 'none' }], { duration: T.fast + 40, easing: T.easeOut });

    // Chips and segmented buttons that just got checked pop.
    if (stageId === ui.lastStageId || !stageId) {
      $$('.se-chip[aria-checked="true"], .se-segmented-btn[aria-checked="true"]').forEach((c) => {
        if (!snap.checked.has(c.dataset.fk)) c.animate([{ transform: 'scale(0.9)' }, { transform: 'scale(1.05)', offset: 0.6 }, { transform: 'none' }], { duration: T.base + 40, easing: T.easeOut });
      });
    }
    // Lock bar values and set lock chip appear when they change.
    if (sticky !== ui.lastSticky && ui.lastSticky != null) {
      const [c0, l0] = (ui.lastSticky || '|').split('|');
      [['cond', c0, sess.stickyCondition || ''], ['lang', l0, sess.stickyLanguage || '']].forEach(([k, a, b]) => {
        if (a === b) return;
        const tag = $(`#r-lockbar .se-lockcell:${k === 'cond' ? 'first-child' : 'last-child'} .se-tag`);
        if (tag) tag.animate([{ opacity: 0, transform: 'scale(0.92)' }, { opacity: 1, transform: 'none' }], { duration: T.base + 40, easing: T.easeOut });
      });
    }
    if (lock !== ui.lastLock && ui.lastLock != null) {
      const sl = $('#r-setlock .se-setlock');
      if (sl) sl.animate([{ opacity: 0, transform: 'translateX(-0.375rem)' }, { opacity: 1, transform: 'none' }], { duration: T.base + 40, easing: T.easeOut });
    }
    // "À préciser" → ready: the add targets come back to full strength.
    if (ready && ui.lastReady === false && stageId === ui.lastStageId) {
      $$('#se-stage .se-add-primary, #se-stage .se-add-secondary, #se-stage .se-multi-btn').forEach((b) => b.animate([{ opacity: 0.4 }, { opacity: 1 }], { duration: T.slow, easing: T.easeOut }));
    }
  }
  placeIndicator(snap.motion && !quiet);

  Object.assign(ui, {
    lastPopKey: popKey, lastStageId: stageId, lastCardId: m.card ? m.card.id : null, lastKind: m.kind,
    lastTrendKey: trendKey, lastPrice: price, lastSticky: sticky, lastLock: lock, lastReady: ready,
    lastCount: ($('#r-count') || {}).textContent, lastPriceEditing: !!ui.editingPrice, burst: false,
  });
}

/* ------------------------------------------------------------- actions */

const focusEntry = () => { const i = $('#se-entry'); if (i) i.focus({ preventScroll: true }); };

// After an add the card stays selected (query, chosen card, version, manual
// price and the open fiche are kept) so the same card can be added again at
// once. When the add came from the field, its text is selected: typing the
// next card replaces it. A set aside (`keep` false) still clears the field.
function afterAdd(msg, keep, printingId) {
  const fromField = !document.activeElement || document.activeElement === document.body || document.activeElement.id === 'se-entry';
  if (keep) {
    const m = ui.m;
    if (printingId && m && m.printings.concat(m.others).some((p) => p.id === printingId)) ui.selectedId = printingId;
  } else {
    ui.query = '';
    ui.chosenCardId = null;
    ui.selectedId = null;
    ui.priceOverride = null;
    closeModal(false);
  }
  ui.editingPrice = false;
  ui.multi.qty = 1;
  ui.suggest = { open: false, hi: -1 };
  ui.pop = null;
  ui.announce = msg;
  // The "Pour cet ajout" values are kept: the same printing can be added
  // again with them; render() puts the locks back for another printing.
  render();
  if (!keep || fromField) { focusEntry(); const i = $('#se-entry'); if (i && keep) i.select(); }
  // The control used is gone (tile popover closed): focus the selected version.
  else if (!document.activeElement || document.activeElement === document.body) focusVersions();
}

// One add (8.9 "Adding"): the copy enters the stock at once; the same
// printing with the same attributes increments the existing session line.
// Faked: the server call always succeeds unless "Simuler un échec" is on.
function addCopies(printingId, finish, qty, cond, lang, opts) {
  const o = opts || {};
  const s = S();
  const sess = openSession(s);
  const p = W.printing(s, printingId);
  if (!cond || !lang || !p.finishes.includes(finish)) return;
  const at = W.nowIso();
  const override = ui.selectedId === printingId || (ui.m && ui.m.selected && ui.m.selected.id === printingId) ? ui.priceOverride : null;
  const label = `${cardName(s, p)} · ${p.setCode} #${p.number} · ${cond} · ${lang} · ${W.finishLabel(s, finish)}${qty > 1 ? ' ×' + qty : ''}`;
  const src = o.fly === false ? { btnRect: null, img: null, imgRect: null } : captureSource(o.source, printingId, finish);
  const fxLabel = qty > 1 ? '×' + qty : addLabel(finish);
  if (ui.failNext) {
    ui.failNext = false;
    SITE.update((st) => {
      const se = openSession(st);
      if (o.replaceLineId) se.lines = se.lines.filter((l) => l.id !== o.replaceLineId);
      const id = W.uid('el');
      se.lines.push({ id, kind: 'add', printingId, finish, condition: cond, language: lang, quantity: qty, at, status: 'failed', stockLineId: null, price: override });
      ui.fx = { type: 'add', failed: true, lineId: id };
    });
    afterAdd('Échec de l’ajout : ' + label + '. La ligne reste dans la session avec « Réessayer ».', true, printingId);
    return;
  }
  SITE.update((st) => {
    const se = openSession(st);
    if (o.replaceLineId) se.lines = se.lines.filter((l) => l.id !== o.replaceLineId);
    se.undo = se.undo || [];
    let sl = st.stockLines.find((x) => x.printingId === printingId && x.finish === finish && x.condition === cond && x.language === lang);
    const createdStock = !sl;
    if (!sl) {
      sl = { id: W.uid('sl'), printingId, condition: cond, language: lang, finish, quantity: 0, price: null, priceMode: 'rule', addedAt: at, addedBy: st.session.staffId, sessionId: se.id };
      st.stockLines.push(sl);
    }
    const prevPrice = { price: sl.price, priceMode: sl.priceMode };
    sl.quantity += qty;
    if (override != null) { sl.price = override; sl.priceMode = 'manual'; }
    let line = se.lines.find((l) => l.kind === 'add' && l.status === 'ok' && l.printingId === printingId && l.finish === finish && l.condition === cond && l.language === lang);
    const createdLine = !line;
    const prevAt = line ? line.at : null;
    if (line) { line.quantity += qty; line.at = at; line.stockLineId = sl.id; }
    else { line = { id: W.uid('el'), kind: 'add', printingId, finish, condition: cond, language: lang, quantity: qty, at, status: 'ok', stockLineId: sl.id, price: null }; se.lines.push(line); }
    se.undo.push({ kind: 'add', lineId: line.id, stockLineId: sl.id, qty, createdLine, createdStock, prevAt, prevPrice });
    ui.fx = { type: 'add', lineId: line.id, merged: !createdLine, src, label: fxLabel };
    se.lastAddAt = at;
    // Journal entry (8.10): available copies before / after, price after.
    const availAfter = W.available(st, sl);
    // A new line shows its price; a merge shows the available count only.
    st.auditLog.push(W.audit(st, sl, 'add', createdStock ? null : { qty: availAfter - qty }, createdStock || override != null ? { qty: availAfter, price: W.linePrice(st, sl), priceMode: sl.priceMode } : { qty: availAfter },
      { at, detail: 'Ajout : ' + label, sessionId: se.id, note: 'Session de saisie du ' + W.dayShort(se.startedAt) }));
  });
  afterAdd('Ajouté : ' + label, true, printingId);
}

function undoLast() {
  const s = S();
  const sess = openSession(s);
  if (!sess || !(sess.undo || []).length) return;
  let msg = '';
  // Set before the update: SITE.update() re-renders through subscribe().
  ui.fx = { type: 'undo' };
  SITE.update((st) => {
    const se = openSession(st);
    const u = se.undo.pop();
    const at = W.nowIso();
    if (u.kind === 'aside') {
      se.lines = se.lines.filter((l) => l.id !== u.lineId);
      msg = 'Mise de côté annulée.';
    } else {
      const line = se.lines.find((l) => l.id === u.lineId);
      const sl = st.stockLines.find((x) => x.id === u.stockLineId);
      let ent = null;
      if (sl) {
        const before = { qty: W.available(st, sl), price: W.linePrice(st, sl), priceMode: sl.priceMode };
        sl.quantity = Math.max(0, sl.quantity - u.qty);
        sl.price = u.prevPrice.price; sl.priceMode = u.prevPrice.priceMode;
        const gone = u.createdStock && sl.quantity === 0;
        if (gone) st.stockLines = st.stockLines.filter((x) => x !== sl);
        ent = [sl].concat(W.trimSame(before, gone ? null : { qty: W.available(st, sl), price: W.linePrice(st, sl), priceMode: sl.priceMode }));
      }
      if (line) {
        const p = W.printing(st, line.printingId);
        msg = `Ajout annulé : ${cardName(st, p)} · ${p.setCode} #${p.number}${u.qty > 1 ? ' ×' + u.qty : ''}`;
        line.quantity -= u.qty;
        if (u.createdLine || line.quantity <= 0) se.lines = se.lines.filter((l) => l !== line);
        else line.at = u.prevAt || line.at;
      }
      if (ent) st.auditLog.push(W.audit(st, ent[0], 'undo', ent[1], ent[2], { at, detail: msg, note: msg + ' (saisie)' }));
    }
  });
  ui.announce = msg;
  if (ui.editLineId && !openSession(S()).lines.some((l) => l.id === ui.editLineId)) { ui.editLineId = null; ui.edit = null; }
  render();
  focusEntry();
}

// Per-line undo: takes the whole line out of the session and the stock.
function removeLine(id) {
  let msg = '';
  ui.fx = { type: 'undo' };
  SITE.update((st) => {
    const se = openSession(st);
    const line = se.lines.find((l) => l.id === id);
    if (!line) return;
    if (line.kind === 'aside') msg = `Ligne à résoudre retirée : « ${line.text} »`;
    else {
      const p = W.printing(st, line.printingId);
      msg = `Ajout annulé : ${cardName(st, p)} · ${p.setCode} #${p.number} ×${line.quantity}`;
      const sl = st.stockLines.find((x) => x.id === line.stockLineId);
      if (sl) {
        const before = W.available(st, sl);
        sl.quantity = Math.max(0, sl.quantity - line.quantity);
        const gone = sl.quantity === 0 && sl.sessionId === se.id;
        if (gone) st.stockLines = st.stockLines.filter((x) => x !== sl);
        st.auditLog.push(W.audit(st, sl, 'undo', { qty: before }, gone ? null : { qty: W.available(st, sl) }, { detail: msg, note: msg + ' (saisie)' }));
      }
    }
    se.lines = se.lines.filter((l) => l !== line);
    se.undo = (se.undo || []).filter((u) => u.lineId !== id);
  });
  if (ui.editLineId === id) { ui.editLineId = null; ui.edit = null; }
  ui.announce = msg;
  render();
  focusEntry();
}

function retry(id) {
  const s = S();
  const line = openSession(s).lines.find((l) => l.id === id);
  if (!line) return;
  const keep = ui.failNext; ui.failNext = false;
  // The failed line is dropped in the same update as the new add, so one
  // render shows it leaving while the new line enters (batch C).
  addCopies(line.printingId, line.finish, line.quantity, line.condition, line.language, { fly: false, replaceLineId: id });
  ui.failNext = keep;
}

function setAside() {
  const text = ui.query.trim();
  if (!text) return;
  const note = ui.note.trim();
  const btn = document.querySelector('[data-act="set-aside"]');
  const src = { btnRect: btn && btn.offsetWidth ? btn.getBoundingClientRect() : null };
  SITE.update((st) => {
    const se = openSession(st);
    const line = { id: W.uid('el'), kind: 'aside', text, note, at: W.nowIso(), status: 'ok' };
    se.lines.push(line);
    se.undo = se.undo || [];
    se.undo.push({ kind: 'aside', lineId: line.id });
    ui.fx = { type: 'aside', lineId: line.id, src };
  });
  ui.note = '';
  afterAdd(`Mise de côté : « ${text} ». La ligne rejoint « À résoudre ».`);
}

function startEdit(id) {
  const sess = openSession(S());
  const l = sess.lines.find((x) => x.id === id);
  if (!l || l.kind !== 'add') return;
  ui.editLineId = id;
  ui.edit = { cond: l.condition, lang: l.language, finish: l.finish, qty: l.quantity };
  ui.query = '';
  ui.selectedId = null;
  ui.pop = null;
  render();
}

// Line edit (8.9 "a line can be corrected"): copies move from the old
// stock line to the one matching the new attributes.
function saveEdit() {
  const id = ui.editLineId;
  const e = ui.edit;
  ui.fx = { type: 'edit', lineId: id };
  SITE.update((st) => {
    const se = openSession(st);
    const line = se.lines.find((l) => l.id === id);
    if (!line) return;
    const old = st.stockLines.find((x) => x.id === line.stockLineId);
    const was = { condition: line.condition, language: line.language, finish: line.finish, qty: line.quantity };
    if (old) old.quantity = Math.max(0, old.quantity - line.quantity);
    let sl = st.stockLines.find((x) => x.printingId === line.printingId && x.finish === e.finish && x.condition === e.cond && x.language === e.lang);
    if (!sl) { sl = { id: W.uid('sl'), printingId: line.printingId, condition: e.cond, language: e.lang, finish: e.finish, quantity: 0, price: null, priceMode: 'rule', addedAt: W.nowIso(), addedBy: st.session.staffId, sessionId: se.id }; st.stockLines.push(sl); }
    sl.quantity += e.qty;
    if (old && old !== sl && old.priceMode === 'manual' && sl.priceMode !== 'manual') { sl.price = old.price; sl.priceMode = 'manual'; }
    if (old && old.quantity === 0 && old.sessionId === se.id && old !== sl) st.stockLines = st.stockLines.filter((x) => x !== old);
    Object.assign(line, { condition: e.cond, language: e.lang, finish: e.finish, quantity: e.qty, stockLineId: sl.id });
    se.undo = (se.undo || []).filter((u) => u.lineId !== id);
    const p = W.printing(st, line.printingId);
    // Journal entry (8.10): "Attributs" when état, langue or finition
    // changed (copies counted in the note), else "Quantité".
    const [b, a] = W.trimSame(was, { condition: e.cond, language: e.lang, finish: e.finish, qty: e.qty });
    const attr = ['condition', 'language', 'finish'].some((k) => k in a);
    if (attr) { delete b.qty; delete a.qty; }
    st.auditLog.push(W.audit(st, sl, attr ? 'attr' : 'qty', b, a, { detail: `Ligne corrigée : ${cardName(st, p)} · ${p.setCode} #${p.number} · ${e.cond} · ${e.lang} · ${W.finishLabel(st, e.finish)} ×${e.qty}`, note: `Correction d’une ligne de la session de saisie (×${e.qty})` }));
  });
  ui.editLineId = null; ui.edit = null;
  ui.announce = 'Ligne enregistrée.';
  closeModal(false);
  render();
  focusEntry();
}

function setPrice(raw) {
  const v = parseFloat(String(raw).replace(/\s/g, '').replace(',', '.'));
  ui.editingPrice = false;
  if (!isFinite(v) || v <= 0) { render(); return; }
  const price = Math.round(v * 100) / 100;
  if (ui.editLineId) {
    const line = openSession(S()).lines.find((l) => l.id === ui.editLineId);
    SITE.update((st) => {
      const sl = st.stockLines.find((x) => x.id === line.stockLineId);
      if (!sl) return;
      const before = { price: W.linePrice(st, sl), priceMode: sl.priceMode };
      sl.price = price; sl.priceMode = 'manual';
      st.auditLog.push(W.audit(st, sl, 'price', before, { price, priceMode: 'manual' }, { note: 'Prix manuel saisi pendant la session de saisie' }));
    });
  } else ui.priceOverride = price;
  render();
}

function endSession() {
  const s = S();
  const sess = openSession(s);
  const at = W.nowIso();
  SITE.update((st) => {
    const se = openSession(st);
    se.endedAt = at;
    st.auditLog.push({ id: W.uid('au'), at, staffId: st.session.staffId, type: 'session.end', detail: 'Session de saisie terminée' });
  });
  ui.view = 'summary';
  ui.summaryOf = sess.id;
  ui.modal = null;
  resetEntryUi();
  render();
  const h = $('#se-sum-title'); if (h) h.focus();
}

function resetEntryUi() {
  Object.assign(ui, { query: '', chosenCardId: null, selectedId: null, priceOverride: null, editingPrice: false, suggest: { open: false, hi: -1 }, pop: null, editLineId: null, edit: null, note: '', filterResolve: false });
}

/* ---------------------------------------------------- modal (< 1024px) */

// Ported from the mockup's small script: the stage opens as a modal, the
// session as a drawer; Escape and the scrim close; focus goes to the close
// button and back to the trigger.
function syncModal() {
  const st = $('#se-stage'), se = $('#se-session');
  if (!st || !se) return;
  const one = mqOne.matches;
  [[st, 'stage'], [se, 'session']].forEach(([node, which]) => {
    const on = one && ui.modal === which;
    // A closing panel keeps .is-open (its display) until its exit ends,
    // hidden from assistive tech and inert meanwhile (batch C).
    node.classList.toggle('is-open', on || (one && ui.closing === which));
    node.inert = !on && one && ui.closing === which;
    if (on) { node.setAttribute('role', 'dialog'); node.setAttribute('aria-modal', 'true'); node.setAttribute('aria-hidden', 'false'); }
    else { node.removeAttribute('role'); node.removeAttribute('aria-modal'); node.setAttribute('aria-hidden', one ? 'true' : 'false'); }
  });
}
const modalNode = (which) => (which === 'session' ? $('#se-session') : $('#se-stage'));
// Stage: a centred dialog grows in (768–1023px) or the full-screen sheet
// rises (< 768px); session: the drawer slides in from the right; the scrim
// fades. Individual `translate` / `scale` compose with the CSS transform
// that centres the dialog.
function modalFrames(which) {
  if (which === 'session') return [{ translate: '100% 0' }, { translate: '0 0' }];
  if (window.matchMedia('(max-width: 47.99rem)').matches) return [{ translate: '0 1.5rem', opacity: 0 }, { translate: '0 0', opacity: 1 }];
  return [{ scale: '0.96', opacity: 0 }, { scale: '1', opacity: 1 }];
}
function animModal(which, opening) {
  const T = SITE.tok();
  const node = modalNode(which);
  const opts = opening ? { duration: T.slow, easing: T.easeOut } : { duration: T.base, easing: T.easeIn, direction: 'reverse', fill: 'forwards' };
  (node._fx || []).forEach((a) => a.cancel());
  const a = node.animate(modalFrames(which), opts);
  node._fx = [a];
  return a;
}
function fadeScrim(on) {
  const sc = $('.se-scrim');
  if (!sc) return;
  const T = SITE.tok();
  if (sc._fx) sc._fx.cancel();
  sc._fx = sc.animate([{ opacity: 0 }, { opacity: 1 }], on ? { duration: T.base, easing: T.easeOut } : { duration: T.base, easing: T.easeIn, direction: 'reverse', fill: 'forwards' });
  if (on) sc._fx.finished.then(() => { sc._fx = null; }, () => {});
}
function openModal(which, trigger) {
  if (!mqOne.matches) return;
  const wasShown = !!ui.modal || !!ui.closing;
  if (ui.closing === which) ui.closing = null;
  ui.modal = which;
  ui.lastTrigger = trigger ? trigger.dataset.fk : null;
  syncModal();
  const node = modalNode(which);
  if (SITE.motion()) { animModal(which, true); if (!wasShown) fadeScrim(true); }
  if (which === 'stage' && SITE.motion()) drawChart();
  const close = node && node.querySelector('[data-close]');
  if (close) close.focus();
}
function closeModal(returnFocus) {
  if (!ui.modal) return;
  const which = ui.modal;
  ui.modal = null;
  if (SITE.motion() && mqOne.matches) {
    ui.closing = which;
    syncModal();
    // The scrim leaves only when no other panel is opened right after.
    queueMicrotask(() => { if (!ui.modal) fadeScrim(false); });
    animModal(which, false).finished.then(() => {
      if (ui.closing !== which) return;
      ui.closing = null;
      const n = modalNode(which);
      if (n) { (n._fx || []).forEach((a) => a.cancel()); n._fx = null; }
      const sc = $('.se-scrim');
      if (sc && sc._fx && !ui.modal) { sc._fx.cancel(); sc._fx = null; }
      syncModal();
    }, () => {});
  } else syncModal();
  if (returnFocus && ui.lastTrigger) { const t = $(`[data-fk="${CSS.escape(ui.lastTrigger)}"]`); if (t) t.focus(); }
}
mqOne.addEventListener('change', () => { if (!mqOne.matches) { ui.modal = null; ui.closing = null; } syncModal(); });

/* --------------------------------------------------------------- events */

function wireInput() {
  const input = $('#se-entry');
  input.addEventListener('input', () => {
    // A burst of typing (keys < 160 ms apart) is not animated (search side).
    const now = performance.now();
    ui.burst = now - (ui.lastInputAt || 0) < 160;
    ui.lastInputAt = now;
    ui.query = input.value;
    ui.chosenCardId = null;
    ui.selectedId = null;
    ui.priceOverride = null;
    ui.editingPrice = false;
    ui.suggest = { open: true, hi: -1 };
    if (ui.editLineId) { ui.editLineId = null; ui.edit = null; }
    ui.pop = null;
    render();
  });
  input.addEventListener('keydown', onEntryKey);
}

function moveSelection(d) {
  const m = ui.m;
  if (!m || !m.selected) return;
  const all = m.printings.concat(m.others);
  const i = all.findIndex((p) => p.id === m.selected.id);
  const n = all[Math.max(0, Math.min(all.length - 1, i + d))];
  ui.selectedId = n.id;
  ui.priceOverride = null;
  render();
}

function onEntryKey(e) {
  const m = ui.m || {};
  const sugOpen = suggestOpen(m);
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault();
    const d = e.key === 'ArrowDown' ? 1 : -1;
    if (sugOpen) { ui.suggest.hi = Math.max(-1, Math.min(m.suggestions.length - 1, ui.suggest.hi + d)); render(); }
    else moveSelection(d);
    return;
  }
  if (e.key === 'Escape') {
    if (sugOpen) { ui.suggest.open = false; ui.suggest.hi = -1; render(); e.preventDefault(); }
    return;
  }
  if (e.key === 'Enter') {
    e.preventDefault();
    if (m.kind === 'none') { if (e.ctrlKey || e.metaKey) setAside(); return; }
    // Autocomplete: Entrée loads the highlighted card (or the only / first
    // one) and moves focus to the Versions; it never adds. Once the card is
    // chosen, Entrée in the field adds the stage version as before. An exact
    // code + number (kind 'printings') is not an autocomplete: Entrée adds.
    if (sugOpen) { chooseCard(m.suggestions[Math.max(0, ui.suggest.hi)].card.id); return; }
    if (m.kind === 'cards' && m.card && ui.chosenCardId !== m.card.id) { chooseCard(m.card.id); return; }
    // Number search: Entrée adds at once only for one exact number (the fast
    // set-lock loop) or a version already picked; partial numbers only →
    // focus goes to the Versions to pick one.
    // A bare number without a set lock searches every set: Entrée never
    // guesses the set, it adds only a single matching version.
    if (m.kind === 'printings' && (m.exact !== 1 || m.why === 'number-all') && !ui.selectedId && !m.single) { focusVersions(); return; }
    addFromKey(m.selected, e.shiftKey);
  }
}

// Entrée / Maj+Entrée: +1 (or Foil +1) of a version with the "Pour cet
// ajout" values, from the field or from a focused tile of the Versions.
function addFromKey(p, shift) {
  if (!p) return;
  const f = shift ? specialFinish(p) : mainFinish(p);
  if (!f) { ui.announce = 'Cette version n’existe pas dans cette finition.'; render(); return; }
  const v = addVals(p.id);
  if (!v.cond || !v.lang) { ui.announce = 'Choisissez un état et une langue pour ajouter.'; render(); return; }
  addCopies(p.id, f, 1, v.cond, v.lang);
}

// The chosen card is loaded (not added); focus goes to its selected version
// in the Versions grid so the arrows work at once.
function chooseCard(id) {
  ui.chosenCardId = id;
  ui.selectedId = null;
  ui.suggest = { open: false, hi: -1 };
  render();
  focusVersions();
}

function focusVersions() {
  const m = ui.m;
  const b = m && m.selected && $(`[data-fk="sel-${CSS.escape(m.selected.id)}"]`);
  if (!b) { focusEntry(); return; }
  b.focus({ preventScroll: true });
  b.scrollIntoView({ block: 'nearest' });
}

// Arrow keys inside the Versions grid (roving focus over the preview buttons).
function onGridKey(e) {
  const btn = e.target.closest('.se-print-select');
  if (!btn || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
  const list = $$('.se-print-select');
  const i = list.indexOf(btn);
  const top0 = list[0].getBoundingClientRect().top;
  const cols = Math.max(1, list.filter((b) => Math.abs(b.getBoundingClientRect().top - top0) < 4).length);
  const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -cols, ArrowDown: cols }[e.key];
  const n = list[Math.max(0, Math.min(list.length - 1, i + d))];
  e.preventDefault();
  ui.selectedId = n.dataset.id;
  ui.priceOverride = null;
  render();
  const again = $(`[data-fk="sel-${CSS.escape(n.dataset.id)}"]`);
  if (again) { again.focus(); again.scrollIntoView({ block: 'nearest' }); }
}

function lockAct(kind, v) {
  SITE.update((st) => {
    const se = openSession(st);
    if (kind === 'cond') se.stickyCondition = v; else se.stickyLanguage = v;
  });
  // Locked: the value applies to this add too. Unlocked: the value is
  // preselected from the last add, or left to choose (4.5).
  if (v) ui.add[kind] = v;
  else { const last = lastOk(openSession(S())); ui.add[kind] = last ? (kind === 'cond' ? last.condition : last.language) : null; }
  ui.pop = null;
}

document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-act], [data-close]');
  // Outside click closes popovers and the suggestions.
  if (!e.target.closest('[data-pop]') && !(t && /^pop-/.test(t.dataset.act || '')) && ui.pop) { ui.pop = null; render(); }
  if (!e.target.closest('.se-suggest, #se-entry') && ui.suggest.open) { ui.suggest.open = false; render(); }
  if (!t) return;
  if (t.hasAttribute('data-close')) { closeModal(true); return; }
  const act = t.dataset.act;
  const id = t.dataset.id;
  const s = S();
  const sess = openSession(s);
  switch (act) {
    case 'resume': { const g = SITE.motion() ? ghostFrom($('.se-resume')) : null; markResumed(sess.id); ui.view = 'entry'; syncAddFromLocks(sess, false); render(); focusEntry(); resumeToEntry(g); break; }
    case 'new-session':
      SITE.update((st) => { const se = openSession(st); se.endedAt = W.nowIso(); st.auditLog.push({ id: W.uid('au'), at: W.nowIso(), staffId: st.session.staffId, type: 'session.end', detail: 'Session de saisie terminée (nouvelle session)' }); });
      newSession(true); ui.view = 'entry'; ui.sessionKey = null; resetEntryUi(); render(); focusEntry(); break;
    case 'start-after-summary': ui.view = 'entry'; ui.summaryOf = null; newSession(false); ui.sessionKey = null; render(); focusEntry(); break;
    case 'choose-card': chooseCard(id); break;
    case 'select':
      ui.selectedId = id; ui.priceOverride = null; ui.editingPrice = false;
      if (ui.editLineId) { ui.editLineId = null; ui.edit = null; }
      render();
      if (mqOne.matches) openModal('stage', t);
      break;
    case 'peek': ui.selectedId = id; ui.priceOverride = null; render(); openModal('stage', t); break;
    case 'peek-aside': openModal('stage', t); break;
    case 'open-session': if (ui.modal === 'session') closeModal(true); else openModal('session', t); break;
    case 'add': {
      const qty = Number(t.dataset.qty) || 1;
      const v = addVals(id);
      addCopies(id, t.dataset.finish, qty, v.cond, v.lang, { source: t });
      break;
    }
    case 'add-val': ui.add[t.dataset.kind] = t.dataset.v; render(); break;
    case 'edit-val': ui.edit[t.dataset.kind] = t.dataset.v; render(); break;
    case 'multi-finish': ui.multi.finish = t.dataset.v; ui.priceOverride = null; render(); break;
    case 'edit-finish': ui.edit.finish = t.dataset.v; render(); break;
    case 'qty': {
      const d = Number(t.dataset.d);
      ui.qtyDir = d;
      if (ui.editLineId) ui.edit.qty = Math.max(1, Math.min(99, ui.edit.qty + d));
      else ui.multi.qty = Math.max(1, Math.min(99, ui.multi.qty + d));
      render(); break;
    }
    case 'pop-tile':
      if (ui.pop && ui.pop.type === 'tile' && ui.pop.id === id) ui.pop = null;
      else { ui.pop = { type: 'tile', id }; ui.popVals = Object.assign({}, addVals(id)); }
      render();
      if (ui.pop) { const c = $('[data-pop] [aria-checked="true"], [data-pop] .se-chip'); if (c) c.focus(); }
      break;
    case 'pop-val': ui.popVals[t.dataset.kind] = t.dataset.v; render(); break;
    case 'pop-add': {
      const v = ui.popVals;
      // The popover values become the stage values of that printing, kept
      // for its next adds like a change made on the stage.
      ui.add.cond = v.cond; ui.add.lang = v.lang;
      ui.selectedId = id; ui.addFor = id;
      addCopies(id, t.dataset.finish, 1, v.cond, v.lang, { source: t });
      break;
    }
    case 'pop-setlock': ui.pop = ui.pop && ui.pop.type === 'setlock' ? null : { type: 'setlock' }; render(); if (ui.pop) { const b = $('[data-pop] button'); if (b) b.focus(); } break;
    case 'pop-cond': case 'pop-lang': {
      const k = act.slice(4);
      ui.pop = ui.pop && ui.pop.type === k ? null : { type: k };
      render();
      if (ui.pop) { const c = $('[data-pop] [aria-checked="true"]') || $('[data-pop] .se-chip'); if (c) c.focus(); }
      break;
    }
    case 'lock-set': {
      // Faked: preloading the locked sets' images and data (4.9) takes 700 ms.
      SITE.update((st) => { openSession(st).setLock = id; });
      ui.pop = null; ui.lockLoading = true; ui.lockLoadingAt = performance.now(); ui.selectedId = null;
      render(); focusEntry();
      setTimeout(() => { ui.lockLoading = false; render(); }, 700);
      break;
    }
    case 'unlock-set': SITE.update((st) => { openSession(st).setLock = null; }); ui.pop = null; ui.selectedId = null; render(); focusEntry(); break;
    case 'lock-cond': lockAct('cond', t.dataset.v); render(); focusEntry(); break;
    case 'lock-lang': lockAct('lang', t.dataset.v); render(); focusEntry(); break;
    case 'unlock-cond': lockAct('cond', null); render(); focusEntry(); break;
    case 'unlock-lang': lockAct('lang', null); render(); focusEntry(); break;
    case 'undo': undoLast(); break;
    case 'remove-line': removeLine(id); break;
    case 'retry': retry(id); break;
    case 'set-aside': setAside(); break;
    case 'edit-line': startEdit(id); if (mqOne.matches) { closeModal(false); openModal('stage', t); } break;
    case 'save-edit': saveEdit(); break;
    case 'cancel-edit': ui.editLineId = null; ui.edit = null; closeModal(false); render(); focusEntry(); break;
    case 'edit-price': ui.editingPrice = true; render(); break;
    case 'reset-price': ui.priceOverride = null; render(); break;
    case 'filter-resolve': ui.filterResolve = !ui.filterResolve; render(); break;
    case 'end-session': endSession(); break;
    default: break;
  }
});

document.addEventListener('input', (e) => { if (e.target.id === 'se-note') ui.note = e.target.value; });
document.addEventListener('keydown', (e) => {
  if (e.target.id === 'se-price-input') {
    if (e.key === 'Enter') { e.preventDefault(); setPrice(e.target.value); focusEntry(); }
    if (e.key === 'Escape') { e.preventDefault(); ui.editingPrice = false; render(); focusEntry(); }
  }
}, true);
document.addEventListener('focusout', (e) => { if (e.target.id === 'se-price-input' && ui.editingPrice) setTimeout(() => { if (ui.editingPrice) setPrice(e.target.value); }, 0); });

document.addEventListener('keydown', (e) => {
  const s = S();
  const sess = openSession(s);
  const inText = e.target.matches && e.target.matches('input, textarea, select');
  if (ui.view === 'resume' && e.key === 'Enter' && !inText && !e.target.closest('button, a')) { e.preventDefault(); $('[data-act="resume"]').click(); return; }
  if (ui.view === 'summary' && e.key === 'Enter' && !e.target.closest('button, a')) { e.preventDefault(); $('[data-act="start-after-summary"]').click(); return; }
  if (ui.view !== 'entry' || !sess) return;
  // Entrée / Maj+Entrée on a focused version adds it (the keys shown on the
  // stage targets), so the loop stays on the keyboard: type, Entrée, arrows,
  // Entrée. While a session line is edited, Entrée only selects the tile.
  const tileBtn = e.key === 'Enter' && !ui.editLineId && e.target.closest && e.target.closest('.se-print-select');
  if (tileBtn) { e.preventDefault(); ui.selectedId = tileBtn.dataset.id; addFromKey(W.printing(s, tileBtn.dataset.id), e.shiftKey); return; }
  onGridKey(e);
  if (e.key === 'Escape') {
    if (ui.pop) { const back = ui.pop; ui.pop = null; render(); const f = $(back.type === 'tile' ? `[data-fk="trigger-${CSS.escape(back.id)}"]` : back.type === 'setlock' ? '[data-act="pop-setlock"]' : `[data-act="pop-${back.type}"]`); if (f) f.focus(); e.preventDefault(); return; }
    if (ui.modal) { closeModal(true); e.preventDefault(); return; }
  }
  if (e.altKey && !e.ctrlKey) {
    const k = e.key.toLowerCase();
    if (k === 's' || e.code === 'KeyS') { e.preventDefault(); ui.pop = { type: 'setlock' }; render(); const b = $('[data-pop] button'); if (b) b.focus(); return; }
    if (k === 'l' || e.code === 'KeyL') { e.preventDefault(); ui.pop = { type: 'lang' }; render(); const c = $('[data-pop] [aria-checked="true"]') || $('[data-pop] .se-chip'); if (c) c.focus(); return; }
    const digit = /^Digit([1-7])$/.exec(e.code);
    if (digit) { e.preventDefault(); lockAct('cond', s.conditions[Number(digit[1]) - 1].code); ui.announce = 'État verrouillé : ' + s.conditions[Number(digit[1]) - 1].name; render(); return; }
  }
  // Ctrl+Z undoes the last add outside a text field (and in the entry
  // field when it is empty, where there is no typing to undo).
  if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z' && (!inText || (e.target.id === 'se-entry' && !e.target.value))) { e.preventDefault(); undoLast(); return; }
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && ui.m && ui.m.kind === 'none' && e.target.id === 'se-note') { e.preventDefault(); setAside(); return; }
  if (e.key === '?' && !inText) { e.preventDefault(); showHelp(); }
});

function showHelp() {
  toast('Raccourcis : Entrée choisir la carte, puis Entrée +1 sur la version · Maj+Entrée Foil +1 · ↑↓←→ versions · Alt+S set · Alt+1…7 état · Alt+L langue · Ctrl+Z annuler · Ctrl+Entrée mettre de côté');
}
SITE.on('help', showHelp);

// Mock: the next add fails (server error), to try "Échec" and "Réessayer".
SITE.addMock('Simuler des images lentes (bascule)', () => { ui.slowImages = !ui.slowImages; render(); toast(ui.slowImages ? 'Images lentes : activé (simulation).' : 'Images lentes : désactivé.'); });
SITE.addMock('Simuler un échec au prochain ajout', () => { ui.failNext = true; toast('Le prochain ajout échouera (simulation).'); });

SITE.subscribe(() => render());
render();
if (ui.view === 'entry') focusEntry(); else { const r = $('[data-act="resume"]'); if (r) r.focus(); }

})();
