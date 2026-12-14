/* Commandes — page of the TNT Market prototype site (/admin/orders/).
   Three views on one URL, switched in place (pushState, back works):
   - list (default; ?tab=&q=&page=): .project/ux.md 8.11, no mockup, no
     anchor: built with the stock-management classes (sm.css);
   - order preparation (?order=4F7K[&sort=]): ux.md 8.12, mockup
     specs/mockup/tnt/order-preparation/consolidated/ (partially-picked,
     all-picked, missing-line, trend-legend, card-zoom), markup and classes
     copied from it (op.css);
   - printable sheet (?order=4F7K&view=print): print.html.
   Renders from SITE.state() and re-renders on SITE.subscribe(), so an
   order confirmed in /cart/ (another tab) shows up at once.
   Status changes (received → ready → collected, cancelled) and a missing
   line write the order history and the audit log; collected creates a
   sale and takes the copies out of the stock; a cancellation releases the
   held copies (available again on /search/, /card/, /home/, /admin/stock/);
   a missing line takes its copies out of the stock (they cannot be found),
   so storefront availability does not change. */
(function () {
'use strict';

const SITE = window.SITE;
const W = SITE.world;
const { $, $$, esc, icon } = SITE;
const S = () => SITE.state();
const app = $('#app');
const FX = SITE.fx;
const PAGE_SIZE = 16;
const LIST_KEY = 'tnt-orders-list';   // last list URL of this tab (back link)

const STATUS = {
  received: { label: 'Reçue', tab: 'Reçues', empty: 'Aucune commande à préparer.', emptyNext: 'Les réservations confirmées sur le site apparaissent ici dès leur confirmation.' },
  ready: { label: 'Prête à retirer', tab: 'Prêtes', empty: 'Aucune commande prête à retirer.', emptyNext: 'Une commande préparée apparaît ici quand elle est marquée prête à retirer.' },
  collected: { label: 'Retirée', tab: 'Retirées', empty: 'Aucune commande retirée.', emptyNext: 'Les commandes retirées et payées au comptoir apparaissent ici.' },
  cancelled: { label: 'Annulée', tab: 'Annulées', empty: 'Aucune commande annulée.', emptyNext: 'Les commandes annulées par la boutique apparaissent ici.' },
};
const TABS = ['received', 'ready', 'collected', 'cancelled'];
const SORTS = [['set', 'Set puis numéro'], ['name', 'Nom'], ['cond', 'État']];
const CM_LANG = { EN: 1, FR: 2, DE: 3, ES: 4, IT: 5, ZHS: 6, JA: 7, PT: 8, RU: 9, KO: 10, ZHT: 11 };

const ui = {
  view: 'list', tab: 'received', q: '', page: 1, number: null, sort: 'set',
  legend: false,            // « Tendances » open
  loading: false, error: false, slow: false, failNext: false,
  undo: [],                 // undo steps of this tab (4.6)
  zoom: null,               // { lineId, fk } while the card zoom is open
  viewKey: '',              // view + order of the last render (motion)
  known: null,              // order ids seen by the last render (a new one is tinted)
  burst: false, lastKey: 0, // typing burst in the search (no entrance replays)
};

const plural = (n, one, many) => (n > 1 ? many : one);
const fullFmt = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
const dateLong = (iso) => fullFmt.format(new Date(iso)) + ', ' + W.hm(iso);   // "8 déc. 2026, 19 h 12"
const dayHm = (iso) => W.dayShort(iso) + ', ' + W.hm(iso);                    // "6 déc., 17 h 02"
function age(s, iso) {
  const d = W.daysAgo(s, iso);
  return d <= 0 ? 'aujourd’hui' : d === 1 ? 'hier' : `il y a ${d} j`;
}
const initials = (name) => name.split(/[\s,’']+/).filter((w) => /^[A-Za-zÀ-ÿ]/.test(w)).slice(0, 3).map((w) => w[0].toUpperCase()).join('');
const announce = (msg) => { const l = $('#op-live'); l.textContent = ''; setTimeout(() => { l.textContent = msg; }, 30); };

/* ------------------------------------------------------------ order data */

const findOrder = (s, number) => s.orders.find((o) => o.number.toUpperCase() === String(number || '').toUpperCase());
const customerOf = (s, o) => s.customers.find((c) => c.id === o.customerId) || { firstName: 'Client', lastName: 'inconnu', email: '—', emailVerified: true };
const fullName = (c) => `${c.firstName} ${c.lastName}`;
const liveLines = (o) => o.lines.filter((l) => !l.missing);
function totals(o) {
  const ls = liveLines(o);
  return {
    lines: ls.length,
    cards: ls.reduce((n, l) => n + l.quantity, 0),
    total: Math.round(ls.reduce((n, l) => n + l.quantity * l.unitPrice, 0) * 100) / 100,
    full: Math.round(o.lines.reduce((n, l) => n + l.quantity * l.unitPrice, 0) * 100) / 100,
  };
}
const contentText = (t) => `${t.lines} ${plural(t.lines, 'ligne', 'lignes')} · ${t.cards} ${plural(t.cards, 'carte', 'cartes')}`;
const lastChange = (o) => o.history[o.history.length - 1];
const staffName = (s, id) => (W.staffMember(s, id) || { name: 'Équipe' }).name;

function lineInfo(s, l) {
  const p = W.printing(s, l.printingId);
  const c = W.card(s, p.cardId);
  return { p, c, name: c.names.en, ref: `${p.setCode} #${p.number}`, finish: W.finishLabel(s, l.finish) };
}
const lineLabel = (s, l) => { const i = lineInfo(s, l); return `${i.name} · ${i.ref} · ${l.condition} · ${l.language} · ${i.finish}`; };

function sortLines(s, lines) {
  const num = (p) => parseInt(p.number, 10) || 0;
  const key = (l) => lineInfo(s, l);
  return lines.slice().sort((a, b) => {
    const A = key(a), B = key(b);
    const bySet = A.p.setCode.localeCompare(B.p.setCode) || num(A.p) - num(B.p) || A.p.number.localeCompare(B.p.number);
    if (ui.sort === 'name') return A.name.localeCompare(B.name) || bySet;
    if (ui.sort === 'cond') return W.condIndex(s, a.condition) - W.condIndex(s, b.condition) || bySet;
    return bySet;
  });
}

// Cardmarket product page, filtered on the line's language and finish
// (4.12). Faked: the slug is built from the English names, no price is
// fetched.
const slug = (t) => String(t).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/['’,]/g, '').replace(/\s*\/\/\s*/g, ' ').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '');
function cardmarketUrl(s, l) {
  const { p, name } = lineInfo(s, l);
  const set = (W.setOf(s, p.setCode) || { name: p.setCode }).name;
  const q = new URLSearchParams();
  if (CM_LANG[l.language]) q.set('language', CM_LANG[l.language]);
  if (l.finish === 'foil') q.set('isFoil', 'Y');
  return `https://www.cardmarket.com/fr/Magic/Products/Singles/${slug(set)}/${slug(name)}?${q}`;
}

/* ------------------------------------------------------------------- URL */

function readUrl() {
  const p = new URLSearchParams(location.search);
  ui.number = p.get('order');
  ui.view = ui.number ? (p.get('view') === 'print' ? 'print' : 'order') : 'list';
  ui.tab = TABS.includes(p.get('tab')) ? p.get('tab') : 'received';
  ui.q = p.get('q') || '';
  ui.page = Math.max(1, parseInt(p.get('page'), 10) || 1);
  ui.sort = SORTS.some((x) => x[0] === p.get('sort')) ? p.get('sort') : 'set';
}
function listQuery() {
  const p = new URLSearchParams();
  if (ui.tab !== 'received') p.set('tab', ui.tab);
  if (ui.q) p.set('q', ui.q);
  if (ui.page > 1) p.set('page', ui.page);
  return p;
}
function orderQuery(number, view) {
  const p = new URLSearchParams({ order: number });
  if (ui.sort !== 'set') p.set('sort', ui.sort);
  if (view === 'print') p.set('view', 'print');
  return p;
}
const urlOf = (p) => location.pathname + (p.toString() ? '?' + p : '');
// List changes replace the entry (typing, tabs); moving between views pushes one.
function writeUrl() {
  if (ui.view !== 'list') return;
  const u = urlOf(listQuery());
  history.replaceState(null, '', u);
  try { sessionStorage.setItem(LIST_KEY, u); } catch (_) {}
}
function backToListUrl() {
  try { return sessionStorage.getItem(LIST_KEY) || location.pathname; } catch (_) { return location.pathname; }
}
function go(url, focus) {
  history.pushState(null, '', url);
  readUrl();
  ui.legend = false;
  closeZoom(false);
  window.scrollTo(0, 0);
  load(focus);
}
window.addEventListener('popstate', () => { readUrl(); ui.legend = false; closeZoom(false); load('title'); });

/* -------------------------------------------------------- async (faked) */

// Faked server round trip: instant by default; « Simuler un chargement
// lent » shows skeletons for 700 ms; « Simuler une erreur » fails once.
let loadT;
let focusAfter = null;
function load(focus) {
  focusAfter = focus || null;
  ui.error = false;
  clearTimeout(loadT);
  if (ui.failNext) { ui.failNext = false; ui.error = true; ui.loading = false; render(); return; }
  if (ui.slow) {
    ui.loading = true;
    loadT = setTimeout(() => { ui.loading = false; render(); }, 700);
  } else ui.loading = false;
  render();
}

/* ------------------------------------------------------------- list view */

function matchQ(s, o, toks) {
  if (!toks.length) return true;
  const c = customerOf(s, o);
  const hay = [W.norm(o.number), ...W.norm(fullName(c)).split(' '), W.norm(c.email)];
  return toks.every((t) => hay.some((w) => w.startsWith(t)));
}
function listOf(s, tab) {
  const toks = W.norm(ui.q).split(' ').filter(Boolean);
  const list = s.orders.filter((o) => o.status === tab && matchQ(s, o, toks));
  // Pending orders: oldest first (8.11); closed ones: latest change first.
  if (tab === 'received' || tab === 'ready') list.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  else list.sort((a, b) => lastChange(b).at.localeCompare(lastChange(a).at));
  return list;
}

function tabsView(s) {
  return `<div class="ol-tabs" role="tablist" aria-label="Statut des commandes" data-testid="orders-tabs">${TABS.map((t) => {
    const n = s.orders.filter((o) => o.status === t).length;
    const counted = t === 'received' || t === 'ready';
    return `<button class="ol-tab" type="button" role="tab" aria-selected="${ui.tab === t}" aria-controls="ol-list" data-tab="${t}" data-fk="tab-${t}" data-testid="orders-tab-${t}">${STATUS[t].tab}${counted ? ` <span class="se-count" data-count="${t}">${n}</span>` : ''}</button>`;
  }).join('')}</div>`;
}

function rowView(s, o) {
  const c = customerOf(s, o);
  const t = totals(o);
  const st = o.status;
  const href = urlOf(orderQuery(o.number));
  return `<tr class="sm-row" data-id="${esc(o.id)}" data-number="${esc(o.number)}" data-sig="${esc(st + '|' + t.total + '|' + t.cards)}" data-testid="order-row">
  <th scope="row"><a class="ol-num se-num" href="${esc(href)}" data-open="${esc(o.number)}" data-fk="open-${esc(o.number)}" data-testid="order-open">${esc(o.number)}</a></th>
  <td><span class="ol-customer">${esc(fullName(c))}${c.emailVerified ? '' : '<span class="se-pending-chip" data-testid="email-unverified">Email non vérifié</span>'}</span></td>
  <td class="sm-date">${esc(dayHm(o.createdAt))}</td>
  <td><span class="ol-age">${esc(age(s, o.createdAt))}</span></td>
  <td class="sm-num se-num">${t.cards}</td>
  <td class="sm-num se-num">${esc(W.euro(t.total))}</td>
  <td><span class="op-status op-status--${st}">${STATUS[st].label}</span></td>
</tr>`;
}

function skeletonRows() {
  const cell = (cls) => `<td><span class="sm-skel${cls ? ' ' + cls : ''}"></span></td>`;
  return Array.from({ length: 6 }, () => `<tr class="sm-skel-row" aria-hidden="true"><th><span class="sm-skel"></span></th><td><span class="sm-skel sm-skel--name"></span></td>${cell()}${cell()}${cell('sm-skel--badge')}${cell()}${cell('sm-skel--badge')}</tr>`).join('');
}

function listView(s) {
  const list = listOf(s, ui.tab);
  const n = list.length;
  const pages = Math.max(1, Math.ceil(n / PAGE_SIZE));
  if (ui.page > pages) ui.page = pages;
  const rows = list.slice((ui.page - 1) * PAGE_SIZE, ui.page * PAGE_SIZE);
  const from = n ? (ui.page - 1) * PAGE_SIZE + 1 : 0;
  const to = Math.min(n, ui.page * PAGE_SIZE);
  let body;
  if (ui.error) {
    body = `<div class="sm-state" role="alert" data-testid="orders-error"><p><b>Le chargement des commandes a échoué.</b> Vérifiez la connexion puis réessayez ; la recherche et les onglets restent utilisables.</p><div class="sm-state-actions"><button class="se-ghost-btn" type="button" data-act="retry" data-fk="retry">${icon('refresh')}Réessayer</button></div></div>`;
  } else if (!n && !ui.loading) {
    // Empty (5): say why, and what to do. A search that matches orders of
    // other statuses offers to show them.
    const elsewhere = ui.q ? TABS.filter((t) => t !== ui.tab).map((t) => [t, listOf(s, t).length]).filter(([, k]) => k) : [];
    body = `<div class="sm-state" data-testid="orders-empty"><p><b>${ui.q ? `Aucune commande « ${esc(STATUS[ui.tab].tab.toLowerCase())} » ne correspond à « ${esc(ui.q)} ».` : STATUS[ui.tab].empty}</b> ${ui.q ? (elsewhere.length ? 'D’autres statuts en ont :' : 'Vérifiez le numéro (4 caractères, ex. 4F7K) ou le nom du client.') : STATUS[ui.tab].emptyNext}</p><div class="sm-state-actions">${elsewhere.map(([t, k]) => `<button class="se-ghost-btn" type="button" data-tab="${t}" data-fk="empty-tab-${t}">Voir ${k} ${plural(k, 'commande', 'commandes')} « ${STATUS[t].tab} »</button>`).join('')}${ui.q ? `<button class="se-ghost-btn" type="button" data-act="clear-q" data-fk="empty-q">Effacer la recherche</button>` : ''}</div></div>`;
  } else {
    body = `
    <div class="sm-scroll" tabindex="0" role="region" aria-label="Tableau des commandes, défilement horizontal et vertical">
      <table class="sm-table ol-table">
        <caption class="se-visually-hidden">Commandes « ${esc(STATUS[ui.tab].tab)} », ${ui.tab === 'received' || ui.tab === 'ready' ? 'de la plus ancienne à la plus récente' : 'de la plus récente à la plus ancienne'}</caption>
        <thead><tr><th scope="col">Commande</th><th scope="col">Client</th><th scope="col">Reçue le</th><th scope="col">Âge</th><th scope="col" class="sm-num">Cartes</th><th scope="col" class="sm-num">Total</th><th scope="col">Statut</th></tr></thead>
        <tbody>
${ui.loading ? skeletonRows() : rows.map((o) => rowView(s, o)).join('\n')}
        </tbody>
      </table>
    </div>
    <nav class="sm-pager" aria-label="Pagination" data-testid="pager"><p>Commandes <b class="se-num">${from}</b> à <b class="se-num">${to}</b> sur <span class="se-num">${n}</span></p><div class="sm-pager-nav"><button class="se-ghost-btn" type="button" data-act="prev" data-fk="prev"${ui.page <= 1 ? ' disabled' : ''}>Précédent</button><span>Page <b class="se-num">${ui.page}</b> sur <span class="se-num">${pages}</span></span><button class="se-ghost-btn" type="button" data-act="next" data-fk="next"${ui.page >= pages ? ' disabled' : ''}>Suivant</button></div></nav>`;
  }
  const order = ui.tab === 'received' || ui.tab === 'ready' ? 'Les plus anciennes d’abord' : 'Les plus récentes d’abord';
  return `
  <div class="sm-page">
    <div class="sm-head"><h1 class="sm-title" tabindex="-1" data-fk="title">Commandes</h1><p class="sm-sub">Réservations du site à préparer, à remettre au comptoir, et leur historique.</p></div>
    <div class="sm-body"><div class="sm-main">
      <section class="se-panel sm-filters" aria-label="Statut et recherche" data-testid="orders-filters">
        ${tabsView(s)}
        <div class="sm-search-row">
          <div class="sm-search">
            <label class="sm-label" for="ol-q">Rechercher une commande</label>
            <div class="sm-search-box">${icon('search')}<input class="sm-search-input" id="ol-q" type="search" autocomplete="off" placeholder="Numéro ou client (ex. 4F7K, Camille)" data-testid="orders-search" data-fk="q" value="${esc(ui.q)}"></div>
          </div>
        </div>
      </section>
      <section class="se-panel sm-listing" id="ol-list" role="tabpanel" aria-labelledby="ol-list-title" data-testid="orders-table">
        <h2 class="se-visually-hidden" id="ol-list-title">Commandes « ${esc(STATUS[ui.tab].tab)} »</h2>
        <div class="sm-listing-head"><p class="sm-result-count" role="status" tabindex="-1" data-fk="count">${ui.loading ? 'Mise à jour…' : `<b class="se-num">${n}</b> ${plural(n, 'commande', 'commandes')}`}</p><p class="se-hint">${order}</p></div>
        ${body}
      </section>
    </div></div>
  </div>`;
}

/* ------------------------------------------------------------ order view */

function trendView(s, l) {
  const { name } = lineInfo(s, l);
  const t = W.trend(s, l.printingId, l.finish);
  const link = `<a class="op-trend-link" href="${esc(cardmarketUrl(s, l))}" target="_blank" rel="noopener noreferrer" data-testid="price-trend-link" aria-label="Voir la tendance de ${esc(name)} sur Cardmarket (nouvel onglet)">Cardmarket${icon('external')}</a>`;
  // « Tendance indisponible » (4.12): not frozen; neutral text, link kept.
  if (!t.available) return `<p class="op-trend op-trend--flat" data-testid="price-trend" data-trend="none"><span class="op-trend-delta">Tendance indisponible</span>${link}</p>`;
  return `<p class="op-trend op-trend--${t.key}" data-testid="price-trend" data-trend="${t.key}"><span class="op-trend-level">${icon('op-trend-' + t.key)}${t.level}</span><span class="op-trend-delta"><b class="se-num">${esc(W.signedEuro(t.delta))}</b> (${esc(W.signedPct(t.r))}) les 7&nbsp;derniers&nbsp;jours</span>${link}</p>`;
}

function pickLineView(s, o, l, editable) {
  const i = lineInfo(s, l);
  const done = !!l.picked;
  const finishCls = l.finish !== 'normal' ? ' se-finish--' + l.finish : '';
  const thumb = i.p.image
    ? `<img class="se-card-img op-thumb" src="${esc(i.p.image)}" alt="" width="488" height="680" loading="lazy">`
    : `<span class="sm-ph op-thumb" aria-hidden="true" title="Illustration à venir : ${esc(i.name)}">${esc(initials(i.name))}</span>`;
  return `<li class="op-line${done ? ' op-line--done' : ''}${editable ? '' : ' op-line--readonly'}" data-testid="pick-line" data-line="${esc(l.id)}">
      <label class="op-check"><input type="checkbox" data-testid="pick-checkbox" data-pick="${esc(l.id)}" data-fk="chk-${esc(l.id)}"${done ? ' checked' : ''}${editable ? '' : ' disabled'}><span class="op-box" aria-hidden="true">${icon('check')}</span><span class="se-visually-hidden">${done ? 'Préparée' : 'À préparer'} : ${esc(i.name)}, ${esc(i.ref)}, état ${esc(l.condition)}, langue ${esc(l.language)}, ${esc(i.finish)}, quantité ${l.quantity}</span></label>
      ${thumb}
      <div class="op-info">
        <p class="op-ref"><span class="se-setcode">${esc(i.p.setCode)}</span><b class="se-num">#${esc(i.p.number)}</b></p>
        <div class="op-namerow"><p class="op-name">${esc(i.name)}</p>${i.p.image ? `<button class="op-zoom-btn" type="button" data-zoom="${esc(l.id)}" data-fk="zoom-${esc(l.id)}" data-testid="card-zoom-open" aria-label="Agrandir l’image : ${esc(i.name)}" title="Agrandir l’image">${icon('zoom')}</button>` : ''}</div>
        <div class="op-attrs"><span class="se-cond se-cond--${l.condition.toLowerCase()}">${esc(l.condition)}<span class="se-visually-hidden"> (${esc(W.condName(s, l.condition))})</span></span><span class="se-lang">${esc(l.language)}</span><span class="se-finish${finishCls}">${esc(i.finish)}</span></div>
        ${trendView(s, l)}
      </div>
      <p class="op-qty"><span class="se-visually-hidden">Quantité </span>×<b class="se-num">${l.quantity}</b></p>
      ${editable && !done ? `<button class="op-missing" type="button" data-testid="pick-missing" data-missing="${esc(l.id)}" data-fk="miss-${esc(l.id)}" aria-label="Marquer comme manquante : ${esc(i.name)}, ${esc(i.ref)}">${icon('alert')}<span>Marquer comme manquante</span></button>` : ''}
    </li>`;
}

function legendView() {
  return `<details class="op-legend" data-testid="trend-legend"${ui.legend ? ' open' : ''}>
          <summary class="se-ghost-btn" data-testid="trend-legend-toggle" data-fk="legend">${icon('op-trend-up')}Tendances</summary>
          <div class="op-legend-pop">
            <p class="op-legend-title">Tendance Cardmarket sur 7 jours</p>
            <p class="op-legend-intro">Le prix de tendance Cardmarket du jour est comparé à celui d’il y a 7 jours, pour la même version (le foil a son propre prix). Les deux seuils doivent être atteints.</p>
            <ul class="op-legend-list">
              <li class="op-trend op-trend--strong-up"><span class="op-trend-level">${icon('op-trend-strong-up')}Forte hausse</span><span class="op-legend-rule">+20 % ou plus, et +3 € ou plus</span></li>
              <li class="op-trend op-trend--up"><span class="op-trend-level">${icon('op-trend-up')}Hausse</span><span class="op-legend-rule">+5 % ou plus, et +0,50 € ou plus</span></li>
              <li class="op-trend op-trend--flat"><span class="op-trend-level">${icon('op-trend-flat')}Stable</span><span class="op-legend-rule">Tous les autres cas</span></li>
              <li class="op-trend op-trend--down"><span class="op-trend-level">${icon('op-trend-down')}Baisse</span><span class="op-legend-rule">−5 % ou moins, et −0,50 € ou moins</span></li>
              <li class="op-trend op-trend--strong-down"><span class="op-trend-level">${icon('op-trend-strong-down')}Forte baisse</span><span class="op-legend-rule">−20 % ou moins, et −3 € ou moins</span></li>
            </ul>
            <p class="op-note">Exemple : une carte qui passe de 0,40 € à 0,60 € gagne 50 %, mais seulement 0,20 € : elle reste stable. Sans 7 jours d’historique, la ligne indique « Tendance indisponible ». Prix relevés une fois par jour.</p>
          </div>
        </details>`;
}

function pickView(s, o) {
  const editable = o.status === 'received';
  const t = totals(o);
  const lines = sortLines(s, liveLines(o));
  const todo = lines.filter((l) => !l.picked);
  const done = lines.filter((l) => l.picked);
  const group = (key, title, list) => `<section aria-labelledby="op-${key}-title" data-testid="pick-group-${key}">
    <h3 class="op-group-head" id="op-${key}-title">${title} <span class="se-count" data-count="${key}">${list.length}</span></h3>
    <ul>
    ${list.map((l) => pickLineView(s, o, l, editable)).join('\n    ')}
    </ul>
  </section>`;
  let notice = '';
  if (!editable) {
    const txt = o.status === 'ready' ? 'Commande prête à retirer : la liste ne se modifie plus.' : o.status === 'collected' ? 'Commande retirée : lecture seule.' : 'Commande annulée : lecture seule, les cartes ont été libérées.';
    notice = `<p class="op-banner op-banner--info" data-testid="readonly-notice">${icon('info')}${txt}</p>`;
  } else if (lines.length && !todo.length) {
    notice = `<p class="op-banner op-banner--ok" role="status" data-testid="all-picked-notice">${icon('check')}Toutes les lignes sont préparées. Vous pouvez marquer la commande prête à retirer.</p>`;
  }
  const empty = !lines.length ? `<div class="sm-state" data-testid="pick-empty"><p><b>Aucune carte à préparer.</b> Toutes les lignes ont été marquées manquantes : annulez la commande et prévenez le client.</p></div>` : '';
  return `<section class="se-panel op-pick" aria-labelledby="op-pick-title" data-testid="pick-list">
    <div class="op-pick-head">
      <div class="op-pick-title"><h2 class="se-panel-title" id="op-pick-title">Liste de picking</h2><span class="se-hint">${contentText(t)}</span></div>
      <div class="op-tools">
        <label class="op-sort">Trier par <select class="op-select" data-testid="pick-sort" data-fk="sort">${SORTS.map(([v, l]) => `<option value="${v}"${ui.sort === v ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
        <a class="se-ghost-btn" href="${esc(urlOf(orderQuery(o.number, 'print')))}" data-print data-testid="print-order" data-fk="print">${icon('print')}Imprimer</a>
        ${legendView()}
      </div>
    </div>
  ${notice}${empty}${editable && todo.length ? group('todo', 'À préparer', todo) : ''}${editable ? (done.length ? group('done', 'Préparées', done) : '') : (lines.length ? group('all', 'Lignes', lines) : '')}
  </section>`;
}

function actionsView(s, o) {
  const t = totals(o);
  const lines = liveLines(o);
  const doneN = lines.filter((l) => l.picked).length;
  if (o.status === 'received') {
    const left = lines.length - doneN;
    const pct = lines.length ? (doneN / lines.length) * 100 : 0;
    const hint = !lines.length ? 'Toutes les lignes sont manquantes : annulez la commande.'
      : !left ? 'Le client pourra retirer sa commande et la régler en boutique.'
      : left === 1 ? 'Cochez la ligne restante, puis marquez la commande prête à retirer.'
      : `Cochez les ${left} lignes restantes, puis marquez la commande prête à retirer.`;
    return `<section class="se-panel op-actions" aria-labelledby="op-progress-title" data-testid="order-actions">
      <div class="op-progress" data-testid="order-progress">
        <h2 class="op-aside-title" id="op-progress-title">Avancement</h2>
        <p class="op-count"><b class="se-num" data-progress="${doneN}">${doneN} / ${lines.length}</b><span>${plural(lines.length, 'ligne préparée', 'lignes préparées')}</span></p>
        <div class="op-meter" role="progressbar" aria-label="Lignes préparées" aria-valuemin="0" aria-valuemax="${lines.length}" aria-valuenow="${doneN}" style="--op-done: ${pct.toFixed(2)}%" data-ratio="${pct / 100}"><span></span></div>
      </div>
      <p class="op-hint">${hint}</p>
      <button class="se-btn-primary op-ready" type="button" data-testid="mark-ready" data-act="ready" data-fk="ready"><span>Marquer prête à retirer</span>${icon('check')}</button>
    </section>`;
  }
  const ch = lastChange(o);
  const head = `<h2 class="op-aside-title" id="op-progress-title">${o.status === 'ready' ? 'Au comptoir' : 'Statut'}</h2>`;
  if (o.status === 'ready') {
    return `<section class="se-panel op-actions" aria-labelledby="op-progress-title" data-testid="order-actions">
      <div class="op-progress op-state-line" data-testid="order-progress">${head}<span>Prête depuis le <b>${esc(dayHm(ch.at))}</b> · ${esc(staffName(s, ch.by))}</span></div>
      <p class="op-hint">Encaissez <b class="se-num">${esc(W.euro(t.total))}</b> au comptoir, remettez les ${t.cards} ${plural(t.cards, 'carte', 'cartes')}, puis marquez la commande retirée.</p>
      <button class="se-btn-primary op-ready" type="button" data-testid="mark-collected" data-act="collect" data-fk="collect"><span>Marquer retirée</span>${icon('check')}</button>
    </section>`;
  }
  const sale = s.sales.find((x) => x.orderId === o.id);
  const txt = o.status === 'collected'
    ? `<span>Retirée le <b>${esc(dayHm(ch.at))}</b> · ${esc(staffName(s, ch.by))}</span>${sale ? `<span>Vente enregistrée : <b class="se-num">${esc(W.euro(sale.total))}</b></span>` : ''}`
    : `<span>Annulée le <b>${esc(dayHm(ch.at))}</b> · ${esc(staffName(s, ch.by))}</span><span>Les cartes réservées ont été remises en vente.</span>`;
  return `<section class="se-panel op-actions" aria-labelledby="op-progress-title" data-testid="order-actions">
      <div class="op-progress op-state-line" data-testid="order-progress">${head}${txt}</div>
    </section>`;
}

function historyView(s, o) {
  return `<ol class="op-hist" data-testid="order-history">${o.history.map((h) => `<li><span>${STATUS[h.status].label} <span class="se-muted">· ${esc(dayHm(h.at))}${h.by ? ' · ' + esc(staffName(s, h.by)) : h.status === 'received' ? ' · site' : ''}</span></span></li>`).join('')}</ol>`;
}

function detailsView(s, o) {
  const c = customerOf(s, o);
  const t = totals(o);
  const missing = o.lines.filter((l) => l.missing);
  const pay = o.status === 'collected' ? 'Réglée au retrait' : o.status === 'cancelled' ? 'Aucun paiement' : 'À régler en boutique, au retrait';
  return `<section class="se-panel" aria-labelledby="op-details-title" data-testid="order-details">
      <div class="se-panel-head"><h2 class="se-panel-title" id="op-details-title">Commande et client</h2></div>
      <dl class="op-dl">
        <div><dt>Client</dt><dd class="op-strong" data-testid="customer-name">${esc(fullName(c))}</dd></div>
        <div><dt>E-mail</dt><dd><span data-testid="customer-email">${esc(c.email)}</span>${c.emailVerified ? '' : `<span class="op-unverified" data-testid="email-unverified">${icon('alert')}Email non vérifié</span>`}</dd></div>
        <div><dt>Reçue le</dt><dd>${esc(dateLong(o.createdAt))} · ${esc(age(s, o.createdAt))}</dd></div>
        <div><dt>Contenu</dt><dd data-fk="content">${contentText(t)}</dd></div>
        ${missing.map((l) => { const i = lineInfo(s, l); return `<div data-testid="missing-lines" data-miss-row="${esc(l.id)}"><dt>Manquante</dt><dd>${esc(i.name)} · ${esc(i.ref)} · ${esc(i.finish)} · ×${l.quantity}<span class="se-muted"> · retirée de la commande, stock ajusté</span></dd></div>`; }).join('')}
        <div class="op-total"><dt>Total</dt><dd><span class="se-num" data-testid="order-total" data-total="${t.total}">${esc(W.euro(t.total))}</span>${missing.length ? `<span class="se-muted">au lieu de ${esc(W.euro(t.full))}</span>` : ''}</dd></div>
        <div><dt>Paiement</dt><dd>${pay}</dd></div>
        <div><dt>Historique</dt><dd>${historyView(s, o)}</dd></div>
      </dl>
      ${o.status === 'received' || o.status === 'ready' ? `<div class="op-danger">
        <button class="op-cancel" type="button" data-testid="cancel-order" data-act="cancel" data-fk="cancel">Annuler la commande</button>
        <p class="op-note">Libère les cartes réservées. Vous pourrez annuler l’annulation pendant 10 secondes.</p>
      </div>` : ''}
    </section>`;
}

function headView(s, o) {
  const back = `<a class="op-back" href="${esc(backToListUrl())}" data-back data-testid="back-to-orders" data-fk="back">${icon('back')}Commandes</a>`;
  if (!o) return `<div class="op-head">${back}<div class="op-title-row"><h1 class="op-title" tabindex="-1" data-fk="title">Commande <span class="op-number se-num" data-testid="order-number">${esc(ui.number)}</span></h1></div></div>`;
  const c = customerOf(s, o);
  const t = totals(o);
  return `<div class="op-head">
    ${back}
    <div class="op-title-row">
      <h1 class="op-title" tabindex="-1" data-fk="title">Commande <span class="op-number se-num" data-testid="order-number">${esc(o.number)}</span></h1>
      <span class="op-status op-status--${o.status}" data-testid="order-status" data-status="${o.status}">${STATUS[o.status].label}</span>
    </div>
    <p class="op-sub" data-fk="sub">${esc(fullName(c))} · reçue ${esc(age(s, o.createdAt))} · ${contentText(t)} · ${esc(W.euro(t.total))}</p>
  </div>`;
}

function orderSkeleton() {
  const line = `<div class="op-skel-line" aria-hidden="true"><span class="sm-skel sm-skel--box"></span><span class="sm-ph"></span><span class="op-skel-stack"><span class="sm-skel"></span><span class="sm-skel sm-skel--name"></span><span class="sm-skel sm-skel--badge"></span></span></div>`;
  return `<div class="op-body" aria-busy="true"><section class="se-panel op-pick" aria-label="Chargement de la liste de picking"><div class="op-pick-head"><div class="op-pick-title"><h2 class="se-panel-title">Liste de picking</h2><span class="se-hint">Chargement…</span></div></div>${line.repeat(3)}</section>
    <div class="op-aside"><section class="se-panel op-actions" aria-hidden="true"><div class="op-progress"><span class="sm-skel sm-skel--name"></span><div class="op-meter"><span></span></div></div></section><section class="se-panel" aria-hidden="true"><div class="se-panel-head"><span class="sm-skel sm-skel--name"></span></div>${'<div class="op-skel-line"><span class="sm-skel"></span></div>'.repeat(3)}</section></div></div>`;
}

function orderView(s) {
  const o = findOrder(s, ui.number);
  let body;
  if (ui.error) {
    body = `<section class="se-panel"><div class="sm-state" role="alert" data-testid="order-error"><p><b>La commande n’a pas pu être chargée.</b> Rien n’a été modifié. Réessayez, ou revenez à la liste des commandes.</p><div class="sm-state-actions"><button class="se-ghost-btn" type="button" data-act="retry" data-fk="retry">${icon('refresh')}Réessayer</button></div></div></section>`;
  } else if (ui.loading) {
    body = orderSkeleton();
  } else if (!o) {
    body = `<section class="se-panel"><div class="sm-state" data-testid="order-not-found"><p><b>Aucune commande ${esc(ui.number)}.</b> Vérifiez le numéro (4 caractères, sans 0, O, 1 ni I) ou cherchez par nom de client.</p><div class="sm-state-actions"><a class="se-ghost-btn" href="${esc(location.pathname)}" data-back data-fk="nf-back">Voir les commandes</a></div></div></section>`;
  } else {
    body = `<div class="op-body">
  ${pickView(s, o)}
    <div class="op-aside">
    ${actionsView(s, o)}
    ${detailsView(s, o)}
    </div>
  </div>`;
  }
  return `<div class="op-page">
  ${headView(s, ui.loading || ui.error ? findOrder(s, ui.number) : o)}
  ${body}
  </div>`;
}

/* ------------------------------------------------------------ print view */

const printedAt = () => { const iso = W.nowIso(); return `${fullFmt.format(new Date(iso))}, ${W.hm(iso)}`; };

function printView(s) {
  const o = findOrder(s, ui.number);
  if (!o) return orderView(s);
  const c = customerOf(s, o);
  const t = totals(o);
  const lines = sortLines(s, liveLines(o));
  const sortLabel = (SORTS.find((x) => x[0] === ui.sort) || SORTS[0])[1].toLowerCase();
  return `<div class="op-page">
  <div class="op-printbar">
    <a class="op-back" href="${esc(urlOf(orderQuery(o.number)))}" data-to-order data-testid="back-to-order" data-fk="back-order">${icon('back')}Retour à la commande</a>
    <button class="se-btn-primary op-print-btn" type="button" data-act="print" data-testid="print-trigger" data-fk="print-now"><span>Imprimer</span>${icon('print')}</button>
  </div>
  <article class="op-sheet" aria-labelledby="op-print-title" data-testid="print-sheet">
    <header class="op-sheet-head"><p class="op-sheet-shop">Troc'n'Troll · Liste de préparation</p><p>Imprimée le ${esc(printedAt())} · ${esc(W.currentStaff(s).name)}</p></header>
    <h1 class="op-print-title" id="op-print-title" tabindex="-1" data-fk="title"><span class="op-print-kicker">Commande</span><span class="op-print-number se-num" data-testid="print-order-number">${esc(o.number)}</span></h1>
    <dl class="op-sheet-meta">
      <div><dt>Client</dt><dd>${esc(fullName(c))}${c.emailVerified ? '' : '<span class="op-flag">Email non vérifié</span>'}</dd></div>
      <div><dt>Reçue le</dt><dd>${esc(dateLong(o.createdAt))}</dd></div>
      <div><dt>Contenu</dt><dd>${contentText(t)}</dd></div>
      <div><dt>À régler au retrait</dt><dd class="se-num">${esc(W.euro(t.total))}</dd></div>
    </dl>
    <div class="op-sheet-cols" aria-hidden="true"><span>Pris</span><span>Manq.</span><span>Réf.</span><span>Carte</span><span>État · langue · finition</span><span>Qté</span></div>
    <ol data-testid="print-lines">
      ${lines.map((l) => { const i = lineInfo(s, l); return `<li class="op-sheet-line" data-testid="print-line">
        <span class="op-pbox" aria-hidden="true"></span><span class="op-pbox op-pbox--miss" aria-hidden="true"></span>
        <p class="op-pref"><span>${esc(i.p.setCode)}</span>#${esc(i.p.number)}</p>
        <p class="op-pname">${esc(i.name)}</p>
        <div class="op-pattrs"><span class="se-cond se-cond--${l.condition.toLowerCase()}">${esc(l.condition)}<span class="se-visually-hidden"> (${esc(W.condName(s, l.condition))})</span></span><span class="se-lang">${esc(l.language)}</span><span class="se-finish${l.finish !== 'normal' ? ' se-finish--' + l.finish : ''}">${esc(i.finish)}</span></div>
        <p class="op-pqty"><span class="se-visually-hidden">Quantité </span>×${l.quantity}</p>
      </li>`; }).join('\n      ')}
    </ol>
    <p class="op-sheet-foot">Triée par ${esc(sortLabel)}. Cochez « Pris » au crayon ; une carte introuvable se coche « Manq. » et se signale au comptoir.</p>
  </article>
  </div>`;
}

/* ---------------------------------------------------------------- render */

function render() {
  const s = S();
  const a = document.activeElement;
  const fk = a && app.contains(a) && a.dataset ? a.dataset.fk : null;
  const caret = a && typeof a.selectionStart === 'number' ? [a.selectionStart, a.selectionEnd] : null;
  const sc = $('.sm-scroll', app);
  const top = sc ? sc.scrollTop : 0;
  const before = snapFx();
  document.body.dataset.view = ui.view;
  const o = ui.view !== 'list' ? findOrder(s, ui.number) : null;
  document.title = (ui.view === 'list' ? 'Commandes' : ui.view === 'print' ? `Impression ${ui.number}` : `Commande ${o ? o.number : ui.number}`) + ' — Troc\x27n\x27Troll';
  app.innerHTML = ui.view === 'list' ? listView(s) : ui.view === 'print' ? printView(s) : orderView(s);
  const sc2 = $('.sm-scroll', app);
  if (sc2 && before.viewKey === viewKey()) sc2.scrollTop = top;
  const target = focusAfter || fk;
  focusAfter = null;
  if (target) {
    const el = app.querySelector(`[data-fk="${CSS.escape(target)}"]`) || (target !== 'title' ? app.querySelector('[data-fk="title"]') : null);
    if (el) {
      el.focus({ preventScroll: target === fk });
      if (caret && target === fk && typeof el.selectionStart === 'number') { try { el.setSelectionRange(caret[0], caret[1]); } catch (_) {} }
    }
  }
  writeUrl();
  animateFx(before);
  ui.viewKey = viewKey();
  ui.known = new Set(s.orders.map((x) => x.id));
  ui.burst = false;
}
const viewKey = () => ui.view + '|' + (ui.number || '') + '|' + (ui.loading ? 'l' : '') + (ui.error ? 'e' : '');

/* ---------------------------------------------------------------- motion */

// Only what changed across a render animates (README « Motion »).
function snapFx() {
  const lines = new Map();
  $$('.op-line', app).forEach((li) => lines.set(li.dataset.line, { group: li.closest('section').dataset.testid, grab: FX.grab(li) }));
  return {
    viewKey: ui.viewKey,
    known: ui.known,
    rows: new Map($$('tr.sm-row', app).map((tr) => [tr.dataset.id, tr.dataset.sig])),
    counts: new Map($$('[data-count]', app).map((x) => [x.dataset.count, Number(x.textContent)])),
    count: ($('.sm-result-count', app) || {}).textContent,
    lines,
    progress: ($('[data-progress]', app) || { dataset: {} }).dataset.progress,
    ratio: Number(($('.op-meter[data-ratio]', app) || { dataset: { ratio: NaN } }).dataset.ratio),
    status: ($('[data-status]', app) || { dataset: {} }).dataset.status,
    total: Number(($('[data-total]', app) || { dataset: { total: NaN } }).dataset.total),
    miss: new Set($$('[data-miss-row]', app).map((x) => x.dataset.missRow)),
    banner: ($('.op-banner', app) || { dataset: {} }).dataset.testid,
    legend: FX.grab($('.op-legend[open] .op-legend-pop', app)),
    legendOpen: !!$('.op-legend[open]', app),
  };
}
function animateFx(b) {
  const sameView = b.viewKey === viewKey();
  // The legend closed: its panel leaves as a ghost (also when motion is off: leave() removes it).
  if (b.legend && !ui.legend && sameView) FX.leave(b.legend, '0 -0.25rem');
  // Lines that left the order (« Marquer comme manquante »): they slide out to the right.
  if (sameView) b.lines.forEach((v, id) => { if (!app.querySelector(`.op-line[data-line="${CSS.escape(id)}"]`) && v.grab) FX.leave(v.grab, '1.5rem 0'); });
  if (!SITE.motion()) return;
  if (!sameView) {
    // Another view, or content replacing its skeleton: blocks come in one after the other.
    FX.stagger($$('.sm-head, .sm-filters, .sm-listing-head, tr.sm-row, .op-head, .op-pick-head, .op-line, .op-actions, .op-aside > .se-panel:not(.op-actions), .op-printbar, .op-sheet, .sm-state', app));
    return;
  }
  // List: rows not shown before rise in (tab, search, page, a new order from /cart/);
  // a row whose status or total changed (another tab) is tinted.
  const fresh = $$('tr.sm-row', app).filter((tr) => !b.rows.has(tr.dataset.id));
  if (fresh.length && !ui.burst) FX.stagger(fresh);
  if (b.known) fresh.forEach((tr) => { if (!b.known.has(tr.dataset.id)) FX.flash(tr); });
  $$('tr.sm-row', app).forEach((tr) => { const was = b.rows.get(tr.dataset.id); if (was && was !== tr.dataset.sig) FX.flash(tr); });
  $$('[data-count]', app).forEach((x) => {
    const was = b.counts.get(x.dataset.count);
    const now = Number(x.textContent);
    if (was === undefined) FX.grow(x); else if (was !== now) FX.bump(x, now - was);
  });
  const count = $('.sm-result-count', app);
  if (count && b.count !== undefined && count.textContent !== b.count) FX.fade(count);
  // Preparation: a checked or unchecked line arrives in its new group and its box pops.
  $$('.op-line', app).forEach((li) => {
    const was = b.lines.get(li.dataset.line);
    const group = li.closest('section').dataset.testid;
    if (!was) { FX.enter(li, '0 0.375rem'); return; }
    if (was.group !== group) { FX.enter(li, group === 'pick-group-done' ? '0 -0.5rem' : '0 0.5rem'); FX.pop($('.op-box', li)); }
  });
  const prog = $('[data-progress]', app);
  if (prog && b.progress !== undefined && prog.dataset.progress !== b.progress) FX.bump(prog, Number(prog.dataset.progress) - Number(b.progress));
  const meter = $('.op-meter[data-ratio] span', app);
  const ratio = Number(($('.op-meter[data-ratio]', app) || { dataset: {} }).dataset.ratio);
  if (meter && ratio > 0 && !Number.isNaN(b.ratio) && b.ratio !== ratio) FX.run(meter, [{ scale: `${b.ratio / ratio} 1` }, { scale: '1 1' }], { duration: SITE.tok().slow });
  const st = $('[data-status]', app);
  if (st && b.status && st.dataset.status !== b.status) { FX.grow(st); FX.enter($('.op-actions', app), '0 0.375rem'); }
  const tot = $('[data-total]', app);
  if (tot && !Number.isNaN(b.total) && Number(tot.dataset.total) !== b.total) { FX.bump(tot, Number(tot.dataset.total) - b.total); FX.fade($('.op-sub', app)); }
  $$('[data-miss-row]', app).forEach((x) => { if (!b.miss.has(x.dataset.missRow)) FX.enter(x, '0 -0.25rem'); });
  const banner = $('.op-banner', app);
  if (banner && banner.dataset.testid !== b.banner) FX.enter(banner, '0 -0.375rem');
  if (ui.legend && !b.legendOpen) FX.enter($('.op-legend-pop', app), '0 -0.25rem');
}

/* ------------------------------------------------------- actions, undo */

// Applies an order action and keeps an exact snapshot for « Annuler » /
// Ctrl+Z (4.6): the order, the stock lines it touched (with their place),
// the sale it created. mutate(st, o, at, me) returns the audit details.
function act(o, stockIds, mutate, toastHtml, toastIcon) {
  const s = S();
  const orderSnap = structuredClone(o);
  const stockSnap = stockIds.map((id) => { const i = s.stockLines.findIndex((x) => x.id === id); return [id, i >= 0 ? structuredClone(s.stockLines[i]) : null, i]; });
  const salesBefore = s.sales.map((x) => x.id);
  let audits = [];
  SITE.update((st) => {
    const at = W.nowIso();
    const me = st.session.staffId;
    const ord = st.orders.find((x) => x.id === o.id);
    audits = (mutate(st, ord, at, me) || []).map((detail) => ({ id: W.uid('au'), at, staffId: me, type: detail.type || 'order.status', orderId: ord.id, detail: detail.text || detail }));
    audits.forEach((e) => st.auditLog.push(e));
  });
  const newSales = S().sales.filter((x) => !salesBefore.includes(x.id)).map((x) => x.id);
  ui.undo.push({ orderId: o.id, number: o.number, orderSnap, stockSnap, newSales, toast: toastHtml });
  showToast(toastHtml, true, toastIcon);
}
function undoLast() {
  const u = ui.undo.pop();
  if (!u) { SITE.toast('Rien à annuler sur cette page.'); return; }
  const plain = u.toast.replace(/<[^>]+>/g, '');
  SITE.update((st) => {
    const at = W.nowIso();
    const i = st.orders.findIndex((x) => x.id === u.orderId);
    if (i >= 0) st.orders[i] = structuredClone(u.orderSnap);
    u.stockSnap.forEach(([id, copy, idx]) => {
      const j = st.stockLines.findIndex((x) => x.id === id);
      if (copy) { if (j >= 0) st.stockLines[j] = structuredClone(copy); else st.stockLines.splice(Math.min(Math.max(idx, 0), st.stockLines.length), 0, structuredClone(copy)); }
      else if (j >= 0) st.stockLines.splice(j, 1);
    });
    st.sales = st.sales.filter((x) => !u.newSales.includes(x.id));
    st.auditLog.push({ id: W.uid('au'), at, staffId: st.session.staffId, type: 'order.undo', orderId: u.orderId, detail: `Commande ${u.number} : annule « ${plain} »` });
  });
  showToast(`<b>Modification annulée</b> · ${esc(plain)}`, false);
  announce('Modification annulée');
}

// The toast of missing-line.html: at least 10 s with « Annuler » (4.6).
let toastT;
function showToast(html, canUndo, ic) {
  const t = $('#op-toast');
  t.innerHTML = `${icon(ic || (canUndo ? 'check' : 'undo'))}<p>${html}</p>${canUndo ? `<button class="op-toast-undo" type="button" data-testid="toast-undo">${icon('undo')}Annuler<kbd class="se-kbd">Ctrl Z</kbd></button>` : ''}`;
  t.getAnimations().forEach((a) => a.cancel());
  const wasHidden = t.hidden;
  t.hidden = false;
  if (wasHidden) FX.enter(t, '0 0.75rem', { duration: SITE.tok().slow - 60 }); else FX.pop(t, { duration: SITE.tok().base });
  const b = $('.op-toast-undo', t);
  if (b) b.addEventListener('click', () => { t.hidden = true; undoLast(); });
  clearTimeout(toastT);
  toastT = setTimeout(hideToast, canUndo ? 10000 : 4000);
}
function hideToast() {
  const t = $('#op-toast');
  if (t.hidden) return;
  FX.exit(t, '0 0.75rem', () => { t.hidden = true; t.getAnimations().forEach((a) => a.cancel()); });
}

function togglePick(lineId, on) {
  const o = findOrder(S(), ui.number);
  if (!o || o.status !== 'received') return;
  const l = o.lines.find((x) => x.id === lineId);
  if (!l) return;
  SITE.update((st) => { const x = st.orders.find((y) => y.id === o.id).lines.find((y) => y.id === lineId); x.picked = on; });
  announce(`${on ? 'Préparée' : 'À préparer'} : ${lineInfo(S(), l).name}`);
}

function markMissing(lineId) {
  const s = S();
  const o = findOrder(s, ui.number);
  const l = o && o.lines.find((x) => x.id === lineId);
  if (!l || l.missing || l.picked || o.status !== 'received') return;
  const label = lineLabel(s, l);
  // Focus first (nothing waits): the next line's button, else the title.
  const lines = $$('.op-missing', app);
  const k = lines.findIndex((b) => b.dataset.missing === lineId);
  const next = lines[k + 1] || lines[k - 1];
  focusAfter = next ? next.dataset.fk : 'title';
  act(o, l.stockLineId ? [l.stockLineId] : [], (st, ord, at, me) => {
    const x = ord.lines.find((y) => y.id === lineId);
    x.missing = true; x.picked = false; x.missingAt = at; x.missingBy = me;
    // The copies cannot be found: they leave the stock (held → gone), so
    // the storefront availability does not change. An emptied line leaves
    // the stock table (its history stays in the audit log).
    const sl = st.stockLines.find((y) => y.id === x.stockLineId);
    if (sl) {
      sl.quantity = Math.max(0, sl.quantity - x.quantity);
      if (!sl.quantity) st.stockLines = st.stockLines.filter((y) => y !== sl);
    }
    return [{ type: 'order.line', text: `Commande ${ord.number} : ${label} ×${x.quantity} manquante, retirée de la commande, stock −${x.quantity}` }];
  }, `<b>Manquante :</b> ${esc(label)} retirée de la commande. Stock ajusté.`, 'alert');
  announce(`Manquante : ${label} retirée de la commande`);
}

function markReady() {
  const o = findOrder(S(), ui.number);
  if (!o || o.status !== 'received') return;
  const left = liveLines(o).filter((l) => !l.picked).length;
  focusAfter = 'title';
  act(o, [], (st, ord, at, me) => {
    ord.status = 'ready';
    ord.history.push({ status: 'ready', at, by: me });
    return [`Commande ${ord.number} : prête à retirer${left ? ` (${left} ${plural(left, 'ligne non cochée', 'lignes non cochées')})` : ''}`];
  }, `Commande <b>${esc(o.number)}</b> prête à retirer.${left ? ` ${left} ${plural(left, 'ligne n’était pas cochée', 'lignes n’étaient pas cochées')}.` : ''}`);
  announce(`Commande ${o.number} prête à retirer`);
}

function markCollected() {
  const s = S();
  const o = findOrder(s, ui.number);
  if (!o || o.status !== 'ready') return;
  const t = totals(o);
  const ids = [...new Set(liveLines(o).map((l) => l.stockLineId).filter(Boolean))];
  focusAfter = 'title';
  act(o, ids, (st, ord, at, me) => {
    ord.status = 'collected';
    ord.history.push({ status: 'collected', at, by: me });
    // The held copies leave the shop: the stock lines lose them (an
    // emptied line leaves the stock table). One sale per collected order.
    liveLines(ord).forEach((l) => {
      const sl = st.stockLines.find((y) => y.id === l.stockLineId);
      if (!sl) return;
      sl.quantity = Math.max(0, sl.quantity - l.quantity);
      if (!sl.quantity) st.stockLines = st.stockLines.filter((y) => y !== sl);
    });
    st.sales.push({ id: W.uid('sa'), orderId: ord.id, at, total: t.total, staffId: me });
    return [`Commande ${ord.number} : retirée, vente ${W.euro(t.total)}`];
  }, `Commande <b>${esc(o.number)}</b> retirée · vente de <b>${esc(W.euro(t.total))}</b> enregistrée.`);
  announce(`Commande ${o.number} retirée`);
}

function cancelOrder() {
  const o = findOrder(S(), ui.number);
  if (!o || (o.status !== 'received' && o.status !== 'ready')) return;
  const t = totals(o);
  focusAfter = 'title';
  act(o, [], (st, ord, at, me) => {
    ord.status = 'cancelled';
    ord.history.push({ status: 'cancelled', at, by: me });
    return [`Commande ${ord.number} : annulée, ${t.cards} ${plural(t.cards, 'carte libérée', 'cartes libérées')}`];
  }, `Commande <b>${esc(o.number)}</b> annulée · ${t.cards} ${plural(t.cards, 'carte remise', 'cartes remises')} en vente.`);
  announce(`Commande ${o.number} annulée`);
}

/* ------------------------------------------------------------ card zoom */

// card-zoom.html, driven by script (the mockup uses :target): the cross,
// the backdrop or Escape close it; focus goes back to the trigger.
function openZoom(lineId) {
  const s = S();
  const o = findOrder(s, ui.number);
  const l = o && o.lines.find((x) => x.id === lineId);
  if (!l) return;
  const i = lineInfo(s, l);
  if (!i.p.image) return;
  ui.zoom = { lineId, fk: 'zoom-' + lineId };
  const layer = $('#op-zoom-layer');
  layer.innerHTML = `<div class="op-zoom op-zoom--open" role="dialog" aria-modal="true" aria-label="Image de la carte : ${esc(i.name)}" data-testid="card-zoom">
      <button class="op-zoom-backdrop" type="button" aria-label="Fermer l’agrandissement" data-testid="card-zoom-backdrop" tabindex="-1" data-zoom-close></button>
      <figure class="op-zoom-card"><img class="se-card-img" src="${esc(i.p.image)}" alt="${esc(i.name)}, ${esc(i.ref)}" width="488" height="680"><figcaption>${esc(i.name)}, ${esc(i.ref)}</figcaption></figure>
      <button class="op-zoom-close" type="button" data-testid="card-zoom-close" aria-label="Fermer l’agrandissement" title="Fermer" data-zoom-close>${icon('x')}</button>
    </div>`;
  document.body.classList.add('op-zoom-on');
  $('.op-zoom-close', layer).focus();
  FX.run($('.op-zoom-backdrop', layer), [{ opacity: 0 }, { opacity: 1 }]);
  FX.run($('.op-zoom-card', layer), [{ opacity: 0, scale: '0.94' }, { opacity: 1, scale: '1' }], { duration: SITE.tok().slow - 60 });
  FX.run($('.op-zoom-close', layer), [{ opacity: 0 }, { opacity: 1 }]);
}
function closeZoom(refocus) {
  if (!ui.zoom) return;
  const fk = ui.zoom.fk;
  ui.zoom = null;
  document.body.classList.remove('op-zoom-on');
  const layer = $('#op-zoom-layer');
  const z = $('.op-zoom', layer);
  if (refocus !== false) { const b = app.querySelector(`[data-fk="${CSS.escape(fk)}"]`); if (b) b.focus(); }
  if (!z) return;
  z.inert = true;
  if (!SITE.motion()) { layer.innerHTML = ''; return; }
  const T = SITE.tok();
  FX.run($('.op-zoom-card', z), [{ opacity: 1, scale: '1' }, { opacity: 0, scale: '0.96' }], { duration: T.base - 20, easing: T.easeIn, fill: 'forwards' });
  FX.run($('.op-zoom-close', z), [{ opacity: 1 }, { opacity: 0 }], { duration: T.base - 20, easing: T.easeIn, fill: 'forwards' });
  FX.exit($('.op-zoom-backdrop', z), '0 0', () => { if (z.isConnected) z.remove(); });
}
$('#op-zoom-layer').addEventListener('click', (e) => { if (e.target.closest('[data-zoom-close]')) closeZoom(); });

/* -------------------------------------------------------------- legend */

function setLegend(on, refocus) {
  if (ui.legend === on) return;
  ui.legend = on;
  if (refocus !== false) focusAfter = 'legend';
  render();
}
// A click outside the legend closes it (prototype addition), focus stays where the click went.
document.addEventListener('pointerdown', (e) => { if (ui.legend && !e.target.closest('.op-legend')) setLegend(false, false); });

/* -------------------------------------------------------------- events */

app.addEventListener('click', (e) => {
  const t = e.target;
  // Legend (native <details> driven by the page so it can animate its close).
  const sum = t.closest('.op-legend > summary');
  if (sum) { e.preventDefault(); setLegend(!ui.legend); return; }
  const zoom = t.closest('[data-zoom]');
  if (zoom) { e.preventDefault(); openZoom(zoom.dataset.zoom); return; }
  const miss = t.closest('[data-missing]');
  if (miss) { e.preventDefault(); markMissing(miss.dataset.missing); return; }
  const tab = t.closest('[data-tab]');
  if (tab) { ui.tab = tab.dataset.tab; ui.page = 1; load(tab.classList.contains('ol-tab') ? 'tab-' + ui.tab : 'q'); return; }
  // Navigation in place (pushState): links keep their href for a new tab.
  const nav = t.closest('[data-open], [data-back], [data-print], [data-to-order]');
  if (nav && !(e.ctrlKey || e.metaKey || e.shiftKey || e.button === 1)) {
    e.preventDefault();
    const back = nav.hasAttribute('data-back');
    const from = ui.number;
    go(nav.getAttribute('href'), back ? 'open-' + from : 'title');
    return;
  }
  // A click anywhere on a row opens the order (8.11).
  const row = t.closest('tr.sm-row[data-number]');
  if (row && !t.closest('a, button, input')) { go(urlOf(orderQuery(row.dataset.number)), 'title'); return; }
  const b = t.closest('[data-act]');
  if (!b || b.disabled) return;
  switch (b.dataset.act) {
    case 'retry': load(ui.view === 'list' ? 'count' : 'title'); return;
    case 'clear-q': ui.q = ''; ui.page = 1; load('q'); return;
    case 'prev': case 'next': ui.page += b.dataset.act === 'next' ? 1 : -1; load('count'); { const sc = $('.sm-scroll', app); if (sc) sc.scrollTop = 0; } return;
    case 'ready': markReady(); return;
    case 'collect': markCollected(); return;
    case 'cancel': cancelOrder(); return;
    // Faked: the browser print dialog prints the sheet (@media print of print.html).
    case 'print': window.print(); return;
    default:
  }
});
app.addEventListener('change', (e) => {
  const t = e.target;
  if (t.dataset.pick) { togglePick(t.dataset.pick, t.checked); return; }
  if (t.dataset.fk === 'sort') {
    ui.sort = t.value;
    history.replaceState(null, '', urlOf(orderQuery(ui.number, ui.view)));
    render();
  }
});
app.addEventListener('input', (e) => {
  if (e.target.id !== 'ol-q') return;
  const now = Date.now();
  ui.burst = now - ui.lastKey < 160;   // keys less than 160 ms apart
  ui.lastKey = now;
  ui.q = e.target.value; ui.page = 1; render();
});

const inField = (el) => el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) && el.type !== 'checkbox';
document.addEventListener('keydown', (e) => {
  if (ui.zoom) {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeZoom(); return; }
    // The zoom is modal: Tab stays on its close button.
    if (e.key === 'Tab') { e.preventDefault(); $('#op-zoom-layer .op-zoom-close').focus(); return; }
  }
  if (e.key === 'Escape' && ui.legend) { setLegend(false); return; }
  if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z' && !inField(e.target)) { e.preventDefault(); $('#op-toast').hidden = true; undoLast(); }
});

// Faked: the shortcuts panel is not built; « Raccourcis » lists the page keys.
SITE.on('help', () => SITE.toast('Raccourcis : Ctrl Z annuler la dernière action · Échap fermer l’agrandissement ou la légende · Ctrl K palette (à venir). Une ligne se coche d’un clic n’importe où.'));

/* ----------------------------------------------------------- page mocks */

SITE.addMock('Simuler un chargement lent (bascule)', () => { ui.slow = !ui.slow; SITE.toast(ui.slow ? 'Chargement lent activé : squelettes pendant 0,7 s à chaque onglet, recherche, page ou commande ouverte.' : 'Chargement lent désactivé.'); });
SITE.addMock('Simuler une erreur au prochain chargement', () => { ui.failNext = true; SITE.toast('Le prochain chargement (onglet, page, commande ouverte) échouera une fois.'); });
// Faked: a customer confirms a reservation elsewhere (the real path is
// /cart/ in another tab). Takes 1 to 3 lines with available copies.
SITE.addMock('Simuler une nouvelle commande client', () => {
  const s = S();
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let number;
  do { number = Array.from({ length: 4 }, () => A[Math.floor(Math.random() * A.length)]).join(''); } while (s.orders.some((o) => o.number === number));
  const pool = s.stockLines.filter((sl) => W.available(s, sl) > 0).sort(() => Math.random() - 0.5).slice(0, 1 + Math.floor(Math.random() * 3));
  if (!pool.length) { SITE.toast('Aucun exemplaire disponible pour une nouvelle commande.'); return; }
  const cust = s.customers[Math.floor(Math.random() * s.customers.length)];
  const id = W.uid('o');
  SITE.update((st) => {
    const at = W.nowIso();
    st.orders.push({ id, number, customerId: cust.id, createdAt: at, status: 'received', history: [{ status: 'received', at }], lines: pool.map((sl, i) => ({ id: id + '-l' + (i + 1), stockLineId: sl.id, printingId: sl.printingId, finish: sl.finish, condition: sl.condition, language: sl.language, quantity: 1, unitPrice: W.linePrice(st, sl), picked: false, missing: false })) });
  });
  SITE.toast(`Nouvelle commande ${number} de ${fullName(cust)}`);
});

readUrl();
load(null);
SITE.subscribe(() => {
  // Undo steps of an order changed or removed elsewhere stay; a reset drops them.
  if (!S().orders.length) ui.undo = [];
  render();
});

})();
