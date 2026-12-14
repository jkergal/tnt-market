/* TNT Market — storefront search autocomplete (ux.md 4.1, D9, D10).
   One component for every storefront search field: the central field of
   /home/ and the header field of the other storefront pages. Loaded after
   fx.js; it attaches itself to the header field (#sf-q) when the page has
   one, and pages with their own field call SITE.autocomplete(input, opts).
   Markup and classes: specs/mockup/tnt/home/consolidated/autocomplete-open.html
   and autocomplete-set-code.html (CSS in shared/frames/storefront.css).

   Storefront choice rules (4.1, amends D10), not the stock entry ones
   (D38, D39); the stock entry combobox is only the interaction model:
   - no row is highlighted until an arrow key or a mouse hover;
   - Enter with no highlighted row opens the results (the form submits);
     Enter on a highlighted row opens that row's destination: the card page
     (name row), the card page on that printing (« Cette version »), the
     results (« Voir tous les résultats pour « … » »);
   - arrows move the highlight (down past the last row comes back to the
     field, with nothing highlighted); Escape closes the list and keeps the
     text; a click opens a row; the page under the open list is dimmed and
     inert; while new suggestions load, the previous ones stay visible. */
(function () {
'use strict';

const SITE = window.SITE;
const W = SITE.world;
const { $, esc, link, icon } = SITE;

const MAX_ROWS = 5;
// Faked: the suggestions "come from the server" after this delay; the
// previous rows stay on screen meanwhile (4.1 "no flicker").
const LATENCY = 120;
const DESKTOP_KBD = '<kbd class="se-kbd" aria-hidden="true">Entrée</kbd>';

/* ------------------------------------------------------------ rows */

// Bold the start of each name word that a typed word matched (hm-match).
function mark(text, toks) {
  return text.split(/(\s+)/).map((part) => {
    const n = W.norm(part).replace(/ /g, '');
    const t = toks.filter((x) => n.startsWith(x)).sort((a, b) => b.length - a.length)[0];
    if (!t) return esc(part);
    let i = 1;
    while (i < part.length && W.norm(part.slice(0, i)).replace(/ /g, '').length < t.length) i++;
    return `<span class="hm-match">${esc(part.slice(0, i))}</span>${esc(part.slice(i))}`;
  }).join('');
}

// The name in the matched language, then the other of French (interface
// language) and English when it differs (« Foudre · Lightning Bolt »,
// « Blitzschlag · Foudre »). A card with no French name shows English.
function names(c, lang) {
  const first = W.nameIn(c, lang);
  const other = lang === 'fr' ? c.names.en : (c.names.fr || c.names.en);
  return { first, second: other && other !== first ? other : null };
}

// Printing a name row opens: the cheapest in stock, else the most recent
// (same rule as the search tiles, 8.2).
function target(s, prints) {
  const priced = prints.map((p) => ({ p, v: W.fromPrice(s, p.id) })).filter((x) => x.v != null).sort((a, b) => a.v - b.v);
  if (priced.length) return priced[0].p;
  const rel = (p) => (W.setOf(s, p.setCode) || {}).releasedAt || '';
  return prints.slice().sort((a, b) => rel(b).localeCompare(rel(a)))[0];
}

function thumb(c, p) {
  if (p && p.image) return `<span class="hm-opt-thumb" aria-hidden="true"><img class="se-card-img" src="${p.image}" alt="" width="488" height="680"></span>`;
  const ini = (c.names.en.match(/\b\p{L}/gu) || ['?']).slice(0, 2).join('').toUpperCase();
  return `<span class="hm-opt-thumb" aria-hidden="true"><span class="hm-opt-ph">${esc(ini)}</span></span>`;
}

function meta(count, n, from) {
  const st = W.stockLabel(n, 'rail');
  return `<span class="hm-opt-meta"><span class="hm-opt-count">${count}</span><span class="se-sep" aria-hidden="true">·</span><span class="sf-stock sf-stock--${st.cls}">${st.text}</span>${n > 0 && from != null ? `<span class="se-sep" aria-hidden="true">·</span><span>dès <b class="se-num">${W.euro(from)}</b></span>` : ''}</span>`;
}

function cardRow(s, r, toks) {
  const c = r.card;
  const prints = W.printingsOf(s, c.id);
  const to = target(s, prints);
  const prices = prints.map((p) => W.fromPrice(s, p.id)).filter((v) => v != null);
  // When the French name matches too (« ragav »), it is the matched one:
  // the interface language wins a tie (search() tries English first).
  const frWords = c.names.fr ? W.norm(c.names.fr).split(' ') : [];
  const lang = r.lang !== 'fr' && frWords.length && toks.every((t) => frWords.some((w) => w.startsWith(t))) ? 'fr' : r.lang;
  const nm = names(c, lang);
  const v = prints.length;
  return {
    key: 'c:' + c.id,
    href: link('/card/', { id: to.id }),
    label: nm.first,
    html: `${thumb(c, to.image ? to : prints.find((p) => p.image))}<span class="hm-opt-text"><span class="hm-opt-name">${mark(nm.first, toks)}${nm.second ? ' · ' + esc(nm.second) : ''}</span>${meta(`${v} version${v > 1 ? 's' : ''}`, W.inStockCount(s, c.id), prices.length ? Math.min(...prices) : null)}</span>`,
  };
}

function printingRow(s, p) {
  const c = W.card(s, p.cardId);
  const set = W.setOf(s, p.setCode);
  const nm = names(c, 'fr');
  return {
    key: 'p:' + p.id,
    href: link('/card/', { id: p.id }),
    label: `${nm.first}, ${p.setCode} #${p.number}`,
    html: `${thumb(c, p)}<span class="hm-opt-text"><span class="hm-opt-print"><span class="se-setcode">${esc(p.setCode)}</span><span class="se-num">#${esc(p.number)}</span><span>${esc(set ? set.name : '')}</span></span><span class="hm-opt-name"><span class="hm-match">${esc(nm.first)}</span>${nm.second ? ' · ' + esc(nm.second) : ''}</span>${meta('Cette version', W.availableOf(s, p.id), W.fromPrice(s, p.id))}</span>`,
  };
}

// Rows for a query: a set code + number gives its printings (the exact
// one first, then the numbers starting with the typed digits, 4.1 and the
// D39 extension); a name gives card rows, best first (exact, prefix,
// other fields; in stock first at equal rank). A bare number is not an
// autocomplete on the storefront (open point of ux.md 10.2): no row.
function rowsFor(s, q) {
  const r = W.search(s, q);
  if (r.kind === 'printings' && r.why === 'code-number') return r.printings.slice(0, MAX_ROWS).map((p) => printingRow(s, p));
  if (r.kind === 'cards') { const toks = W.norm(q).split(' '); return r.results.slice(0, MAX_ROWS).map((x) => cardRow(s, x, toks)); }
  return [];
}

/* ------------------------------------------------------------ widget */

let seq = 0;

// attach(input, { combo, under }) — combo: the element that holds the form
// and the list (position: relative); under: () => the elements dimmed and
// made inert while the list is open.
function attach(input, opts) {
  const combo = opts.combo;
  const form = input.form;
  const under = opts.under || (() => []);
  const id = input.id + '-list';
  const n0 = ++seq;
  combo.insertAdjacentHTML('beforeend', `<ul class="hm-suggest" id="${id}" role="listbox" aria-label="Suggestions de cartes" data-testid="search-suggestions" hidden></ul><p class="se-visually-hidden" role="status" aria-live="polite" data-ac-status="${n0}"></p>`);
  const list = document.getElementById(id);
  const status = combo.querySelector(`[data-ac-status="${n0}"]`);
  input.setAttribute('role', 'combobox');
  input.setAttribute('aria-autocomplete', 'list');
  input.setAttribute('aria-expanded', 'false');
  input.setAttribute('aria-controls', id);

  let open = false;
  let items = [];        // rows + the « Voir tous les résultats » row
  let active = -1;       // highlighted row, -1 = none (4.1)
  let by = null;         // 'key' | 'pointer': what highlighted it
  let timer = 0;
  let exitAnim = null;
  let shownQ = null;

  function setUnder(on) {
    under().forEach((el) => {
      if (!el) return;
      el.classList.add('sf-under');
      // The class goes on first so the dimming eases in (opacity only).
      if (on) void el.offsetWidth;
      el.classList.toggle('is-under', on);
      el.inert = on;
    });
  }

  function setOpen(on) {
    if (on === open) return;
    open = on;
    input.setAttribute('aria-expanded', String(on));
    setUnder(on);
    if (exitAnim) { exitAnim.cancel(); exitAnim = null; }
    if (on) {
      list.hidden = false;
      list.inert = false;
      SITE.fx.enter(list, '0 -0.25rem');
      return;
    }
    setActive(-1);
    shownQ = null;
    // Closing: the reverse, a little faster; the list is already out of
    // the accessibility tree and inert while it fades.
    list.inert = true;
    const T = SITE.tok();
    exitAnim = SITE.fx.run(list, [{ opacity: 1, translate: '0 0' }, { opacity: 0, translate: '0 -0.25rem' }], { duration: T.base - 40, easing: T.easeIn, fill: 'forwards' });
    if (!exitAnim) { list.hidden = true; return; }
    const a = exitAnim;
    a.finished.then(() => { if (!open) list.hidden = true; a.cancel(); if (exitAnim === a) exitAnim = null; }, () => {});
  }

  function render(q) {
    const s = SITE.state();
    const rows = rowsFor(s, q);
    items = rows.concat([{ key: 'all', all: true, label: `Voir tous les résultats pour « ${q} »` }]);
    const opt = (it, i) => it.all
      ? `<li class="hm-opt hm-opt--all" id="${id}-all" role="option" aria-selected="false" data-i="${i}" data-testid="search-all-results">${icon('search')}<span>${esc(it.label)}</span></li>`
      : `<li class="hm-opt" id="${id}-${i}" role="option" aria-selected="false" data-i="${i}" data-testid="search-suggestion">${it.html}</li>`;
    list.innerHTML = (rows.length ? '' : `<li class="hm-none" role="presentation">${icon('search-x')}Aucune carte ne correspond à « ${esc(q)} »</li>`) + items.map(opt).join('');
    active = -1; by = null;
    input.removeAttribute('aria-activedescendant');
    if (q !== shownQ) status.textContent = rows.length ? `${rows.length} suggestion${rows.length > 1 ? 's' : ''}, flèches pour parcourir` : 'Aucune suggestion';
    shownQ = q;
  }

  function setActive(i, how) {
    const prev = list.querySelector('[aria-selected="true"]');
    if (prev) { prev.setAttribute('aria-selected', 'false'); const k = prev.querySelector('.se-kbd'); if (k) k.remove(); }
    active = i; by = i >= 0 ? how : null;
    const row = i >= 0 ? list.querySelector(`[data-i="${i}"]`) : null;
    if (!row) { input.removeAttribute('aria-activedescendant'); return; }
    row.setAttribute('aria-selected', 'true');
    row.insertAdjacentHTML('beforeend', DESKTOP_KBD);
    input.setAttribute('aria-activedescendant', row.id);
    if (how === 'key') row.scrollIntoView({ block: 'nearest' });
  }

  function refresh(now) {
    clearTimeout(timer);
    const q = input.value.trim();
    if (!q) { setOpen(false); return; }
    const go = () => { render(q); setOpen(true); };
    if (now) go(); else timer = setTimeout(go, LATENCY);
  }

  function choose(i) {
    const it = items[i];
    if (!it) return;
    setOpen(false);
    if (it.all) { if (form.requestSubmit) form.requestSubmit(); else form.dispatchEvent(new Event('submit', { cancelable: true })); return; }
    location.href = it.href;
  }

  input.addEventListener('input', () => refresh(false));
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (!open) {
        if (!input.value.trim()) return;
        e.preventDefault();
        refresh(true);
        setActive(e.key === 'ArrowDown' ? 0 : items.length - 1, 'key');
        return;
      }
      e.preventDefault();
      // Down past the last row (or up past the first) comes back to the
      // field: nothing highlighted, so Enter opens the results again.
      let next = active + (e.key === 'ArrowDown' ? 1 : -1);
      if (next >= items.length) next = -1;
      if (next < -1) next = items.length - 1;
      setActive(next, 'key');
    } else if (e.key === 'Enter') {
      if (open && active >= 0) { e.preventDefault(); choose(active); }
      else { clearTimeout(timer); setOpen(false); }   // the form submits: results
    } else if (e.key === 'Escape') {
      if (open) { e.preventDefault(); e.stopPropagation(); clearTimeout(timer); setOpen(false); }
    } else if (e.key === 'Tab') {
      setOpen(false);
    }
  });
  // A click in the field (list closed by Escape or a click outside) shows
  // the suggestions of its text again.
  input.addEventListener('click', () => { if (!open && input.value.trim()) refresh(true); });
  form.addEventListener('submit', () => { clearTimeout(timer); setOpen(false); });
  combo.addEventListener('focusout', (e) => { if (!combo.contains(e.relatedTarget)) { clearTimeout(timer); setOpen(false); } });
  // The list never takes focus: the field keeps it (ARIA combobox).
  list.addEventListener('pointerdown', (e) => e.preventDefault());
  list.addEventListener('click', (e) => { const row = e.target.closest('[data-i]'); if (row) choose(Number(row.dataset.i)); });
  // Hover highlights (pointermove: a list opening under a still mouse
  // highlights nothing); leaving the list drops a hover highlight.
  list.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const row = e.target.closest('[data-i]');
    if (row && Number(row.dataset.i) !== active) setActive(Number(row.dataset.i), 'pointer');
  });
  list.addEventListener('pointerleave', () => { if (by === 'pointer') setActive(-1); });
  document.addEventListener('pointerdown', (e) => { if (open && !combo.contains(e.target)) setOpen(false); });
  // The world changed (another tab: stock, prices): the open rows follow,
  // without an entrance and without moving the highlight.
  SITE.subscribe(() => {
    if (!open || shownQ == null) return;
    const keep = active, how = by;
    render(shownQ);
    if (keep >= 0 && keep < items.length) setActive(keep, how);
  });
  return { close: () => setOpen(false) };
}

SITE.autocomplete = attach;

// The header field of the storefront pages (every page but /home/).
const hq = $('#sf-q');
const combo = hq && hq.closest('[data-sf-combo]');
if (combo) attach(hq, { combo, under: () => [$('#sf-main'), $('.sf-footer')] });

})();
