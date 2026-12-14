/* Back-office dashboard (/admin/, .project/ux.md 8.18).
   Source: specs/mockup/tnt/dashboard/consolidated/ (markup copied from
   default.html; the other states only change what the world says). Every
   block is computed from the world (SITE.state()):
   - « À faire »: orders `received` (to prepare), orders `ready` for 7 days
     or more (to follow up), strong rises of the ranking, the open entry
     session of the signed-in member;
   - trends: price snapshots of the printings and finishes in stock (4.12,
     W.trend), grouped per printing and finish;
   - revenue: sales (one per collected order), against the shop's opening
     hours (shop.openingHours), reservations from the orders;
   - orders to follow up: `ready` orders by their « prête » timestamp;
   - shortcuts: stock lines, orders, pricing rules, audit log.
   Faked: the loading round trip (timer), the « Premiers jours » view
   (« Proto »), clipboard fallback. See the site README. */
(function () {
'use strict';

const SITE = window.SITE;
const W = SITE.world;
const FX = SITE.fx;
const { $, $$, esc, icon, link } = SITE;
const S = () => SITE.state();
const app = $('#app');

const ui = {
  period: 'week',          // revenue tab: day | week | month (URL ?period=)
  trend: 'up',             // ranking tab: up | down (URL ?trend=falls)
  loading: true,
  hold: false,             // « Proto »: stay on the loading state
  slow: false,             // « Proto »: 1,6 s loading
  firstDays: 0,            // « Proto »: 0 = off, else the snapshots stored (1–7)
  legend: false,
  modal: null,             // { opener: data-fk of the button }
  zoom: null,              // { key, fk }
  openCol: null,           // revenue column opened by a tap
  undo: [],
};
const FIRST_DAYS = [0, 4, 7, 1];
try { ui.firstDays = Number(sessionStorage.getItem('tnt-db-first-days')) || 0; } catch (_) {}

/* ------------------------------------------------------------- helpers */

const pad = (n) => String(n).padStart(2, '0');
const plural = (n, one, many) => (n > 1 ? many : one);
const round2 = (n) => Math.round(n * 100) / 100;
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const stampOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}.${String(d.getMilliseconds()).padStart(3, '0')}`;
const dayIso = (d) => stampOf(d).slice(0, 10);
const atDay = (iso, h) => { const d = new Date(iso + 'T00:00:00'); d.setMinutes(Math.round((h || 0) * 60)); return d; };
const addDaysD = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const hoursOf = (d) => d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600;
// « 15 h », « 15 h 23 »
const hLabel = (h) => { const H = Math.floor(h + 1e-9); const m = Math.round((h - H) * 60); return m ? `${H} h ${pad(m)}` : `${H} h`; };
const hhmm = (iso) => iso.slice(11, 16);
const WD = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
const WD_SHORT = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const MON = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const dnum = (d) => (d.getDate() === 1 ? '1er' : String(d.getDate()));
// « mardi 8 déc. » (lower case) / « Mardi 8 déc. »
const dayName = (d) => `${WD[d.getDay()]} ${dnum(d)} ${MON[d.getMonth()]}`;
const DayName = (d) => cap(dayName(d));
const euro = W.euro;
const total = (o) => round2(o.lines.reduce((n, l) => n + (l.missing ? 0 : l.quantity * l.unitPrice), 0));
const cards = (o) => o.lines.reduce((n, l) => n + (l.missing ? 0 : l.quantity), 0);
const custOf = (s, o) => s.customers.find((c) => c.id === o.customerId) || { firstName: 'Client', lastName: '', email: '', emailVerified: true };
const statusAt = (o, st) => { const h = o.history.filter((x) => x.status === st).pop(); return h ? h.at : null; };

// The world's clock: the fake today at the real time of day, never before
// the last order or sale of the world (so the seed's pick-ups of today are
// always in the past).
function nowOf(s) {
  const real = s.world.today + stampOf(new Date()).slice(10);
  let max = real;
  s.sales.forEach((x) => { if (x.at > max) max = x.at; });
  s.orders.forEach((o) => o.history.forEach((h) => { if (h.at > max) max = h.at; }));
  return new Date(max);
}
const hoursFor = (s, d) => (s.shop.openingHours || [])[d.getDay()] || null;

// « Premiers jours » (« Proto »): the shop opened N days ago. Only the
// last N snapshots exist, the seed's past sales are hidden (the revenue
// only counts pick-ups made in the prototype) and no order is ready for 7
// days or more yet.
const openingDay = (s) => (ui.firstDays ? dayIso(addDaysD(new Date(s.world.today + 'T12:00:00'), -(ui.firstDays - 1))) : null);
const isSeedSale = (x) => /^sa-(h?\d+)$/.test(x.id);
const salesOf = (s) => (ui.firstDays ? s.sales.filter((x) => !isSeedSale(x)) : s.sales);

/* ---------------------------------------------------------- trends 4.12 */

const CM_LANG = { EN: 1, FR: 2, DE: 3, ES: 4, IT: 5, ZHS: 6, JA: 7, PT: 8, RU: 9, KO: 10, ZHT: 11 };
const slug = (t) => String(t).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/['’,]/g, '').replace(/\s*\/\/\s*/g, ' ').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '');
// Cardmarket product page filtered on the finish, and on the language when
// every copy in stock has the same one (open point of 8.18: several
// languages → finish only).
function cardmarketUrl(s, r) {
  const set = (W.setOf(s, r.p.setCode) || { name: r.p.setCode }).name;
  const q = new URLSearchParams();
  if (r.langs.length === 1 && CM_LANG[r.langs[0]]) q.set('language', CM_LANG[r.langs[0]]);
  if (r.finish === 'foil') q.set('isFoil', 'Y');
  const qs = q.toString();
  return `https://www.cardmarket.com/fr/Magic/Products/Singles/${slug(set)}/${slug(r.name)}${qs ? '?' + qs : ''}`;
}

// One ranking line per printing and finish in stock (available or
// reserved copies > 0), with its trend; Stable and no P7 left out.
function movers(s) {
  const groups = new Map();
  s.stockLines.forEach((sl) => {
    if (sl.quantity <= 0) return;
    const k = sl.printingId + '|' + sl.finish;
    if (!groups.has(k)) groups.set(k, { key: k, printingId: sl.printingId, finish: sl.finish, qty: 0, langs: [], held: [] });
    const g = groups.get(k);
    g.qty += sl.quantity;
    if (!g.langs.includes(sl.language)) g.langs.push(sl.language);
    W.heldBy(s, sl.id).forEach((h) => {
      const x = g.held.find((y) => y.number === h.number);
      if (x) x.quantity += h.quantity; else g.held.push({ ...h });
    });
  });
  const out = { up: [], down: [] };
  if (ui.firstDays) return out;
  groups.forEach((g) => {
    const t = W.trend(s, g.printingId, g.finish);
    if (!t.available || t.key === 'flat') return;
    const p = W.printing(s, g.printingId);
    const c = W.card(s, p.cardId);
    const r = Object.assign(g, { t, p, c, name: c.names.en });
    (t.delta > 0 ? out.up : out.down).push(r);
  });
  out.up.sort((a, b) => b.t.delta - a.t.delta);
  out.down.sort((a, b) => a.t.delta - b.t.delta);
  return out;
}
const snapshotsStored = () => ui.firstDays || 8;

/* ------------------------------------------------------- smooth curves */

// Monotone cubic through the points (same as d3 curveMonotoneX): passes
// through every point and never overshoots between two of them.
function monotone(pts) {
  const P = pts.filter((p, i) => i === 0 || p[0] > pts[i - 1][0] + 1e-6);
  const f = (n) => n.toFixed(1);
  if (!P.length) return '';
  if (P.length === 1) return `M${f(P[0][0])} ${f(P[0][1])}`;
  const n = P.length, h = [], sl = [], t = [];
  for (let i = 0; i < n - 1; i++) { h[i] = P[i + 1][0] - P[i][0]; sl[i] = (P[i + 1][1] - P[i][1]) / h[i]; }
  for (let i = 1; i < n - 1; i++) {
    const s0 = sl[i - 1], s1 = sl[i];
    if (s0 * s1 <= 0) { t[i] = 0; continue; }
    const p = (s0 * h[i] + s1 * h[i - 1]) / (h[i - 1] + h[i]);
    t[i] = (Math.sign(s0) + Math.sign(s1)) * Math.min(Math.abs(s0), Math.abs(s1), 0.5 * Math.abs(p));
  }
  t[0] = n > 2 ? (3 * sl[0] - t[1]) / 2 : sl[0];
  t[n - 1] = n > 2 ? (3 * sl[n - 2] - t[n - 2]) / 2 : sl[n - 2];
  if (n > 2) { if (Math.sign(t[0]) !== Math.sign(sl[0])) t[0] = 0; if (Math.sign(t[n - 1]) !== Math.sign(sl[n - 2])) t[n - 1] = 0; }
  let d = `M${f(P[0][0])} ${f(P[0][1])}`;
  for (let i = 0; i < n - 1; i++) {
    const [x0, y0] = P[i], [x1, y1] = P[i + 1], k = h[i] / 3;
    d += `C${f(x0 + k)} ${f(y0 + t[i] * k)} ${f(x1 - k)} ${f(y1 - t[i + 1] * k)} ${f(x1)} ${f(y1)}`;
  }
  return d;
}

/* ------------------------------------------------------------ revenue */

// Cumulative collected between two instants (stamps compared as strings).
function cum(list, from, to) {
  const a = stampOf(from), b = stampOf(to);
  let v = 0, n = 0;
  list.forEach((x) => { if (x.at >= a && x.at <= b) { v += x.total; n++; } });
  return { v: round2(v), n };
}
function lastOpenDay(s, d) {
  let x = addDaysD(d, -1);
  for (let i = 0; i < 14 && !hoursFor(s, x); i++) x = addDaysD(x, -1);
  return x;
}
// Builds the chart model of a period: columns, current points (stopped at
// now), previous points (whole axis), comparison at the same point.
function revenue(s, period) {
  const now = nowOf(s);
  const today = new Date(dayIso(now) + 'T00:00:00');
  const list = salesOf(s);
  const m = { period, now, cols: [], cur: [], prev: [] };
  if (period === 'day') {
    const hrs = hoursFor(s, today) || [10, 19];
    const [o, c] = hrs;
    const prevDay = lastOpenDay(s, today);
    const nh = Math.min(Math.max(hoursOf(now), o), c);
    m.start = atDay(dayIso(today), 0);
    m.prevStart = atDay(dayIso(prevDay), 0);
    m.prevDay = prevDay;
    m.nowX = (nh - o) / (c - o);
    m.span = [o, c];
    for (let h = o; h < c; h++) {
      const end = atDay(dayIso(today), h + 1);
      const pend = atDay(dayIso(prevDay), h + 1);
      const col = { i: h - o, label: `${h} h – ${h + 1} h`, x: (h - o) / (c - o), w: 1 / (c - o), endX: (h + 1 - o) / (c - o), prev: cum(list, m.prevStart, pend) };
      if (h + 1 <= nh + 1e-9) { col.cur = cum(list, m.start, end); col.dx = 1; col.state = 'past'; }
      else if (h < nh) { col.cur = cum(list, m.start, now); col.dx = nh - h; col.state = 'now'; }
      else col.state = 'future';
      m.cols.push(col);
    }
    m.cur.push([0, cum(list, m.start, atDay(dayIso(today), o)).v]);
    m.cols.forEach((col) => { if (col.state === 'past') m.cur.push([col.endX, col.cur.v]); });
    if (nh > o && !m.cols.some((col) => col.state === 'past' && Math.abs(col.endX - m.nowX) < 1e-6)) m.cur.push([m.nowX, cum(list, m.start, now).v]);
    m.prev.push([0, cum(list, m.prevStart, atDay(dayIso(prevDay), o)).v]);
    m.cols.forEach((col) => m.prev.push([col.endX, col.prev.v]));
    m.curTotal = cum(list, m.start, now);
    m.prevAt = cum(list, m.prevStart, atDay(dayIso(prevDay), hoursOf(now)));
    m.nowLabel = 'Maintenant · ' + hLabel(Math.min(hoursOf(now), 24));
  } else {
    let start, n, prevStart, prevN;
    if (period === 'week') {
      start = addDaysD(today, -((today.getDay() + 6) % 7));
      n = 7; prevStart = addDaysD(start, -7); prevN = 7;
    } else {
      start = new Date(today.getFullYear(), today.getMonth(), 1);
      n = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
      prevStart = new Date(today.getFullYear(), today.getMonth() - 1, 1);
      prevN = new Date(today.getFullYear(), today.getMonth(), 0).getDate();
    }
    m.start = start; m.prevStart = prevStart; m.prevN = prevN;
    const ti = Math.round((today - start) / 86400000);
    const hrs = hoursFor(s, today);
    const frac = hrs ? Math.min(Math.max((hoursOf(now) - hrs[0]) / (hrs[1] - hrs[0]), 0), 1) : 0.5;
    m.nowX = (ti + frac) / n;
    for (let i = 0; i < n; i++) {
      const d = addDaysD(start, i);
      const pd = i < prevN ? addDaysD(prevStart, i) : null;
      const col = { i, d, pd, x: i / n, w: 1 / n, cx: (i + 0.5) / n, closed: !hoursFor(s, d) };
      if (pd) { col.prev = cum(list, prevStart, addDaysD(pd, 1)); col.prevDay = cum(list, pd, addDaysD(pd, 1)); }
      if (i < ti) { col.cur = cum(list, start, addDaysD(d, 1)); col.state = 'past'; col.dx = 0.5; }
      else if (i === ti) { col.cur = cum(list, start, now); col.state = 'now'; col.dx = frac; }
      else col.state = 'future';
      m.cols.push(col);
    }
    m.cur.push([0, 0]);
    m.cols.forEach((col) => { if (col.state === 'past') m.cur.push([col.cx, col.cur.v]); });
    m.cur.push([m.nowX, cum(list, start, now).v]);
    m.prev.push([0, 0]);
    m.cols.forEach((col) => { if (col.prev) m.prev.push([col.cx, col.prev.v]); });
    if (prevN >= n) m.prev.push([1, m.prev[m.prev.length - 1][1]]);
    m.curTotal = cum(list, start, now);
    // Same point of the previous period: same weekday / date and hour.
    const same = addDaysD(prevStart, Math.min(ti, prevN - 1));
    const sameAt = ti < prevN ? new Date(same.getFullYear(), same.getMonth(), same.getDate(), now.getHours(), now.getMinutes(), now.getSeconds()) : addDaysD(prevStart, prevN);
    m.sameAt = sameAt; m.sameWhole = ti >= prevN;
    m.prevAt = cum(list, prevStart, sameAt);
    m.nowLabel = period === 'week' ? `${cap(WD[now.getDay()])} ${hLabel(hoursOf(now))}` : `${cap(WD[now.getDay()])} ${dnum(now)} · ${hLabel(hoursOf(now))}`;
  }
  // y axis: a round top with 4 or 5 steps (250 €, 1 000 €, 4 000 €…).
  const max = Math.max(m.curTotal.v, ...m.prev.map((p) => p[1]), ...m.cur.map((p) => p[1]));
  const STEPS = [10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 2500, 5000, 10000, 20000, 25000, 50000];
  // Empty period: 0 to 250 € (first-days.html).
  const step = max > 0 ? (STEPS.find((x) => Math.ceil(max / x) <= 5) || 50000) : 50;
  m.top = max > 0 ? Math.max(4, Math.ceil(max / step)) * step : 250;
  m.step = step;
  const y = (v) => 100 - (v / m.top) * 100;
  m.y = y;
  // Reserved over the period (reservations placed minus those cancelled
  // since), pending pick-up (every received or ready order now), average.
  const from = stampOf(m.start), to = stampOf(now);
  const open = openingDay(s);
  const reserved = s.orders.filter((o) => o.createdAt >= from && o.createdAt <= to && o.status !== 'cancelled' && (!open || o.createdAt >= open));
  m.reserved = { v: round2(reserved.reduce((n, o) => n + total(o), 0)), n: reserved.length };
  const pending = s.orders.filter((o) => o.status === 'received' || o.status === 'ready');
  m.pending = { v: round2(pending.reduce((n, o) => n + total(o), 0)), n: pending.length };
  return m;
}

/* ------------------------------------------------------------- blocks */

const fk = (k) => ` data-fk="${esc(k)}"`;

function todoItem(kind, href, ic, count, label, meta, action, extra) {
  return `<li class="db-todo-item db-todo-item--${kind}" data-testid="todo-item" data-todo="${extra || kind}"><a class="db-todo-link" href="${esc(href)}"${fk('todo-' + (extra || kind))}>${icon(ic, 'db-todo-icon')}<span class="db-todo-text">${count != null ? `<b class="db-todo-count se-num" data-count="${count}">${count}</b> ` : ''}<span class="db-todo-label">${label}</span><span class="db-todo-meta">${meta}</span></span><span class="db-todo-action"><span class="db-todo-action-label">${action}</span>${icon('arrow-right')}</span></a></li>`;
}

function ageText(now, iso) {
  const ms = now - new Date(iso);
  const d = Math.round((new Date(dayIso(now) + 'T12:00:00') - new Date(iso.slice(0, 10) + 'T12:00:00')) / 86400000);
  if (d >= 1) return `il y a ${d} j`;
  const h = Math.floor(ms / 3600000);
  return h >= 1 ? `il y a ${h} h` : `il y a ${Math.max(1, Math.floor(ms / 60000))} min`;
}

function overdueOf(s) {
  const open = openingDay(s);
  return s.orders.filter((o) => o.status === 'ready').map((o) => ({ o, at: statusAt(o, 'ready') || o.createdAt }))
    .filter((x) => W.daysAgo(s, x.at) >= 7 && (!open || x.at.slice(0, 10) >= open))
    .sort((a, b) => a.at.localeCompare(b.at))
    .map((x) => Object.assign(x, { days: W.daysAgo(s, x.at), cancel: W.daysAgo(s, x.at) >= 14 }));
}
const openSession = (s) => s.entrySessions.find((x) => !x.endedAt && x.staffId === s.session.staffId) || null;
const sessionCards = (se) => se.lines.reduce((n, l) => n + (l.kind === 'add' && l.status === 'ok' ? l.quantity : 0), 0);

function renderTodo(s, mv, now) {
  const toPrep = s.orders.filter((o) => o.status === 'received').sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const od = overdueOf(s);
  const strong = mv.up.filter((r) => r.t.key === 'strong-up').length;
  const se = openSession(s);
  const items = [];
  const n = toPrep.length;
  items.push(n
    ? todoItem('orders', link('/admin/orders/', { order: toPrep[0].number }), 'receipt', n, plural(n, 'commande à préparer', 'commandes à préparer'), n > 1 ? `la plus ancienne ${ageText(now, toPrep[0].createdAt)}` : `reçue ${ageText(now, toPrep[0].createdAt)}`, n > 1 ? 'Préparer la plus ancienne' : 'Préparer')
    : todoItem('none', link('/admin/orders/'), 'receipt', 0, 'commande à préparer', 'rien à préparer pour l’instant', 'Voir les commandes', 'orders'));
  const nc = od.filter((x) => x.cancel).length;
  items.push(od.length
    ? todoItem('overdue', '#relance', 'clock', od.length, plural(od.length, 'commande à relancer', 'commandes à relancer'), nc ? `dont ${nc} à annuler` : 'prêtes depuis 7 jours ou plus', 'Voir les commandes')
    : todoItem('none', '#relance', 'clock', 0, 'commande à relancer', 'rien à relancer pour l’instant', 'Voir', 'overdue'));
  if (ui.firstDays) {
    const left = 8 - ui.firstDays;
    items.push(todoItem('none', '#hausses', 'op-trend-strong-up', null, `Tendances ${left > 1 ? `dans ${left} jours` : 'demain'}`, `${ui.firstDays} ${plural(ui.firstDays, 'relevé', 'relevés')} de prix sur 8`, 'Pourquoi', 'trend'));
  } else {
    items.push(strong
      ? todoItem('trend', '#hausses', 'op-trend-strong-up', strong, `${plural(strong, 'carte', 'cartes')} en forte hausse dans votre stock`, 'sur les 7 derniers jours', 'Voir les hausses')
      : todoItem('none', '#hausses', 'op-trend-strong-up', 0, 'carte en forte hausse dans votre stock', 'sur les 7 derniers jours', 'Voir les tendances', 'trend'));
  }
  items.push(se
    ? todoItem('session', link('/admin/stock-entry/'), 'box', null, 'Session de saisie en cours', `${sessionCards(se)} ${plural(sessionCards(se), 'carte', 'cartes')}`, 'Reprendre')
    : todoItem('session', link('/admin/stock-entry/'), 'box', null, 'Aucune session de saisie en cours', 'prête pour un nouvel arrivage', 'Commencer une saisie'));
  return `<section class="db-todo-wrap" aria-labelledby="db-todo-title">
      <h2 class="db-h2" id="db-todo-title">À faire</h2>
      <ul class="db-todo" data-testid="todo-strip">
      ${items.join('\n      ')}
      </ul>
    </section>`;
}

const TREND_ICON = { 'strong-up': 'op-trend-strong-up', up: 'op-trend-up', flat: 'op-trend-flat', down: 'op-trend-down', 'strong-down': 'op-trend-strong-down' };

function legendHtml() {
  return `<details class="op-legend" data-testid="trend-legend"${ui.legend ? ' open' : ''}>
          <summary class="se-ghost-btn" data-testid="trend-legend-toggle"${fk('legend')}>${icon('help')}Tendances</summary>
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
            <p class="op-note">Exemple : une carte qui passe de 0,40 € à 0,60 € gagne 50 %, mais seulement 0,20 € : elle reste stable. Sans 7 jours d’historique, la carte n’apparaît pas dans le classement. Prix relevés une fois par jour.</p>
          </div>
        </details>`;
}

function rangeLabel(series) {
  const a = new Date(series[0].date + 'T12:00:00'), b = new Date(series[series.length - 1].date + 'T12:00:00');
  return a.getMonth() === b.getMonth() ? `du ${dnum(a)} au ${dnum(b)} ${MONTHS[b.getMonth()]}` : `du ${dnum(a)} ${MONTHS[a.getMonth()]} au ${dnum(b)} ${MONTHS[b.getMonth()]}`;
}
function sparkline(r) {
  const ser = r.t.series.filter((x) => x.trend != null);
  const vals = ser.map((x) => x.trend);
  const lo = Math.min(...vals), hi = Math.max(...vals);
  const pts = ser.map((x, i) => [3 + i * 14, hi === lo ? 16 : 29 - ((x.trend - lo) / (hi - lo)) * 26]);
  const label = `Prix enregistrés chaque jour ${rangeLabel(ser)} pour ${r.name} : de ${euro(vals[0])} à ${euro(vals[vals.length - 1])}, minimum ${euro(lo)}, maximum ${euro(hi)}`;
  const dots = pts.map((p, i) => `<circle${i === pts.length - 1 ? ' class="db-spark-last"' : ''} cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${i === pts.length - 1 ? '2.6' : '1.6'}"/>`).join('');
  return `<svg class="db-sparkline" viewBox="0 0 104 32" role="img" aria-label="${esc(label)}" data-testid="trend-mover-sparkline"><path d="${monotone(pts)}"/>${dots}</svg>`;
}

function moverRow(s, r, rank, where) {
  const t = r.t;
  const ref = `${r.p.setCode} #${r.p.number}`;
  const fin = W.finishLabel(s, r.finish);
  const finCls = r.finish === 'foil' ? ' se-finish--foil' : r.finish === 'etched' ? ' se-finish--etched' : '';
  const thumb = r.p.image
    ? `<button class="db-thumb" type="button" data-testid="card-zoom-open" data-zoom="${esc(r.key)}" aria-label="Agrandir l’image : ${esc(r.name)}" title="Agrandir l’image"${fk(where + '-zoom-' + r.key)}><img class="se-card-img" src="${esc(r.p.image)}" alt="" width="488" height="680" loading="lazy"><span class="db-thumb-zoom">${icon('zoom')}</span></button>`
    : `<span class="db-thumb db-thumb--ph" role="img" aria-label="Illustration non disponible : ${esc(r.name)}">${esc(r.p.setCode)}<br>#${esc(r.p.number)}</span>`;
  const heldN = r.held.reduce((n, h) => n + h.quantity, 0);
  const reserved = heldN ? `<span class="db-reserved" data-testid="trend-mover-reserved">${heldN} ${plural(heldN, 'réservé', 'réservés')} · <b>${r.held.map((h) => esc(h.number)).join(', ')}</b></span>` : '';
  const first = r.held[0];
  const acts = [
    first ? `<a class="db-act" href="${esc(link('/admin/orders/', { order: first.number }))}" title="Voir la commande ${esc(first.number)}" aria-label="Voir la commande ${esc(first.number)}"${fk(where + '-ord-' + r.key)}>${icon('receipt')}<span class="db-act-label">Commande</span></a>` : '',
    `<a class="db-act" href="${esc(link('/admin/stock/', { q: `${r.p.setCode} ${r.p.number}`, finish: r.finish }))}" title="Voir les lignes de stock" aria-label="Voir les lignes de stock : ${esc(r.name)}, ${esc(ref)}, ${esc(fin)}"${fk(where + '-lines-' + r.key)}>${icon('stack')}<span class="db-act-label">Lignes</span></a>`,
    `<a class="db-act" href="${esc(cardmarketUrl(s, r))}" target="_blank" rel="noopener noreferrer" data-testid="price-trend-link" title="Ouvrir sur Cardmarket (nouvel onglet)" aria-label="Cardmarket : ${esc(r.name)}, ${esc(ref)}, ${esc(fin)}${r.langs.length === 1 ? ', ' + esc(r.langs[0]) : ''} (nouvel onglet)"${fk(where + '-cm-' + r.key)}>${icon('external')}<span class="db-act-label">Cardmarket</span></a>`,
  ].join('');
  return `<li class="db-mover" data-testid="trend-mover" data-trend="${t.key}" data-row="${esc(r.key)}" data-sig="${t.p0}|${r.qty}|${heldN}">
        <span class="db-rank">${rank}</span>
        ${thumb}
        <div class="db-ident"><p class="db-name">${esc(r.name)}</p><p class="db-attrs"><span class="se-setcode">${esc(r.p.setCode)}</span><span class="se-num">#${esc(r.p.number)}</span>${r.langs.map((l) => `<span class="se-lang">${esc(l)}</span>`).join('')}<span class="se-finish${finCls}">${esc(fin)}</span></p></div>
        <p class="op-trend op-trend--${t.key} db-trendcell"><span class="op-trend-level">${icon(TREND_ICON[t.key])}${esc(t.level)}</span><span class="op-trend-delta"><b class="se-num">${W.signedEuro(t.delta)}</b> · ${W.signedPct(t.r)}</span></p>
        <div class="db-spark">${sparkline(r)}<p class="db-spark-range"><span class="se-visually-hidden">Il y a 7 jours </span><span class="se-num">${euro(t.p7)}</span> → <span class="se-visually-hidden">aujourd’hui </span><b class="se-num">${euro(t.p0)}</b></p></div>
        <p class="db-stock"><span class="db-stock-qty">${r.qty} en stock</span>${reserved}</p>
        <div class="db-acts">${acts}</div>
      </li>`;
}

const COLS = '<div class="db-mover-cols" aria-hidden="true"><span>#</span><span></span><span>Carte</span><span>Tendance 7 j</span><span>Prix enregistrés</span><span>Stock</span><span>Actions</span></div>';
const word = (dir, n) => (dir === 'up' ? plural(n, 'hausse', 'hausses') : plural(n, 'baisse', 'baisses'));
const subOf = (dir, n) => `${n} ${word(dir, n)} cette semaine · cartes en stock seulement, triées par ${dir === 'up' ? 'hausse' : 'baisse'} en euros`;

function renderMovers(s, mv) {
  const head = (sub, tools) => `<div class="db-movers-head">
        <div class="db-movers-titles"><h2 class="db-h2" id="db-movers-title">Plus fortes ${ui.trend === 'up' || ui.firstDays ? 'hausses' : 'baisses'} du stock · 7 jours</h2><p class="db-section-sub">${sub}</p></div>
        <div class="db-movers-tools">
        ${tools}
        ${legendHtml()}
        </div>
      </div>`;
  if (ui.firstDays) {
    const n = ui.firstDays;
    const ser = W.snapshots(s, 'mh2-138', 'normal').slice(-n);
    const left = 8 - n;
    return `<section class="se-panel db-movers db-anchor" id="hausses" aria-labelledby="db-movers-title" data-testid="trend-movers">
      ${head(`Cartes en stock seulement · calculé à partir des prix enregistrés chaque jour à ${esc(s.world.pricesAt)}`, '')}
      <div class="db-empty" data-state="first-days">
        <p class="db-empty-title">Tendances disponibles ${left > 1 ? `dans ${left} jours` : 'demain'}</p>
        <p>Une tendance compare le prix du jour à celui d’il y a 7 jours : il faut donc 8 relevés quotidiens. ${n} ${n > 1 ? 'sont enregistrés' : 'est enregistré'} (${n > 1 ? rangeLabel(ser) : 'le ' + dnum(new Date(ser[0].date + 'T12:00:00')) + ' ' + MONTHS[new Date(ser[0].date + 'T12:00:00').getMonth()]}) ; le prochain sera pris demain à ${esc(s.world.pricesAt)}.</p>
        <div class="db-meter" role="progressbar" aria-label="Relevés de prix enregistrés" aria-valuemin="0" aria-valuemax="8" aria-valuenow="${n}" style="--db-done: ${(n / 8) * 100}%"><span></span></div>
      </div>
    </section>`;
  }
  const list = mv[ui.trend];
  const dir = ui.trend;
  const tabs = `<nav class="se-segmented db-seg" aria-label="Sens de variation">
          <a class="se-segmented-btn" href="?trend=rises"${dir === 'up' ? ' aria-current="true"' : ''} data-testid="trend-movers-tab" data-trend-tab="up"${fk('tab-up')}>${icon('op-trend-up')}Hausses <span class="se-count" data-count="${mv.up.length}">${mv.up.length}</span></a>
          <a class="se-segmented-btn" href="?trend=falls"${dir === 'down' ? ' aria-current="true"' : ''} data-testid="trend-movers-tab" data-trend-tab="down"${fk('tab-down')}>${icon('op-trend-down')}Baisses <span class="se-count" data-count="${mv.down.length}">${mv.down.length}</span></a>
        </nav>`;
  let body;
  if (!list.length) {
    body = `<div class="db-empty"><p class="db-empty-title">Aucune ${dir === 'up' ? 'hausse' : 'baisse'} cette semaine</p><p>Aucune carte en stock n’a franchi les deux seuils de ${dir === 'up' ? 'hausse' : 'baisse'} sur 7 jours. Les cartes stables ne sont pas classées.</p></div>`;
  } else {
    const shown = list.slice(0, 5);
    const foot = list.length > 5
      ? `<div class="db-movers-foot"><p class="db-section-sub">5 ${word(dir, 5)} sur ${list.length}</p><button class="se-ghost-btn" type="button" aria-haspopup="dialog" data-testid="trend-movers-more" data-act="top"${fk('more')}>Voir le top ${Math.min(list.length, 20)}</button></div>`
      : `<div class="db-movers-foot"><p class="db-section-sub">${list.length > 1 ? `Les ${list.length} ${word(dir, list.length)} de la semaine.` : `La seule ${word(dir, 1)} de la semaine.`}</p></div>`;
    body = `${COLS}
      <ol class="db-movers-list">
      ${shown.map((r, i) => moverRow(s, r, i + 1, 'p')).join('\n      ')}
      </ol>
      ${foot}`;
  }
  return `<section class="se-panel db-movers db-anchor" id="hausses" aria-labelledby="db-movers-title" data-testid="trend-movers">
      ${head(subOf(dir, list.length), tabs)}
      ${body}
    </section>`;
}

/* revenue card */

const ordersN = (n) => `${n} ${plural(n, 'commande', 'commandes')}`;
function compareHtml(m) {
  const P = { day: 'premier jour d’activité', week: 'première semaine d’activité', month: 'premier mois d’activité' }[m.period];
  if (!m.prevAt.v) {
    const why = ui.firstDays ? P
      : m.period === 'day' ? `aucun retrait ${dayName(m.prevDay)} à la même heure`
        : m.period === 'week' ? 'aucun retrait la semaine dernière à la même heure' : 'aucun retrait le mois dernier à la même date';
    return `<span class="db-compare-chip db-compare-chip--flat">${icon('op-trend-flat')}Pas de comparaison</span><span>${why}</span>`;
  }
  const pct = Math.round(((m.curTotal.v - m.prevAt.v) / m.prevAt.v) * 100);
  const chip = pct > 0 ? `<span class="db-compare-chip">${icon('op-trend-up')}+${pct} %</span>`
    : pct < 0 ? `<span class="db-compare-chip db-compare-chip--down">${icon('op-trend-down')}−${Math.abs(pct)} %</span>`
      : `<span class="db-compare-chip db-compare-chip--flat">${icon('op-trend-flat')}0 %</span>`;
  const ref = euro(m.prevAt.v);
  const txt = m.period === 'day' ? `par rapport au dernier jour ouvré, ${dayName(m.prevDay)}, à la même heure (${ref})`
    : m.period === 'week' ? `par rapport à la semaine dernière à la même heure (${ref})`
      : m.sameWhole ? `par rapport au mois dernier entier (${ref})`
        : `par rapport au mois dernier au même jour, à la même heure (${ref} le ${dnum(m.sameAt)} ${MON[m.sameAt.getMonth()]} à ${hLabel(hoursOf(m.now))})`;
  return `${chip}<span>${txt}</span>`;
}

function tipOf(m, col) {
  const cur = col.cur ? `${euro(col.cur.v)} encaissés cumulés · ${ordersN(col.cur.n)}` : 'à venir';
  if (m.period === 'day') {
    const pd = DayName(m.prevDay);
    const prev = col.state === 'future' ? `${pd} : ${euro(col.prev.v)} cumulés · ${ordersN(col.prev.n)}` : `${pd} à la même heure : ${euro(col.prev.v)} cumulés · ${ordersN(col.prev.n)}`;
    return `<b>${col.label}</b> · ${cur}${col.state === 'now' ? ` (jusqu’à ${hLabel(hoursOf(m.now))})` : ''}<span class="db-tip-prev">${prev}</span>`;
  }
  const closed = col.cur && col.closed ? ' (fermé, aucun retrait)' : '';
  const who = m.period === 'week' ? 'Semaine dernière' : 'Mois dernier';
  let prev;
  if (!col.pd) prev = `${who} : pas de ${dnum(col.d)} ${MONTHS[m.prevStart.getMonth()]} (${euro(m.cols[m.prevN - 1].prev.v)} sur le mois)`;
  else if (col.state === 'now') prev = `${who} (${dayName(col.pd)}) : ${euro(m.prevAt.v)} à ${hLabel(hoursOf(m.now))} · ${euro(col.prev.v)} sur la journée`;
  else prev = `${who} (${dayName(col.pd)}) : ${euro(col.prev.v)} cumulés · ${ordersN(col.prev.n)}`;
  return `<b>${DayName(col.d)}</b> · ${cur}${closed}<span class="db-tip-prev">${prev}</span>`;
}

function chartHtml(m) {
  const X = (x) => (x * 1000).toFixed(1);
  const pct = (x) => (x * 100).toFixed(4) + '%';
  const grid = [];
  for (let v = m.top; v >= 0; v -= m.step) grid.push(v);
  const yAxis = grid.map((v) => `<span style="--y:${m.y(v).toFixed(2)}%">${euro(v).replace(',00', '')}</span>`).join('');
  const lines = grid.map((v) => `<line class="db-grid-line" x1="0" x2="1000" y1="${m.y(v).toFixed(2)}" y2="${m.y(v).toFixed(2)}"/>`).join('');
  const empty = !m.curTotal.v;
  const hasPrev = m.prev.some((p) => p[1] > 0);
  const prevPath = hasPrev ? `<path class="db-line-prev" d="${monotone(m.prev.map((p) => [p[0] * 1000, m.y(p[1])]))}"/>` : '';
  const curPath = empty ? '' : `<path class="db-line-cur" d="${monotone(m.cur.map((p) => [p[0] * 1000, m.y(p[1])]))}"/>`;
  const nowLine = `<line class="db-now-line" x1="${X(m.nowX)}" x2="${X(m.nowX)}" y1="0" y2="100"/>`;
  const dense = m.period === 'month';
  const cols = empty ? '' : m.cols.map((col) => {
    const v = col.cur ? col.cur.v : (col.prev ? col.prev.v : 0);
    const cls = col.x < 0.3 ? ' db-col--start' : col.x >= 0.65 ? ' db-col--end' : '';
    const dot = col.cur ? `<span class="db-dot${col.state === 'now' ? ' db-dot--now' : ''}" style="--y:${m.y(col.cur.v).toFixed(2)}%;--dx:${(col.dx * 100).toFixed(2)}%"></span>` : '';
    return `<span class="db-col${cls}${ui.openCol === col.i ? ' is-open' : ''}" style="--x:${pct(col.x)};--w:${pct(col.w)};--y:${m.y(v).toFixed(2)}%" data-col="${col.i}">${dot}<span class="db-tip">${tipOf(m, col)}</span></span>`;
  }).join('');
  const emptyMsg = empty ? `<div class="db-chart-empty"><p>Aucune commande retirée ${{ day: 'aujourd’hui', week: 'cette semaine', month: 'ce mois-ci' }[m.period]}. La courbe apparaîtra au premier retrait.</p></div>` : '';
  let xs;
  if (m.period === 'day') {
    const [o, c] = m.span;
    xs = [];
    for (let h = o; h <= c; h++) xs.push(`<span${(h - o) % 2 ? ' class="db-x-minor"' : ''} style="--x:${pct((h - o) / (c - o))}">${h} h</span>`);
    xs = xs.join('');
  } else if (m.period === 'week') {
    xs = m.cols.map((col) => `<span${col.state === 'now' ? ' class="db-x-today"' : ''} style="--x:${pct(col.cx)}">${WD_SHORT[col.d.getDay()]}</span>`).join('');
  } else {
    const n = m.cols.length;
    const ti = m.cols.findIndex((c) => c.state === 'now');
    const marks = [1, 5, 10, 15, 20, 25, n].filter((d) => Math.abs(d - 1 - ti) > 2 || d - 1 === ti);
    if (!marks.includes(ti + 1)) marks.push(ti + 1);
    xs = marks.sort((a, b) => a - b).map((d) => `<span class="${d - 1 === ti ? 'db-x-today' : [5, 15, 25].includes(d) ? 'db-x-minor' : ''}" style="--x:${pct(m.cols[d - 1].cx)}">${d === 1 ? '1er' : d}</span>`).join('').replace(/ class=""/g, '');
  }
  const nowH = hLabel(hoursOf(m.now));
  const legend = m.period === 'day'
    ? [`Aujourd’hui, jusqu’à ${nowH}`, `${DayName(m.prevDay)}, dernier jour ouvré`]
    : m.period === 'week' ? [`Cette semaine, jusqu’à ${WD[m.now.getDay()]} ${nowH}`, 'Semaine dernière']
      : [`${cap(MONTHS[m.now.getMonth()])}, jusqu’au ${WD[m.now.getDay()]} ${dnum(m.now)} à ${nowH}`, cap(MONTHS[m.prevStart.getMonth()])];
  // Visually hidden table: the chart values for screen readers.
  const rows = m.cols.map((col) => {
    const head = m.period === 'day' ? col.label : DayName(col.d);
    const cur = col.cur ? `<td>${euro(col.cur.v)}</td><td>${col.cur.n}</td>` : '<td>à venir</td><td>—</td>';
    const prev = col.prev ? `<td>${euro(col.prev.v)}</td><td>${col.prev.n}</td>` : '<td>—</td><td>—</td>';
    return `<tr><th scope="row">${head}</th>${cur}${prev}</tr>`;
  }).join('');
  const capTxt = m.period === 'day' ? `Encaissé cumulé par heure, aujourd’hui (jusqu’à ${nowH}) et ${dayName(m.prevDay)}` : m.period === 'week' ? `Encaissé cumulé par jour, cette semaine (jusqu’à ${WD[m.now.getDay()]} ${nowH}) et la semaine dernière` : `Encaissé cumulé par jour, ${MONTHS[m.now.getMonth()]} (jusqu’au ${WD[m.now.getDay()]} ${dnum(m.now)} à ${nowH}) et ${MONTHS[m.prevStart.getMonth()]}`;
  const unit = m.period === 'day' ? 'Heure' : 'Jour';
  const curH = m.period === 'day' ? 'Aujourd’hui' : m.period === 'week' ? 'Cette semaine' : cap(MONTHS[m.now.getMonth()]);
  const prevH = m.period === 'day' ? DayName(m.prevDay) : m.period === 'week' ? 'Semaine dernière' : cap(MONTHS[m.prevStart.getMonth()]);
  return `<figure class="db-chart${dense ? ' db-chart--dense' : ''}" data-testid="revenue-chart" data-chart="${m.period}">
          <div class="db-chart-plot" aria-hidden="true">
            <div class="db-chart-y">${yAxis}</div>
            <div class="db-chart-area"><svg class="db-chart-svg" viewBox="0 0 1000 100" preserveAspectRatio="none" focusable="false">${lines}</svg><svg class="db-chart-svg db-chart-lines" viewBox="0 0 1000 100" preserveAspectRatio="none" focusable="false">${prevPath}${curPath}${nowLine}</svg>${empty ? '' : `<span class="db-now-label" style="--x:${pct(m.nowX)}" data-x="${m.nowX.toFixed(4)}">${esc(m.nowLabel)}</span>`}<span class="db-hover" aria-hidden="true"></span>${cols}${emptyMsg}</div>
          </div>
          <div class="db-chart-x" aria-hidden="true">${xs}</div>
          <figcaption class="db-chart-legend"><span><i class="db-swatch" aria-hidden="true"></i>${legend[0]}</span><span><i class="db-swatch db-swatch--prev" aria-hidden="true"></i>${legend[1]}</span></figcaption><div class="se-visually-hidden"><table><caption>${capTxt}</caption><thead><tr><th scope="col">${unit}</th><th scope="col">${curH}</th><th scope="col">Commandes</th><th scope="col">${prevH}</th><th scope="col">Commandes</th></tr></thead><tbody>${rows}</tbody></table></div>
        </figure>`;
}

function renderRevenue(s) {
  const m = revenue(s, ui.period);
  const P = { day: ['aujourd’hui', 'du jour'], week: ['cette semaine', 'de la semaine'], month: ['ce mois-ci', 'du mois'] }[ui.period];
  const tab = (p, label) => `<a class="se-segmented-btn" href="?period=${p}"${ui.period === p ? ' aria-current="true"' : ''} data-testid="revenue-period-tab" data-period="${p}"${fk('period-' + p)}>${label}</a>`;
  const avg = m.curTotal.n ? euro(round2(m.curTotal.v / m.curTotal.n)) : '—';
  return `<section class="se-panel" aria-labelledby="db-rev-title" data-testid="revenue-card">
      <div class="db-card-head"><h2 class="db-h2" id="db-rev-title">Chiffre d’affaires</h2><nav class="se-segmented db-seg" aria-label="Période">${tab('day', 'Jour')}${tab('week', 'Semaine')}${tab('month', 'Mois')}</nav></div>
        <div class="db-rev-body">
          <div class="db-rev-main">
            <p class="db-rev-label">Encaissé ${P[0]} <span class="se-muted">· commandes marquées retirées</span></p>
            <p class="db-rev-amount se-num" data-testid="revenue-collected" data-val="${m.curTotal.v}">${euro(m.curTotal.v)}</p>
            <p class="db-compare" data-testid="revenue-comparison">${compareHtml(m)}</p>
          </div>
        ${chartHtml(m)}
          <div class="db-kpis"><div class="db-kpi" data-testid="revenue-reserved"><p class="db-kpi-label">Réservé sur la période</p><p class="db-kpi-value se-num" data-val="${m.reserved.v}">${euro(m.reserved.v)}</p><p class="db-kpi-meta">${ordersN(m.reserved.n)} · réservations ${P[1]}, moins les annulées</p></div><div class="db-kpi" data-testid="revenue-pending"><p class="db-kpi-label">En attente de retrait</p><p class="db-kpi-value se-num" data-val="${m.pending.v}">${euro(m.pending.v)}</p><p class="db-kpi-meta">${ordersN(m.pending.n)} ${plural(m.pending.n, 'reçue ou prête', 'reçues ou prêtes')}, toutes dates</p><a class="db-link" href="${esc(link('/admin/orders/'))}"${fk('pending-orders')}>Voir les commandes</a></div><div class="db-kpi" data-testid="revenue-average"><p class="db-kpi-label">Panier moyen encaissé</p><p class="db-kpi-value se-num" data-val="${m.curTotal.n ? round2(m.curTotal.v / m.curTotal.n) : 0}">${avg}</p><p class="db-kpi-meta">${m.curTotal.n ? `${ordersN(m.curTotal.n)} ${plural(m.curTotal.n, 'retirée', 'retirées')} ${P[0]}` : 'aucune commande retirée'}</p></div></div>
        </div>
      </section>`;
}

function renderOverdue(s) {
  const od = overdueOf(s);
  const body = od.length ? `<ul class="db-od-list">
          ${od.map(({ o, days, cancel }) => {
    const c = custOf(s, o);
    const name = `${c.firstName} ${c.lastName}`.trim();
    const n = cards(o);
    return `<li class="db-od${cancel ? ' db-od--cancel' : ''}" data-testid="overdue-order" data-od="${esc(o.id)}">
            <div class="db-od-main">
              <p class="db-od-top"><span class="db-od-number">${esc(o.number)}</span><span class="db-od-status">${icon(cancel ? 'alert' : 'clock')}${cancel ? 'À annuler' : 'À relancer'}</span></p>
              <p class="db-od-client">${esc(name)}${c.emailVerified ? '' : `<span class="op-unverified">${icon('alert')}Email non vérifié</span>`}</p>
              <p class="db-od-meta">Prête depuis <b>${days} j</b> · ${n} ${plural(n, 'carte', 'cartes')}</p>
            </div>
            <p class="db-od-total se-num">${euro(total(o))}</p>
            <div class="db-od-acts">
              <button class="se-ghost-btn" type="button" data-testid="overdue-order-copy-email" data-copy="${esc(o.id)}" aria-label="Copier l’email de ${esc(name)}"${fk('copy-' + o.id)}>${icon('copy')}Copier l’email</button>
              <a class="se-ghost-btn" href="${esc(link('/admin/orders/', { order: o.number }))}" aria-label="Ouvrir la commande ${esc(o.number)}"${fk('open-' + o.id)}>Ouvrir la commande</a>
              <button class="op-cancel" type="button" data-testid="cancel-order" data-cancel="${esc(o.id)}" aria-label="Annuler la commande ${esc(o.number)}"${fk('cancel-' + o.id)}>Annuler la commande</button>
            </div>
          </li>`;
  }).join('\n          ')}
        </ul>
        <p class="db-od-note">Relance manuelle : copiez l’email et écrivez au client. Annuler libère les cartes réservées, avec « Annuler » pendant 10 secondes.</p>`
    : `<div class="db-empty" data-state="no-overdue"><p class="db-empty-title">Aucune commande à relancer</p><p>Aucune commande n’attend son client depuis 7 jours ou plus.</p><a class="db-link" href="${esc(link('/admin/orders/', { tab: 'ready' }))}"${fk('ready-orders')}>Voir les commandes prêtes</a></div>`;
  return `<section class="se-panel db-anchor" id="relance" aria-labelledby="db-od-title" data-testid="overdue-orders">
      <div class="db-card-head"><div class="db-movers-titles"><h2 class="db-h2" id="db-od-title" tabindex="-1">Commandes à relancer</h2><p class="db-section-sub">Prêtes à retirer depuis 7 jours ou plus · les plus anciennes d’abord</p></div></div>
        ${body}
      </section>`;
}

function logLine(s, e, now) {
  const p = W.printing(s, e.line.printingId);
  const c = p && W.card(s, p.cardId);
  const what = `${c ? c.names.en : e.line.printingId}${p ? ` ${p.setCode} #${p.number}` : ''} · ${e.line.condition} · ${e.line.language} · ${W.finishLabel(s, e.line.finish)}`;
  const plain = (side) => W.auditValue(s, e, side).replace(/<[^>]+>/g, '');
  let change;
  if (e.kind === 'add') change = `×${(e.after && e.after.qty) || 1}`;
  else if (e.kind === 'remove') change = `retirée${e.before && e.before.qty != null ? ` (${e.before.qty} ex.)` : ''}`;
  else change = `${plain('before')} → ${plain('after')}`;
  const d = W.daysAgo(s, e.at);
  const when = d === 0 ? hhmm(e.at) : d === 1 ? 'Hier' : W.dayShort(e.at);
  const who = (W.staffMember(s, e.staffId) || { name: '—' }).name;
  return `<li><time datetime="${esc(e.at)}">${esc(when)}</time><span class="db-log-who">${esc(who)}</span><span class="db-log-what">${esc(W.KIND_LABEL[e.kind])} · ${esc(what)} · ${esc(change)}</span></li>`;
}

function renderShortcuts(s, now) {
  const me = W.currentStaff(s);
  const se = openSession(s);
  const lines = s.stockLines.filter((x) => x.quantity > 0);
  const nCards = lines.reduce((n, x) => n + x.quantity, 0);
  const nHeld = lines.reduce((n, x) => n + W.held(s, x.id), 0);
  const manual = lines.filter((x) => x.priceMode === 'manual').length;
  const allHeld = lines.filter((x) => W.available(s, x) === 0 && W.held(s, x.id) > 0).length;
  const today = lines.filter((x) => W.daysAgo(s, x.addedAt) === 0).length;
  const st = (k) => s.orders.filter((o) => o.status === k).length;
  const collected7 = s.orders.filter((o) => o.status === 'collected' && W.daysAgo(s, statusAt(o, 'collected') || o.createdAt) <= 6).length;
  const R = s.pricingRules;
  const startedToday = se && W.daysAgo(s, se.startedAt) === 0;
  const log = W.stockAudit(s).slice(0, 5);
  const card = (id, ic, title, more, body) => `<section class="se-panel" aria-labelledby="db-sc-${id}" data-testid="section-shortcut" data-sc="${id}">
          <div class="db-sc-head"><h3 class="se-panel-title db-sc-title" id="db-sc-${id}">${icon(ic)}${title}</h3>${more || ''}</div>
          <div class="db-sc-body">${body}</div>
        </section>`;
  const blocks = [
    card('saisie', 'box', 'Saisie', '', `${se ? `<p class="db-sc-text">Session en cours depuis <b>${startedToday ? hhmm(se.startedAt) : esc(W.dayShort(se.startedAt)) + ' à ' + hhmm(se.startedAt)}</b> · <b>${sessionCards(se)} ${plural(sessionCards(se), 'carte', 'cartes')}</b> ${plural(sessionCards(se), 'ajoutée', 'ajoutées')}</p>` : '<p class="db-sc-text">Aucune session en cours.</p>'}<div class="db-sc-actions">${se ? `<a class="se-btn-secondary" href="${esc(link('/admin/stock-entry/'))}"${fk('sc-resume')}>Reprendre la session</a>` : ''}<a class="se-btn-secondary" href="${esc(link('/admin/stock-entry/'))}"${fk('sc-new')}>Nouvelle saisie</a></div>`),
    card('stock', 'stack', 'Stock', `<a class="db-link" href="${esc(link('/admin/stock/'))}"${fk('sc-stock')}>Ouvrir le stock</a>`, `<p class="db-sc-text"><b class="se-num">${lines.length.toLocaleString('fr-FR')}</b> lignes · <b class="se-num">${nCards.toLocaleString('fr-FR')}</b> cartes · <b class="se-num">${nHeld}</b> ${plural(nHeld, 'réservée', 'réservées')}</p><div class="db-chips" role="group" aria-label="Filtres prêts à l’emploi"><a class="db-chip" href="${esc(link('/admin/stock/', { manual: 'yes' }))}"${fk('chip-manual')}>Prix manuels <span class="se-count">${manual}</span></a><a class="db-chip" href="${esc(link('/admin/stock/', { qty: 'held' }))}"${fk('chip-held')}>Réservées <span class="se-count">${allHeld}</span></a><a class="db-chip" href="${esc(link('/admin/stock/', { date: 'today' }))}"${fk('chip-today')}>Ajoutées aujourd’hui <span class="se-count">${today}</span></a></div>`),
    card('commandes', 'receipt', 'Commandes', `<a class="db-link" href="${esc(link('/admin/orders/'))}"${fk('sc-orders')}>Toutes les commandes</a>`, `<div class="db-stats"><a class="db-stat" href="${esc(link('/admin/orders/', { tab: 'received' }))}"${fk('stat-received')}>Reçues <b class="se-num" data-count="${st('received')}">${st('received')}</b></a><a class="db-stat" href="${esc(link('/admin/orders/', { tab: 'ready' }))}"${fk('stat-ready')}>Prêtes <b class="se-num" data-count="${st('ready')}">${st('ready')}</b></a><a class="db-stat" href="${esc(link('/admin/orders/', { tab: 'collected' }))}"${fk('stat-collected')}>Retirées sur 7 jours <b class="se-num" data-count="${collected7}">${collected7}</b></a></div>`),
    me.role === 'admin' ? card('regles-de-prix', 'tag', 'Règles de prix', `<a class="db-link" href="${esc(link('/admin/pricing-rules/'))}"${fk('sc-rules')}>Ouvrir les règles</a>`, `<p class="db-sc-text">Dernière modification le <b>${esc(W.dayShort(R.updatedAt))} ${R.updatedAt.slice(0, 4)} à ${hhmm(R.updatedAt)}</b> par <b>${esc((W.staffMember(s, R.updatedBy) || { name: '—' }).name)}</b></p><p class="db-sc-text">Réservé aux administrateurs.</p>`) : '',
    card('journal', 'history', 'Journal', `<a class="db-link" href="${esc(link('/admin/stock/journal/'))}"${fk('sc-journal')}>Voir le journal</a>`, log.length ? `<ol class="db-log" aria-label="${log.length} dernières modifications">${log.map((e) => logLine(s, e, now)).join('')}</ol>` : '<p class="db-sc-text">Aucune modification pour l’instant.</p>'),
    card('palette', 'search', 'Palette', '', `<p class="db-sc-text">Tapez un numéro de commande (<b>${esc((s.orders.find((o) => o.status === 'received') || s.orders[0]).number)}</b>), un nom de carte, un écran ou une action, depuis n’importe quelle page.</p><div class="db-sc-actions"><button class="se-btn-secondary" type="button" data-act="palette"${fk('sc-palette')}>Rechercher ou agir… <kbd class="se-kbd">Ctrl K</kbd></button></div>`),
  ];
  return `<section class="db-shortcuts" aria-labelledby="db-sc-title">
      <h2 class="db-h2" id="db-sc-title">Accès rapides</h2>
      <div class="db-sc-grid">
        ${blocks.filter(Boolean).join('\n        ')}
      </div>
    </section>`;
}

function headHtml(s, loading) {
  const me = W.currentStaff(s);
  const t = new Date(s.world.today + 'T12:00:00');
  const date = `${cap(WD[t.getDay()])} ${dnum(t)} ${MONTHS[t.getMonth()]} ${t.getFullYear()}`;
  return `<div class="db-head"><h1 class="db-title">Bonjour, ${esc(me.name.split(' ')[0])}</h1><p class="db-sub">${date} · ${loading ? '<span class="se-visually-hidden" role="status">Chargement du tableau de bord…</span>Derniers prix enregistrés : <span class="db-skel" style="--w:7rem;display:inline-block;vertical-align:middle"></span>' : `Derniers prix enregistrés : <b>aujourd’hui à ${esc(s.world.pricesAt)}</b>`}</p></div>`;
}

/* -------------------------------------------------------------- loading */

// loading.html: skeletons with the final footprint of every block, static
// titles at once, aria-busy on each block.
function renderSkeleton(s) {
  const sk = (w, h, extra) => `<span class="db-skel" style="--w:${w}${h ? ';--h:' + h : ''}${extra || ''}"></span>`;
  const todo = Array.from({ length: 4 }, () => `<li class="db-todo-item"><div class="db-todo-link db-todo-link--skel" aria-hidden="true">${sk('1.25rem', '1.25rem')}<span class="db-skel-stack">${sk('70%', '1rem')}${sk('50%')}</span><span class="db-todo-action">${sk('6rem')}</span></div></li>`).join('');
  const mover = `<li class="db-mover" aria-hidden="true"><span class="db-rank">${sk('0.75rem')}</span><span class="db-thumb"><span class="db-skel db-skel--img"></span></span><span class="db-ident db-skel-stack">${sk('75%', '0.875rem')}${sk('55%', '1.25rem')}</span><span class="db-trendcell db-skel-stack">${sk('6rem', '1.25rem')}${sk('5rem')}</span><span class="db-spark">${sk('var(--tnt-size-sparkline)', '2rem')}</span><span class="db-stock">${sk('4.5rem')}</span><span class="db-acts">${sk('7rem', '2.25rem')}</span></li>`;
  const od = `<li class="db-od db-od--skel" aria-hidden="true"><span class="db-od-main db-skel-stack">${sk('7rem', '1rem')}${sk('60%')}${sk('45%')}</span><span class="db-od-total">${sk('4rem', '1rem')}</span><span class="db-od-acts">${sk('16rem', '2.25rem')}</span></li>`;
  const scBody = `<div class="db-sc-body">${sk('80%')}${sk('60%')}${sk('9rem', '2.25rem')}</div>`;
  const isAdmin = W.currentStaff(s).role === 'admin';
  const sc = [['saisie', 'box', 'Saisie'], ['stock', 'stack', 'Stock'], ['commandes', 'receipt', 'Commandes'], isAdmin ? ['regles-de-prix', 'tag', 'Règles de prix'] : null, ['journal', 'history', 'Journal'], ['palette', 'search', 'Palette']].filter(Boolean)
    .map(([id, ic, t]) => `<section class="se-panel" aria-labelledby="db-sc-${id}"><div class="db-sc-head"><h3 class="se-panel-title db-sc-title" id="db-sc-${id}">${icon(ic)}${t}</h3></div>${scBody}</section>`).join('');
  const P = { day: 'aujourd’hui', week: 'cette semaine', month: 'ce mois-ci' }[ui.period];
  return `<div class="db-page" data-testid="dashboard" data-loading="true">
    ${headHtml(s, true)}
    <section class="db-todo-wrap" aria-labelledby="db-todo-title" aria-busy="true">
      <h2 class="db-h2" id="db-todo-title">À faire</h2>
      <ul class="db-todo" data-testid="todo-strip">${todo}</ul>
    </section>
    <section class="se-panel db-movers db-anchor" id="hausses" aria-labelledby="db-movers-title" data-testid="trend-movers" aria-busy="true">
      <div class="db-movers-head">
        <div class="db-movers-titles"><h2 class="db-h2" id="db-movers-title">Plus fortes ${ui.trend === 'up' ? 'hausses' : 'baisses'} du stock · 7 jours</h2><p class="db-section-sub">Cartes en stock seulement · triées par variation en euros</p></div>
      </div>
      ${COLS}
      <ol class="db-movers-list">${mover.repeat(5)}</ol>
    </section>
    <div class="db-pair">
      <section class="se-panel" aria-labelledby="db-rev-title" data-testid="revenue-card" aria-busy="true">
        <div class="db-card-head"><h2 class="db-h2" id="db-rev-title">Chiffre d’affaires</h2></div>
        <div class="db-rev-body">
          <div class="db-rev-main"><p class="db-rev-label">Encaissé ${P}</p>${sk('9rem', '2.25rem')}${sk('min(100%, 22rem)', '1.125rem')}</div>
          <div class="db-chart"><div class="db-chart-plot" aria-hidden="true"><div class="db-chart-y"></div><div class="db-chart-area"><span class="db-skel db-skel--block"></span></div></div></div>
          <div class="db-kpis">${['Réservé sur la période', 'En attente de retrait', 'Panier moyen encaissé'].map((l) => `<div class="db-kpi"><span class="db-kpi-label">${l}</span>${sk('60%', '1.5rem')}${sk('85%')}</div>`).join('')}</div>
        </div>
      </section>
      <section class="se-panel db-anchor" id="relance" aria-labelledby="db-od-title" data-testid="overdue-orders" aria-busy="true">
        <div class="db-card-head"><div class="db-movers-titles"><h2 class="db-h2" id="db-od-title">Commandes à relancer</h2><p class="db-section-sub">Prêtes à retirer depuis 7 jours ou plus · les plus anciennes d’abord</p></div></div>
        <ul class="db-od-list">${od.repeat(3)}</ul>
      </section>
    </div>
    <section class="db-shortcuts" aria-labelledby="db-sc-title" aria-busy="true">
      <h2 class="db-h2" id="db-sc-title">Accès rapides</h2>
      <div class="db-sc-grid">${sc}</div>
    </section>
  </div>`;
}

/* -------------------------------------------------------------- render */

// Motion snapshot: what the catalogue compares (README « Motion »).
function snap() {
  const b = { rows: new Set(), sigs: new Map(), od: new Map(), vals: new Map(), legend: null, loading: !!$('[data-loading]', app), chart: null };
  $$('[data-row]', app).forEach((x) => { b.rows.add(x.dataset.row); b.sigs.set(x.dataset.row, x.dataset.sig); });
  $$('[data-od]', app).forEach((x) => b.od.set(x.dataset.od, SITE.fx.grab(x)));
  b.countsByKey = new Map($$('[data-count]', app).map((x) => [countKey(x), Number(x.dataset.count)]));
  $$('[data-val]', app).forEach((x) => b.vals.set(x.closest('[data-testid]').dataset.testid, Number(x.dataset.val)));
  const pop = $('.op-legend[open] .op-legend-pop', app);
  if (pop) b.legend = SITE.fx.grab(pop);
  const ch = $('[data-chart]', app);
  b.chart = ch ? ch.dataset.chart : null;
  b.trend = ($('[data-trend-tab][aria-current]', app) || { dataset: {} }).dataset.trendTab;
  return b;
}
function countKey(x) {
  const t = x.closest('[data-todo]');
  if (t) return t.dataset.todo;
  const f = x.closest('[data-fk]');
  return f ? f.dataset.fk : null;
}
// The revenue curves draw from left to right; each dot of the current
// curve pops when the line reaches it, the « now » label when the line
// reaches now.
function chartIn(delay) {
  const ch = $('[data-chart]', app);
  if (!ch || !SITE.motion()) return;
  const area = $('.db-chart-area', ch);
  const svg = $('.db-chart-lines', ch);
  if (!area || !svg) return;
  const dur = FX.draw(svg, { pad: 8, duration: 900, delay });
  const box = area.getBoundingClientRect();
  const at = (x) => delay + Math.max(0, Math.min(1, x)) * dur * 0.92;
  $$('.db-dot', ch).forEach((d) => {
    if (getComputedStyle(d).opacity === '0') return; // dense month: hover-only dots
    const r = d.getBoundingClientRect();
    FX.grow(d, { delay: at((r.left + r.width / 2 - box.left) / (box.width || 1)), fill: 'backwards' });
  });
  const now = $('.db-now-label', ch);
  if (now) FX.enter(now, '0 0.25rem', { delay: at(Number(now.dataset.x)), fill: 'backwards' });
}
// The 7-day sparklines draw from left to right, one row after the other;
// the last price pops at the end of its line.
function sparksIn(root, delay) {
  if (!SITE.motion()) return;
  $$('.db-movers-list > .db-mover .db-sparkline', root).forEach((svg, i) => {
    const d = (delay || 0) + Math.min(i, 10) * 45;
    const dur = FX.draw(svg, { pad: 5, duration: 620, delay: d });
    FX.grow($('.db-spark-last', svg), { delay: d + dur - 80, fill: 'backwards' });
  });
}
function animate(b) {
  if (b.loading) {
    // skeleton → content: every block comes in, one after the other.
    FX.stagger($$('.db-todo-item, .db-movers-list > .db-mover, .db-od, .db-sc-grid > .se-panel, .db-rev-main, .db-chart, .db-kpi', app));
    sparksIn(app, 120);
    chartIn(160);
    return;
  }
  $$('[data-row]', app).forEach((x) => {
    if (!b.rows.has(x.dataset.row)) FX.enter(x, '0 0.375rem');
    else if (b.sigs.get(x.dataset.row) !== x.dataset.sig) { FX.flash(x); FX.bump($('.db-stock-qty', x), 1); }
  });
  if (b.trend && b.trend !== ui.trend) { FX.stagger($$('.db-movers-list > .db-mover, .db-movers .db-empty', app)); sparksIn(app, 60); }
  // Orders that left the list (cancelled here, collected elsewhere): the
  // row slides out to the right as a ghost.
  b.od.forEach((g, id) => { if (!$(`[data-od="${CSS.escape(id)}"]`, app) && g) FX.leave(g, '1.5rem 0'); else if (g) g.node.remove(); });
  $$('[data-od]', app).forEach((x) => { if (!b.od.has(x.dataset.od)) FX.enter(x, '0 0.375rem'); });
  $$('[data-count]', app).forEach((x) => {
    const k = countKey(x);
    const was = b.countsByKey && b.countsByKey.get(k);
    if (was != null && was !== Number(x.dataset.count)) FX.bump(x, Number(x.dataset.count) - was);
  });
  $$('[data-val]', app).forEach((x) => {
    const k = x.closest('[data-testid]').dataset.testid;
    if (b.vals.has(k) && b.vals.get(k) !== Number(x.dataset.val) && b.chart === ui.period) { FX.bump(x, Number(x.dataset.val) - b.vals.get(k)); FX.flash(x.closest('.db-kpi, .db-rev-main')); }
  });
  const ch = $('[data-chart]', app);
  if (ch && b.chart && b.chart !== ui.period) {
    FX.fade($('.db-rev-main', app));
    chartIn(0);
  }
  const pop = $('.op-legend[open] .op-legend-pop', app);
  if (pop && !b.legend) FX.enter(pop, '0 -0.25rem');
  if (!pop && b.legend) FX.leave(b.legend, '0 -0.25rem');
}

function render() {
  const s = S();
  const focused = document.activeElement && app.contains(document.activeElement) ? (document.activeElement.closest('[data-fk]') || {}).dataset : null;
  const fkWas = focused ? focused.fk : null;
  const b = snap();
  if (ui.loading) {
    app.innerHTML = renderSkeleton(s);
    b.od.forEach((g) => g && g.node.remove());
    return;
  }
  const now = nowOf(s);
  const mv = movers(s);
  app.innerHTML = `<div class="db-page" data-testid="dashboard">
    ${headHtml(s, false)}

    ${renderTodo(s, mv, now)}

    ${renderMovers(s, mv)}
    <div class="db-pair">
      ${renderRevenue(s)}
      ${renderOverdue(s)}
    </div>

    ${renderShortcuts(s, now)}
  </div>`;
  if (fkWas) { const x = $(`[data-fk="${CSS.escape(fkWas)}"]`, app); if (x) x.focus({ preventScroll: true }); }
  animate(b);
  // A re-render recreated the chart: put the hover band back where it was.
  const hv = $('.db-chart-area .db-col:hover', app) || $('.db-chart-area .db-col.is-open', app);
  if (hv) band(hv.closest('.db-chart-area'), hv);
  if (ui.modal) renderModal(false);
}

/* --------------------------------------------------------- top 20 modal */

// trends-top20.html: the 20 first lines of the open tab, page behind
// inert; the cross, the backdrop, « Fermer » and Escape close it and
// focus goes back to « Voir le top ».
function renderModal(opening) {
  const layer = $('#db-modal-layer');
  const s = S();
  const list = movers(s)[ui.trend].slice(0, 20);
  if (!list.length) { closeModal(); return; }
  const dir = ui.trend;
  const keepScroll = $('.db-modal-body', layer) ? $('.db-modal-body', layer).scrollTop : 0;
  layer.innerHTML = `<div class="db-modal" role="dialog" aria-modal="true" aria-labelledby="db-top20-title" aria-describedby="db-top20-sub" data-testid="trend-movers-modal">
  <button class="db-modal-backdrop" type="button" aria-label="Fermer le top ${list.length}" tabindex="-1" data-modal-close></button>
  <div class="db-modal-dialog db-movers">
    <div class="db-modal-head">
      <div class="db-movers-titles"><h2 class="db-h2" id="db-top20-title">Top ${list.length} des ${dir === 'up' ? 'hausses' : 'baisses'} du stock · 7 jours</h2><p class="db-section-sub" id="db-top20-sub">${subOf(dir, movers(s)[dir].length)}</p></div>
      <button class="db-modal-close" type="button" aria-label="Fermer le top ${list.length}" title="Fermer" data-testid="trend-movers-modal-close" data-modal-close${fk('modal-x')}>${icon('x')}</button>
    </div>
    <div class="db-modal-body">
      ${COLS}
      <ol class="db-movers-list">
        ${list.map((r, i) => moverRow(s, r, i + 1, 'm')).join('\n        ')}
      </ol>
    </div>
    <div class="db-movers-foot"><p class="db-section-sub">Prix relevés une fois par jour à ${esc(s.world.pricesAt)}.</p><button class="se-ghost-btn" type="button" data-modal-close${fk('modal-close')}>Fermer</button></div>
  </div>
</div>`;
  $('.db-modal-body', layer).scrollTop = keepScroll;
  $('#frame-top').inert = true;
  app.inert = true;
  if (opening) {
    FX.run($('.db-modal-backdrop', layer), [{ opacity: 0 }, { opacity: 1 }]);
    FX.run($('.db-modal-dialog', layer), [{ opacity: 0, scale: '0.97', translate: '0 0.5rem' }, { opacity: 1, scale: '1', translate: '0 0' }], { duration: SITE.tok().slow - 60 });
    sparksIn(layer, 160);
    $('[data-fk="modal-x"]', layer).focus();
  }
}
function openModal(opener) {
  ui.modal = { opener };
  renderModal(true);
}
function closeModal() {
  if (!ui.modal) return;
  const layer = $('#db-modal-layer');
  const opener = ui.modal.opener;
  ui.modal = null;
  $('#frame-top').inert = false;
  app.inert = false;
  const back = opener && $(`[data-fk="${CSS.escape(opener)}"]`, app);
  if (back) back.focus();
  const m = $('.db-modal', layer);
  if (!m) return;
  const T = SITE.tok();
  const dlg = FX.run($('.db-modal-dialog', m), [{ opacity: 1, scale: '1' }, { opacity: 0, scale: '0.97' }], { duration: T.base - 40, easing: T.easeIn, fill: 'forwards' });
  FX.run($('.db-modal-backdrop', m), [{ opacity: 1 }, { opacity: 0 }], { duration: T.base - 40, easing: T.easeIn, fill: 'forwards' });
  m.inert = true;
  const done = () => { if (m.isConnected) m.remove(); };
  if (dlg) dlg.finished.then(done, done); else done();
}

/* ------------------------------------------------------------ card zoom */

function openZoom(key, fkOpener) {
  const s = S();
  const [pid] = key.split('|');
  const p = W.printing(s, pid);
  if (!p || !p.image) return;
  const c = W.card(s, p.cardId);
  const name = c.names.en, ref = `${p.setCode} #${p.number}`;
  ui.zoom = { key, fk: fkOpener };
  const layer = $('#op-zoom-layer');
  layer.innerHTML = `<div class="op-zoom op-zoom--open" role="dialog" aria-modal="true" aria-label="Image de la carte : ${esc(name)}" data-testid="card-zoom">
      <button class="op-zoom-backdrop" type="button" aria-label="Fermer l’agrandissement" tabindex="-1" data-zoom-close></button>
      <figure class="op-zoom-card"><img class="se-card-img" src="${esc(p.image)}" alt="${esc(name)}, ${esc(ref)}" width="488" height="680"><figcaption>${esc(name)}, ${esc(ref)}</figcaption></figure>
      <button class="op-zoom-close" type="button" aria-label="Fermer l’agrandissement" title="Fermer" data-zoom-close>${icon('x')}</button>
    </div>`;
  const z = $('.op-zoom', layer);
  FX.run($('.op-zoom-backdrop', z), [{ opacity: 0 }, { opacity: 1 }]);
  FX.run($('.op-zoom-card', z), [{ opacity: 0, scale: '0.94' }, { opacity: 1, scale: '1' }], { duration: SITE.tok().slow - 60 });
  $('.op-zoom-close', z).focus();
}
function closeZoom() {
  if (!ui.zoom) return;
  const back = ui.zoom.fk;
  ui.zoom = null;
  const scope = ui.modal ? $('#db-modal-layer') : app;
  const btn = back && $(`[data-fk="${CSS.escape(back)}"]`, scope);
  if (btn) btn.focus();
  const z = $('#op-zoom-layer .op-zoom');
  if (!z) return;
  z.inert = true;
  const T = SITE.tok();
  const a = FX.run($('.op-zoom-card', z), [{ opacity: 1, scale: '1' }, { opacity: 0, scale: '0.94' }], { duration: T.base - 40, easing: T.easeIn, fill: 'forwards' });
  FX.run($('.op-zoom-backdrop', z), [{ opacity: 1 }, { opacity: 0 }], { duration: T.base - 40, easing: T.easeIn, fill: 'forwards' });
  const done = () => { if (z.isConnected) z.remove(); };
  if (a) a.finished.then(done, done); else done();
}

/* ----------------------------------------------------- cancel and undo */

const live = (msg) => { const l = $('#db-live'); l.textContent = ''; setTimeout(() => { l.textContent = msg; }, 30); };

// « Annuler la commande » (4.6): at once, with « Annuler » for 10 s and
// Ctrl+Z; the copies are available again (held() only counts received and
// ready orders). Same audit entries as the orders page.
function cancelOrder(id) {
  const o = S().orders.find((x) => x.id === id);
  if (!o || (o.status !== 'received' && o.status !== 'ready')) return;
  const snapO = structuredClone(o);
  const n = cards(o);
  // Focus goes to the next row's cancel button, else the section title.
  const rows = $$('[data-od]', app).map((x) => x.dataset.od);
  const next = rows[rows.indexOf(id) + 1] || rows[rows.indexOf(id) - 1];
  SITE.update((st) => {
    const at = W.nowIso();
    const ord = st.orders.find((x) => x.id === id);
    ord.status = 'cancelled';
    ord.history.push({ status: 'cancelled', at, by: st.session.staffId });
    st.auditLog.push({ id: W.uid('au'), at, staffId: st.session.staffId, type: 'order.status', orderId: id, detail: `Commande ${ord.number} : annulée, ${n} ${plural(n, 'carte libérée', 'cartes libérées')}` });
  });
  const f = next && $(`[data-fk="cancel-${CSS.escape(next)}"]`, app);
  if (f) f.focus(); else { const h = $('#db-od-title', app); if (h) h.focus(); }
  const html = `Commande <b>${esc(o.number)}</b> annulée · ${n} ${plural(n, 'carte remise', 'cartes remises')} en vente.`;
  ui.undo.push({ id, snapO, html });
  showToast(html, true);
  live(`Commande ${o.number} annulée`);
}
function undoLast() {
  const u = ui.undo.pop();
  if (!u) { SITE.toast('Rien à annuler sur cette page.'); return; }
  const plain = u.html.replace(/<[^>]+>/g, '');
  SITE.update((st) => {
    const i = st.orders.findIndex((x) => x.id === u.id);
    if (i >= 0) st.orders[i] = structuredClone(u.snapO);
    st.auditLog.push({ id: W.uid('au'), at: W.nowIso(), staffId: st.session.staffId, type: 'order.undo', orderId: u.id, detail: `Commande ${u.snapO.number} : annule « ${plain} »` });
  });
  showToast(`<b>Modification annulée</b> · ${esc(plain)}`, false);
  live('Modification annulée');
}
let toastT;
function showToast(html, canUndo) {
  const t = $('#op-toast');
  t.innerHTML = `${icon(canUndo ? 'check' : 'undo')}<p>${html}</p>${canUndo ? `<button class="op-toast-undo" type="button" data-testid="toast-undo">${icon('undo')}Annuler<kbd class="se-kbd">Ctrl Z</kbd></button>` : ''}`;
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

// « Copier l'email »: the clipboard when the browser allows it, else the
// address is shown in the toast (faked fallback).
function copyEmail(id, btn) {
  const s = S();
  const o = s.orders.find((x) => x.id === id);
  if (!o) return;
  const c = custOf(s, o);
  const done = () => { SITE.toast(`Email copié : ${c.email}`); FX.pop(btn); };
  try { navigator.clipboard.writeText(c.email).then(done, () => SITE.toast(`Email : ${c.email}`)); } catch (_) { SITE.toast(`Email : ${c.email}`); }
}

/* ---------------------------------------------------------------- URL */

function readUrl() {
  const p = new URLSearchParams(location.search);
  ui.period = ['day', 'week', 'month'].includes(p.get('period')) ? p.get('period') : 'week';
  ui.trend = p.get('trend') === 'falls' ? 'down' : 'up';
}
function writeUrl() {
  const p = new URLSearchParams();
  if (ui.period !== 'week') p.set('period', ui.period);
  if (ui.trend === 'down') p.set('trend', 'falls');
  const qs = p.toString();
  history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '') + location.hash);
}

/* -------------------------------------------------------------- events */

app.addEventListener('click', (e) => {
  const t = e.target;
  const per = t.closest('[data-period]');
  if (per) { e.preventDefault(); if (ui.period !== per.dataset.period) { ui.period = per.dataset.period; ui.openCol = null; writeUrl(); render(); FX.pop(per); } return; }
  const tr = t.closest('[data-trend-tab]');
  if (tr) { e.preventDefault(); if (ui.trend !== tr.dataset.trendTab) { ui.trend = tr.dataset.trendTab; writeUrl(); render(); FX.pop($('[data-trend-tab][aria-current]', app)); } return; }
  const sum = t.closest('.op-legend > summary');
  if (sum) { e.preventDefault(); ui.legend = !ui.legend; render(); return; }
  const todo = t.closest('[data-todo="trend"] a');
  if (todo && !ui.firstDays && ui.trend !== 'up') { ui.trend = 'up'; writeUrl(); render(); }
  const z = t.closest('[data-zoom]');
  if (z) { openZoom(z.dataset.zoom, z.dataset.fk); return; }
  const more = t.closest('[data-act="top"]');
  if (more) { openModal(more.dataset.fk); return; }
  if (t.closest('[data-act="palette"]')) { SITE.toast('Palette de commandes : à venir dans le prototype.'); return; }
  const cp = t.closest('[data-copy]');
  if (cp) { copyEmail(cp.dataset.copy, cp); return; }
  const cn = t.closest('[data-cancel]');
  if (cn) { cancelOrder(cn.dataset.cancel); return; }
  // Chart: a tap opens a column's tooltip (hover does it with a mouse).
  const col = t.closest('[data-col]');
  if (col) {
    const i = Number(col.dataset.col);
    ui.openCol = ui.openCol === i ? null : i;
    $$('.db-col', app).forEach((x) => x.classList.toggle('is-open', Number(x.dataset.col) === ui.openCol));
    if (ui.openCol != null) band(col.closest('.db-chart-area'), col);
    else if (e.pointerType && e.pointerType !== 'mouse') band(col.closest('.db-chart-area'), null);
    return;
  }
});
// Chart hover: one highlight band glides from column to column (transform
// only) instead of each column switching its own background; the tooltip
// fades in place and never takes the pointer (db.css), so the column
// under it keeps the hover.
function band(area, col) {
  const h = area && $('.db-hover', area);
  if (!h) return;
  if (!col) { h.classList.remove('is-on', 'is-gliding'); return; }
  const a = area.getBoundingClientRect(), r = col.getBoundingClientRect();
  h.classList.toggle('is-gliding', h.classList.contains('is-on'));
  h.style.transform = `translateX(${(r.left - a.left).toFixed(2)}px) scaleX(${r.width.toFixed(2)})`;
  h.classList.add('is-on');
}
app.addEventListener('pointerover', (e) => {
  const col = e.target.closest('.db-col');
  if (col) band(col.closest('.db-chart-area'), col);
});
app.addEventListener('pointerout', (e) => {
  const area = e.target.closest('.db-chart-area');
  if (!area || (e.relatedTarget && area.contains(e.relatedTarget))) return;
  band(area, ui.openCol != null ? $(`.db-col[data-col="${ui.openCol}"]`, area) : null);
});
$('#db-modal-layer').addEventListener('click', (e) => {
  if (e.target.closest('[data-modal-close]')) { closeModal(); return; }
  const z = e.target.closest('[data-zoom]');
  if (z) openZoom(z.dataset.zoom, z.dataset.fk);
});
$('#op-zoom-layer').addEventListener('click', (e) => { if (e.target.closest('[data-zoom-close]')) closeZoom(); });
document.addEventListener('pointerdown', (e) => {
  if (ui.legend && !e.target.closest('.op-legend') && !e.target.closest('#mock')) { ui.legend = false; render(); }
  if (ui.openCol != null && !e.target.closest('[data-col]')) {
    ui.openCol = null;
    $$('.db-col.is-open', app).forEach((x) => x.classList.remove('is-open'));
    const area = $('.db-chart-area', app);
    // Touch keeps :hover stuck on the last tapped column: only a mouse still over the chart keeps the band.
    if (area && (e.pointerType !== 'mouse' || !$('.db-col:hover', area))) band(area, null);
  }
});
const inField = (x) => x && (x.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(x.tagName));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (ui.zoom) { e.preventDefault(); closeZoom(); return; }
    if (ui.modal) { e.preventDefault(); closeModal(); return; }
    if (ui.legend) { ui.legend = false; render(); const sm = $('.op-legend > summary', app); if (sm) sm.focus(); return; }
    if (ui.openCol != null) { ui.openCol = null; $$('.db-col.is-open', app).forEach((x) => x.classList.remove('is-open')); }
  }
  // Focus stays inside the zoom (its only control is the cross) and the modal.
  if (e.key === 'Tab' && ui.zoom) { e.preventDefault(); $('#op-zoom-layer .op-zoom-close').focus(); return; }
  if (e.key === 'Tab' && ui.modal) {
    const f = $$('#db-modal-layer a[href], #db-modal-layer button:not([tabindex="-1"])');
    if (!f.length) return;
    const i = f.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
  }
  if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z' && !inField(e.target) && !ui.modal) { e.preventDefault(); $('#op-toast').hidden = true; undoLast(); }
});
SITE.on('help', () => SITE.toast('Raccourcis : Ctrl Z annuler la dernière annulation de commande · Échap fermer l’agrandissement, le top ou la légende · Ctrl K palette (à venir).'));

/* ----------------------------------------------------- loading (faked) */

// Faked round trip: 400 ms of skeletons on load (1,6 s with « Simuler un
// chargement lent »); « Rester en chargement » keeps them until switched off.
let loadT;
function load() {
  clearTimeout(loadT);
  ui.loading = true;
  closeModal(); closeZoom();
  render();
  if (ui.hold) return;
  loadT = setTimeout(() => { ui.loading = false; render(); }, ui.slow ? 1600 : 400);
}

SITE.addMock('Recharger le tableau de bord', load);
SITE.addMock(() => `Simuler un chargement lent (bascule) : ${ui.slow ? 'oui' : 'non'}`, () => { ui.slow = !ui.slow; SITE.toast(ui.slow ? 'Chargement lent : 1,6 s' : 'Chargement normal'); });
SITE.addMock(() => `Rester en chargement (bascule) : ${ui.hold ? 'oui' : 'non'}`, () => {
  ui.hold = !ui.hold;
  if (ui.hold) { load(); SITE.toast('Le tableau de bord reste en chargement'); } else load();
});
SITE.addMock(() => `Premiers jours (boutique neuve) : ${ui.firstDays ? `${ui.firstDays} ${plural(ui.firstDays, 'relevé', 'relevés')} de prix sur 8` : 'non'}`, () => {
  ui.firstDays = FIRST_DAYS[(FIRST_DAYS.indexOf(ui.firstDays) + 1) % FIRST_DAYS.length];
  try { sessionStorage.setItem('tnt-db-first-days', String(ui.firstDays)); } catch (_) {}
  ui.legend = false;
  SITE.toast(ui.firstDays ? `Premiers jours : ${ui.firstDays} ${plural(ui.firstDays, 'relevé', 'relevés')} de prix, ventes passées masquées` : 'Données complètes de la boutique');
  load();
});

readUrl();
// Another tab (or this one) changed the world: re-render in place, no
// skeleton; an open modal follows.
SITE.subscribe(() => { if (!ui.loading) render(); });
load();
if (location.hash) setTimeout(() => { const x = document.getElementById(location.hash.slice(1)); if (x && !ui.loading) x.scrollIntoView(); }, 450);

})();
