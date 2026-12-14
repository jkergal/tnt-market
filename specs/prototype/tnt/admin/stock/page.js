/* Stock — page of the TNT Market prototype site (/admin/stock/).
   Source mockup: specs/mockup/tnt/stock-management/consolidated/ (markup
   and classes of table, filters-panel, bulk-selection, stock-sheet and
   line-history). Behaviour: .project/ux.md 8.10, 4.6, 4.8, 5 (no real page
   exists yet); what the mockups do not freeze is marked "no anchor".
   Reads the shared world with SITE.state(), changes it only with
   SITE.update(), and re-renders on SITE.subscribe(), so an add in stock
   entry or a change in another tab shows up live. Every change writes a
   structured audit entry (W.audit), read by the Journal and the history. */
(function () {
'use strict';

const SITE = window.SITE;
const W = SITE.world;
const { $, $$, esc, icon } = SITE;
const S = () => SITE.state();
const PAGE_SIZE = 25;

/* ------------------------------------------------------------- options */

// Filter options of the mockup (quick filters and "Tous les filtres").
const COND_OPTS = [['', 'Tous'], ['nm-ex', 'NM, EX'], ['NM', 'NM'], ['EX', 'EX'], ['lp-', 'LP et moins']];
const COND_GROUPS = { 'nm-ex': ['NM', 'EX'], 'lp-': ['LP', 'PL', 'PO'] };
const FIN_OPTS = [['', 'Toutes'], ['normal', 'Normal'], ['foil', 'Foil'], ['etched', 'Etched']];
const QTY_OPTS = [['', 'Toutes'], ['avail', 'Disponibles (1 ou plus)'], ['held', 'Toutes réservées'], ['last', 'Dernier exemplaire']];
// "Période…" of the mockup is left out (no date range picker): no anchor.
const DATE_OPTS = [['', 'Toutes les dates'], ['today', 'Aujourd’hui'], ['7', '7 derniers jours'], ['30', '30 derniers jours']];
const MAN_OPTS = [['', 'Tous'], ['yes', 'Oui (manuel)'], ['no', 'Non (règle)']];
const FKEYS = ['set', 'cond', 'lang', 'finish', 'pmin', 'pmax', 'qty', 'date', 'manual'];

/* ------------------------------------------------------------ ui state */

// Page-local state. Everything another page must see (stock lines,
// audit entries) lives in SITE.state(). Search, filters, sort, page and
// the open side panel live in the URL too (8.10).
const ui = {
  q: '',
  f: { set: '', cond: '', lang: '', finish: '', pmin: '', pmax: '', qty: '', date: '', manual: '' },
  sort: { key: 'date', dir: 'desc' },
  page: 1,
  sel: new Set(),      // selected stock line ids (kept across pages)
  anchor: null,        // last clicked check box, for Shift+click ranges
  panel: null,         // { type: 'sheet' | 'history', id }
  draft: null,         // stock sheet values being edited
  kept: null,          // the sheet draft kept while its line history is open (no anchor)
  edit: null,          // in-place edit: { id, field: 'price' | 'qty', value, error }
  fpanel: false,       // "Tous les filtres" open
  bulk: null,          // bulk editor open: 'price' | 'qty' (no anchor)
  bulkMode: { price: 'pct', qty: 'set' },
  bulkVal: '',
  trigger: null,       // data-fk of the control that opened the side panel
  undo: [],            // this tab's undo stack (toast « Annuler », Ctrl+Z)
  slow: false,         // mock: every refresh shows skeleton rows
  failNext: false,     // mock: the next refresh fails
  loading: false,
  error: false,
};

/* ------------------------------------------------------------- helpers */

const plural = (n, one, many) => (n > 1 ? many : one);
const fmtInt = (n) => n.toLocaleString('fr-FR');
const priceText = (n) => (n == null ? '' : n.toFixed(2).replace('.', ','));
// "12,5" / "12.50" / "12 €" -> 12.5; null when empty or invalid.
function num(v) {
  const t = String(v ?? '').replace(/\s|€/g, '').replace(',', '.');
  if (!t) return null;
  const n = Number(t);
  return isFinite(n) ? n : null;
}
const round2 = (n) => Math.round(n * 100) / 100;
const initials = (name) => name.split(/[\s,’']+/).filter((w) => /^[A-Za-zÀ-ÿ]/.test(w)).slice(0, 3).map((w) => w[0].toUpperCase()).join('');
const inField = (t) => t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable);

// One table row: the stock line and what is computed from it.
function rowOf(s, sl) {
  const p = W.printing(s, sl.printingId);
  const c = W.card(s, p.cardId);
  const held = W.held(s, sl.id);
  return { sl, p, c, name: c.names.en, held, avail: Math.max(0, sl.quantity - held), price: W.linePrice(s, sl), set: W.setOf(s, p.setCode) };
}
const refOf = (r) => `${r.name}, ${r.p.setCode} #${r.p.number}`;
const attrsOf = (r) => `${r.sl.condition}, ${r.sl.language}, ${W.finishLabel(S(), r.sl.finish)}`;

/* --------------------------------------------------- search, filters, sort */

// Same matching as 4.1: words start the name (five languages), set code or
// name, type or number; "MH2 138" = set code + number (by its start).
function matchQ(s, r, toks) {
  if (!toks.length) return true;
  if (toks.length === 2 && W.setOf(s, toks[0].toUpperCase()) && /^\d/.test(toks[1])) {
    return r.p.setCode === toks[0].toUpperCase() && W.norm(r.p.number).startsWith(toks[1]);
  }
  const hay = [];
  ['en', 'fr', 'de', 'it', 'es'].forEach((l) => { if (r.c.names[l]) hay.push(...W.norm(r.c.names[l]).split(' ')); });
  hay.push(W.norm(r.p.setCode), W.norm(r.p.number), ...W.norm(r.set ? r.set.name : '').split(' '), ...W.norm(r.c.typeLine).split(' '));
  return toks.every((t) => hay.some((w) => w.startsWith(t)));
}
function passes(s, r) {
  const f = ui.f;
  if (f.set && r.p.setCode !== f.set) return false;
  if (f.cond && !(COND_GROUPS[f.cond] || [f.cond]).includes(r.sl.condition)) return false;
  if (f.lang && r.sl.language !== f.lang) return false;
  if (f.finish && r.sl.finish !== f.finish) return false;
  const lo = num(f.pmin), hi = num(f.pmax);
  if (lo != null && (r.price == null || r.price < lo)) return false;
  if (hi != null && (r.price == null || r.price > hi)) return false;
  if (f.qty === 'avail' && r.avail < 1) return false;
  if (f.qty === 'held' && !(r.avail === 0 && r.held > 0)) return false;
  if (f.qty === 'last' && r.avail !== 1) return false;
  if (f.date) {
    const d = W.daysAgo(s, r.sl.addedAt);
    if (f.date === 'today' ? d !== 0 : d > Number(f.date) - 1) return false;
  }
  if (f.manual === 'yes' && r.sl.priceMode !== 'manual') return false;
  if (f.manual === 'no' && r.sl.priceMode === 'manual') return false;
  return true;
}
const SORTS = {
  name: (a, b) => a.name.localeCompare(b.name, 'fr'),
  set: (a, b) => a.p.setCode.localeCompare(b.p.setCode) || (parseInt(a.p.number, 10) || 0) - (parseInt(b.p.number, 10) || 0),
  cond: (a, b) => W.condIndex(S(), a.sl.condition) - W.condIndex(S(), b.sl.condition),
  lang: (a, b) => a.sl.language.localeCompare(b.sl.language),
  finish: (a, b) => a.sl.finish.localeCompare(b.sl.finish),
  qty: (a, b) => a.avail - b.avail || a.held - b.held,
  price: (a, b) => (a.price ?? -1) - (b.price ?? -1),
  date: (a, b) => a.sl.addedAt.localeCompare(b.sl.addedAt),
};
// Default direction when a column is sorted for the first time.
const FIRST_DIR = { name: 'asc', set: 'asc', cond: 'asc', lang: 'asc', finish: 'asc', qty: 'desc', price: 'desc', date: 'desc' };
function results(s) {
  const toks = W.norm(ui.q).split(' ').filter(Boolean);
  const cmp = SORTS[ui.sort.key];
  const dir = ui.sort.dir === 'asc' ? 1 : -1;
  return s.stockLines.map((sl) => rowOf(s, sl))
    .filter((r) => matchQ(s, r, toks) && passes(s, r))
    .sort((a, b) => dir * cmp(a, b) || b.sl.addedAt.localeCompare(a.sl.addedAt) || a.sl.id.localeCompare(b.sl.id));
}

/* ----------------------------------------------------------------- URL */

function readUrl() {
  const p = new URLSearchParams(location.search);
  ui.q = p.get('q') || '';
  FKEYS.forEach((k) => { ui.f[k] = p.get(k) || ''; });
  const so = (p.get('sort') || '').split('-');
  if (SORTS[so[0]]) ui.sort = { key: so[0], dir: so[1] === 'asc' ? 'asc' : 'desc' };
  ui.page = Math.max(1, parseInt(p.get('page'), 10) || 1);
  const line = p.get('line');
  if (line) {
    ui.panel = { type: p.get('panel') === 'sheet' ? 'sheet' : 'history', id: line };
    if (ui.panel.type === 'sheet') {
      const sl = S().stockLines.find((x) => x.id === line);
      if (sl) ui.draft = draftOf(S(), sl); else ui.panel.type = 'history';
    }
  }
}
function writeUrl() {
  const p = new URLSearchParams();
  if (ui.q) p.set('q', ui.q);
  FKEYS.forEach((k) => { if (ui.f[k]) p.set(k, ui.f[k]); });
  if (!(ui.sort.key === 'date' && ui.sort.dir === 'desc')) p.set('sort', ui.sort.key + '-' + ui.sort.dir);
  if (ui.page > 1) p.set('page', ui.page);
  if (ui.panel) { p.set('line', ui.panel.id); p.set('panel', ui.panel.type); }
  const qs = p.toString();
  history.replaceState(null, '', location.pathname + (qs ? '?' + qs : ''));
}

/* --------------------------------------------------------- async (faked) */

// Faked server round trip after a search, filter, sort or page change:
// instant by default; « Simuler un chargement lent » shows skeleton rows
// for 700 ms (5, « Mise à jour… »), « Simuler une erreur » fails once.
let loadT;
function refresh() {
  ui.error = false;
  clearTimeout(loadT);
  if (ui.failNext) { ui.failNext = false; ui.error = true; ui.loading = false; render(); return; }
  if (ui.slow) {
    ui.loading = true;
    loadT = setTimeout(() => { ui.loading = false; render(); }, 700);
  }
  render();
}

/* --------------------------------------------------------------- views */

const opt = (opts, v) => opts.map(([val, t]) => `<option value="${esc(val)}"${v === val ? ' selected' : ''}>${esc(t)}</option>`).join('');

function setOptions(s, full) {
  const codes = [...new Set(s.stockLines.map((sl) => W.printing(s, sl.printingId).setCode))]
    .sort((a, b) => (W.setOf(s, b).releasedAt || '').localeCompare(W.setOf(s, a).releasedAt || ''));
  return [['', full ? 'Tous les sets' : 'Tous']].concat(codes.map((c) => [c, full ? `${c} · ${W.setOf(s, c).name}` : c]));
}
function langOptions(s) {
  const used = new Set(s.stockLines.map((sl) => sl.language));
  return [['', 'Toutes']].concat(s.languages.filter((l) => used.has(l.code)).map((l) => [l.code, l.code]));
}
const label = (opts, v) => (opts.find((o) => o[0] === v) || [v, v])[1];

// Active filters as chips (the price range is one chip).
function chips(s) {
  const f = ui.f;
  const out = [];
  if (f.set) out.push(['set', `Set : ${f.set}`]);
  if (f.cond) out.push(['cond', `État : ${label(COND_OPTS, f.cond)}`]);
  if (f.lang) out.push(['lang', `Langue : ${f.lang}`]);
  if (f.finish) out.push(['finish', `Finition : ${label(FIN_OPTS, f.finish)}`]);
  const lo = num(f.pmin), hi = num(f.pmax);
  if (lo != null || hi != null) out.push(['price', 'Prix : ' + (lo != null && hi != null ? `${W.euro(lo)} à ${W.euro(hi)}` : lo != null ? `dès ${W.euro(lo)}` : `jusqu’à ${W.euro(hi)}`)]);
  if (f.qty) out.push(['qty', `Quantité : ${label(QTY_OPTS, f.qty)}`]);
  if (f.date) out.push(['date', `Ajoutée : ${label(DATE_OPTS, f.date).replace(/^./, (c) => c.toLowerCase())}`]);
  if (f.manual) out.push(['manual', `Prix manuel : ${f.manual === 'yes' ? 'oui' : 'non'}`]);
  return out;
}

function filtersView(s, res) {
  const f = ui.f;
  const ch = chips(s);
  const qf = (cls, lab, key, opts, testid) => `<label class="sm-qf sm-qf--${cls}${f[key] ? ' sm-qf--active' : ''}"><span class="sm-qf-label">${lab}</span><select class="sm-qf-select" data-testid="${testid}" data-f="${key}" data-fk="qf-${key}">${opt(opts, f[key])}</select></label>`;
  const sel = (id, lab, key, opts, testid) => `<div class="sm-field"><label class="sm-label" for="${id}">${lab}</label><select class="sm-select${f[key] ? ' sm-select--active' : ''}" id="${id}" data-testid="${testid}" data-f="${key}" data-fk="pf-${key}">${opt(opts, f[key])}</select></div>`;
  const priceOn = num(f.pmin) != null || num(f.pmax) != null;
  return `
<section class="se-panel sm-filters sm-filters--bar" aria-label="Recherche et filtres" data-testid="stock-filters">
    <div class="sm-bar">
      <div class="sm-bar-search">
        <label class="se-visually-hidden" for="sm-q">Rechercher dans le stock</label>
        <div class="sm-search-box">${icon('search')}<input class="sm-search-input" id="sm-q" type="search" autocomplete="off" placeholder="Nom de carte, set, type… (ex. MH3 123)" data-testid="stock-search" data-fk="q" value="${esc(ui.q)}"></div>
      </div>
      <div class="sm-quick" role="group" aria-label="Filtres principaux">
        ${qf('set', 'Set', 'set', setOptions(s, false), 'quick-filter-set')}
        ${qf('cond', 'État', 'cond', COND_OPTS, 'quick-filter-condition')}
        ${qf('lang', 'Langue', 'lang', langOptions(s), 'quick-filter-language')}
        ${qf('finish', 'Finition', 'finish', FIN_OPTS, 'quick-filter-finish')}
      </div>
      <button class="sm-more-btn" type="button" aria-expanded="${ui.fpanel}" aria-controls="sm-fpanel" aria-haspopup="dialog" data-testid="filters-panel-toggle" data-act="fpanel" data-fk="fpanel">${icon('filter')}Filtres${ch.length ? `<span class="sm-more-count" aria-hidden="true">${ch.length}</span><span class="se-visually-hidden"> (${ch.length} ${plural(ch.length, 'actif', 'actifs')})</span>` : ''}</button>
      <div class="sm-fpanel${ui.fpanel ? ' is-open' : ''}" id="sm-fpanel" role="dialog" aria-labelledby="sm-fpanel-title" data-testid="filters-panel">
        <div class="sm-fpanel-head"><h2 class="sm-fpanel-title" id="sm-fpanel-title">Tous les filtres${ch.length ? `<span>${ch.length} ${plural(ch.length, 'actif', 'actifs')}</span>` : ''}</h2><button class="sm-fpanel-close" type="button" aria-label="Fermer les filtres" data-act="fpanel-close" data-fk="fpanel-close">${icon('x')}</button></div>
        <div class="sm-fpanel-body">
          ${sel('f-set', 'Set', 'set', setOptions(s, true), 'filter-set')}
          ${sel('f-cond', 'État', 'cond', COND_OPTS, 'filter-condition')}
          ${sel('f-lang', 'Langue', 'lang', langOptions(s), 'filter-language')}
          ${sel('f-fin', 'Finition', 'finish', FIN_OPTS, 'filter-finish')}
          <fieldset class="sm-field"><legend class="sm-label">Prix (€)</legend><div class="sm-range"><input class="sm-input${priceOn && num(f.pmin) != null ? ' sm-input--active' : ''}" type="text" inputmode="decimal" placeholder="Min" aria-label="Prix minimum, en euros" data-testid="filter-price-min" data-f="pmin" data-fk="pf-pmin" value="${esc(f.pmin)}"><input class="sm-input${priceOn && num(f.pmax) != null ? ' sm-input--active' : ''}" type="text" inputmode="decimal" placeholder="Max" aria-label="Prix maximum, en euros" data-testid="filter-price-max" data-f="pmax" data-fk="pf-pmax" value="${esc(f.pmax)}"></div></fieldset>
          ${sel('f-qty', 'Quantité', 'qty', QTY_OPTS, 'filter-quantity')}
          ${sel('f-date', 'Ajoutée', 'date', DATE_OPTS, 'filter-date-added')}
          ${sel('f-man', 'Prix manuel', 'manual', MAN_OPTS, 'filter-manual-price')}
        </div>
        <div class="sm-fpanel-foot"><button class="sm-linkbtn" type="button" data-act="clear-filters" data-fk="fpanel-clear">Tout effacer</button><button class="se-btn-primary" type="button" data-act="fpanel-close" data-fk="fpanel-show">Afficher ${res.length > 1 ? `les ${fmtInt(res.length)} résultats` : res.length === 1 ? 'le résultat' : '0 résultat'}</button></div>
      </div>
    </div>
    ${ch.length ? `<div class="sm-chips" data-testid="active-filters" aria-label="Filtres actifs">
      ${ch.map(([k, t]) => `<span class="sm-chip">${esc(t)}<button type="button" aria-label="Retirer le filtre : ${esc(t)}" data-chip="${k}" data-fk="chip-${k}">${icon('x')}</button></span>`).join('')}
      <button class="sm-linkbtn" type="button" data-testid="filters-clear" data-act="clear-filters" data-fk="chips-clear">Tout effacer</button>
    </div>` : ''}
  </section>`;
}

// Selection bar (bulk-selection) and the bulk editors (no anchor: the
// mockup leaves the « Modifier le prix » / « Modifier la quantité »
// panels as open points; they open inline, under the actions).
function selbarView(s, res) {
  const n = ui.sel.size;
  const selRows = res.filter((r) => ui.sel.has(r.sl.id));
  const heldLines = selRows.filter((r) => r.held > 0).length;
  return `
    <div class="sm-selbar" role="region" aria-label="Actions sur la sélection" data-testid="selection-bar">
      <div class="sm-selinfo"><p class="sm-selcount" role="status"><b class="se-num">${n}</b>${plural(n, 'ligne sélectionnée', 'lignes sélectionnées')}</p>${res.length > n ? `<button class="sm-linkbtn" type="button" data-testid="select-all-results" data-act="sel-all" data-fk="sel-all">Tout sélectionner (${fmtInt(res.length)} ${plural(res.length, 'résultat', 'résultats')})</button>` : ''}<button class="sm-linkbtn" type="button" data-testid="clear-selection" data-act="sel-clear" data-fk="sel-clear">Tout désélectionner</button></div>
      <div class="sm-selactions"><button class="se-ghost-btn" type="button" data-testid="bulk-price" data-act="bulk" data-kind="price" data-fk="bulk-price" aria-expanded="${ui.bulk === 'price'}">${icon('tag')}Modifier le prix</button><button class="se-ghost-btn" type="button" data-testid="bulk-quantity" data-act="bulk" data-kind="qty" data-fk="bulk-qty" aria-expanded="${ui.bulk === 'qty'}">${icon('stack')}Modifier la quantité</button><button class="sm-danger" type="button" data-testid="bulk-remove" data-act="bulk-remove" data-fk="bulk-remove">${icon('trash')}Retirer du stock</button></div>
      ${heldLines ? `<p class="sm-selnote">${icon('alert')}${heldLines} ${plural(heldLines, 'ligne a des cartes réservées par une commande', 'lignes ont des cartes réservées par des commandes')} : « Retirer du stock » ne retirera que leurs cartes disponibles, jamais celles qui sont réservées.</p>` : ''}
      ${ui.bulk ? bulkView(s, selRows) : ''}
    </div>`;
}
function bulkPreview(s, r) {
  const v = num(ui.bulkVal);
  if (ui.bulk === 'price') {
    const m = ui.bulkMode.price;
    const after = m === 'rule' ? W.salePrice(s, r.sl.printingId, r.sl.finish, r.sl.condition, r.sl.language) : v == null ? null : m === 'fixed' ? v : Math.max(0.01, round2(r.price * (1 + v / 100)));
    return after == null ? null : `${esc(refOf(r))} : ${W.euro(r.price)} → ${W.euro(after)}${m === 'rule' ? ' (règle)' : ' (manuel)'}`;
  }
  const m = ui.bulkMode.qty;
  if (v == null) return null;
  const after = m === 'set' ? Math.max(0, Math.round(v)) : Math.max(0, r.avail + Math.round(v));
  return `${esc(refOf(r))} : ${r.avail} → ${after} disponible${after > 1 ? 's' : ''}`;
}
function bulkView(s, selRows) {
  const isPrice = ui.bulk === 'price';
  const mode = ui.bulkMode[ui.bulk];
  const modes = isPrice ? [['pct', 'Pourcentage'], ['fixed', 'Valeur fixe'], ['rule', 'Prix de la règle']] : [['set', 'Fixer à'], ['delta', 'Ajouter ou retirer']];
  const needsVal = !(isPrice && mode === 'rule');
  const unit = isPrice ? (mode === 'pct' ? '%' : '€') : 'ex.';
  const ph = isPrice ? (mode === 'pct' ? '−5' : '2,00') : (mode === 'set' ? '1' : '+1');
  const lab = isPrice ? (mode === 'pct' ? 'Variation en %' : 'Nouveau prix en euros') : (mode === 'set' ? 'Quantité disponible' : 'Exemplaires à ajouter (+) ou retirer (−)');
  const prev = selRows[0] ? bulkPreview(s, selRows[0]) : null;
  return `
      <div class="sm-bulk" role="group" aria-label="${isPrice ? 'Modifier le prix' : 'Modifier la quantité disponible'} de ${selRows.length} ${plural(selRows.length, 'ligne', 'lignes')}" data-testid="bulk-editor">
        <div class="sm-types" role="group" aria-label="Mode">${modes.map(([m, t]) => `<button class="sm-type-btn" type="button" aria-pressed="${mode === m}" data-act="bulk-mode" data-mode="${m}" data-fk="bulk-mode-${m}">${t}</button>`).join('')}</div>
        ${needsVal ? `<label class="sm-bulk-field"><span class="sm-label">${lab}</span><span class="sm-price-row"><input class="sm-input se-num" type="text" inputmode="decimal" autocomplete="off" placeholder="${ph}" value="${esc(ui.bulkVal)}" data-bulk-val data-fk="bulk-val" data-testid="bulk-value"><span class="sm-euro" aria-hidden="true">${unit}</span></span></label>` : ''}
        <div class="sm-bulk-actions"><button class="se-ghost-btn" type="button" data-act="bulk-cancel" data-fk="bulk-cancel">Annuler</button><button class="se-btn-primary" type="button" data-act="bulk-apply" data-fk="bulk-apply" data-testid="bulk-apply"${needsVal && num(ui.bulkVal) == null ? ' disabled' : ''}>Appliquer à ${selRows.length} ${plural(selRows.length, 'ligne', 'lignes')}</button></div>
        <p class="sm-hint">${prev ? `Exemple : ${prev}${selRows.length > 1 ? ` · et ${selRows.length - 1} autre${selRows.length > 2 ? 's' : ''}` : ''}.` : isPrice ? 'Un prix fixé ou un pourcentage marque les lignes en prix manuel ; « Prix de la règle » le retire.' : 'Seules les cartes disponibles changent ; les cartes réservées restent.'}</p>
      </div>`;
}

const SORT_COLS = [
  ['name', 'Carte', 'sm-col-card', 'sort-name'],
  ['set', 'Set et numéro', 'sm-col-set', 'sort-set'],
  ['cond', 'État', '', 'sort-condition'],
  ['lang', 'Langue', '', 'sort-language'],
  ['finish', 'Finition', '', 'sort-finish'],
  ['qty', 'Quantité', 'sm-num', 'sort-quantity'],
  ['price', 'Prix', 'sm-num', 'sort-price'],
  ['date', 'Ajoutée le', '', 'sort-date'],
];
function headView(pageRows) {
  const onPage = pageRows.filter((r) => ui.sel.has(r.sl.id)).length;
  return `<thead><tr>
  <th class="sm-col-check" scope="col"><label class="sm-check"><input type="checkbox" data-testid="select-all-visible" data-act="sel-page" data-fk="sel-page"${pageRows.length && onPage === pageRows.length ? ' checked' : ''}${onPage && onPage < pageRows.length ? ' data-mixed' : ''}><span class="sm-box" aria-hidden="true"><svg class="se-icon sm-tick"><use href="#i-check"/></svg><svg class="se-icon sm-dash"><use href="#i-minus"/></svg></span><span class="se-visually-hidden">Sélectionner les ${pageRows.length} lignes de la page</span></label></th>
  ${SORT_COLS.map(([k, t, cls, tid]) => {
    const on = ui.sort.key === k;
    const sub = k === 'qty' ? '<span class="sm-sub-head">réservée / dispo.</span>' : '';
    return `<th${cls ? ` class="${cls}"` : ''} scope="col"${on ? ` aria-sort="${ui.sort.dir === 'asc' ? 'ascending' : 'descending'}"` : ''}><button class="sm-sort" type="button" data-testid="${tid}" data-sort="${k}" data-fk="sort-${k}"><span class="sm-sort-text">${t}${sub}</span>${icon(on ? (ui.sort.dir === 'asc' ? 'sort-asc' : 'sort-desc') : 'sort')}</button></th>`;
  }).join('\n  ')}
  <th scope="col"><span class="se-visually-hidden">Historique</span></th>
</tr></thead>`;
}

const thumb = (r) => (r.p.image
  ? `<img class="se-card-img sm-thumb" src="${esc(r.p.image)}" alt="" width="488" height="680" loading="lazy">`
  : `<span class="sm-ph" aria-hidden="true" title="Illustration à venir : ${esc(r.name)}">${esc(initials(r.name))}</span>`);
const condBadge = (s, code) => `<span class="se-cond se-cond--${code.toLowerCase()}">${code}<span class="se-visually-hidden"> (${esc(W.condName(s, code))})</span></span>`;
const finishBadge = (s, f) => `<span class="se-finish${f !== 'normal' ? ' se-finish--' + f : ''}">${esc(W.finishLabel(s, f))}</span>`;

function editView(r, field) {
  const e = ui.edit;
  const isPrice = field === 'price';
  const rule = W.salePrice(S(), r.sl.printingId, r.sl.finish, r.sl.condition, r.sl.language);
  return `<div class="sm-edit" role="group" aria-label="${isPrice ? 'Modifier le prix' : 'Modifier la quantité disponible'} : ${esc(r.name)}, ${r.p.setCode} #${esc(r.p.number)}">
      <div class="sm-edit-row"><label class="se-visually-hidden" for="cell-edit">${isPrice ? 'Nouveau prix en euros' : 'Nouvelle quantité disponible'}</label><input class="sm-edit-input se-num" id="cell-edit" type="text" inputmode="${isPrice ? 'decimal' : 'numeric'}" autocomplete="off" value="${esc(e.value)}" data-testid="${isPrice ? 'price-input' : 'quantity-input'}" data-edit-input data-fk="edit-input"${e.error ? ' aria-invalid="true" aria-describedby="cell-edit-hint"' : ''}>${isPrice ? '<span class="sm-euro" aria-hidden="true">€</span>' : ''}
        <button class="sm-edit-btn sm-edit-btn--ok" type="button" aria-label="${isPrice ? 'Valider le prix' : 'Valider la quantité'}" data-testid="${isPrice ? 'price-confirm' : 'quantity-confirm'}" data-act="edit-ok">${icon('check')}</button>
        <button class="sm-edit-btn" type="button" aria-label="Annuler la modification" data-testid="${isPrice ? 'price-cancel' : 'quantity-cancel'}" data-act="edit-cancel">${icon('x')}</button></div>
      <p class="sm-edit-hint" id="cell-edit-hint"><span>${e.error ? esc(e.error) : isPrice ? `Règle : <span class="se-num">${W.euro(rule)}</span>` : r.held ? `Réservée${r.held > 1 ? 's' : ''} : <span class="se-num">${r.held}</span>, non modifiable${r.held > 1 ? 's' : ''}` : 'Aucune réservée'}</span><span class="sm-edit-keys"><kbd class="se-kbd">Entrée</kbd>valider<kbd class="se-kbd">Échap</kbd>annuler</span></p></div>`;
}

function rowView(s, r) {
  const id = r.sl.id;
  const selected = ui.sel.has(id);
  const active = ui.panel && ui.panel.id === id;
  const editing = ui.edit && ui.edit.id === id ? ui.edit.field : null;
  const manual = r.sl.priceMode === 'manual';
  const cls = ['sm-row', selected ? 'sm-row--selected' : '', active ? 'sm-row--active' : '', editing ? 'sm-row--editing' : ''].filter(Boolean).join(' ');
  // What the row shows of the stored line: SITE.fx flashes a row whose signature changed.
  const sig = [r.sl.printingId, r.sl.condition, r.sl.language, r.sl.finish, r.held, r.avail, r.price, r.sl.priceMode].join('|');
  const qtyBtn = `<button class="sm-cellbtn" type="button"${editing === 'qty' ? ' tabindex="-1" aria-hidden="true"' : ` aria-label="Modifier la quantité disponible : ${esc(refOf(r))}, ${r.avail}" data-act="edit" data-field="qty" data-fk="qty-${id}"`}><b class="se-num">${r.avail}</b>${icon('pencil')}</button>`;
  const priceBtn = `<button class="sm-cellbtn" type="button"${editing === 'price' ? ' tabindex="-1" aria-hidden="true"' : ` aria-label="Modifier le prix : ${esc(refOf(r))}, ${W.euro(r.price)}, ${manual ? 'prix manuel' : 'prix de la règle'}" data-act="edit" data-field="price" data-fk="price-${id}"`}><b class="se-num">${W.euro(r.price)}</b><span class="sm-source${manual ? ' sm-source--manual' : ''}">(${manual ? 'manuel' : 'règle'})</span>${icon('pencil')}</button>`;
  return `<tr class="${cls}" data-testid="stock-row" data-id="${id}" data-sig="${esc(sig)}">
  <td class="sm-col-check"><label class="sm-check"><input type="checkbox" data-testid="row-select" data-sel="${id}" data-fk="sel-${id}"${selected ? ' checked' : ''}><span class="sm-box" aria-hidden="true"><svg class="se-icon sm-tick"><use href="#i-check"/></svg><svg class="se-icon sm-dash"><use href="#i-minus"/></svg></span><span class="se-visually-hidden">Sélectionner : ${esc(refOf(r))}, ${esc(attrsOf(r))}</span></label></td>
  <th class="sm-col-card" scope="row"><div class="sm-card">${thumb(r)}<button class="sm-namebtn" type="button" data-act="open-sheet" data-fk="name-${id}" aria-controls="sm-sheet" aria-label="Ouvrir la fiche stock : ${esc(r.name)}"><span class="sm-name">${esc(r.name)}</span>${icon('pencil')}</button></div></th>
  <td class="sm-col-set"><span class="sm-ref"><span class="se-setcode">${r.p.setCode}</span><b class="se-num">#${esc(r.p.number)}</b></span></td>
  <td>${condBadge(s, r.sl.condition)}</td>
  <td><span class="se-lang">${r.sl.language}</span></td>
  <td>${finishBadge(s, r.sl.finish)}</td>
  <td class="sm-num${editing === 'qty' ? ' sm-cell--editing' : ''}" data-testid="quantity-cell"><span class="sm-held se-num" aria-hidden="true">${r.held} /</span>${qtyBtn}<span class="se-visually-hidden"> ${plural(r.held, 'réservée', 'réservées')}, disponibles</span>${editing === 'qty' ? editView(r, 'qty') : ''}</td>
  <td class="sm-num${editing === 'price' ? ' sm-cell--editing' : ''}" data-testid="price-cell">${priceBtn}${editing === 'price' ? editView(r, 'price') : ''}</td>
  <td class="sm-date">${W.dayShort(r.sl.addedAt)}</td>
  <td><button class="sm-iconbtn" type="button" data-testid="line-history-open" data-act="open-history" data-fk="hist-${id}" aria-controls="sm-history" aria-label="Historique : ${esc(refOf(r))}, ${esc(attrsOf(r))}">${icon('history')}</button></td>
</tr>`;
}

// Skeleton rows with the footprint of the final rows (5, no anchor).
function skeletonRows() {
  const cell = (cls) => `<td><span class="sm-skel${cls ? ' ' + cls : ''}"></span></td>`;
  return Array.from({ length: 8 }, () => `<tr class="sm-skel-row" aria-hidden="true"><td class="sm-col-check"><span class="sm-skel sm-skel--box"></span></td><th class="sm-col-card"><div class="sm-card"><span class="sm-ph"></span><span class="sm-skel sm-skel--name"></span></div></th>${cell('sm-skel--short')}${cell('sm-skel--badge')}${cell('sm-skel--badge')}${cell('sm-skel--badge')}${cell('sm-skel--short')}${cell('sm-skel--short')}${cell('sm-skel--short')}<td></td></tr>`).join('');
}

function listingView(s, res, pageRows, pages) {
  const n = res.length;
  const from = n ? (ui.page - 1) * PAGE_SIZE + 1 : 0;
  const to = Math.min(n, ui.page * PAGE_SIZE);
  let body;
  if (ui.error) {
    body = `<div class="sm-state" role="alert"><p><b>Le chargement des lignes a échoué.</b> Vérifiez la connexion puis réessayez ; la recherche et les filtres restent utilisables.</p><div class="sm-state-actions"><button class="se-ghost-btn" type="button" data-act="retry" data-fk="retry">Réessayer</button></div></div>`;
  } else if (!n && !ui.loading) {
    const ch = chips(s);
    body = `<div class="sm-state" data-testid="stock-empty"><p><b>Aucune ligne ne correspond${ui.q ? ` à « ${esc(ui.q)} »` : ''}${ch.length ? ` avec ${ch.length > 1 ? 'ces filtres' : 'ce filtre'}` : ''}.</b> ${ch.length ? `Retirez un filtre pour élargir la recherche${ui.q ? ', ou effacez la recherche' : ''}.` : 'Vérifiez l’orthographe, ou cherchez par set et numéro (ex. MH2 138).'}</p><div class="sm-state-actions">${ch.length === 1 ? `<button class="se-ghost-btn" type="button" data-chip="${ch[0][0]}" data-fk="empty-chip">Retirer le filtre « ${esc(ch[0][1])} »</button>` : ch.length ? `<button class="se-ghost-btn" type="button" data-act="clear-filters" data-fk="empty-clear">Retirer les ${ch.length} filtres</button>` : ''}${ui.q ? `<button class="se-ghost-btn" type="button" data-act="clear-q" data-fk="empty-q">Effacer la recherche</button>` : ''}</div></div>`;
  } else {
    body = `
    <div class="sm-scroll" tabindex="0" role="region" aria-label="Tableau des lignes de stock, défilement horizontal et vertical" data-fk="scroll">
      <table class="sm-table">
        <caption class="se-visually-hidden">Lignes de stock, triées par ${esc(SORT_COLS.find((c) => c[0] === ui.sort.key)[1].toLowerCase())}, ordre ${ui.sort.dir === 'asc' ? 'croissant' : 'décroissant'}</caption>
        ${headView(ui.loading ? [] : pageRows)}
        <tbody>
${ui.loading ? skeletonRows() : pageRows.map((r) => rowView(s, r)).join('\n')}
        </tbody>
      </table>
    </div>
    <nav class="sm-pager" aria-label="Pagination" data-testid="pager"><p>Lignes <b class="se-num">${from}</b> à <b class="se-num">${to}</b> sur <span class="se-num">${fmtInt(n)}</span></p><div class="sm-pager-nav"><button class="se-ghost-btn" type="button" data-act="prev" data-fk="prev"${ui.page <= 1 ? ' disabled' : ''}>Précédent</button><span>Page <b class="se-num">${ui.page}</b> sur <span class="se-num">${pages}</span></span><button class="se-ghost-btn" type="button" data-act="next" data-fk="next"${ui.page >= pages ? ' disabled' : ''}>Suivant</button></div></nav>`;
  }
  const head = ui.sel.size && !ui.loading && !ui.error
    ? selbarView(s, res)
    : `<div class="sm-listing-head"><p class="sm-result-count" role="status" tabindex="-1" data-fk="count">${ui.loading ? 'Mise à jour…' : `<b class="se-num">${fmtInt(n)}</b> ${plural(n, 'résultat', 'résultats')}`}</p></div>`;
  return `
<section class="se-panel sm-listing" aria-labelledby="sm-list-title" data-testid="stock-table">
    <h2 class="se-visually-hidden" id="sm-list-title">Lignes de stock</h2>
    ${head}${body}
  </section>`;
}

/* ---------------------------------------------------------- side panels */

// Stock sheet draft: the editable values of a line (8.10 "Stock sheet").
function draftOf(s, sl) {
  const r = rowOf(s, sl);
  return { id: sl.id, printingId: sl.printingId, condition: sl.condition, language: sl.language, finish: sl.finish, avail: String(r.avail), priceMode: sl.priceMode, price: priceText(r.price) };
}
// Changed aspects of the draft, compared with the stored line.
function changes(s, sl, d) {
  const r = rowOf(s, sl);
  const out = [];
  if (d.printingId !== sl.printingId) out.push('version');
  if (d.condition !== sl.condition) out.push('état');
  if (d.language !== sl.language) out.push('langue');
  if (d.finish !== sl.finish) out.push('finition');
  if (num(d.avail) !== r.avail) out.push('quantité');
  if (d.priceMode !== sl.priceMode || (d.priceMode === 'manual' && num(d.price) !== r.price)) out.push('prix');
  return out;
}
function draftError(d) {
  const q = num(d.avail);
  if (q == null || q < 0 || !Number.isInteger(q)) return 'Quantité invalide : un nombre entier, 0 ou plus.';
  if (d.priceMode === 'manual' && (num(d.price) == null || num(d.price) <= 0)) return 'Prix invalide : par exemple 12,50.';
  return '';
}

function sheetView(s, sl) {
  const d = ui.draft;
  const r = rowOf(s, sl);
  const dp = W.printing(s, d.printingId);
  const holders = W.heldBy(s, sl.id);
  const ch = changes(s, sl, d);
  const err = draftError(d);
  const rule = W.salePrice(s, d.printingId, d.finish, d.condition, d.language);
  const was = (cond, txt) => (cond ? `<span class="sm-was" data-fk="was-${esc(txt.v)}">modifié${txt.f ? 'e' : ''} · avant : ${esc(txt.v)}</span>` : '');
  const others = W.printingsOf(s, r.c.id);
  const orderTxt = holders.map((h) => h.number).join(', ');
  return `
<aside class="se-panel sm-history sm-sheet is-open" id="sm-sheet" aria-labelledby="sm-sheet-title" data-testid="stock-sheet">
    <div class="sm-history-head"><h2 class="se-panel-title" id="sm-sheet-title" tabindex="-1" data-fk="panel-title">Fiche stock</h2><button class="sm-close" type="button" data-act="close-panel" data-testid="stock-sheet-close" aria-label="Fermer la fiche stock" data-fk="panel-close">${icon('x')}</button></div>
    <div class="sm-hline">${thumb(r)}
      <div class="sm-card-text"><p class="sm-name">${esc(r.name)}</p><div class="sm-attrs"><span class="se-setcode">${r.p.setCode}</span><b class="se-num">#${esc(r.p.number)}</b>${condBadge(s, sl.condition)}<span class="se-lang">${sl.language}</span>${finishBadge(s, sl.finish)}</div></div>
      <p class="sm-hnow"><span>${r.held ? `<b class="se-num">${r.held}</b> ${plural(r.held, 'réservée', 'réservées')} · ` : ''}<b class="se-num">${r.avail}</b> ${plural(r.avail, 'disponible', 'disponibles')}</span><span>Ajoutée le ${W.dayShort(sl.addedAt)}</span></p>
    </div>
    <form class="sm-sheet-body" action="#" novalidate data-sheet>
      <div class="sm-field">
        <label class="sm-label" for="sh-print">Version${was(d.printingId !== sl.printingId, { f: true, v: `${r.p.setCode} #${r.p.number}` })}</label>
        <select class="sm-select sm-version-select" id="sh-print" data-d="printingId" data-fk="d-print" data-testid="sheet-version"${others.length < 2 ? ' disabled title="Aucune autre version de cette carte"' : ''}>${others.map((p) => `<option value="${p.id}"${p.id === d.printingId ? ' selected' : ''}>${p.setCode} #${esc(p.number)} · ${esc(W.setOf(s, p.setCode).name)}${p.treatment ? ' · ' + esc(p.treatment) : ''}</option>`).join('')}</select>
      </div>
      <div class="sm-sheet-grid">
        <div class="sm-field"><label class="sm-label" for="sh-cond">État${was(d.condition !== sl.condition, { v: sl.condition })}</label><select class="sm-select" id="sh-cond" data-testid="sheet-condition" data-d="condition" data-fk="d-cond">${s.conditions.map((c) => `<option value="${c.code}"${c.code === d.condition ? ' selected' : ''}>${c.code} · ${esc(c.name)}</option>`).join('')}</select></div>
        <div class="sm-field"><label class="sm-label" for="sh-lang">Langue${was(d.language !== sl.language, { f: true, v: sl.language })}</label><select class="sm-select" id="sh-lang" data-testid="sheet-language" data-d="language" data-fk="d-lang">${s.languages.map((l) => `<option value="${l.code}"${l.code === d.language ? ' selected' : ''}>${l.code} · ${esc(l.name)}</option>`).join('')}</select></div>
      </div>
      <fieldset class="sm-field"><legend class="sm-label">Finition${was(d.finish !== sl.finish, { f: true, v: W.finishLabel(s, sl.finish) })}</legend>
        <div class="sm-types" data-testid="sheet-finish">${s.finishes.map((f) => `<button class="sm-type-btn" type="button" aria-pressed="${d.finish === f.code}" data-act="d-finish" data-v="${f.code}" data-fk="d-fin-${f.code}"${dp.finishes.includes(f.code) ? '' : ' disabled title="Cette version n’existe pas dans cette finition"'}>${esc(f.label)}</button>`).join('')}</div>
      </fieldset>
      <div class="sm-field">
        <label class="sm-label" for="sh-qty">Quantité disponible${was(num(d.avail) !== r.avail, { f: true, v: String(r.avail) })}</label>
        <div class="sm-stepper"><button type="button" aria-label="Retirer un exemplaire disponible" data-act="d-minus" data-fk="d-minus"${(num(d.avail) || 0) <= 0 ? ' disabled' : ''}>${icon('minus')}</button><input class="sm-input se-num" id="sh-qty" type="text" inputmode="numeric" autocomplete="off" value="${esc(d.avail)}" data-testid="sheet-quantity" data-d="avail" data-fk="d-avail"><button type="button" aria-label="Ajouter un exemplaire disponible" data-act="d-plus" data-fk="d-plus">${icon('plus')}</button></div>
        <p class="sm-hint">${r.held ? `<b class="se-num">${r.held}</b> ${plural(r.held, 'exemplaire réservé', 'exemplaires réservés')} par ${holders.length > 1 ? 'les commandes' : 'la commande'} ${esc(orderTxt)} : ${plural(r.held, 'il n’entre', 'ils n’entrent')} pas dans ce chiffre et ne se ${plural(r.held, 'modifie', 'modifient')} pas ici.` : 'Aucun exemplaire réservé par une commande.'}</p>
      </div>
      <div class="sm-field">
        <label class="sm-label" for="sh-price">Prix <span class="se-muted">(${d.priceMode === 'manual' ? 'manuel' : 'règle'})</span>${was(ch.includes('prix'), { v: `${W.euro(r.price)} (${sl.priceMode === 'manual' ? 'manuel' : 'règle'})` })}</label>
        <div class="sm-price-row"><input class="sm-input se-num" id="sh-price" type="text" inputmode="decimal" autocomplete="off" value="${esc(d.priceMode === 'manual' ? d.price : priceText(rule))}" data-testid="sheet-price" data-d="price" data-fk="d-price"><span class="sm-euro" aria-hidden="true">€</span></div>
        <p class="sm-hint">Règle : <b class="se-num">${W.euro(rule)}</b>${d.priceMode === 'manual' ? ` · <button class="sm-linkbtn" type="button" data-testid="sheet-price-reset" data-act="d-rule" data-fk="d-rule">Revenir au prix de la règle</button>` : ' · saisir un prix le passe en manuel.'}</p>
      </div>
      <section class="sm-sheet-danger" aria-labelledby="sh-del-t">
        <h3 id="sh-del-t">Retirer du stock</h3>
        <p class="sm-hint">${r.avail ? `Retire ${r.avail > 1 ? `les <b class="se-num">${r.avail}</b> exemplaires disponibles` : 'l’exemplaire disponible'} de la ligne.${r.held ? ` ${r.held > 1 ? `Les ${r.held} exemplaires réservés` : 'L’exemplaire réservé'} (${holders.length > 1 ? 'commandes' : 'commande'} ${esc(orderTxt)}) ${plural(r.held, 'reste', 'restent')} jusqu’à la préparation de la commande ; la ligne disparaît ensuite.` : ' La ligne disparaît du stock.'}` : `Aucun exemplaire disponible à retirer${r.held ? ' : les cartes réservées restent jusqu’à la préparation de la commande' : ''}.`}</p>
        <button class="sm-danger" type="button" data-testid="sheet-remove" data-act="d-remove" data-fk="d-remove"${r.avail ? '' : ' disabled'}>${icon('trash')}${r.avail ? `Retirer ${r.avail} ${plural(r.avail, 'exemplaire', 'exemplaires')}` : 'Rien à retirer'}</button>
      </section>
      <div class="sm-sheet-links"><button class="se-ghost-btn" type="button" data-testid="sheet-open-history" data-act="open-history" data-fk="d-history">${icon('history')}Historique de la ligne</button></div>
    </form>
    <div class="sm-sheet-foot">
      <p class="sm-sheet-status" role="status">${err ? `<b>${esc(err)}</b>` : ch.length ? `<b class="se-num">${ch.length}</b> ${plural(ch.length, 'modification non enregistrée', 'modifications non enregistrées')} (${ch.join(', ')}) · chaque enregistrement est journalisé et annulable.` : 'Aucune modification · chaque enregistrement est journalisé et annulable.'}</p>
      <button class="se-ghost-btn" type="button" data-act="close-panel" data-testid="sheet-cancel" data-fk="d-cancel">Annuler</button>
      <button class="se-btn-primary" type="button" data-testid="sheet-save" data-act="d-save" data-fk="d-save"${ch.length && !err ? '' : ' disabled'}>Enregistrer</button>
    </div>
  </aside>`;
}

function historyView(s, id) {
  const entries = W.stockAudit(s).filter((e) => e.stockLineId === id);
  const sl = s.stockLines.find((x) => x.id === id);
  const snap = sl || (entries[0] && Object.assign({ id }, entries[0].line));
  if (!snap) return '';
  const r = rowOf(s, Object.assign({ quantity: 0, priceMode: 'rule', price: null }, snap));
  const holders = sl ? W.heldBy(s, id) : [];
  const keptN = sl && ui.kept && ui.kept.id === id ? changes(s, sl, ui.kept).length : 0;
  const days = [];
  entries.forEach((e) => {
    const k = e.at.slice(0, 10);
    if (!days.length || days[days.length - 1].k !== k) days.push({ k, at: e.at, list: [] });
    days[days.length - 1].list.push(e);
  });
  const who = (e) => { const u = W.staffMember(s, e.staffId) || { name: 'Inconnu', initials: '?' }; return `<p class="sm-who"><span class="se-avatar" aria-hidden="true">${esc(u.initials)}</span>${esc(u.name)}${u.role === 'admin' ? '<span class="se-role">Admin</span>' : ''}</p>`; };
  return `
<aside class="se-panel sm-history is-open" id="sm-history" aria-labelledby="sm-history-title" data-testid="line-history">
    <div class="sm-history-head"><h2 class="se-panel-title" id="sm-history-title" tabindex="-1" data-fk="panel-title">Historique de la ligne</h2><button class="sm-close" type="button" data-act="close-panel" data-testid="line-history-close" aria-label="Fermer l’historique" data-fk="panel-close">${icon('x')}</button></div>
    <div class="sm-hline">${thumb(r)}
      <div class="sm-card-text"><p class="sm-name">${esc(r.name)}</p><div class="sm-attrs"><span class="se-setcode">${r.p.setCode}</span><b class="se-num">#${esc(r.p.number)}</b>${condBadge(s, snap.condition)}<span class="se-lang">${snap.language}</span>${finishBadge(s, snap.finish)}</div></div>
      <p class="sm-hnow">${sl ? `<span><b class="se-num">${r.avail}</b> ${plural(r.avail, 'disponible', 'disponibles')}${r.held ? ` · <b class="se-num">${r.held}</b> ${plural(r.held, 'réservée', 'réservées')}` : ''}</span><span><b class="se-num">${W.euro(r.price)}</b> (${sl.priceMode === 'manual' ? 'manuel' : 'règle'})</span>` : '<span>Ligne retirée du stock</span>'}</p>
    </div>
    <p class="sm-hnote">Les réservations${holders.length ? ` (${holders.length > 1 ? 'commandes' : 'commande'} ${esc(holders.map((h) => h.number).join(', '))})` : ''} n’ajoutent rien ici : seuls les changements de la ligne et de son prix sont journalisés.</p>
    ${days.map((d) => `<h3 class="sm-hday">${esc(W.dayHeading(s, d.at))}</h3>
    <ol>
    ${d.list.map((e) => `<li class="sm-entry" data-testid="history-entry">
      <div class="sm-entry-top"><span class="sm-kind sm-kind--${e.kind}">${W.KIND_LABEL[e.kind]}</span>${who(e)}<time datetime="${esc(e.at)}">${W.hm(e.at)}</time></div>
      <dl class="sm-ba"><div><dt>Avant</dt><dd>${W.auditValue(s, e, 'before')}</dd></div><div><dt>Après</dt><dd>${W.auditValue(s, e, 'after')}</dd></div></dl>
      ${e.note ? `<p class="sm-entry-note">${esc(e.note)}</p>` : ''}
    </li>`).join('\n    ')}
    </ol>`).join('\n    ')}
    ${entries.length ? '' : '<p class="sm-hnote">Aucune modification journalisée pour cette ligne.</p>'}
    <div class="sm-history-foot"><a class="se-ghost-btn" href="${SITE.link('/admin/stock/journal/', { line: id })}" data-testid="open-journal">Voir tout le Journal</a>${sl ? ` <button class="se-ghost-btn" type="button" data-act="open-sheet-from-history" data-fk="h-sheet">${icon('pencil')}${keptN ? 'Retour à la fiche stock' : 'Fiche stock'}</button>` : ''}${keptN ? `<p class="sm-sheet-status" data-testid="kept-draft">La fiche garde vos <b class="se-num">${keptN}</b> ${plural(keptN, 'modification non enregistrée', 'modifications non enregistrées')}.</p>` : ''}</div>
  </aside>`;
}

/* -------------------------------------------------------------- render */

const app = $('#app');
let renders = 0;
function render() {
  renders++;
  const s = S();
  // The line of an open stock sheet was removed (here or in another tab).
  if (ui.panel && ui.panel.type === 'sheet' && !s.stockLines.some((x) => x.id === ui.panel.id)) { ui.panel = { type: 'history', id: ui.panel.id }; ui.draft = null; }
  if (ui.edit && !s.stockLines.some((x) => x.id === ui.edit.id)) ui.edit = null;
  const res = ui.error ? [] : results(s);
  // The selection only keeps lines that still match.
  const ids = new Set(res.map((r) => r.sl.id));
  [...ui.sel].forEach((id) => { if (!ids.has(id)) ui.sel.delete(id); });
  if (!ui.sel.size) ui.bulk = null;
  const pages = Math.max(1, Math.ceil(res.length / PAGE_SIZE));
  if (ui.page > pages) ui.page = pages;
  const pageRows = res.slice((ui.page - 1) * PAGE_SIZE, ui.page * PAGE_SIZE);

  // Totals of the whole stock (8.10 header).
  const all = s.stockLines.map((sl) => rowOf(s, sl));
  const cards = all.reduce((n, r) => n + r.sl.quantity, 0);
  const held = all.reduce((n, r) => n + r.held, 0);
  const panelSl = ui.panel && s.stockLines.find((x) => x.id === ui.panel.id);

  // Keep focus, caret and scroll positions across the re-render.
  const a = document.activeElement;
  const fk = a && a.dataset ? a.dataset.fk : null;
  const caret = a && typeof a.selectionStart === 'number' ? [a.selectionStart, a.selectionEnd] : null;
  const scroll = $('.sm-scroll', app);
  const sTop = scroll ? scroll.scrollTop : 0, sLeft = scroll ? scroll.scrollLeft : 0;
  const side = $('.sm-history', app);
  const sideTop = side ? side.scrollTop : 0;
  const before = snapFx();

  app.innerHTML = `
  <div class="sm-page">
    <div class="sm-head"><h1 class="sm-title">Stock</h1><p class="sm-sub">${fmtInt(all.length)} ${plural(all.length, 'ligne', 'lignes')} · ${fmtInt(cards)} ${plural(cards, 'carte', 'cartes')} · dont ${fmtInt(held)} ${plural(held, 'réservée', 'réservées')}</p></div>
    <div class="sm-body${ui.panel ? ' sm-body--history' : ''}">
<div class="sm-main">${filtersView(s, res)}${listingView(s, res, pageRows, pages)}
</div>
${ui.panel ? (ui.panel.type === 'sheet' && panelSl ? sheetView(s, panelSl) : historyView(s, ui.panel.id)) : ''}
${ui.panel ? '<button class="sm-scrim" type="button" data-act="close-panel" tabindex="-1" aria-label="Fermer le panneau"></button>' : ''}
    </div>
  </div>`;

  $$('input[data-mixed]', app).forEach((i) => { i.indeterminate = true; });
  const sc = $('.sm-scroll', app);
  if (sc) { sc.scrollTop = sTop; sc.scrollLeft = sLeft; }
  const sd = $('.sm-history', app);
  if (sd) sd.scrollTop = sideTop;
  if (fk) {
    const el = app.querySelector(`[data-fk="${CSS.escape(fk)}"]`);
    if (el && el !== document.activeElement) {
      el.focus({ preventScroll: true });
      if (caret && typeof el.selectionStart === 'number') { try { el.setSelectionRange(caret[0], caret[1]); } catch (_) {} }
    }
  }
  writeUrl();
  animateDiff(before);
}

/* -------------------------------------------------------------- motion */

// What SITE.fx (/shared/fx.js) compares across a render (see its header): only what
// changed animates, so typing in the search never replays entrances.
const fkSet = (sel) => new Set($$(sel, app).map((x) => x.dataset.fk));
const txt = (sel) => { const n = $(sel, app); return n ? n.textContent : null; };
function snapFx() {
  return {
    first: renders === 1,
    rows: $$('tr.sm-row', app).map((tr) => tr.dataset.id),
    sigs: new Map($$('tr.sm-row', app).map((tr) => [tr.dataset.id, tr.dataset.sig])),
    vals: new Map($$('.sm-cellbtn[data-fk] b', app).map((b) => [b.parentNode.dataset.fk, b.textContent])),
    checked: fkSet('input[type="checkbox"]:checked'),
    pressed: fkSet('[aria-pressed="true"]'),
    chips: fkSet('.sm-chip button'),
    count: txt('.sm-result-count'), selcount: txt('.sm-selcount b'), more: txt('.sm-more-count'),
    selbar: !!$('.sm-selbar', app), bulk: txt('.sm-bulk') !== null && $('.sm-bulk', app).getAttribute('aria-label').split(' de ')[0],
    fpanel: !!$('.sm-fpanel.is-open', app), edit: !!$('.sm-edit', app), invalid: !!$('.sm-edit-input[aria-invalid]', app),
    panel: ($('.sm-history', app) || {}).id || null, panelLine: ui.panel ? ui.panel.id : null, panelWas: lastPanel,
    was: fkSet('.sm-was'), saveOn: !!$('[data-act="d-save"]:not(:disabled)', app),
    avail: ($('[data-d="avail"]', app) || {}).value, err: txt('.sm-sheet-status b'),
    // The open layers, kept to play their exit if the render closes them.
    out: ['.sm-fpanel.is-open', '.sm-history', '.sm-scrim', '.sm-bulk', '.sm-edit', '.sm-selbar'].reduce((o, sel) => { o[sel] = SITE.fx.grab($(sel, app)); return o; }, {}),
  };
}
// Exits: what was open before the render and is gone after it leaves the
// way it came (reverse of its entrance, a little faster).
const isPhone = () => matchMedia('(max-width: 47.99rem)').matches;
function playExits(b) {
  const FX = SITE.fx;
  const gone = (sel) => b.out[sel] && !$(sel, app);
  if (gone('.sm-fpanel.is-open')) FX.leave(b.out['.sm-fpanel.is-open'], isPhone() ? '0 2rem' : '0 -0.375rem', { scale: isPhone() ? '1' : '0.98' });
  if (gone('.sm-history')) FX.leave(b.out['.sm-history'], '1.5rem 0', { duration: SITE.tok().base + 20 });
  if (gone('.sm-scrim')) FX.leave(b.out['.sm-scrim'], '0 0', { duration: SITE.tok().base + 20 });
  if (gone('.sm-bulk')) FX.leave(b.out['.sm-bulk'], '0 -0.25rem');
  if (gone('.sm-edit')) FX.leave(b.out['.sm-edit'], '0 0', { scale: '0.94' });
  if (gone('.sm-selbar')) FX.leave(b.out['.sm-selbar'], '0 -0.25rem');
}
let lastPanel = null;   // "<aside id> <line id>" of the previous render
const flashes = new Map();
function animateDiff(b) {
  lastPanel = ui.panel ? `${($('.sm-history', app) || {}).id} ${ui.panel.id}` : null;
  playExits(b);
  if (!SITE.motion()) return;
  const FX = SITE.fx;
  const rows = $$('tr.sm-row', app);
  const ids = rows.map((tr) => tr.dataset.id);
  // Rows: newcomers slide in one after the other; a new order (sort) moves them all.
  const was = new Set(b.rows);
  const reordered = ids.length === b.rows.length && ids.some((id, i) => id !== b.rows[i]) && ids.every((id) => was.has(id));
  const arriving = reordered ? rows : rows.filter((tr) => !was.has(tr.dataset.id));
  if (arriving.length) FX.stagger(arriving);
  // A row whose stored values changed (here, undo or another tab) is tinted, its new numbers rise.
  // The tint outlives the next renders (flashes: row id -> start time).
  const now = performance.now();
  rows.forEach((tr) => {
    const id = tr.dataset.id;
    const old = b.sigs.get(id);
    if (old !== undefined && old !== tr.dataset.sig) flashes.set(id, now);
    if (flashes.has(id)) FX.flash(tr, now - flashes.get(id));
  });
  flashes.forEach((t0, id) => { if (now - t0 > SITE.tok().settle) flashes.delete(id); });
  $$('.sm-cellbtn[data-fk] b', app).forEach((n) => {
    const old = b.vals.get(n.parentNode.dataset.fk);
    if (old !== undefined && old !== n.textContent) FX.bump(n, parseFloat(n.textContent.replace(',', '.')) < parseFloat(old.replace(',', '.')) ? -1 : 1);
  });
  // Check boxes and toggles taking a new state.
  $$('input[type="checkbox"]', app).forEach((i) => { if (i.checked !== b.checked.has(i.dataset.fk)) FX.pop(i.nextElementSibling); });
  $$('[aria-pressed="true"]', app).forEach((x) => { if (!b.pressed.has(x.dataset.fk)) FX.pop(x); });
  // Filters: new chips grow in, counts refresh.
  $$('.sm-chip button', app).forEach((x) => { if (!b.chips.has(x.dataset.fk)) FX.grow(x.parentNode); });
  const more = $('.sm-more-count', app);
  if (more && more.textContent !== b.more) FX.grow(more);
  const count = $('.sm-result-count', app);
  if (count && b.count !== null && count.textContent !== b.count && !b.first) FX.fade(count);
  // Selection bar slides in; its number rises when it changes.
  const selbar = $('.sm-selbar', app);
  if (selbar && !b.selbar) FX.enter(selbar);
  const selN = $('.sm-selcount b', app);
  if (selN && b.selbar && selN.textContent !== b.selcount) FX.bump(selN, Number(selN.textContent) < Number(b.selcount) ? -1 : 1);
  const bulk = $('.sm-bulk', app);
  if (bulk && bulk.getAttribute('aria-label').split(' de ')[0] !== b.bulk) FX.enter(bulk);
  // « Tous les filtres »: a dropdown from 768px, a bottom sheet below.
  const fp = $('.sm-fpanel.is-open', app);
  if (fp && !b.fpanel) FX.enter(fp, matchMedia('(max-width: 47.99rem)').matches ? '0 2rem' : '0 -0.375rem');
  // In-place edit: the popover grows from its cell; a wrong value shakes it.
  const edit = $('.sm-edit', app);
  if (edit && !b.edit) FX.run(edit, [{ opacity: 0, scale: '0.94' }, { opacity: 1, scale: '1' }]);
  if ($('.sm-edit-input[aria-invalid]', app) && !b.invalid) FX.shake($('.sm-edit-row', app));
  // Side panel: slides in when it opens; sheet <-> history crossfades.
  const aside = $('.sm-history', app);
  if (aside) {
    const key = `${aside.id} ${ui.panel.id}`;
    if (!b.panelWas) { const body = $('.sm-body--history', app); if (!body || !columnFx(body, aside, true)) FX.enter(aside, '1.5rem 0', { duration: SITE.tok().slow - 60 }); }
    else if (b.panelWas !== key) FX.enter(aside, b.panelWas.split(' ')[1] === ui.panel.id ? '0.5rem 0' : '0 0.375rem');
    if (!b.panelWas || b.panelWas !== key) FX.stagger($$('.sm-entry', aside).slice(0, 8), '0 0.25rem');
  }
  const scrim = $('.sm-scrim', app);
  if (scrim && !b.panelWas) FX.run(scrim, [{ opacity: 0 }, { opacity: 1 }]);
  // Stock sheet: a changed field gets its « modifié » note, the stepper value rises, Enregistrer wakes up.
  $$('.sm-was', app).forEach((n) => { if (b.panelWas === lastPanel && !b.was.has(n.dataset.fk)) FX.enter(n, '-0.25rem 0'); });
  const av = $('[data-d="avail"]', app);
  if (av && b.avail !== undefined && av.value !== b.avail && document.activeElement !== av && b.panelWas === lastPanel) FX.bump(av, Number(av.value) < Number(b.avail) ? -1 : 1);
  const save = $('[data-act="d-save"]:not(:disabled)', app);
  if (save && !b.saveOn && b.panelWas === lastPanel) FX.pop(save);
  const err = $('.sm-sheet-status b', app);
  if (err && err.textContent !== b.err && /invalide/.test(err.textContent)) FX.shake(err);
}
function focusFk(fk) {
  const el = fk && app.querySelector(`[data-fk="${CSS.escape(fk)}"]`);
  if (el) { el.focus({ preventScroll: false }); return true; }
  return false;
}

/* ---------------------------------------------------- actions and undo */

// Applies a change to some stock lines, logs it, and keeps an exact
// snapshot for « Annuler » / Ctrl+Z (4.6: undo restores the previous
// state and is itself logged). mutate(st, at) returns the audit entries.
function act(ids, mutate, toastHtml) {
  const s = S();
  const snap = ids.map((id) => { const i = s.stockLines.findIndex((x) => x.id === id); return [id, i >= 0 ? structuredClone(s.stockLines[i]) : null, i]; });
  const refs = [];
  s.orders.forEach((o) => o.lines.forEach((l) => { if (ids.includes(l.stockLineId)) refs.push([o.id, l.id, l.stockLineId]); }));
  let entries = [];
  SITE.update((st) => {
    const at = W.nowIso();
    entries = (mutate(st, at) || []).filter(Boolean);
    entries.forEach((e) => { e.at = at; st.auditLog.push(e); });
  });
  if (!entries.length) return;
  ui.undo.push({ snap, refs, entries: entries.map((e) => e.id), at: entries[0].at, toast: toastHtml });
  showToast(toastHtml, true);
}
function undoLast() {
  const u = ui.undo.pop();
  if (!u) { SITE.toast('Rien à annuler sur cette page.'); return; }
  SITE.update((st) => {
    const at = W.nowIso();
    const orig = u.entries.map((id) => st.auditLog.find((e) => e.id === id)).filter(Boolean);
    u.snap.forEach(([id, copy, idx]) => {
      const i = st.stockLines.findIndex((x) => x.id === id);
      if (copy) { if (i >= 0) st.stockLines[i] = structuredClone(copy); else st.stockLines.splice(Math.min(Math.max(idx, 0), st.stockLines.length), 0, structuredClone(copy)); }
      else if (i >= 0) st.stockLines.splice(i, 1);
    });
    u.refs.forEach(([oid, lid, slid]) => { const o = st.orders.find((x) => x.id === oid); const l = o && o.lines.find((x) => x.id === lid); if (l) l.stockLineId = slid; });
    const t = W.hm(u.at);
    orig.forEach((e) => {
      const note = e.bulkId ? `Annule la modification en bloc de ${t}` : `Annule « ${W.auditSummary(st, e)} » de ${t}`;
      st.auditLog.push(W.audit(st, Object.assign({ id: e.stockLineId }, e.line), 'undo', e.after, e.before, { at, note, undoOf: e.id }));
    });
  });
  if (ui.panel && ui.panel.type === 'sheet') { const sl = S().stockLines.find((x) => x.id === ui.panel.id); if (sl) ui.draft = draftOf(S(), sl); }
  showToast(`<b>Modification annulée</b> · ${u.toast.replace(/<[^>]+>/g, '')}`, false);
}

// The undo toast of the mockup (bulk-selection): at least 10 s (4.6).
let toastT;
function showToast(html, canUndo) {
  const t = $('#sm-toast');
  t.innerHTML = `${icon(canUndo ? 'check' : 'undo')}<p>${html}</p>${canUndo ? `<button class="sm-toast-undo" type="button" data-testid="toast-undo">${icon('undo')}Annuler<kbd class="se-kbd">Ctrl Z</kbd></button>` : ''}`;
  t.getAnimations().forEach((a) => a.cancel());
  const wasHidden = t.hidden;
  t.hidden = false;
  if (SITE.fx) (wasHidden ? SITE.fx.enter(t, '0 0.75rem', { duration: SITE.tok().slow - 60 }) : SITE.fx.pop(t, { duration: SITE.tok().base }));
  const b = $('.sm-toast-undo', t);
  if (b) b.addEventListener('click', () => { t.hidden = true; undoLast(); });
  clearTimeout(toastT);
  toastT = setTimeout(hideToast, canUndo ? 10000 : 4000);
}
// The toast leaves by sliding down (at once when motion is off).
function hideToast() {
  const t = $('#sm-toast');
  if (t.hidden) return;
  SITE.fx.exit(t, '0 0.75rem', () => { t.hidden = true; t.getAnimations().forEach((a) => a.cancel()); });
}

/* --- single line edits */

function commitEdit() {
  const e = ui.edit;
  const s = S();
  const sl = s.stockLines.find((x) => x.id === e.id);
  if (!sl) { ui.edit = null; render(); return; }
  const r = rowOf(s, sl);
  const v = num(e.value);
  const fk = (e.field === 'price' ? 'price-' : 'qty-') + e.id;
  if (e.field === 'price') {
    if (v == null || v <= 0) { e.error = 'Entrez un prix, par exemple 12,50.'; render(); return; }
    const price = round2(v);
    ui.edit = null;
    if (price === r.price && sl.priceMode === 'manual') { render(); focusFk(fk); return; }
    act([sl.id], (st) => {
      const x = st.stockLines.find((y) => y.id === sl.id);
      const before = { price: W.linePrice(st, x), priceMode: x.priceMode };
      x.price = price; x.priceMode = 'manual';
      return [W.audit(st, x, 'price', before, { price, priceMode: 'manual' })];
    }, `<b>${esc(refOf(r))}</b> · prix ${W.euro(r.price)} → ${W.euro(price)}, marqué (manuel).`);
  } else {
    if (v == null || v < 0 || !Number.isInteger(v)) { e.error = 'Entrez un nombre entier, 0 ou plus.'; render(); return; }
    ui.edit = null;
    if (v === r.avail) { render(); focusFk(fk); return; }
    act([sl.id], (st) => {
      const x = st.stockLines.find((y) => y.id === sl.id);
      x.quantity = W.held(st, x.id) + v;
      return [W.audit(st, x, 'qty', { qty: r.avail }, { qty: v })];
    }, `<b>${esc(refOf(r))}</b> · quantité disponible ${r.avail} → ${v}.`);
  }
  focusFk(fk);
}

// "Retirer du stock": only available copies; a line with reserved copies
// stays at its reserved quantity, an emptied line leaves the stock (8.10).
function removeEntries(st, x, extra) {
  const held = W.held(st, x.id);
  const avail = Math.max(0, x.quantity - held);
  if (!avail) return null;
  x.quantity = held;
  const holders = W.heldBy(st, x.id).map((h) => h.number).join(', ');
  const e = W.audit(st, x, 'remove', { qty: avail }, held ? { qty: 0 } : null, Object.assign({ note: held ? `${held} ${plural(held, 'réservée reste', 'réservées restent')} pour ${holders}` : 'Retrait d’une ligne' }, extra || {}));
  if (!held) st.stockLines = st.stockLines.filter((y) => y !== x);
  return e;
}

/* --- stock sheet */

function saveSheet() {
  const s = S();
  const d = ui.draft;
  const sl = s.stockLines.find((x) => x.id === d.id);
  if (!sl || draftError(d)) return;
  const ch = changes(s, sl, d);
  if (!ch.length) return;
  const r = rowOf(s, sl);
  const twin = s.stockLines.find((x) => x.id !== sl.id && x.printingId === d.printingId && x.condition === d.condition && x.language === d.language && x.finish === d.finish);
  const ids = twin ? [sl.id, twin.id] : [sl.id];
  let landed = sl.id;
  act(ids, (st) => {
    const x = st.stockLines.find((y) => y.id === sl.id);
    const out = [];
    const attrsB = {}, attrsA = {};
    ['printingId', 'condition', 'language', 'finish'].forEach((k) => { if (d[k] !== x[k]) { attrsB[k] = x[k]; attrsA[k] = d[k]; } });
    const availNew = num(d.avail);
    const priceNew = d.priceMode === 'manual' ? round2(num(d.price)) : null;
    const priceB = { price: W.linePrice(st, x), priceMode: x.priceMode };
    const t = twin && st.stockLines.find((y) => y.id === twin.id);
    if (t) {
      // Same version, état, langue and finition as another line: the copies
      // join that line (no anchor). Orders holding copies follow them.
      out.push(W.audit(st, x, 'attr', attrsB, attrsA, { note: 'Fusionnée avec la ligne existante (même version, état, langue et finition)' }));
      const tAvail = W.available(st, t);
      const tPrice = { price: W.linePrice(st, t), priceMode: t.priceMode };
      st.orders.forEach((o) => o.lines.forEach((l) => { if (l.stockLineId === x.id) l.stockLineId = t.id; }));
      t.quantity += (x.quantity - r.avail) + availNew;   // its reserved copies + the available ones
      st.stockLines = st.stockLines.filter((y) => y !== x);
      out.push(W.audit(st, t, 'qty', { qty: tAvail }, { qty: W.available(st, t) }, { note: `Exemplaires venus de la ligne fusionnée (${r.p.setCode} #${r.p.number} ${r.sl.condition} ${r.sl.language})` }));
      if (ch.includes('prix')) {
        t.priceMode = d.priceMode; t.price = priceNew;
        out.push(W.audit(st, t, 'price', tPrice, { price: W.linePrice(st, t), priceMode: t.priceMode }));
      }
      landed = t.id;
      return out;
    }
    if (Object.keys(attrsA).length) { Object.assign(x, attrsA); out.push(W.audit(st, x, 'attr', attrsB, attrsA)); }
    if (availNew !== r.avail) { x.quantity = W.held(st, x.id) + availNew; out.push(W.audit(st, x, 'qty', { qty: r.avail }, { qty: availNew })); }
    if (ch.includes('prix')) {
      x.priceMode = d.priceMode; x.price = priceNew;
      const after = { price: W.linePrice(st, x), priceMode: x.priceMode };
      if (after.price !== priceB.price || after.priceMode !== priceB.priceMode) out.push(W.audit(st, x, 'price', priceB, after));
    }
    return out;
  }, `<b>Fiche enregistrée</b> · ${esc(refOf(r))} : ${ch.join(', ')}${twin ? ' (fusionnée avec la ligne existante)' : ''}.`);
  const nsl = S().stockLines.find((x) => x.id === landed);
  ui.panel = { type: 'sheet', id: landed };
  ui.draft = nsl ? draftOf(S(), nsl) : null;
  ui.kept = null;
  render();
}

/* --- bulk */

function applyBulk() {
  const s = S();
  const ids = [...ui.sel];
  const n = ids.length;
  const bulkId = W.uid('bk');
  const v = num(ui.bulkVal);
  if (ui.bulk === 'price') {
    const m = ui.bulkMode.price;
    if (m !== 'rule' && v == null) return;
    const what = m === 'rule' ? 'retour au prix de la règle' : m === 'fixed' ? `prix fixé à ${W.euro(v)}` : `${v > 0 ? '+' : '−'}${Math.abs(v).toLocaleString('fr-FR')} %`;
    act(ids, (st) => ids.map((id) => {
      const x = st.stockLines.find((y) => y.id === id);
      if (!x) return null;
      const before = { price: W.linePrice(st, x), priceMode: x.priceMode };
      if (m === 'rule') { x.priceMode = 'rule'; x.price = null; }
      else { x.price = m === 'fixed' ? round2(v) : Math.max(0.01, round2(before.price * (1 + v / 100))); x.priceMode = 'manual'; }
      const after = { price: W.linePrice(st, x), priceMode: x.priceMode };
      if (after.price === before.price && after.priceMode === before.priceMode) return null;
      return W.audit(st, x, 'price', before, after, { bulkId, note: `Modification en bloc · ${n} ${plural(n, 'ligne', 'lignes')}, ${what}` });
    }), `<b>${n} ${plural(n, 'ligne modifiée', 'lignes modifiées')}</b> · ${m === 'rule' ? 'retour au prix de la règle.' : m === 'fixed' ? `prix fixé à ${W.euro(v)}, marqué (manuel).` : `prix ${what}, marqué (manuel).`}`);
  } else {
    const m = ui.bulkMode.qty;
    if (v == null || !Number.isInteger(v) || (m === 'set' && v < 0)) return;
    act(ids, (st) => ids.map((id) => {
      const x = st.stockLines.find((y) => y.id === id);
      if (!x) return null;
      const held = W.held(st, x.id);
      const before = Math.max(0, x.quantity - held);
      const after = m === 'set' ? v : Math.max(0, before + v);
      if (after === before) return null;
      x.quantity = held + after;
      return W.audit(st, x, 'qty', { qty: before }, { qty: after }, { bulkId, note: `Modification en bloc · ${n} ${plural(n, 'ligne', 'lignes')}, quantité ${m === 'set' ? `fixée à ${v}` : (v > 0 ? '+' : '−') + Math.abs(v)}` });
    }), `<b>${n} ${plural(n, 'ligne modifiée', 'lignes modifiées')}</b> · quantité disponible ${m === 'set' ? `fixée à ${v}` : (v > 0 ? '+' : '−') + Math.abs(v)}.`);
  }
  ui.bulk = null;
  ui.bulkVal = '';
  render();
}
function bulkRemove() {
  const ids = [...ui.sel];
  const n = ids.length;
  const bulkId = W.uid('bk');
  let removed = 0, kept = 0;
  act(ids, (st) => ids.map((id) => {
    const x = st.stockLines.find((y) => y.id === id);
    if (!x) return null;
    const e = removeEntries(st, x, { bulkId });
    if (e) { e.note = `Retrait en bloc · ${n} ${plural(n, 'ligne', 'lignes')}` + (e.after ? ` · ${e.note}` : ''); removed++; if (e.after) kept++; }
    return e;
  }), `<b>${n} ${plural(n, 'ligne retirée', 'lignes retirées')} du stock</b> · seules les cartes disponibles sont retirées${kept ? ` ; ${kept} ${plural(kept, 'ligne garde', 'lignes gardent')} ses cartes réservées` : ''}.`);
  if (!removed) SITE.toast('Aucune carte disponible à retirer dans la sélection.');
  render();
}

/* ------------------------------------------------------- panels, focus */

function openPanel(type, id, trigger) {
  const sl = S().stockLines.find((x) => x.id === id);
  // Sheet -> line history -> sheet keeps the unsaved values (no anchor):
  // the draft waits in ui.kept while the history of the same line is open.
  if (ui.panel && ui.panel.type === 'sheet' && type === 'history' && ui.panel.id === id && ui.draft) ui.kept = ui.draft;
  else if (!ui.kept || ui.kept.id !== id) ui.kept = null;
  ui.panel = { type: type === 'sheet' && sl ? 'sheet' : 'history', id };
  ui.draft = null;
  if (ui.panel.type === 'sheet') { ui.draft = ui.kept && ui.kept.id === id ? ui.kept : draftOf(S(), sl); ui.kept = null; }
  ui.edit = null;
  if (trigger) ui.trigger = trigger;
  render();
  focusFk('panel-title');
}
function closePanel() {
  const id = ui.panel && ui.panel.id;
  ui.panel = null; ui.draft = null; ui.kept = null;
  const finish = () => { render(); if (!focusFk(ui.trigger)) focusFk('name-' + id); };
  // From 1024px the panel is a grid column: it folds away and the table
  // widens with it, then the page renders without it (below, the drawer
  // leaves as a ghost from playExits).
  const body = $('.sm-body--history', app);
  const aside = $('.sm-history', app);
  if (!body || !aside || !columnFx(body, aside, false, () => { aside.remove(); finish(); })) finish();
}

// Desktop side column (no anchor): the grid track of the panel grows from
// 0 (opening) or shrinks to 0 (closing), so the table follows the panel
// instead of jumping. The panel keeps its own width and is clipped by the
// body while its track is narrower (it seems to slide in from the edge).
// Exception to "transform and opacity only": grid-template-columns, on one
// element, for one transition. Returns false when it does not run.
const isDesk = () => matchMedia('(min-width: 64rem)').matches;
function columnFx(body, aside, opening, done) {
  if (!SITE.motion() || !isDesk() || typeof body.animate !== 'function') return false;
  const T = SITE.tok();
  const cs = getComputedStyle(body);
  const open = { gridTemplateColumns: cs.gridTemplateColumns, columnGap: cs.columnGap };
  const shut = { gridTemplateColumns: `${body.clientWidth}px 0px`, columnGap: '0px' };
  aside.style.minWidth = aside.offsetWidth + 'px';
  body.style.overflow = 'clip';
  if (!opening) aside.inert = true;
  const dur = opening ? T.slow : T.slow - 40;
  const a = body.animate(opening ? [shut, open] : [open, shut], { duration: dur, easing: opening ? T.easeOut : T.easeInOut, fill: opening ? 'none' : 'forwards' });
  aside.animate(opening ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 1 }, { opacity: 0 }], { duration: dur, easing: opening ? T.easeOut : T.easeIn, fill: opening ? 'none' : 'forwards' });
  const fade = aside.getAnimations().slice(-1)[0];
  // Opening follows a full render whose first frame is long (about 100 ms):
  // hold the closed state until that frame is painted, then play, so the
  // column really grows instead of jumping to its end.
  if (opening) { a.pause(); fade.pause(); requestAnimationFrame(() => requestAnimationFrame(() => { a.play(); fade.play(); })); }
  const end = () => { if (opening) { aside.style.minWidth = ''; body.style.overflow = ''; } if (done) done(); };
  a.finished.then(end, end);
  return true;
}

/* ------------------------------------------------------------- events */

app.addEventListener('click', (e) => {
  const t = e.target;
  // Check boxes: Shift+click selects a range (8.10).
  const box = t.closest('input[data-sel]');
  if (box) {
    const id = box.dataset.sel;
    const rowsOnPage = $$('tr.sm-row', app).map((tr) => tr.dataset.id);
    if (e.shiftKey && ui.anchor && rowsOnPage.includes(ui.anchor)) {
      const [a, b] = [rowsOnPage.indexOf(ui.anchor), rowsOnPage.indexOf(id)].sort((x, y) => x - y);
      rowsOnPage.slice(a, b + 1).forEach((rid) => (box.checked ? ui.sel.add(rid) : ui.sel.delete(rid)));
    } else if (box.checked) ui.sel.add(id); else ui.sel.delete(id);
    ui.anchor = id;
    render();
    return;
  }
  const chip = t.closest('[data-chip]');
  if (chip) {
    const k = chip.dataset.chip;
    if (k === 'price') { ui.f.pmin = ''; ui.f.pmax = ''; } else ui.f[k] = '';
    ui.page = 1;
    refresh();
    focusFk('q');
    return;
  }
  const sortBtn = t.closest('[data-sort]');
  if (sortBtn) {
    const k = sortBtn.dataset.sort;
    ui.sort = ui.sort.key === k ? { key: k, dir: ui.sort.dir === 'asc' ? 'desc' : 'asc' } : { key: k, dir: FIRST_DIR[k] };
    ui.page = 1;
    refresh();
    return;
  }
  const b = t.closest('[data-act]');
  const row = t.closest('tr.sm-row');
  const rowId = row && row.dataset.id;
  if (b && !b.disabled) {
    const a = b.dataset.act;
    switch (a) {
      case 'fpanel': ui.fpanel = !ui.fpanel; render(); if (ui.fpanel) focusFk('pf-set'); return;
      case 'fpanel-close': ui.fpanel = false; render(); focusFk('fpanel'); return;
      case 'clear-filters': FKEYS.forEach((k) => { ui.f[k] = ''; }); ui.page = 1; refresh(); if (!focusFk(b.dataset.fk === 'fpanel-clear' ? 'pf-set' : 'q')) focusFk('q'); return;
      case 'clear-q': ui.q = ''; ui.page = 1; refresh(); focusFk('q'); return;
      case 'retry': ui.error = false; refresh(); focusFk('count'); return;
      case 'prev': case 'next':
        ui.page += a === 'next' ? 1 : -1; refresh();
        // 4.8: after a page change, focus moves to the top of the results.
        focusFk('count'); { const sc = $('.sm-scroll', app); if (sc) sc.scrollTop = 0; }
        return;
      case 'sel-page': {
        const rowsOnPage = $$('tr.sm-row', app).map((tr) => tr.dataset.id);
        if (b.checked) rowsOnPage.forEach((id) => ui.sel.add(id)); else rowsOnPage.forEach((id) => ui.sel.delete(id));
        render(); return;
      }
      case 'sel-all': results(S()).forEach((r) => ui.sel.add(r.sl.id)); render(); focusFk('sel-clear'); return;
      case 'sel-clear': ui.sel.clear(); ui.bulk = null; render(); focusFk('sel-page'); return;
      case 'bulk': ui.bulk = ui.bulk === b.dataset.kind ? null : b.dataset.kind; ui.bulkVal = ''; render(); if (ui.bulk && !focusFk('bulk-val')) focusFk('bulk-apply'); return;
      case 'bulk-mode': ui.bulkMode[ui.bulk] = b.dataset.mode; render(); if (!focusFk('bulk-val')) focusFk('bulk-apply'); return;
      case 'bulk-cancel': { const k = ui.bulk; ui.bulk = null; render(); focusFk(k === 'price' ? 'bulk-price' : 'bulk-qty'); return; }
      case 'bulk-apply': { const k = ui.bulk; applyBulk(); focusFk(k === 'price' ? 'bulk-price' : 'bulk-qty'); return; }
      case 'bulk-remove': bulkRemove(); return;
      case 'edit': ui.edit = { id: rowId, field: b.dataset.field, value: b.dataset.field === 'price' ? priceText(rowOf(S(), S().stockLines.find((x) => x.id === rowId)).price) : String(rowOf(S(), S().stockLines.find((x) => x.id === rowId)).avail), error: '' }; render(); { const i = $('[data-edit-input]', app); if (i) { i.focus(); i.select(); } } return;
      case 'edit-ok': commitEdit(); return;
      case 'edit-cancel': { const f = ui.edit; ui.edit = null; render(); focusFk((f.field === 'price' ? 'price-' : 'qty-') + f.id); return; }
      case 'open-sheet': openPanel('sheet', rowId, b.dataset.fk); return;
      case 'open-history': openPanel('history', rowId || (ui.panel && ui.panel.id), rowId ? b.dataset.fk : ui.trigger); return;
      case 'open-sheet-from-history': openPanel('sheet', ui.panel.id, ui.trigger); return;
      case 'close-panel': closePanel(); return;
      case 'd-finish': ui.draft.finish = b.dataset.v; render(); return;
      case 'd-minus': case 'd-plus': ui.draft.avail = String(Math.max(0, (num(ui.draft.avail) || 0) + (a === 'd-plus' ? 1 : -1))); render(); return;
      case 'd-rule': ui.draft.priceMode = 'rule'; render(); focusFk('d-price'); return;
      case 'd-save': saveSheet(); focusFk('panel-title'); return;
      case 'd-remove': {
        const id = ui.panel.id;
        const r = rowOf(S(), S().stockLines.find((x) => x.id === id));
        act([id], (st) => [removeEntries(st, st.stockLines.find((x) => x.id === id))], `<b>${esc(refOf(r))}</b> · ${r.avail} ${plural(r.avail, 'exemplaire retiré', 'exemplaires retirés')} du stock${r.held ? ` ; ${r.held} ${plural(r.held, 'réservé reste', 'réservés restent')}` : ''}.`);
        const still = S().stockLines.find((x) => x.id === id);
        if (still) { ui.draft = draftOf(S(), still); render(); focusFk('panel-title'); } else closePanel();
        return;
      }
      default: break;
    }
  }
  // A click anywhere on a row (outside its controls) opens the stock sheet.
  if (row && !t.closest('button, a, label, input, select, .sm-edit')) openPanel('sheet', rowId, 'name-' + rowId);
});

app.addEventListener('input', (e) => {
  const t = e.target;
  if (t.id === 'sm-q') { ui.q = t.value; ui.page = 1; refresh(); return; }
  if (t.dataset.f === 'pmin' || t.dataset.f === 'pmax') { ui.f[t.dataset.f] = t.value; ui.page = 1; refresh(); return; }
  if (t.hasAttribute('data-edit-input')) { ui.edit.value = t.value; if (ui.edit.error) { ui.edit.error = ''; render(); } return; }
  if (t.hasAttribute('data-bulk-val')) { ui.bulkVal = t.value; render(); return; }
  if (t.dataset.d === 'avail') { ui.draft.avail = t.value; render(); return; }
  if (t.dataset.d === 'price') { ui.draft.price = t.value; ui.draft.priceMode = 'manual'; render(); return; }
});
app.addEventListener('change', (e) => {
  const t = e.target;
  if (t.tagName !== 'SELECT') return;
  if (t.dataset.f) { ui.f[t.dataset.f] = t.value; ui.page = 1; refresh(); return; }
  if (t.dataset.d) {
    ui.draft[t.dataset.d] = t.value;
    if (t.dataset.d === 'printingId') {
      const p = W.printing(S(), t.value);
      if (!p.finishes.includes(ui.draft.finish)) ui.draft.finish = p.finishes[0];
    }
    render();
  }
});
app.addEventListener('submit', (e) => e.preventDefault());

app.addEventListener('keydown', (e) => {
  const t = e.target;
  // In-place edit: Entrée validates, Échap cancels (8.10).
  if (t.hasAttribute && t.hasAttribute('data-edit-input')) {
    if (e.key === 'Enter') { e.preventDefault(); commitEdit(); }
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); const f = ui.edit; ui.edit = null; render(); focusFk((f.field === 'price' ? 'price-' : 'qty-') + f.id); }
    return;
  }
  if (t.hasAttribute && t.hasAttribute('data-bulk-val') && e.key === 'Enter') { e.preventDefault(); const k = ui.bulk; applyBulk(); focusFk(k === 'price' ? 'bulk-price' : 'bulk-qty'); return; }
  if (t.dataset && t.dataset.d && t.tagName === 'INPUT' && e.key === 'Enter') { e.preventDefault(); saveSheet(); return; }
});
document.addEventListener('keydown', (e) => {
  if (e.defaultPrevented) return;
  if (e.key === 'Escape') {
    if (ui.edit) { const f = ui.edit; ui.edit = null; render(); focusFk((f.field === 'price' ? 'price-' : 'qty-') + f.id); return; }
    if (ui.fpanel) { ui.fpanel = false; render(); focusFk('fpanel'); return; }
    if (ui.bulk) { const k = ui.bulk; ui.bulk = null; render(); focusFk(k === 'price' ? 'bulk-price' : 'bulk-qty'); return; }
    if (ui.panel) { closePanel(); return; }
    return;
  }
  // Ctrl+Z undoes the last action of this page outside text fields (4.6).
  if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z' && !inField(e.target)) { e.preventDefault(); $('#sm-toast').hidden = true; undoLast(); return; }
  if (e.key === '?' && !inField(e.target)) { e.preventDefault(); showHelp(); }
});
// Click outside closes the filter panel and cancels an in-place edit. The
// DOM is only patched on pointerdown (a re-render would replace the node
// under the pointer and swallow its click); the click then re-renders,
// unless its own handler already did.
let fixAt = null;
document.addEventListener('pointerdown', (e) => {
  let changed = false;
  if (ui.fpanel && !e.target.closest('.sm-fpanel, .sm-more-btn, .mock')) {
    ui.fpanel = false;
    // The panel leaves as a ghost (SITE.fx.leave); the click's render rebuilds it closed.
    const p = $('.sm-fpanel.is-open', app); if (p) SITE.fx.leave(SITE.fx.grab(p), isPhone() ? '0 2rem' : '0 -0.375rem', { scale: isPhone() ? '1' : '0.98' });
    const b = $('.sm-more-btn', app); if (b) b.setAttribute('aria-expanded', 'false');
    changed = true;
  }
  if (ui.edit && !e.target.closest('.sm-edit, .mock')) { ui.edit = null; $$('.sm-edit', app).forEach((x) => SITE.fx.leave(SITE.fx.grab(x), '0 0', { scale: '0.94' })); changed = true; }
  if (changed) fixAt = renders;
});
document.addEventListener('click', () => { if (fixAt !== null && fixAt === renders) render(); fixAt = null; });

// Faked: the shortcuts panel is not built; « Raccourcis » and ? list the
// few keys of this page in the prototype toast (no row navigation keys:
// the table is used with the pointer, Tab reaches every control).
function showHelp() {
  SITE.toast('Raccourcis : Maj+clic sélectionner une plage · Ctrl Z annuler · Entrée valider · Échap fermer ou annuler');
}
SITE.on('help', showHelp);

SITE.addMock('Simuler un chargement lent (bascule)', () => { ui.slow = !ui.slow; SITE.toast(ui.slow ? 'Chargement lent activé : squelettes pendant 0,7 s à chaque recherche, filtre, tri ou page.' : 'Chargement lent désactivé.'); });
SITE.addMock('Simuler une erreur au prochain chargement', () => { ui.failNext = true; SITE.toast('Le prochain chargement (recherche, filtre, tri ou page) échouera une fois.'); });

readUrl();
render();
SITE.subscribe(() => render());
if (ui.panel) focusFk('panel-title');

})();
