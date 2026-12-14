/* Journal — page of the TNT Market prototype site (/admin/stock/journal/).
   Source mockup: specs/mockup/tnt/stock-management/consolidated/journal.html
   (markup and classes). Behaviour: .project/ux.md 8.10 "Journal" and
   constitution IV (changes of stock lines and of their price, newest
   first, with author, date, before and after).
   Reads the structured audit entries of SITE.state().auditLog (written by
   stock entry and the stock page through W.audit) and re-renders on
   SITE.subscribe(), so a change made in another tab appears live. */
(function () {
'use strict';

const SITE = window.SITE;
const W = SITE.world;
const { $, $$, esc, icon } = SITE;
const S = () => SITE.state();
const PAGE_SIZE = 16;   // 16 changes per page, as frozen by the mockup

const DATE_OPTS = [['', 'Toutes les dates'], ['today', 'Aujourd’hui'], ['7', '7 derniers jours'], ['30', '30 derniers jours']];
// Type toggles: « Tous » or any mix of the six kinds.
const TYPES = [['add', 'Ajouts'], ['qty', 'Quantités'], ['attr', 'Attributs'], ['remove', 'Retraits'], ['price', 'Prix'], ['undo', 'Annulations']];

const ui = {
  q: '', who: '', date: '', types: new Set(), line: '', page: 1,
  open: false,   // below 768px: the filter grid disclosure
};

const plural = (n, one, many) => (n > 1 ? many : one);
const fmtInt = (n) => n.toLocaleString('fr-FR');
const label = (opts, v) => (opts.find((o) => o[0] === v) || [v, v])[1];
const initials = (name) => name.split(/[\s,’']+/).filter((w) => /^[A-Za-zÀ-ÿ]/.test(w)).slice(0, 3).map((w) => w[0].toUpperCase()).join('');

/* ----------------------------------------------------------------- URL */

function readUrl() {
  const p = new URLSearchParams(location.search);
  ui.q = p.get('q') || '';
  ui.who = p.get('who') || '';
  ui.date = p.get('date') || '';
  ui.types = new Set((p.get('type') || '').split(',').filter((t) => TYPES.some((x) => x[0] === t)));
  ui.line = p.get('line') || '';
  ui.page = Math.max(1, parseInt(p.get('page'), 10) || 1);
}
function writeUrl() {
  const p = new URLSearchParams();
  if (ui.q) p.set('q', ui.q);
  if (ui.who) p.set('who', ui.who);
  if (ui.date) p.set('date', ui.date);
  if (ui.types.size) p.set('type', [...ui.types].join(','));
  if (ui.line) p.set('line', ui.line);
  if (ui.page > 1) p.set('page', ui.page);
  const qs = p.toString();
  history.replaceState(null, '', location.pathname + (qs ? '?' + qs : ''));
}

/* --------------------------------------------------------------- filter */

// "Nom de carte, set… (ex. MH2 138)": word starts of the card names (five
// languages), set code or name; set code + number by its start.
function matchQ(s, e, toks) {
  if (!toks.length) return true;
  const p = W.printing(s, e.line.printingId);
  const c = W.card(s, p.cardId);
  if (toks.length === 2 && W.setOf(s, toks[0].toUpperCase()) && /^\d/.test(toks[1])) return p.setCode === toks[0].toUpperCase() && W.norm(p.number).startsWith(toks[1]);
  const hay = [];
  ['en', 'fr', 'de', 'it', 'es'].forEach((l) => { if (c.names[l]) hay.push(...W.norm(c.names[l]).split(' ')); });
  hay.push(W.norm(p.setCode), W.norm(p.number), ...W.norm((W.setOf(s, p.setCode) || {}).name).split(' '));
  return toks.every((t) => hay.some((w) => w.startsWith(t)));
}
function entries(s) {
  const toks = W.norm(ui.q).split(' ').filter(Boolean);
  return W.stockAudit(s).filter((e) => {
    if (ui.line && e.stockLineId !== ui.line) return false;
    if (ui.who && e.staffId !== ui.who) return false;
    if (ui.types.size && !ui.types.has(e.kind)) return false;
    if (ui.date) { const d = W.daysAgo(s, e.at); if (ui.date === 'today' ? d !== 0 : d > Number(ui.date) - 1) return false; }
    return matchQ(s, e, toks);
  });
}
function lineChipText(s) {
  const e = W.stockAudit(s).find((x) => x.stockLineId === ui.line);
  if (!e) return 'Ligne : ' + ui.line;
  const p = W.printing(s, e.line.printingId);
  return `Ligne : ${W.card(s, p.cardId).names.en}, ${p.setCode} #${p.number} ${e.line.condition} ${e.line.language} ${W.finishLabel(s, e.line.finish)}`;
}
function chips(s) {
  const out = [];
  if (ui.line) out.push(['line', lineChipText(s)]);
  if (ui.who) out.push(['who', `Membre : ${(W.staffMember(s, ui.who) || { name: ui.who }).name}`]);
  if (ui.date) out.push(['date', `Date : ${label(DATE_OPTS, ui.date).replace(/^./, (c) => c.toLowerCase())}`]);
  if (ui.types.size) out.push(['type', `Type : ${TYPES.filter((t) => ui.types.has(t[0])).map((t) => W.KIND_LABEL[t[0]]).join(', ')}`]);
  return out;
}

/* --------------------------------------------------------------- views */

function filtersView(s, ch) {
  const people = s.staff.slice().sort((a, b) => a.name.localeCompare(b.name, 'fr'));
  const nFilters = ch.length;
  return `
<section class="se-panel sm-filters${ui.open ? ' is-open' : ''}" aria-label="Recherche et filtres du journal" data-testid="journal-filters">
    <div class="sm-search-row">
      <div class="sm-search">
        <label class="sm-label" for="sm-q">Rechercher une carte ou un set</label>
        <div class="sm-search-box">${icon('search')}<input class="sm-search-input" id="sm-q" type="search" autocomplete="off" placeholder="Nom de carte, set… (ex. MH2 138)" data-testid="journal-search" data-fk="q" value="${esc(ui.q)}"></div>
      </div>
      <button class="sm-filter-toggle" type="button" aria-expanded="${ui.open}" aria-controls="sm-filter-grid" data-testid="filters-toggle" data-act="toggle" data-fk="toggle">${icon('sliders')}Filtres${nFilters ? ` (${nFilters})` : ''}</button>
    </div>
    <div class="sm-filter-grid" id="sm-filter-grid">
      <div class="sm-field"><label class="sm-label" for="j-who">Membre du personnel</label><select class="sm-select${ui.who ? ' sm-select--active' : ''}" id="j-who" data-testid="journal-filter-member" data-f="who" data-fk="who"><option value="">Tous les membres</option>${people.map((u) => `<option value="${u.id}"${ui.who === u.id ? ' selected' : ''}>${esc(u.name)}</option>`).join('')}</select></div>
      <div class="sm-field"><label class="sm-label" for="j-date">Date</label><select class="sm-select${ui.date ? ' sm-select--active' : ''}" id="j-date" data-testid="journal-filter-date" data-f="date" data-fk="date">${DATE_OPTS.map(([v, t]) => `<option value="${v}"${ui.date === v ? ' selected' : ''}>${t}</option>`).join('')}</select></div>
      <fieldset class="sm-field sm-types-field"><legend class="sm-label">Type de changement</legend>
        <div class="sm-types" data-testid="journal-filter-type">
          <button class="sm-type-btn" type="button" aria-pressed="${!ui.types.size}" data-type="" data-fk="type-all">Tous</button>${TYPES.map(([k, t]) => `<button class="sm-type-btn" type="button" aria-pressed="${ui.types.has(k)}" data-type="${k}" data-fk="type-${k}">${t}</button>`).join('')}
        </div></fieldset>
    </div>
    ${ch.length ? `<div class="sm-chips" data-testid="active-filters" aria-label="Filtres actifs">
      ${ch.map(([k, t]) => `<span class="sm-chip">${esc(t)}<button type="button" aria-label="Retirer le filtre : ${esc(t)}" data-chip="${k}" data-fk="chip-${k}">${icon('x')}</button></span>`).join('')}
      <button class="sm-linkbtn" type="button" data-testid="filters-clear" data-act="clear" data-fk="clear">Tout effacer</button>
    </div>` : ''}
  </section>`;
}

function rowView(s, e) {
  const u = W.staffMember(s, e.staffId) || { name: 'Inconnu', initials: '?' };
  const p = W.printing(s, e.line.printingId);
  const name = W.card(s, p.cardId).names.en;
  const live = s.stockLines.some((x) => x.id === e.stockLineId);
  const cond = e.line.condition;
  const img = p.image
    ? `<img class="se-card-img sm-thumb" src="${esc(p.image)}" alt="" width="488" height="680" loading="lazy">`
    : `<span class="sm-ph" aria-hidden="true" title="Illustration à venir : ${esc(name)}">${esc(initials(name))}</span>`;
  // Détail: the note, and a link to the line's history while the line
  // still exists (cross-page, no anchor: the mockup styles .sm-detail a).
  const link = live ? `<a href="${SITE.link('/admin/stock/', { line: e.stockLineId, panel: 'history' })}" data-testid="journal-open-line">Voir la ligne</a>` : '';
  return `<tr class="sm-row" data-testid="journal-entry" data-id="${esc(e.id)}">
  <td><span class="sm-when se-num"><time datetime="${esc(e.at)}">${W.hm(e.at)}</time></span></td>
  <td><span class="sm-who"><span class="se-avatar" aria-hidden="true">${esc(u.initials)}</span>${esc(u.name)}</span></td>
  <td><span class="sm-kind sm-kind--${e.kind}">${W.KIND_LABEL[e.kind]}</span></td>
  <th scope="row"><div class="sm-card">${img}<div class="sm-card-text"><span class="sm-name">${esc(name)}</span><div class="sm-attrs"><span class="se-setcode">${p.setCode}</span><b class="se-num">#${esc(p.number)}</b><span class="se-cond se-cond--${cond.toLowerCase()}">${cond}<span class="se-visually-hidden"> (${esc(W.condName(s, cond))})</span></span><span class="se-lang">${e.line.language}</span><span class="se-finish${e.line.finish !== 'normal' ? ' se-finish--' + e.line.finish : ''}">${esc(W.finishLabel(s, e.line.finish))}</span></div></div></div></th>
  <td class="sm-delta">${W.auditValue(s, e, 'before')}</td>
  <td class="sm-delta"><b>${W.auditValue(s, e, 'after')}</b></td>
  <td class="sm-detail">${esc(e.note || '')}${e.note && link ? ' · ' : ''}${link}</td>
</tr>`;
}

function listingView(s, list, ch) {
  const n = list.length;
  const pages = Math.max(1, Math.ceil(n / PAGE_SIZE));
  if (ui.page > pages) ui.page = pages;
  const pageList = list.slice((ui.page - 1) * PAGE_SIZE, ui.page * PAGE_SIZE);
  const from = n ? (ui.page - 1) * PAGE_SIZE + 1 : 0;
  const to = Math.min(n, ui.page * PAGE_SIZE);
  let rows = '';
  let day = '';
  pageList.forEach((e) => {
    const k = e.at.slice(0, 10);
    if (k !== day) { day = k; rows += `<tr class="sm-day"><th colspan="7" scope="colgroup">${esc(W.dayHeading(s, e.at))}</th></tr>\n`; }
    rows += rowView(s, e) + '\n';
  });
  const body = n ? `
    <div class="sm-scroll" tabindex="0" role="region" aria-label="Tableau du journal, défilement horizontal et vertical">
      <table class="sm-table sm-table--journal">
        <caption class="se-visually-hidden">Journal des modifications des lignes de stock et de leurs prix</caption>
        <thead><tr><th scope="col">Quand</th><th scope="col">Qui</th><th scope="col">Type</th><th scope="col">Carte</th><th scope="col">Avant</th><th scope="col">Après</th><th scope="col">Détail</th></tr></thead>
        <tbody>
${rows}        </tbody>
      </table>
    </div>
    <nav class="sm-pager" aria-label="Pagination" data-testid="pager"><p>Modifications <b class="se-num">${from}</b> à <b class="se-num">${to}</b> sur <span class="se-num">${fmtInt(n)}</span></p><div class="sm-pager-nav"><button class="se-ghost-btn" type="button" data-act="prev" data-fk="prev"${ui.page <= 1 ? ' disabled' : ''}>Précédent</button><span>Page <b class="se-num">${ui.page}</b> sur <span class="se-num">${pages}</span></span><button class="se-ghost-btn" type="button" data-act="next" data-fk="next"${ui.page >= pages ? ' disabled' : ''}>Suivant</button></div></nav>`
    // Empty state (ux.md 5), no anchor.
    : `<div class="sm-state" data-testid="journal-empty"><p><b>Aucune modification ne correspond${ui.q ? ` à « ${esc(ui.q)} »` : ''}.</b> ${ch.length ? 'Retirez un filtre pour élargir la recherche.' : 'Les ajouts, corrections, retraits et changements de prix apparaissent ici dès qu’ils sont faits.'}</p>${ch.length || ui.q ? `<div class="sm-state-actions"><button class="se-ghost-btn" type="button" data-act="clear-all" data-fk="empty-clear">Tout effacer</button></div>` : ''}</div>`;
  return `
<section class="se-panel sm-listing" aria-labelledby="sm-list-title" data-testid="journal-table">
    <h2 class="se-visually-hidden" id="sm-list-title">Modifications du stock</h2>
    <div class="sm-listing-head"><p class="sm-result-count" role="status" tabindex="-1" data-fk="count"><b class="se-num">${fmtInt(n)}</b> ${plural(n, 'modification', 'modifications')}</p><p class="sm-keys-hint">Triées de la plus récente à la plus ancienne</p></div>
    ${body}
  </section>`;
}

const app = $('#app');
function render() {
  const s = S();
  const list = entries(s);
  const ch = chips(s);
  const a = document.activeElement;
  const fk = a && a.dataset ? a.dataset.fk : null;
  const caret = a && typeof a.selectionStart === 'number' ? [a.selectionStart, a.selectionEnd] : null;
  const sc = $('.sm-scroll', app);
  const top = sc ? sc.scrollTop : 0;
  const before = snapFx();
  app.innerHTML = `
  <div class="sm-page">
    <div class="sm-head"><h1 class="sm-title">Journal</h1><p class="sm-sub">Modifications des lignes de stock et de leurs prix, de la plus récente à la plus ancienne.</p></div>
    <div class="sm-body">
<div class="sm-main">${filtersView(s, ch)}${listingView(s, list, ch)}
</div>
    </div>
  </div>`;
  const sc2 = $('.sm-scroll', app);
  if (sc2) sc2.scrollTop = top;
  if (fk) {
    const el = app.querySelector(`[data-fk="${CSS.escape(fk)}"]`);
    if (el) { el.focus({ preventScroll: true }); if (caret && typeof el.selectionStart === 'number') { try { el.setSelectionRange(caret[0], caret[1]); } catch (_) {} } }
  }
  writeUrl();
  animateDiff(before);
}

// Motion (no anchor, helpers in /admin/stock/sm-fx.js): only what changed
// across a render animates, so typing in the search never replays entrances.
function snapFx() {
  return {
    rows: $$('tr.sm-row', app).map((tr) => tr.dataset.id),
    pressed: new Set($$('[aria-pressed="true"]', app).map((x) => x.dataset.fk)),
    chips: new Set($$('.sm-chip button', app).map((x) => x.dataset.fk)),
    count: ($('.sm-result-count', app) || {}).textContent,
    open: !!$('.sm-filters.is-open', app),
    // Below 768px the filter grid is a disclosure: kept to play its exit.
    grid: matchMedia('(max-width: 47.99rem)').matches ? SITE.fx.grab($('.sm-filters.is-open .sm-filter-grid', app)) : null,
  };
}
function animateDiff(b) {
  if (b.grid && !ui.open) SITE.fx.leave(b.grid, '0 -0.25rem');
  if (!SITE.motion()) return;
  const FX = SITE.fx;
  const was = new Set(b.rows);
  // New entries slide in; the day headings come with them.
  const rows = $$('tr.sm-row, tr.sm-day', app).filter((tr) => !tr.dataset.id || !was.has(tr.dataset.id));
  if (rows.some((tr) => tr.dataset.id)) FX.stagger(rows);
  $$('[aria-pressed="true"]', app).forEach((x) => { if (!b.pressed.has(x.dataset.fk)) FX.pop(x); });
  $$('.sm-chip button', app).forEach((x) => { if (!b.chips.has(x.dataset.fk)) FX.grow(x.parentNode); });
  const count = $('.sm-result-count', app);
  if (count && b.count !== undefined && count.textContent !== b.count) FX.fade(count);
  // Below 768px: the filter grid drops in when « Filtres » opens it.
  if (ui.open && !b.open) FX.enter($('.sm-filter-grid', app));
}
const focusFk = (fk) => { const el = app.querySelector(`[data-fk="${CSS.escape(fk)}"]`); if (el) el.focus(); };

app.addEventListener('click', (e) => {
  const t = e.target;
  const chip = t.closest('[data-chip]');
  if (chip) {
    const k = chip.dataset.chip;
    if (k === 'type') ui.types.clear(); else ui[k] = '';
    ui.page = 1; render(); focusFk('q'); return;
  }
  const ty = t.closest('[data-type]');
  if (ty) {
    const k = ty.dataset.type;
    if (!k) ui.types.clear();
    else if (ui.types.has(k)) ui.types.delete(k);
    else ui.types.add(k);
    if (ui.types.size === TYPES.length) ui.types.clear();
    ui.page = 1; render(); return;
  }
  const b = t.closest('[data-act]');
  if (!b || b.disabled) return;
  switch (b.dataset.act) {
    case 'toggle': ui.open = !ui.open; render(); return;
    case 'clear': ui.who = ''; ui.date = ''; ui.types.clear(); ui.line = ''; ui.page = 1; render(); focusFk('q'); return;
    case 'clear-all': ui.q = ''; ui.who = ''; ui.date = ''; ui.types.clear(); ui.line = ''; ui.page = 1; render(); focusFk('q'); return;
    case 'prev': case 'next':
      ui.page += b.dataset.act === 'next' ? 1 : -1; render();
      // 4.8: after a page change, focus moves to the top of the results.
      focusFk('count'); { const sc = $('.sm-scroll', app); if (sc) sc.scrollTop = 0; }
      return;
    default:
  }
});
app.addEventListener('input', (e) => { if (e.target.id === 'sm-q') { ui.q = e.target.value; ui.page = 1; render(); } });
app.addEventListener('change', (e) => { const f = e.target.dataset.f; if (f) { ui[f] = e.target.value; ui.page = 1; render(); } });

// Faked: the shortcuts panel is not built; « Raccourcis » says so here.
SITE.on('help', () => SITE.toast('Raccourcis : Ctrl K palette (à venir) · Échap fermer. Le Journal se lit à la souris ou au clavier (Tab).'));

readUrl();
render();
SITE.subscribe(() => render());

})();
