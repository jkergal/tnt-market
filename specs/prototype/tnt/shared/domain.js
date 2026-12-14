/* TNT Market — read helpers on the fake world (no state of their own).
   Loaded after store.js, before frame.js. Every page reads the world
   through these helpers so search, prices, trends and availability follow
   the same rules everywhere:
   - search: .project/ux.md 4.1 (word-start matching in five languages,
     set code + number, no typo tolerance);
   - sale price: pricing rules of 8.13 (data.js pricingRules);
   - price trend: the five levels of 4.12;
   - available quantity: glossary (stock minus copies held by orders). */
(function () {
'use strict';

const SITE = window.SITE;
const LANGS = ['en', 'fr', 'de', 'it', 'es'];

// Index cache, rebuilt when the state object changes (reset, other tab).
let cacheFor = null;
let IDX = null;
function idx(s) {
  if (cacheFor === s && IDX) return IDX;
  const card = new Map(s.cards.map((c) => [c.id, c]));
  const printing = new Map(s.printings.map((p) => [p.id, p]));
  const set = new Map(s.sets.map((x) => [x.code, x]));
  const printingsOf = new Map();
  s.printings.forEach((p) => {
    if (!printingsOf.has(p.cardId)) printingsOf.set(p.cardId, []);
    printingsOf.get(p.cardId).push(p);
  });
  const snaps = new Map();
  s.priceSnapshots.forEach((x) => {
    const k = x.printingId + '|' + x.finish;
    if (!snaps.has(k)) snaps.set(k, []);
    snaps.get(k).push(x);
  });
  snaps.forEach((arr) => arr.sort((a, b) => a.date.localeCompare(b.date)));
  cacheFor = s;
  IDX = { card, printing, set, printingsOf, snaps };
  return IDX;
}

/* ---------------------------------------------------------------- labels */

const condName = (s, code) => (s.conditions.find((c) => c.code === code) || {}).name || code;
const langName = (s, code) => (s.languages.find((l) => l.code === code) || {}).name || code;
const finishLabel = (s, code) => (s.finishes.find((f) => f.code === code) || {}).label || code;
const card = (s, id) => idx(s).card.get(id);
const printing = (s, id) => idx(s).printing.get(id);
const setOf = (s, code) => idx(s).set.get(code);
const printingsOf = (s, cardId) => idx(s).printingsOf.get(cardId) || [];
// Name in a language, English when the card has none (4.1).
const nameIn = (c, lang) => (c.names[lang] || c.names.en);
const staffMember = (s, id) => s.staff.find((u) => u.id === id);
const currentStaff = (s) => staffMember(s, s.session.staffId) || s.staff[0];

/* ---------------------------------------------------------------- search */

// Case, accents and punctuation ignored; apostrophes removed so "urzas"
// finds "Urza's"; no typo tolerance (4.1).
function norm(str) {
  return String(str || '')
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/['’`´]/g, '')
    .replace(/[^a-z0-9★]+/g, ' ')
    .trim();
}
const words = (str) => norm(str).split(' ').filter(Boolean);
const isNumberToken = (t) => /^\d+[a-z★]*$/.test(t);

/* search(s, query, { lockCodes }) →
   { kind: 'empty' }
   { kind: 'printings', printings, exact, why: 'number' | 'number-all' | 'code-number' }   exact then partial numbers
   { kind: 'cards', results: [{ card, lang, rank }] }                 best first
   { kind: 'none' }
   rank: 0 exact name, 1 name prefix, 2 name words, 3 other fields (4.1). */
function search(s, query, opts) {
  const lockCodes = (opts && opts.lockCodes) || null;
  const q = norm(query);
  if (!q) return { kind: 'empty' };
  const toks = q.split(' ');
  const I = idx(s);

  // Collector numbers match exactly or by their start ("13" finds #13, then
  // #130, #138…): exact first, then by number. `exact` counts exact hits.
  const byNumber = (list, tok) => {
    const ex = list.filter((p) => norm(p.number) === tok);
    const pre = list.filter((p) => norm(p.number) !== tok && norm(p.number).startsWith(tok))
      .sort((a, b) => (parseInt(a.number, 10) || 0) - (parseInt(b.number, 10) || 0) || a.number.localeCompare(b.number) || a.setCode.localeCompare(b.setCode));
    return { printings: ex.concat(pre), exact: ex.length };
  };
  // A bare number with a set lock: looked up locally in the locked sets.
  if (lockCodes && toks.length === 1 && isNumberToken(toks[0])) {
    const r = byNumber(s.printings.filter((p) => lockCodes.includes(p.setCode)), toks[0]);
    return r.printings.length ? { kind: 'printings', printings: r.printings, exact: r.exact, why: 'number' } : { kind: 'none' };
  }
  // A bare number without a set lock: every set (prototype extension of
  // 4.1), exact numbers first (most recent set first), then by number.
  if (!lockCodes && toks.length === 1 && isNumberToken(toks[0])) {
    const rel = (p) => (I.set.get(p.setCode) || {}).releasedAt || '';
    const r = byNumber(s.printings.slice().sort((a, b) => rel(b).localeCompare(rel(a))), toks[0]);
    if (r.printings.length) return { kind: 'printings', printings: r.printings, exact: r.exact, why: 'number-all' };
  }
  // Set code + collector number: the exact printing first (4.1).
  if (toks.length === 2 && I.set.has(toks[0].toUpperCase()) && isNumberToken(toks[1])) {
    const code = toks[0].toUpperCase();
    const r = byNumber(s.printings.filter((p) => p.setCode === code), toks[1]);
    if (r.printings.length) return { kind: 'printings', printings: r.printings, exact: r.exact, why: 'code-number' };
  }

  const results = [];
  s.cards.forEach((c) => {
    const prints = I.printingsOf.get(c.id) || [];
    const other = new Set();
    prints.forEach((p) => {
      other.add(norm(p.setCode));
      words((I.set.get(p.setCode) || {}).name).forEach((w) => other.add(w));
    });
    words(c.typeLine).forEach((w) => other.add(w));
    let best = null;
    LANGS.forEach((lang) => {
      if (!c.names[lang]) return;
      const n = norm(c.names[lang]);
      const nw = n.split(' ');
      const tokOk = toks.every((t) => nw.some((w) => w.startsWith(t)) || [...other].some((w) => w.startsWith(t)));
      if (!tokOk) return;
      const nameOnly = toks.every((t) => nw.some((w) => w.startsWith(t)));
      const rank = n === q ? 0 : n.startsWith(q) ? 1 : nameOnly ? 2 : 3;
      if (!best || rank < best.rank) best = { card: c, lang, rank };
    });
    if (best) results.push(best);
  });
  if (!results.length) return { kind: 'none' };
  results.sort((a, b) => a.rank - b.rank || (inStockCount(s, b.card.id) > 0) - (inStockCount(s, a.card.id) > 0) || nameIn(a.card, 'en').localeCompare(nameIn(b.card, 'en')));
  return { kind: 'cards', results };
}

/* ----------------------------------------------------------------- prices */

const round2 = (n) => Math.round(n * 100) / 100;

// The 8 daily snapshots (J-7 … today) of a printing and finish.
const snapshots = (s, printingId, finish) => (idx(s).snaps.get(printingId + '|' + finish) || []).slice(-8);

// 4.12: P0 = last snapshot, P7 = the one 7 days earlier; both thresholds
// required; evaluated top to bottom on unrounded values.
function trend(s, printingId, finish) {
  const series = snapshots(s, printingId, finish);
  const p0 = series.length ? series[series.length - 1].trend : null;
  const p7 = series.length === 8 ? series[0].trend : null;
  if (p0 == null || p7 == null) return { available: false, series, p0, p7 };
  const delta = p0 - p7;
  const r = delta / p7;
  let level = 'Stable', key = 'flat';
  if (r >= 0.20 && delta >= 3) { level = 'Forte hausse'; key = 'strong-up'; }
  else if (r >= 0.05 && delta >= 0.5) { level = 'Hausse'; key = 'up'; }
  else if (r <= -0.20 && delta <= -3) { level = 'Forte baisse'; key = 'strong-down'; }
  else if (r <= -0.05 && delta <= -0.5) { level = 'Baisse'; key = 'down'; }
  return { available: true, series, p0, p7, delta, r, level, key };
}

// Sale price by the pricing rules (8.13), from today's trend price.
function salePrice(s, printingId, finish, condition, language) {
  const series = snapshots(s, printingId, finish);
  const p0 = series.length ? series[series.length - 1].trend : null;
  if (p0 == null) return null;
  const R = s.pricingRules;
  const v = p0 * R.coefficient * (1 - (R.conditionDiscounts[condition] || 0)) * (1 - (R.languageDiscounts[language] || 0));
  return Math.max(R.floor, round2(v));
}

// Price of a stock line: manual override or live rule price.
const linePrice = (s, sl) => (sl.priceMode === 'manual' && sl.price != null ? sl.price : salePrice(s, sl.printingId, sl.finish, sl.condition, sl.language));

/* ------------------------------------------------------------------ stock */

const HOLDING = ['received', 'ready'];
function held(s, stockLineId) {
  let n = 0;
  s.orders.forEach((o) => {
    if (!HOLDING.includes(o.status)) return;
    o.lines.forEach((l) => { if (l.stockLineId === stockLineId && !l.missing) n += l.quantity; });
  });
  return n;
}
const available = (s, sl) => Math.max(0, sl.quantity - held(s, sl.id));
function inStockCount(s, cardId) {
  const ids = new Set(printingsOf(s, cardId).map((p) => p.id));
  return s.stockLines.reduce((n, sl) => n + (ids.has(sl.printingId) ? available(s, sl) : 0), 0);
}
const ordersToPrepare = (s) => s.orders.filter((o) => o.status === 'received').length;

/* ------------------------------------------------------------- storefront */

// Mana value from a cost ("{3}{G}{W}" → 5; X counts 0; a double-faced
// card uses its front cost).
function manaValue(c) {
  return (String(c.manaCost || '').match(/\{([^}]+)\}/g) || []).reduce((n, t) => {
    const v = t.slice(1, -1);
    return n + (/^\d+$/.test(v) ? Number(v) : v === 'X' ? 0 : 1);
  }, 0);
}
// Copies a customer can reserve: stock lines with available copies.
// pred: optional extra test on the line (copy filters of the search).
const sellable = (s, printingId, pred) => s.stockLines.filter((sl) => sl.printingId === printingId && available(s, sl) > 0 && (!pred || pred(sl)));
const availableOf = (s, printingId, pred) => sellable(s, printingId, pred).reduce((n, sl) => n + available(s, sl), 0);
// Lowest sale price among the copies of a printing (null = none).
function fromPrice(s, printingId, pred) {
  const prices = sellable(s, printingId, pred).map((sl) => linePrice(s, sl)).filter((p) => p != null);
  return prices.length ? Math.min(...prices) : null;
}
// Cardmarket reference (today's trend) of a printing: Normal first, else
// its first finish (4.3: shown only on sold-out search tiles).
function refPrice(s, p) {
  for (const f of ['normal'].concat(p.finishes)) {
    const series = snapshots(s, p.id, f);
    const v = series.length ? series[series.length - 1].trend : null;
    if (v != null) return v;
  }
  return null;
}
// Storefront stock wording (4.3): tiles say "Version en stock", rails and
// suggestions "En stock · 12", lines "3 disponibles"; 1 → "Plus que 1".
function stockLabel(n, kind) {
  if (n <= 0) return { cls: 'out', text: 'Épuisé' };
  if (n === 1) return { cls: 'low', text: 'Plus que 1' };
  return { cls: 'in', text: kind === 'tile' ? 'Version en stock' : kind === 'line' ? n + ' disponibles' : 'En stock · ' + n };
}
// Cart (8.5): lines hold stock line ids; the header badge counts lines.
const cartQty = (s, stockLineId) => s.cart.lines.reduce((n, l) => n + (l.stockLineId === stockLineId ? l.quantity : 0), 0);

/* ------------------------------------------------------------ audit log */

// Stock line changes (constitution IV, 8.10 "Journal" and line history):
// kind 'add' | 'qty' | 'attr' | 'remove' | 'price' | 'undo'. before /
// after hold only the fields the change touched: qty (available copies;
// copies added for an add), price + priceMode, condition, language,
// finish, printingId; null = no line (before an add, after a removal).
// line: the attributes of the line when the change was made.
const KIND_LABEL = { add: 'Ajout', qty: 'Quantité', attr: 'Attributs', remove: 'Retrait', price: 'Prix', undo: 'Annulation' };
const lineSnap = (sl) => ({ printingId: sl.printingId, condition: sl.condition, language: sl.language, finish: sl.finish });
function audit(st, sl, kind, before, after, extra) {
  return Object.assign({ id: uid('au'), at: nowIso(), staffId: st.session.staffId, type: 'stock.' + kind, kind, stockLineId: sl.id, line: lineSnap(sl), before, after, note: '' }, extra || {});
}
// Only stock line changes, newest first (session starts and order status
// changes are not part of the Journal).
const stockAudit = (s) => s.auditLog.filter((e) => e.kind).sort((a, b) => b.at.localeCompare(a.at));
// HTML of one side of an entry ("Quantité 4", "4 ex. · 45,76 € (règle)",
// "État NM · Langue FR"…). Every interpolated value is escaped.
const escH = (x) => String(x ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function auditValue(s, e, side) {
  const v = e[side];
  if (!v) return side === 'before' ? 'Aucune ligne' : 'Ligne retirée';
  const parts = [];
  if (v.printingId) { const p = printing(s, v.printingId); parts.push(`Version <b>${escH(p ? p.setCode + ' #' + p.number : v.printingId)}</b>`); }
  if (v.condition) parts.push(`État <b>${escH(v.condition)}</b>`);
  if (v.language) parts.push(`Langue <b>${escH(v.language)}</b>`);
  if (v.finish) parts.push(`Finition <b>${escH(finishLabel(s, v.finish))}</b>`);
  const hasPrice = v.priceMode != null;
  if (v.qty != null) parts.push(hasPrice ? `<span class="se-num">${v.qty}</span> ex.` : `Quantité <span class="se-num">${v.qty}</span>`);
  if (hasPrice) parts.push(`<span class="se-num">${escH(euro(v.price))}</span> <span class="se-muted">(${v.priceMode === 'manual' ? 'manuel' : 'règle'})</span>`);
  return parts.join(' · ') || '—';
}
// Drops the fields a change left as they were (price and priceMode go
// together); keeps qty when nothing else is left.
function trimSame(b, a) {
  if (!b || !a) return [b, a];
  const B = Object.assign({}, b), A = Object.assign({}, a);
  if (B.price === A.price && B.priceMode === A.priceMode) { delete B.price; delete B.priceMode; delete A.price; delete A.priceMode; }
  ['qty', 'condition', 'language', 'finish', 'printingId'].forEach((k) => { if (k in B && B[k] === A[k]) { delete B[k]; delete A[k]; } });
  if (!Object.keys(B).length && !Object.keys(A).length) { B.qty = b.qty; A.qty = a.qty; }
  return [B, A];
}
// Plain text of a change, for undo notes: "Quantité 2 → 3".
function auditSummary(s, e) {
  const txt = (side) => auditValue(s, e, side).replace(/<[^>]+>/g, '');
  return `${KIND_LABEL[e.kind]} ${txt('before')} → ${txt('after')}`;
}

/* ------------------------------------------------------- stock helpers */

// Orders holding copies of a stock line: [{ number, quantity }].
function heldBy(s, stockLineId) {
  const out = [];
  s.orders.forEach((o) => {
    if (!HOLDING.includes(o.status)) return;
    const q = o.lines.reduce((n, l) => n + (l.stockLineId === stockLineId && !l.missing ? l.quantity : 0), 0);
    if (q) out.push({ number: o.number, quantity: q });
  });
  return out;
}
const condIndex = (s, code) => s.conditions.findIndex((c) => c.code === code);

/* ------------------------------------------------------------- formatting */

const euroFmt = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' });
const euro = (n) => (n == null ? '—' : euroFmt.format(n));
// Explicit sign, typographic minus (4.12: "+2,42 €", "−3,90 €").
const signedEuro = (n) => (n >= 0 ? '+' : '−') + euroFmt.format(Math.abs(n));
const signedPct = (r) => (r >= 0 ? '+' : '−') + Math.round(Math.abs(r) * 100) + ' %';
const dayFmt = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' });
const timeFmt = new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit' });
const dayShort = (iso) => dayFmt.format(new Date(iso));
const dayTime = (iso) => dayFmt.format(new Date(iso)) + ' à ' + timeFmt.format(new Date(iso));
// "11 h 42" (8.10 Journal and line history).
const hm = (iso) => { const d = new Date(iso); return d.getHours() + ' h ' + pad(d.getMinutes()); };
// Day headings of the Journal and line history: "Aujourd’hui · 10 déc.
// 2026", "Hier · 9 déc. 2026", "Lundi 7 déc. 2026" (relative to world.today).
const fullFmt = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
const wdFmt = new Intl.DateTimeFormat('fr-FR', { weekday: 'long' });
function dayHeading(s, iso) {
  const day = iso.slice(0, 10);
  const d = new Date(day + 'T12:00:00');
  const t = new Date(s.world.today + 'T12:00:00');
  const diff = Math.round((t - d) / 86400000);
  const full = fullFmt.format(d);
  if (diff === 0) return 'Aujourd’hui · ' + full;
  if (diff === 1) return 'Hier · ' + full;
  const wd = wdFmt.format(d);
  return wd.charAt(0).toUpperCase() + wd.slice(1) + ' ' + full;
}
// Days between a stamp and world.today (0 = today).
const daysAgo = (s, iso) => Math.round((new Date(s.world.today + 'T12:00:00') - new Date(iso.slice(0, 10) + 'T12:00:00')) / 86400000);
// "Now" of the fake world: the fake today (world.today) at the real time
// of day, so new adds sort after the seed and dates stay consistent with
// the snapshots. The fake day never changes while the real clock goes on
// (an add made yesterday at 22:15 is stored as today 22:15), so the clock
// is kept monotonic: a time not after the latest stamp of the world (or
// the last one issued) becomes that stamp + 1 ms. Milliseconds also break
// ties between adds within the same second. Seed stamps have no
// milliseconds; "…:00" < "…:00.001" as strings, so sorting stays right.
let lastIssued = '';
const pad = (n, w) => String(n).padStart(w || 2, '0');
const stampOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}.${pad(d.getMilliseconds(), 3)}`;
function latestStamp(s) {
  let max = lastIssued;
  const see = (x) => { if (x && x > max) max = x; };
  s.entrySessions.forEach((se) => { see(se.startedAt); see(se.lastAddAt); see(se.endedAt); se.lines.forEach((l) => see(l.at)); });
  s.stockLines.forEach((sl) => see(sl.addedAt));
  s.auditLog.forEach((a) => see(a.at));
  // Orders and sales too (dashboard: a pick-up is never stamped before the
  // last one of the seed).
  s.orders.forEach((o) => o.history.forEach((h) => see(h.at)));
  s.sales.forEach((x) => see(x.at));
  return max;
}
function nowIso() {
  const s = SITE.state();
  const t = new Date();
  let iso = s.world.today + 'T' + stampOf(t).slice(11);
  const floor = latestStamp(s);
  if (floor && iso <= floor) iso = stampOf(new Date(new Date(floor).getTime() + 1));
  lastIssued = iso;
  return iso;
}
// Colour glow key, the one rule behind every colour halo of the site (search
// filter page halo, card page, home arrival tiles, stock entry stage):
// a list of colours (a card's `colors`, W U B R G C, or the search colour
// filter, w u b r g c) → 'w' | 'u' | 'b' | 'r' | 'g' for one colour, 'm'
// (multicolour, gold) for several, 'c' (colourless, silver) for colourless
// only, null for an empty list. The CSS maps the key to a colour
// (`[data-glow]` / `[data-mana-glow]` → `--tnt-glow`, shared/base.css).
function glowKey(colors) {
  const keys = [...new Set((colors || []).map((c) => String(c).toLowerCase()))];
  if (!keys.length) return null;
  const hued = keys.filter((k) => k !== 'c');
  if (!hued.length) return 'c';
  return hued.length === 1 ? hued[0] : 'm';
}
const uid = (prefix) => prefix + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

SITE.world = {
  norm, search, condName, langName, finishLabel, card, printing, setOf, printingsOf, nameIn,
  staffMember, currentStaff, snapshots, trend, salePrice, linePrice, held, available, inStockCount,
  ordersToPrepare, euro, signedEuro, signedPct, dayShort, dayTime, nowIso, uid,
  manaValue, sellable, availableOf, fromPrice, refPrice, stockLabel, cartQty,
  KIND_LABEL, lineSnap, audit, trimSame, stockAudit, auditValue, auditSummary, heldBy, condIndex, hm, dayHeading, daysAgo, glowKey,
};

})();
