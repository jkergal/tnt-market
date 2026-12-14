/* TNT Market — search results (storefront), ux.md 8.2.
   Source mockup: specs/mockup/tnt/search-results/consolidated/ (results,
   empty, refining, filters-drawer-mobile). No real page exists: behaviour
   comes from ux.md 4.1, 4.3, 5 and 8.2 and the mockup README.

   Results are computed from the shared world (SITE.state()), so stock
   entered in /admin/stock-entry/ or edited in /admin/stock/ shows up here,
   live in other tabs too. Every filter, the sort and the page live in the
   URL (pushState; the back button restores the exact state).

   Faked: the server round trip of a search (a short timer showing the
   skeleton tiles, `refine`), the slow and failing variants (« Proto »
   panel). */
(function () {
'use strict';

const SITE = window.SITE;
const W = SITE.world;
const { $, $$, esc, icon, link, toast } = SITE;

const PER_PAGE = 12;
const DESKTOP = window.matchMedia('(min-width: 64rem)');

/* ------------------------------------------------------------ vocabulary */

const COLORS = [['w', 'Blanc'], ['u', 'Bleu'], ['b', 'Noir'], ['r', 'Rouge'], ['g', 'Vert'], ['c', 'Incolore']];
const TYPES = [['creature', 'Créature', 'Creature'], ['instant', 'Éphémère', 'Instant'], ['sorcery', 'Rituel', 'Sorcery'], ['artifact', 'Artefact', 'Artifact'], ['enchantment', 'Enchantement', 'Enchantment'], ['land', 'Terrain', 'Land']];
const RARITIES = ['Commune', 'Peu commune', 'Rare', 'Mythique'];
const MVS = ['0', '1', '2', '3', '4', '5', '6', '7'];
const FORMATS = ['Modern', 'Legacy', 'Vintage', 'Commander', 'Pioneer'];
const FINISHES = [['normal', 'Normal'], ['foil', 'Foil'], ['etched', 'Etched']];
const LANGS = ['FR', 'EN', 'DE', 'IT', 'ES', 'JA'];
const CONDS = ['MT', 'NM', 'EX', 'GD', 'LP', 'PL', 'PO'];
const SORTS = [['rel', 'Pertinence'], ['name', 'Nom'], ['price', 'Prix'], ['release', 'Date de sortie'], ['added', 'Ajouté au stock']];
// Order picked when the sort changes (the user can flip it).
const SORT_DIR = { name: 'asc', price: 'asc', release: 'desc', added: 'desc' };

const ARRAYS = ['colors', 'mv', 'types', 'rarity', 'finish', 'lang', 'cond'];
const TEXTS = ['sub', 'text', 'set', 'format', 'pmin', 'pmax'];
const KEYS = { colors: 'c', mv: 'mv', types: 't', rarity: 'r', finish: 'f', lang: 'l', cond: 'e', sub: 'sub', text: 'txt', set: 'set', format: 'fmt', pmin: 'pmin', pmax: 'pmax' };

/* ----------------------------------------------------------------- state */

const blank = () => ({ colors: [], mv: [], types: [], rarity: [], finish: [], lang: [], cond: [], sub: '', text: '', set: '', format: '', pmin: '', pmax: '', stock: false });

function readUrl() {
  const p = new URLSearchParams(location.search);
  const F = blank();
  ARRAYS.forEach((k) => { const v = p.get(KEYS[k]); F[k] = v ? v.split(',').filter(Boolean) : []; });
  TEXTS.forEach((k) => { F[k] = p.get(KEYS[k]) || ''; });
  F.stock = p.get('stock') === '1';
  const sort = SORTS.some(([k]) => k === p.get('sort')) ? p.get('sort') : 'rel';
  return { q: p.get('q') || '', F, sort, dir: p.get('dir') === 'asc' ? 'asc' : 'desc', page: Math.max(1, parseInt(p.get('page'), 10) || 1) };
}
function toUrl(v) {
  const p = new URLSearchParams();
  if (v.q) p.set('q', v.q);
  ARRAYS.forEach((k) => { if (v.F[k].length) p.set(KEYS[k], v.F[k].join(',')); });
  TEXTS.forEach((k) => { if (v.F[k]) p.set(KEYS[k], v.F[k]); });
  if (v.F.stock) p.set('stock', '1');
  if (v.sort !== 'rel') { p.set('sort', v.sort); p.set('dir', v.dir); }
  if (v.page > 1) p.set('page', String(v.page));
  const qs = p.toString().replace(/%2C/g, ',');
  return location.pathname + (qs ? '?' + qs : '');
}

let view = readUrl();          // applied state (the URL)
let draft = null;              // pending filters while the drawer is open (< 1024px)
const cur = () => draft || view.F;

// Faked server: latency of a search, slow / failing variants.
let slow = false;
let failNext = false;
let phase = 'loading';         // 'loading' | 'ready' | 'error'
let refineT = 0;

/* ------------------------------------------------------------- the query */

const num = (s) => { const n = parseFloat(String(s).replace(',', '.')); return Number.isFinite(n) ? n : null; };
const releaseOf = (s, p) => (W.setOf(s, p.setCode) || {}).releasedAt || '';
const nameOf = (c) => W.nameIn(c, 'fr');

// Results grouped by card (8.2): one entry per card with its displayed
// printing (cheapest in stock, else the most recent), the "À partir de"
// price and the stock of that printing.
function compute(s, q, F) {
  const res = W.search(s, q);
  let base = [];
  const forced = new Map();      // cardId → printings matched by "set code + number"
  if (res.kind === 'empty') base = s.cards.map((card) => ({ card, rank: 0 }));
  else if (res.kind === 'cards') base = res.results.map((r) => ({ card: r.card, rank: r.rank }));
  else if (res.kind === 'printings') {
    res.printings.forEach((p, i) => {
      if (!forced.has(p.cardId)) { forced.set(p.cardId, []); base.push({ card: W.card(s, p.cardId), rank: i < res.exact ? 0 : 1 }); }
      forced.get(p.cardId).push(p);
    });
  }
  // "MH3 ragavan": a set code in the query prefers that set's printings.
  const setToks = W.norm(q).split(' ').map((t) => t.toUpperCase()).filter((t) => W.setOf(s, t));

  const copyFilter = F.finish.length || F.lang.length || F.cond.length;
  const pred = copyFilter ? (sl) => (!F.finish.length || F.finish.includes(sl.finish)) && (!F.lang.length || F.lang.includes(sl.language)) && (!F.cond.length || F.cond.includes(sl.condition)) : null;
  const pmin = num(F.pmin), pmax = num(F.pmax);
  const sub = W.norm(F.sub).split(' ').filter(Boolean);
  const txt = W.norm(F.text);

  const out = [];
  base.forEach(({ card, rank }) => {
    // Card-level facets.
    if (F.colors.length && !card.colors.some((c) => F.colors.includes(c.toLowerCase()))) return;
    if (F.mv.length) { const mv = W.manaValue(card); if (!F.mv.some((v) => (v === '7' ? mv >= 7 : mv === Number(v)))) return; }
    if (F.types.length && !TYPES.some(([k, , en]) => F.types.includes(k) && card.typeLine.includes(en))) return;
    if (sub.length) {
      const words = W.norm((card.typeFr.split('—')[1] || '') + ' ' + (card.typeLine.split('—')[1] || '')).split(' ');
      if (!sub.every((t) => words.some((w) => w.startsWith(t)))) return;
    }
    if (txt && !W.norm([card.text].concat((card.faces || []).map((f) => f.text)).join(' ')).includes(txt)) return;
    if (F.format && card.legal[F.format] !== 'legal') return;

    let prints = forced.get(card.id) || W.printingsOf(s, card.id);
    if (F.set) prints = prints.filter((p) => p.setCode === F.set);
    if (F.rarity.length) prints = prints.filter((p) => F.rarity.includes(p.rarity));
    if (!prints.length) return;
    const preferred = setToks.length ? prints.filter((p) => setToks.includes(p.setCode)) : [];
    const pool = preferred.length ? preferred : prints;

    const rows = pool.map((p) => ({ p, avail: W.availableOf(s, p.id, pred), from: W.fromPrice(s, p.id, pred) }));
    const inStock = rows.filter((r) => r.avail > 0).sort((a, b) => a.from - b.from);
    const shown = inStock[0] || rows.slice().sort((a, b) => releaseOf(s, b.p).localeCompare(releaseOf(s, a.p)))[0];
    const stocked = inStock.length > 0;
    if ((copyFilter || F.stock) && !stocked) return;
    if ((pmin != null || pmax != null) && (!stocked || (pmin != null && shown.from < pmin) || (pmax != null && shown.from > pmax))) return;

    const lines = s.stockLines.filter((sl) => W.printingsOf(s, card.id).some((p) => p.id === sl.printingId));
    out.push({
      card, rank, printing: shown.p, avail: shown.avail, from: shown.from, stocked,
      ref: stocked ? null : W.refPrice(s, shown.p),
      versions: W.printingsOf(s, card.id).length,
      added: lines.reduce((m, sl) => (sl.addedAt > m ? sl.addedAt : m), ''),
    });
  });
  return out;
}

function sortResults(s, list, sort, dir) {
  const k = dir === 'asc' ? 1 : -1;
  const key = {
    rel: null,
    name: (r) => nameOf(r.card),
    price: (r) => (r.from != null ? r.from : r.ref != null ? r.ref : Infinity),
    release: (r) => releaseOf(s, r.printing),
    added: (r) => r.added,
  }[sort];
  return list.slice().sort((a, b) => {
    // In-stock first always applies before the chosen sort (8.2).
    if (a.stocked !== b.stocked) return a.stocked ? -1 : 1;
    if (!key) return a.rank - b.rank || nameOf(a.card).localeCompare(nameOf(b.card), 'fr');
    const x = key(a), y = key(b);
    const c = typeof x === 'number' ? x - y : String(x).localeCompare(String(y), 'fr');
    return c * k || nameOf(a.card).localeCompare(nameOf(b.card), 'fr');
  });
}

/* --------------------------------------------------------- active filters */

const colorName = (k) => (COLORS.find((c) => c[0] === k) || [])[1];
// [{ key, value, group, label, chip }] in chip order; the stock toggle
// counts in "Filtres (n)" and in the empty state but is not a chip.
function active(F) {
  const a = [];
  F.colors.forEach((v) => a.push({ key: 'colors', value: v, group: 'Couleur', label: colorName(v), mana: v }));
  F.mv.forEach((v) => a.push({ key: 'mv', value: v, group: 'Valeur de mana', label: 'Valeur de mana : ' + (v === '7' ? '7 et +' : v) }));
  F.types.forEach((v) => a.push({ key: 'types', value: v, group: 'Type', label: TYPES.find((t) => t[0] === v)[1] }));
  if (F.sub) a.push({ key: 'sub', group: 'Sous-type', label: 'Sous-type : ' + F.sub });
  F.rarity.forEach((v) => a.push({ key: 'rarity', value: v, group: 'Rareté', label: 'Rareté : ' + v }));
  if (F.text) a.push({ key: 'text', group: 'Texte', label: 'Texte : « ' + F.text + ' »' });
  if (F.set) a.push({ key: 'set', group: 'Set', label: 'Set : ' + F.set });
  if (F.format) a.push({ key: 'format', group: 'Format', label: 'Format : ' + F.format });
  F.finish.forEach((v) => a.push({ key: 'finish', value: v, group: 'Finition', label: FINISHES.find((f) => f[0] === v)[1] }));
  F.lang.forEach((v) => a.push({ key: 'lang', value: v, group: 'Langue', label: 'Langue : ' + v }));
  F.cond.forEach((v) => a.push({ key: 'cond', value: v, group: 'État', label: 'État : ' + v }));
  if (F.pmin || F.pmax) a.push({ key: 'price', group: 'Prix', label: 'Prix : ' + (F.pmin || '0') + ' – ' + (F.pmax || '…') + ' €' });
  return a;
}
const filterCount = (F) => active(F).length + (F.stock ? 1 : 0);
function without(F, f) {
  const G = structuredClone(F);
  if (f.key === 'stock') G.stock = false;
  else if (f.key === 'price') { G.pmin = ''; G.pmax = ''; }
  else if (Array.isArray(G[f.key])) G[f.key] = G[f.key].filter((v) => v !== f.value);
  else G[f.key] = '';
  return G;
}
const chipAria = (f) => `Retirer le filtre ${f.group} : ${f.key === 'colors' || f.key === 'types' || f.key === 'finish' ? f.label : f.label.replace(/^[^:]+: /, '')}`;

/* ---------------------------------------------------------------- render */

const main = $('#sf-main');
const mana = (k, sm) => `<svg class="sf-mana-icon${sm ? ' sf-mana-icon--sm' : ''} sf-mana--${k}" aria-hidden="true"><use href="#m-${k}"/></svg>`;
const chk = (f, v, label, testid) => `<label class="sf-check"><input type="checkbox" data-f="${f}" data-v="${esc(v)}"${testid ? ` data-testid="${testid}"` : ''}><span class="sf-check-box">${icon('check')}</span>${esc(label)}</label>`;
const tog = (f, v, label) => `<button class="sf-toggle" type="button" aria-pressed="false" data-f="${f}" data-v="${esc(v)}">${esc(label)}</button>`;
const facet = (id, title, body, open) => `<details class="sf-facet" data-facet="${id}"${open ? ' open' : ''}><summary class="sf-facet-sum"><span>${title}</span>${icon('chevron')}</summary><div class="sf-facet-body">${body}</div></details>`;
const selectbox = (f, label, opts) => `<label class="sf-field"><span class="se-visually-hidden">${label}</span><span class="sf-selectbox"><select data-f="${f}">${opts}</select>${icon('chevron')}</span></label>`;

function shell() {
  const s = SITE.state();
  const setsWithPrintings = s.sets.filter((x) => s.printings.some((p) => p.setCode === x.code));
  main.innerHTML = `
  <h1 class="se-visually-hidden" data-h1></h1>
  <div class="sf-layout">
    <div class="sf-scrim" aria-hidden="true" data-scrim></div>
    <aside class="sf-filters" id="sf-filters" aria-labelledby="sf-filters-title" data-testid="filters">
      <div class="sf-filters-head"><h2 class="sf-filters-title" id="sf-filters-title" data-drawer-title>Filtres</h2><button class="sf-iconbtn" type="button" aria-label="Fermer les filtres" data-testid="filters-close" data-drawer-close>${icon('x')}</button></div>
      <div class="sf-filters-body">
      ${facet('set', 'Set', selectbox('set', 'Set', `<option value="">Tous les sets</option>${setsWithPrintings.map((x) => `<option value="${x.code}">${esc(x.name)} (${x.code})</option>`).join('')}`))}
      ${facet('colors', 'Couleurs', `<div class="sf-toggles sf-toggles--mana" role="group" aria-label="Couleurs">${COLORS.map(([k, n]) => `<button class="sf-toggle sf-mana" type="button" aria-pressed="false" aria-label="${n}" title="${n}" data-f="colors" data-v="${k}">${mana(k)}</button>`).join('')}</div>`, true)}
      ${facet('mv', 'Valeur de mana', `<div class="sf-toggles" role="group" aria-label="Valeur de mana">${MVS.map((v) => tog('mv', v, v === '7' ? '7 et +' : v)).join('')}</div>`)}
      ${facet('types', 'Type', TYPES.map(([k, n]) => chk('types', k, n, k === 'creature' ? 'filter-type-creature' : '')).join('') + `<label class="sf-field"><span>Sous-type</span><input type="text" placeholder="Gobelin, Singe…" data-f="sub"></label>`, true)}
      ${facet('rarity', 'Rareté', `<div class="sf-toggles" role="group" aria-label="Rareté">${RARITIES.map((r) => tog('rarity', r, r)).join('')}</div>`)}
      ${facet('text', 'Texte de la carte', `<label class="sf-field"><span class="se-visually-hidden">Texte de la carte</span><input type="text" placeholder="Célérité, piocher…" data-f="text"></label>`)}
      ${facet('format', 'Format', selectbox('format', 'Format', `<option value="">Tous les formats</option>${FORMATS.map((f) => `<option value="${f}">${f}</option>`).join('')}`))}
      ${facet('finish', 'Finition', FINISHES.map(([k, n]) => chk('finish', k, n, k === 'foil' ? 'filter-finish-foil' : '')).join(''), true)}
      ${facet('lang', 'Langue', `<div class="sf-toggles" role="group" aria-label="Langue">${LANGS.map((l) => tog('lang', l, l)).join('')}</div>`)}
      ${facet('cond', 'État', `<div class="sf-toggles" role="group" aria-label="État">${CONDS.map((c) => tog('cond', c, c)).join('')}</div>`)}
      ${facet('price', 'Prix', `<div class="sf-field-row"><label class="sf-field"><span>Prix min. (€)</span><input type="text" inputmode="decimal" placeholder="0,00" data-f="pmin"></label><label class="sf-field"><span>Prix max. (€)</span><input type="text" inputmode="decimal" placeholder="100,00" data-f="pmax"></label></div>`)}
      </div>
      <div class="sf-filters-foot"><button class="sf-btn" type="button" data-drawer-clear>Tout effacer</button><button class="sf-btn sf-btn--primary" type="button" data-testid="filters-apply" data-drawer-apply>Voir les résultats</button></div>
    </aside>
    <section class="sf-results" aria-label="Résultats" data-testid="results">
      <div class="sf-toolbar">
        <p class="sf-count" role="status" data-testid="result-count" data-count></p>
        <button class="sf-btn sf-filters-btn" type="button" aria-expanded="false" aria-controls="sf-filters" data-testid="filters-open" data-drawer-open></button>
        <div class="sf-sorts" role="group" aria-label="Tri des résultats">
          <label class="sf-sort sf-sort--by"><span>Tri</span><span class="sf-selectbox"><select data-testid="sort-select" aria-describedby="sf-sort-note" data-sort>${SORTS.map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select>${icon('chevron')}</span></label>
          <label class="sf-sort sf-sort--dir" data-dir-wrap><span class="se-visually-hidden">Ordre du tri</span><span class="sf-selectbox"><select data-testid="sort-order-select" data-dir><option value="desc">Décroissant</option><option value="asc">Croissant</option></select>${icon('chevron')}</span></label>
        </div>
        <p class="sf-sort-note" id="sf-sort-note">${icon('info')}Les cartes en stock d'abord</p>
      </div>
      <div class="sf-active">
        <label class="sf-check"><input type="checkbox" data-testid="in-stock-only" data-stock><span class="sf-check-box">${icon('check')}</span>En stock seulement</label>
        <ul class="sf-chips" aria-label="Filtres actifs" data-chips></ul>
      </div>
      <div data-body></div>
    </section>
  </div>`;
  wire();
}

// Controls reflect the filters being edited (draft in the drawer, else applied).
function syncControls() {
  const F = cur();
  $$('[data-f]', main).forEach((c) => {
    const k = c.dataset.f;
    if (c.matches('button')) c.setAttribute('aria-pressed', String(F[k].includes(c.dataset.v)));
    else if (c.type === 'checkbox') c.checked = F[k].includes(c.dataset.v);
    else if (document.activeElement !== c) c.value = F[k];
  });
  // A facet with a value opens (never closed by the page).
  ['set', 'mv', 'rarity', 'text', 'format', 'lang', 'cond', 'price'].forEach((id) => {
    const on = id === 'price' ? F.pmin || F.pmax : Array.isArray(F[id]) ? F[id].length : F[id];
    if (on) $(`[data-facet="${id}"]`, main).open = true;
  });
  $('[data-stock]', main).checked = view.F.stock;
  $('[data-sort]', main).value = view.sort;
  const dir = $('[data-dir]', main);
  dir.value = view.dir;
  dir.disabled = view.sort === 'rel';
  $('[data-dir-wrap]', main).classList.toggle('is-disabled', view.sort === 'rel');
  const n = filterCount(view.F);
  $('[data-drawer-open]', main).innerHTML = `${icon('sf-sliders')}Filtres${n ? ` <span class="se-count">${n}</span>` : ''}`;
  // Drawer head and foot: the pending state.
  const dn = filterCount(cur());
  $('[data-drawer-title]', main).textContent = dn ? `Filtres (${dn})` : 'Filtres';
  const total = compute(SITE.state(), view.q, cur()).length;
  const apply = $('[data-drawer-apply]', main);
  apply.textContent = total ? `Voir ${total} résultat${total > 1 ? 's' : ''}` : 'Aucun résultat';
  apply.disabled = !total;
  // Colour glow of the colour filter, shared rule (W.glowKey): one colour →
  // its glow, several → gold, Incolore only → silver, none → no glow.
  const glow = W.glowKey(view.F.colors);
  if (glow) document.body.dataset.manaGlow = glow; else delete document.body.dataset.manaGlow;
  $('[data-h1]', main).textContent = view.q ? `Résultats pour « ${view.q} »` : 'Toutes les cartes';
  document.title = (view.q ? `« ${view.q} » · ` : '') + 'Résultats de recherche · Troc\x27n\x27Troll';
  const input = $('#sf-q');
  if (input && document.activeElement !== input) { input.value = view.q; const c = $('[data-sf-clear]'); if (c) c.hidden = !view.q; }
}

function renderChips() {
  const list = active(view.F);
  $('[data-chips]', main).innerHTML = list.map((f, i) => `<li><button class="sf-chip" type="button" aria-label="${esc(chipAria(f))}" data-chip="${i}" data-key="${esc(f.key + ':' + (f.value || ''))}">${f.mana ? mana(f.mana, true) : ''}${esc(f.label)}${icon('x')}</button></li>`).join('')
    + (list.length || view.F.stock ? '<li><button class="sf-clear" type="button" data-clear-all>Tout effacer</button></li>' : '');
}

function placeholder(card, p, extra) {
  return `<div class="sf-card-placeholder" role="img" aria-label="Illustration non disponible : ${esc(nameOf(card))}"><b>${esc(nameOf(card))}</b><span>${esc(p.setCode)} #${esc(p.number)}</span><span>${extra || 'Illustration à venir'}</span></div>`;
}

function tile(s, r) {
  const { card, printing: p } = r;
  const set = W.setOf(s, p.setCode);
  const href = link('/card/', { id: p.id });
  const st = W.stockLabel(r.avail, 'tile');
  const others = r.versions - 1;
  // Card colour halo on hover / focus (storefront.css `.sf-tile[data-glow]`),
  // shared rule of every colour halo (W.glowKey).
  const glow = W.glowKey(card.colors);
  const price = r.stocked
    ? `<p class="sf-tile-price"><span>À partir de</span> <strong class="se-num">${W.euro(r.from)}</strong></p>`
    : r.ref != null
      ? `<p class="sf-tile-price sf-tile-price--ref"><span>Réf. Cardmarket</span> <strong class="se-num">${W.euro(r.ref)}</strong></p>`
      : '<p class="sf-tile-price sf-tile-price--none" aria-hidden="true"><span>À partir de</span> <strong class="se-num">0,00 €</strong></p>';
  return `
      <li class="sf-tile${r.stocked ? '' : ' sf-tile--soldout'}" data-testid="result-tile" data-key="${card.id}" data-sig="${p.id}|${r.avail}|${r.from}|${r.ref}"${glow ? ` data-glow="${glow}"` : ''}>
        <a class="sf-tile-media" href="${href}" tabindex="-1" aria-hidden="true">${p.image ? `<img class="se-card-img" src="${p.image}" alt="" width="488" height="680" loading="lazy">` : placeholder(card, p)}</a>
        <div class="sf-tile-body">
          <h3 class="sf-tile-name"><a href="${href}">${esc(nameOf(card))}</a></h3>
          <p class="sf-tile-type" title="${esc(card.typeFr)}">${esc(card.typeFr)}</p>
          <p class="sf-tile-set" title="${esc(set ? set.name : p.setCode)}">${esc(set ? set.name : p.setCode)}</p>
          ${price}
          <p class="sf-stock sf-stock--${st.cls}">${st.text}</p>
          ${others > 0 ? `<p class="sf-versions">+ ${others} autre${others > 1 ? 's' : ''} version${others > 1 ? 's' : ''}</p>` : ''}
        </div>
      </li>`;
}

// Skeleton (refining.html): same boxes as the real tiles; widths vary per
// tile so the grid does not look stamped.
const SKW = [[78, 52, 82, 58], [64, 0, 70, 66], [86, 40, 76, 50], [70, 58, 88, 72], [58, 0, 66, 54], [82, 46, 74, 62]];
function skeleton(n) {
  const tiles = Array.from({ length: n }, (_, i) => {
    const [a, b, c, d] = SKW[i % SKW.length];
    return `
      <li class="sf-tile sf-tile--sk" style="--sk-delay:${-(i % 4) * 0.35}s">
        <div class="sf-tile-media"><div class="sk-card sk-shine"><i></i><i></i><i></i></div></div>
        <div class="sf-tile-body">
          <div class="sf-tile-name"><span class="sk sk-shine" style="--w:${a}%"></span>${b ? `<br><span class="sk sk-shine" style="--w:${b}%"></span>` : ''}</div>
          <p class="sf-tile-type"><span class="sk sk-shine" style="--w:${c}%"></span></p>
          <p class="sf-tile-set"><span class="sk sk-shine" style="--w:${d}%"></span></p>
          <p class="sf-tile-price"><span><span class="sk sk-shine" style="--w:4.5rem"></span></span> <strong><span class="sk sk-shine" style="--w:4.25rem"></span></strong></p>
          <p class="sf-stock sf-stock--sk"><span class="sk sk-shine" style="--w:5rem"></span></p>
          <p class="sf-versions sf-versions--sk"><span class="sk sk-shine" style="--w:6rem"></span></p>
        </div>
      </li>`;
  }).join('');
  const pages = [2.75, 2.75, 2.75, 2.75, 2.75, 2.75].map((w) => `<li><span class="sk-btn sk-shine" style="--w:${w}rem"></span></li>`).join('');
  return `<ul class="sf-grid" aria-hidden="true" data-testid="result-skeleton">${tiles}</ul>
    <nav class="sf-pagination" aria-hidden="true"><ul>${pages}</ul><p class="sf-page-status"><span class="sk sk-shine" style="--w:6rem"></span></p></nav>`;
}

function pagination(page, pages) {
  if (pages <= 1) return '';
  const a = (n, label, extra) => `<a class="sf-page" href="${toUrl(Object.assign({}, view, { page: n }))}" data-page="${n}"${extra || ''}>${label}</a>`;
  const items = [];
  items.push(`<li>${page > 1 ? a(page - 1, icon('chevron-left'), ' aria-label="Page précédente"') : `<a class="sf-page" aria-label="Page précédente" aria-disabled="true">${icon('chevron-left')}</a>`}</li>`);
  // 1, 2, 3 (from 768px), …, last; the current page and its neighbours always show.
  const show = new Set([1, pages, page, page - 1, page + 1].filter((n) => n >= 1 && n <= pages));
  const extra = new Set([2, 3].filter((n) => n <= pages && !show.has(n)));
  let last = 0;
  for (let n = 1; n <= pages; n++) {
    if (!show.has(n) && !extra.has(n)) continue;
    if (n > last + 1) items.push('<li class="sf-page-gap" aria-hidden="true">…</li>');
    const cur = n === page ? ' aria-current="page"' : '';
    items.push(`<li${extra.has(n) && n === 3 ? ' class="sf-page--extra"' : ''}>${a(n, n, `${cur} aria-label="Page ${n}"`)}</li>`);
    last = n;
  }
  items.push(`<li>${page < pages ? a(page + 1, icon('chevron-right'), ' aria-label="Page suivante"') : `<a class="sf-page" aria-label="Page suivante" aria-disabled="true">${icon('chevron-right')}</a>`}</li>`);
  return `<nav class="sf-pagination" aria-label="Pagination" data-testid="pagination"><ul>${items.join('')}</ul><p class="sf-page-status">Page ${page} sur ${pages}</p></nav>`;
}

const FORMS = `
      <div class="sf-forms">
        <h3 class="sf-forms-title">Formes de recherche prises en charge</h3>
        <ul>
          <li>Un nom ou une partie du nom : <code class="sf-code">foudre</code> <code class="sf-code">light bolt</code></li>
          <li>Un set et un nom : <code class="sf-code">MH3 ragavan</code></li>
          <li>Un set et un numéro de collection : <code class="sf-code">MH3 123</code></li>
        </ul>
        <p>La casse, les accents et la ponctuation sont ignorés. La recherche ne corrige pas les fautes de frappe.</p>
      </div>`;

function emptyState() {
  const list = active(view.F);
  if (view.F.stock) list.push({ key: 'stock', label: 'En stock seulement' });
  const n = list.length;
  const what = view.q ? `« ${esc(view.q)} »` : 'ces filtres';
  const text = n
    ? `Avec ${n > 1 ? `ces ${n} filtres` : 'ce filtre'}, rien n'est trouvé. Retirez-en un pour élargir la recherche.`
    : 'Aucune carte de la boutique ne porte ce nom. Vérifiez l’orthographe ou essayez une autre forme de recherche.';
  // The last three filters (the most specific), then "Tout effacer".
  const removable = list.slice(-3);
  return `
    <section class="sf-empty" aria-labelledby="sf-empty-title" data-testid="empty-state">
      <span class="sf-empty-icon" aria-hidden="true">${icon('search-x')}</span>
      <h2 class="sf-empty-title" id="sf-empty-title">Aucune carte ne correspond à ${what}</h2>
      <p class="sf-empty-text">${text}</p>
      ${n ? `<div class="sf-empty-actions">
        ${removable.map((f) => `<button class="sf-btn" type="button" data-remove="${esc(JSON.stringify({ key: f.key, value: f.value }))}">Retirer « ${esc(f.label)} »${icon('x')}</button>`).join('\n        ')}
        <button class="sf-btn sf-btn--primary" type="button" data-clear-all>Tout effacer</button>
      </div>` : ''}
      ${FORMS}
    </section>`;
}

function errorState() {
  return `
    <section class="sf-empty sf-empty--error" aria-labelledby="sf-error-title" data-testid="error-state">
      <span class="sf-empty-icon" aria-hidden="true">${icon('alert')}</span>
      <h2 class="sf-empty-title" id="sf-error-title">La recherche n’a pas abouti</h2>
      <p class="sf-empty-text">Le serveur n’a pas répondu. Vos filtres sont conservés : réessayez dans un instant.</p>
      <div class="sf-empty-actions"><button class="sf-btn sf-btn--primary" type="button" data-retry>${icon('refresh')}Réessayer</button></div>
    </section>`;
}

function renderBody() {
  const s = SITE.state();
  const body = $('[data-body]', main);
  const count = $('[data-count]', main);
  const results = $('.sf-results', main);
  if (phase !== 'ready') {
    results.setAttribute('aria-busy', String(phase === 'loading'));
    if (phase === 'error') { count.innerHTML = ''; body.innerHTML = errorState(); return; }
    const prev = count.querySelector('b');
    count.innerHTML = `${prev ? prev.outerHTML + ' cartes' : ''}<span class="sf-refreshing">${icon('refresh')}Mise à jour…</span>`;
    body.innerHTML = skeleton(PER_PAGE);
    return;
  }
  results.removeAttribute('aria-busy');
  // The card page's back link returns here (per-tab convenience).
  try { sessionStorage.setItem('tnt-last-search', JSON.stringify({ url: toUrl(view), q: view.q })); } catch (_) {}
  const list = sortResults(s, compute(s, view.q, view.F), view.sort, view.dir);
  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  if (view.page > pages) view.page = pages;
  count.innerHTML = `<b class="se-num">${list.length}</b> carte${list.length > 1 ? 's' : ''}`;
  if (!list.length) { body.innerHTML = emptyState(); return; }
  const slice = list.slice((view.page - 1) * PER_PAGE, view.page * PER_PAGE);
  body.innerHTML = `<ul class="sf-grid" data-testid="result-grid">${slice.map((r) => tile(s, r)).join('')}</ul>${pagination(view.page, pages)}`;
}

function render() {
  withFx(() => {
    syncControls();
    renderChips();
    renderBody();
  });
}

// Faked server round trip: the results area becomes skeleton tiles, the
// count says "Mise à jour…", everything else stays usable (8.2, 5).
function refine() {
  clearTimeout(refineT);
  phase = 'loading';
  render();
  refineT = setTimeout(() => {
    if (failNext) { failNext = false; phase = 'error'; }
    else phase = 'ready';
    render();
  }, slow ? 1600 : 380);
}

/* ---------------------------------------------------------------- actions */

// Commit a new applied state: URL (one history entry per change), refine.
function commit(next, opts) {
  view = Object.assign({}, view, next);
  if (!(opts && opts.keepPage)) view.page = next.page || 1;
  history.pushState(null, '', toUrl(view));
  refine();
  // The page jumps to the top (scrolling done by the page is never animated).
  if (opts && opts.top) window.scrollTo({ top: 0, behavior: 'auto' });
}
// A facet changed: in the drawer it stays pending, otherwise it applies.
function setFilters(F) {
  if (draft) { draft = F; withFx(syncControls); return; }
  commit({ F });
}
function toggleValue(key, v) {
  const F = structuredClone(cur());
  F[key] = F[key].includes(v) ? F[key].filter((x) => x !== v) : F[key].concat(v);
  setFilters(F);
}

let textT = 0;
function wire() {
  main.addEventListener('click', (e) => {
    const t = e.target.closest('button, a');
    if (!t || !main.contains(t)) return;
    if (t.matches('button[data-f]')) { toggleValue(t.dataset.f, t.dataset.v); return; }
    if (t.matches('[data-chip]')) { commit({ F: without(view.F, active(view.F)[Number(t.dataset.chip)]) }); focusAfterChip(Number(t.dataset.chip)); return; }
    if (t.matches('[data-clear-all]')) { commit({ F: blank() }); $('#sf-q').focus(); return; }
    if (t.matches('[data-remove]')) { commit({ F: without(view.F, JSON.parse(t.dataset.remove)) }); return; }
    if (t.matches('[data-retry]')) { refine(); return; }
    if (t.matches('[data-drawer-open]')) { openDrawer(); return; }
    if (t.matches('[data-drawer-close]')) { closeDrawer(false); return; }
    if (t.matches('[data-drawer-clear]')) { draft ? setFilters(Object.assign(blank(), { stock: draft.stock })) : commit({ F: Object.assign(blank(), { stock: view.F.stock }) }); return; }
    if (t.matches('[data-drawer-apply]')) { closeDrawer(true); return; }
    if (t.matches('a[data-page]')) { e.preventDefault(); commit({ page: Number(t.dataset.page) }, { keepPage: true, top: true }); }
  });
  main.addEventListener('change', (e) => {
    const t = e.target;
    if (t.matches('input[type="checkbox"][data-f]')) toggleValue(t.dataset.f, t.dataset.v);
    else if (t.matches('select[data-f]')) { const F = structuredClone(cur()); F[t.dataset.f] = t.value; setFilters(F); }
    else if (t.matches('[data-stock]')) commit({ F: Object.assign(structuredClone(view.F), { stock: t.checked }) });
    else if (t.matches('[data-sort]')) commit({ sort: t.value, dir: SORT_DIR[t.value] || view.dir });
    else if (t.matches('[data-dir]')) commit({ dir: t.value });
  });
  // Text facets apply after a short pause (desktop) or stay pending (drawer).
  main.addEventListener('input', (e) => {
    const t = e.target;
    if (!t.matches('input[type="text"][data-f]')) return;
    clearTimeout(textT);
    const apply = () => { const F = structuredClone(cur()); F[t.dataset.f] = t.value.trim(); setFilters(F); };
    if (draft) apply(); else textT = setTimeout(apply, 450);
  });
  $('[data-scrim]', main).addEventListener('click', () => closeDrawer(false));
}

// After a chip is removed, focus goes to the next chip, else the stock toggle.
function focusAfterChip(i) {
  const chips = $$('[data-chip]', main);
  (chips[i] || chips[i - 1] || $('[data-stock]', main)).focus();
}

/* ---------------------------------------------------------------- motion */

// README « Motion » catalogue, played by SITE.fx (/shared/fx.js). The page
// re-renders the chips and the results with innerHTML, so it snapshots
// what it compares before a change (withFx) and animates only the
// differences after it: typing, a live update or a re-render with the
// same content replays nothing.
const txt = (sel) => { const n = $(sel, main); return n ? n.textContent : null; };
const ckKey = (i) => (i.matches('[data-stock]') ? 'stock' : i.dataset.f + ':' + i.dataset.v);
function snapFx() {
  const body = $('[data-body]', main);
  return {
    tiles: new Map($$('.sf-tile[data-key]', main).map((n) => [n.dataset.key, n.dataset.sig])),
    skeleton: !!$('[data-testid="result-skeleton"]', main),
    state: body && body.firstElementChild ? body.firstElementChild.dataset.testid : null,
    chips: new Set($$('[data-chip]', main).map((n) => n.dataset.key)),
    clearAll: !!$('.sf-chips [data-clear-all]', main),
    pressed: new Set($$('button[data-f][aria-pressed="true"]', main).map((n) => n.dataset.f + ':' + n.dataset.v)),
    checked: new Set($$('input[type="checkbox"]:checked', main).map(ckKey)),
    count: txt('[data-count] b'),
    refreshing: !!$('.sf-refreshing', main),
    badge: txt('[data-drawer-open] .se-count'),
    title: txt('[data-drawer-title]'),
    apply: txt('[data-drawer-apply]'),
  };
}
const numOf = (t) => parseFloat(String(t).replace(/[^\d,.-]/g, '').replace(',', '.'));
function animateFx(b) {
  const FX = SITE.fx;
  // Results: skeleton → tiles rise one after the other; a tile that was not
  // shown arrives the same way; a shown tile whose price or stock changed
  // (another tab) is tinted and its price rises into place.
  const tiles = $$('.sf-tile[data-key]', main);
  const fresh = b.skeleton ? tiles : tiles.filter((n) => !b.tiles.has(n.dataset.key));
  if (fresh.length) FX.stagger(fresh);
  tiles.forEach((n) => {
    const was = b.tiles.get(n.dataset.key);
    if (b.skeleton || was === undefined || was === n.dataset.sig) return;
    FX.flash(n);
    const price = $('.sf-tile-price strong', n);
    if (price && was.split('|')[2] !== n.dataset.sig.split('|')[2]) FX.bump(price, numOf(price.textContent) < Number(was.split('|')[2]) ? -1 : 1);
  });
  // Empty and error states come in; the skeleton itself appears at once.
  const body = $('[data-body]', main);
  const state = body && body.firstElementChild ? body.firstElementChild.dataset.testid : null;
  if (state !== b.state && (state === 'empty-state' || state === 'error-state')) {
    FX.enter(body.firstElementChild, '0 0.375rem');
    FX.stagger($$('.sf-empty-actions .sf-btn', body), '0 0.25rem');
  }
  // Count: the number rises or drops, « Mise à jour… » fades in.
  const count = $('[data-count] b', main);
  if (count && b.count !== null && count.textContent !== b.count) FX.bump(count, numOf(count.textContent) < numOf(b.count) ? -1 : 1);
  const refreshing = $('.sf-refreshing', main);
  if (refreshing && !b.refreshing) FX.fade(refreshing);
  // Chips and « Tout effacer » grow in.
  $$('[data-chip]', main).forEach((n) => { if (!b.chips.has(n.dataset.key)) FX.grow(n.parentNode); });
  const clearAll = $('.sf-chips [data-clear-all]', main);
  if (clearAll && !b.clearAll) FX.grow(clearAll.parentNode);
  // Toggles and check boxes taking a new state pop.
  $$('button[data-f]', main).forEach((n) => { if ((n.getAttribute('aria-pressed') === 'true') !== b.pressed.has(n.dataset.f + ':' + n.dataset.v)) FX.pop(n); });
  $$('input[type="checkbox"]', main).forEach((i) => { if (i.checked !== b.checked.has(ckKey(i))) FX.pop(i.nextElementSibling); });
  // « Filtres 2 » behind the drawer, « Filtres (3) » and « Voir N résultats » in it.
  const badge = $('[data-drawer-open] .se-count', main);
  if (badge && b.badge === null) FX.grow(badge);
  else if (badge && badge.textContent !== b.badge) FX.bump(badge, Number(badge.textContent) < Number(b.badge) ? -1 : 1);
  if (draft) {
    if (txt('[data-drawer-title]') !== b.title) FX.fade($('[data-drawer-title]', main));
    if (txt('[data-drawer-apply]') !== b.apply) FX.fade($('[data-drawer-apply]', main));
  }
}
function withFx(fn) {
  const before = snapFx();
  fn();
  animateFx(before);
}
// A copy of a layer that is about to close in place, for SITE.fx.leave
// (which plays the exit on the node it is given, pinned where it stood).
function ghostOf(el) {
  const g = SITE.motion() ? SITE.fx.grab(el) : null;
  if (!g) return null;
  const copy = el.cloneNode(true);
  const scroller = $('.sf-filters-body', el);
  g.node = copy;
  if (scroller) requestAnimationFrame(() => { const c = $('.sf-filters-body', copy); if (c) c.scrollTop = scroller.scrollTop; });
  return g;
}
// Facets (native <details>): the body drops in when one opens and lifts
// out before it closes. Nothing animates on the first paint.
let facetsLive = false;
main.addEventListener('toggle', (e) => {
  if (facetsLive && e.target.matches('.sf-facet') && e.target.open) SITE.fx.enter($('.sf-facet-body', e.target), '0 -0.25rem');
}, true);
main.addEventListener('click', (e) => {
  const sum = e.target.closest('.sf-facet-sum');
  const d = sum && sum.parentNode;
  if (!d || !d.open || !SITE.motion()) return;
  e.preventDefault();
  const T = SITE.tok();
  const a = SITE.fx.run($('.sf-facet-body', d), [{ opacity: 1, translate: '0 0' }, { opacity: 0, translate: '0 -0.25rem' }], { duration: T.base - 40, easing: T.easeIn, fill: 'forwards' });
  const done = () => { d.open = false; if (a) a.cancel(); };
  if (a) a.finished.then(done, () => {}); else done();
});

/* --------------------------------------------------- drawer (< 1024px) */

// Below 1024px the filters are a right-hand dialog: changes stay pending
// ("Filtres (3)" in the drawer, "Filtres 2" behind it) until "Voir N
// résultats"; ×, Escape and the scrim discard them (focus back on
// "Filtres").
function openDrawer() {
  draft = structuredClone(view.F);
  const aside = $('#sf-filters');
  aside.classList.add('is-open');
  aside.setAttribute('role', 'dialog');
  aside.setAttribute('aria-modal', 'true');
  $('[data-scrim]', main).classList.add('is-open');
  document.body.classList.add('sf-has-drawer');
  $('[data-drawer-open]', main).setAttribute('aria-expanded', 'true');
  withFx(syncControls);
  $('[data-drawer-close]', main).focus();
  // The drawer slides in from the right, the scrim fades in.
  if (!DESKTOP.matches) {
    SITE.fx.enter(aside, '1.5rem 0', { duration: SITE.tok().base + 40 });
    SITE.fx.run($('[data-scrim]', main), [{ opacity: 0 }, { opacity: 1 }]);
  }
}
function closeDrawer(apply) {
  if (!draft) return;
  const F = draft;
  draft = null;
  const aside = $('#sf-filters');
  // The drawer stays in the page (only its class changes): its exit is played
  // by a copy, so the state, the focus and the results do not wait for it.
  const ghosts = DESKTOP.matches ? [] : [ghostOf(aside), ghostOf($('[data-scrim]', main))];
  aside.classList.remove('is-open');
  aside.removeAttribute('role');
  aside.removeAttribute('aria-modal');
  $('[data-scrim]', main).classList.remove('is-open');
  document.body.classList.remove('sf-has-drawer');
  const btn = $('[data-drawer-open]', main);
  btn.setAttribute('aria-expanded', 'false');
  if (apply && JSON.stringify(F) !== JSON.stringify(view.F)) commit({ F }, { top: true });
  else withFx(syncControls);
  if (!DESKTOP.matches) btn.focus();
  SITE.fx.leave(ghosts[0], '1.5rem 0');
  SITE.fx.leave(ghosts[1], '0 0');
}
document.addEventListener('keydown', (e) => {
  if (!draft) return;
  if (e.key === 'Escape') { e.preventDefault(); closeDrawer(false); return; }
  if (e.key !== 'Tab') return;
  // Focus stays in the open drawer.
  const f = $$('#sf-filters button, #sf-filters summary, #sf-filters input, #sf-filters select').filter((x) => x.offsetParent && !x.disabled);
  if (!f.length) return;
  if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
  else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
});
// Growing past 1024px turns the drawer into the sidebar: pending changes are dropped.
DESKTOP.addEventListener('change', () => { if (DESKTOP.matches && draft) closeDrawer(false); });

/* ------------------------------------------------------------------ boot */

// The header search refines in place (filters kept, back to page 1).
SITE.searchHandler = (q) => {
  if (q === view.q) { refine(); return; }
  commit({ q });
};
// The clear button of the header field removes the query: `q` leaves the
// URL (one history entry, back brings it back) and the results refine
// without it, filters kept, page 1. Focus stays in the empty field.
SITE.searchCleared = () => { if (view.q) commit({ q: '' }); };
window.addEventListener('popstate', () => {
  if (draft) closeDrawer(false);
  view = readUrl();
  phase = 'ready';
  render();
  // Back after a clear: the field shows the query again, even when focused.
  const input = $('#sf-q');
  if (input) { input.value = view.q; const c = $('[data-sf-clear]'); if (c) c.hidden = !view.q; }
});
// Another tab (stock entry, stock page, card page) changed the world: the
// results follow at once, without the skeleton.
SITE.subscribe(() => { if (phase === 'ready') render(); else syncControls(); });

SITE.addMock('Simuler un chargement lent (bascule)', () => { slow = !slow; toast(slow ? 'Chargement lent : activé (1,6 s)' : 'Chargement lent : désactivé'); });
SITE.addMock('Simuler une erreur au prochain chargement', () => { failNext = true; toast('Le prochain chargement échouera.'); });
SITE.addMock('Exemple : 0 résultat avec 5 filtres', () => {
  view = { q: 'ragavan', F: Object.assign(blank(), { colors: ['r'], types: ['creature'], lang: ['DE'], cond: ['NM'], stock: true }), sort: 'rel', dir: 'desc', page: 1 };
  history.pushState(null, '', toUrl(view));
  refine();
});

shell();
refine();   // first load: skeleton tiles, then the results (faked latency)
setTimeout(() => { facetsLive = true; }, 100);   // after the toggles queued by the first paint

})();
