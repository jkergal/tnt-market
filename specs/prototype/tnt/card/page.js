/* TNT Market — card page (storefront), ux.md 8.3 and 8.8.
   Source mockup: specs/mockup/tnt/card-page/consolidated/ (in-stock,
   printing-no-stock, double-faced, sold-out-everywhere). No real page
   exists: behaviour comes from ux.md 4.3, 4.7, 5, 8.3, 8.8 and the
   mockup README.

   /card/?id=<printing id>. Every state is computed from the shared world:
   the stock table lists the stock lines of the printing with available
   copies (stock minus copies held by orders), so an add in
   /admin/stock-entry/ or an edit in /admin/stock/ shows up here, live in
   other tabs too. "Ajouter" writes the cart (cart.lines); the header badge
   follows on every storefront page.

   Faked: the stock request (a short timer showing the skeleton rows,
   `loadStock`), its slow and failing variants (« Proto » panel). */
(function () {
'use strict';

const SITE = window.SITE;
const W = SITE.world;
const { $, $$, esc, icon, link, toast } = SITE;

const FINISH_ORDER = { normal: 0, foil: 1, etched: 2 };
const FORMATS = ['Modern', 'Legacy', 'Vintage', 'Commander', 'Pioneer'];
const LEGAL = { legal: 'Autorisée', banned: 'Bannie' };
const main = $('#sf-main');

let id = SITE.param('id') || 'mh2-138';
let phase = 'loading';       // stock: 'loading' | 'ready' | 'error'
let slow = false;
let failNext = false;
let loadT = 0;
let openCond = null;         // stock line id whose condition description is open
const qty = new Map();       // stepper value per stock line (page memory)

/* --------------------------------------------------------------- helpers */

const nameFr = (c) => W.nameIn(c, 'fr');
const finishCls = (f) => (f === 'normal' ? 'se-finish' : 'se-finish se-finish--' + f);
const plural = (n, one, many) => (n > 1 ? many : one);
function lastSearch(card) {
  // The back link returns to the last results page of this tab (per-tab
  // convenience), else to a search on the card name.
  try {
    const v = JSON.parse(sessionStorage.getItem('tnt-last-search') || 'null');
    if (v && v.url) return { href: v.url, label: v.q ? `Résultats pour « ${v.q} »` : 'Toutes les cartes' };
  } catch (_) {}
  return { href: link('/search/', { q: nameFr(card) }), label: `Résultats pour « ${nameFr(card)} »` };
}
function placeholder(name, p, extra) {
  return `<div class="sf-card-placeholder" role="img" aria-label="Illustration non disponible : ${esc(name)}"><b>${esc(name)}</b><span>${esc(p.setCode)} #${esc(p.number)}</span><span>${extra || 'Illustration à venir'}</span></div>`;
}
function manaCost(cost, mv) {
  return cost ? `${esc(cost)} (valeur de mana ${mv})` : `Aucun (valeur de mana ${mv})`;
}
// The stock lines a customer can reserve, sorted by finish, then
// condition (best first), then language and price (8.3).
function rows(s, p) {
  return W.sellable(s, p.id).sort((a, b) => (FINISH_ORDER[a.finish] - FINISH_ORDER[b.finish])
    || (W.condIndex(s, a.condition) - W.condIndex(s, b.condition))
    || (a.language === 'FR' ? -1 : b.language === 'FR' ? 1 : a.language.localeCompare(b.language))
    || (W.linePrice(s, a) - W.linePrice(s, b)));
}
// Other printings of the card with copies in stock (the displayed one excluded).
function others(s, card, p) {
  return W.printingsOf(s, card.id)
    .filter((x) => x.id !== p.id && W.availableOf(s, x.id) > 0)
    .sort((a, b) => ((W.setOf(s, b.setCode) || {}).releasedAt || '').localeCompare((W.setOf(s, a.setCode) || {}).releasedAt || '') || a.number.localeCompare(b.number, 'fr', { numeric: true }));
}

/* ---------------------------------------------------------------- blocks */

function art(card, p, set) {
  const name = nameFr(card);
  const front = p.image ? `<img class="se-card-img" src="${p.image}" alt="${esc(name)} — ${esc(p.setCode)} #${esc(p.number)}${card.faces ? ', face avant' : ''}" width="488" height="680" fetchpriority="high">` : placeholder(card.faces ? card.faces[0].name : name, p);
  const caption = `<figcaption class="cp-art-caption">${esc(set ? set.name : p.setCode)} · ${esc(p.setCode)} #${esc(p.number)}</figcaption>`;
  if (!card.faces) return `<figure class="cp-art" data-testid="card-image"><div class="cp-art-frame">${front}</div>${caption}</figure>`;
  // Double-faced: native radios, the CSS of the mockup swaps the faces.
  const back = card.faces[1];
  return `
    <figure class="cp-art" data-testid="card-image">
      <input class="cp-flip-input" type="radio" name="cp-face" id="cp-face-front" checked><input class="cp-flip-input" type="radio" name="cp-face" id="cp-face-back">
      <div class="cp-art-frame">
        <div class="cp-face--front">${p.image ? front : placeholder(card.faces[0].name, p, 'Face avant, illustration à venir')}</div>
        <div class="cp-face--back">${placeholder(back.name, p, 'Face arrière, illustration à venir')}</div>
      </div>
      <div class="cp-flip" role="group" aria-label="Face de la carte" data-testid="flip-card">
        <label for="cp-face-front">${icon('flip')}Recto</label>
        <label for="cp-face-back"><svg class="se-icon cp-flip-back" aria-hidden="true"><use href="#i-flip"/></svg>Verso</label>
      </div>
      ${caption}
    </figure>`;
}

function head(s, card, p, set, total, otherCount) {
  const en = W.nameIn(card, 'en');
  const summary = total >= 2
    ? `<p class="sf-stock sf-stock--in">En stock · ${total} exemplaires</p>`
    : total === 1 ? '<p class="sf-stock sf-stock--low">Plus que 1</p>'
      : `<p class="sf-stock sf-stock--out">${otherCount ? 'Épuisé pour cette version' : 'Épuisé'}</p>`;
  return `
      <header class="cp-head">
        <h1 class="cp-title" data-testid="card-name" tabindex="-1">${esc(nameFr(card))}</h1>
        ${en !== nameFr(card) ? `<p class="cp-name-en" lang="en">${esc(en)}</p>` : ''}
        <p class="cp-printline"><span class="se-setcode">${esc(p.setCode)}</span><span>${esc(set ? set.name : '')}</span><span class="se-sep" aria-hidden="true">·</span><span class="se-num">#${esc(p.number)}</span>${p.treatment ? `<span class="se-sep" aria-hidden="true">·</span><span>${esc(p.treatment)}</span>` : ''}</p>
        <p class="cp-typeline">${esc(card.typeFr)} · ${esc(p.rarity)}</p>
        <div class="cp-summary">${summary}</div>
      </header>`;
}

function condPop(s, sl) {
  const c = s.conditions.find((x) => x.code === sl.condition);
  return `
          <div class="cp-pop" id="cp-cond-pop" role="dialog" aria-modal="false" aria-labelledby="cp-pop-title" data-testid="condition-tooltip">
            <div class="cp-pop-head"><p class="cp-pop-title" id="cp-pop-title"><span class="se-cond se-cond--${c.code.toLowerCase()}">${c.code}</span>${esc(c.name)}</p><button class="sf-iconbtn cp-pop-close" type="button" aria-label="Fermer la description" data-pop-close>${icon('x')}</button></div>
            <p class="cp-pop-text">${esc(c.description)}</p>
            <a class="cp-pop-link" href="${link('/conditions/')}">Comprendre les états des cartes</a>
          </div>`;
}

function row(s, sl) {
  const c = s.conditions.find((x) => x.code === sl.condition);
  const avail = W.available(s, sl);
  const inCart = W.cartQty(s, sl.id);
  const max = Math.max(0, avail - inCart);
  const v = Math.min(Math.max(qty.get(sl.id) || 1, max ? 1 : 0), max);
  const price = W.linePrice(s, sl);
  const st = W.stockLabel(avail, 'line');
  const fin = W.finishLabel(s, sl.finish);
  const what = `${sl.condition}, ${sl.language}, ${fin}`;
  const open = openCond === sl.id;
  return `
        <li class="cp-row" data-testid="stock-row" data-line="${sl.id}" data-sig="${avail}|${price}">
          <div class="cp-attrs">
            <span class="cp-condwrap"><button class="cp-cond-btn" type="button" data-testid="condition-badge" aria-haspopup="dialog" aria-expanded="${open}" aria-label="${c.code}, ${esc(c.name)} : voir la description"${open ? ' aria-controls="cp-cond-pop"' : ''} data-cond="${sl.id}" data-key="cond-${sl.id}"><span class="se-cond se-cond--${c.code.toLowerCase()}">${c.code}</span></button>${open ? condPop(s, sl) : ''}
            </span>
            <span class="se-lang">${esc(sl.language)}</span>
            <span class="${finishCls(sl.finish)}">${esc(fin)}</span>
          </div>
          <p class="cp-price se-num">${W.euro(price)}</p>
          <p class="cp-avail sf-stock sf-stock--${st.cls}">${st.text}</p>
          <div class="cp-buy">
            <div class="cp-stepper" role="group" aria-label="Quantité : ${esc(what)}" data-testid="quantity-stepper">
              <button class="cp-stepper-btn" type="button" aria-label="Retirer un exemplaire" data-step="-1" data-line="${sl.id}" data-key="minus-${sl.id}"${v <= 1 ? ' disabled' : ''}>${icon('minus')}</button>
              <output class="cp-stepper-value" aria-label="Quantité choisie">${v}</output>
              <button class="cp-stepper-btn" type="button" aria-label="Ajouter un exemplaire (maximum ${max})" data-step="1" data-line="${sl.id}" data-key="plus-${sl.id}"${v >= max ? ' disabled' : ''}>${icon('plus')}</button>
            </div>
            <button class="sf-btn sf-btn--primary" type="button" data-testid="add-to-cart" aria-label="Ajouter au panier : ${v} × ${esc(what)}, ${esc(W.euro(price))}" data-add="${sl.id}" data-key="add-${sl.id}"${max ? '' : ' disabled'}>${icon('cart')}Ajouter</button>
          </div>
          ${inCart ? `<p class="cp-incart">${max ? `Déjà ${inCart} dans votre panier` : 'Tous les exemplaires disponibles sont dans votre panier'} · <a href="${link('/cart/')}">Voir le panier</a></p>` : ''}
        </li>`;
}

function skeletonRows(n) {
  return Array.from({ length: n }, (_, i) => `
        <li class="cp-row cp-row--sk" aria-hidden="true" style="--sk-delay:${-i * 0.35}s">
          <div class="cp-attrs"><span class="sk sk-shine" style="--w:2.25rem"></span><span class="sk sk-shine" style="--w:1.75rem"></span><span class="sk sk-shine" style="--w:3.5rem"></span></div>
          <p class="cp-price"><span class="sk sk-shine" style="--w:4.5rem"></span></p>
          <p class="cp-avail"><span class="sk sk-shine" style="--w:6.5rem"></span></p>
          <div class="cp-buy"><span class="sk-btn sk-shine" style="--w:9.5rem"></span><span class="sk-btn sk-shine" style="--w:7.5rem"></span></div>
        </li>`).join('');
}

function stockBlock(s, card, p, lines, otherList) {
  if (phase === 'loading') {
    return `
      <section class="cp-panel" aria-labelledby="cp-stock-title" aria-busy="true" data-testid="stock-table">
        <div class="cp-panel-head"><h2 class="cp-h2" id="cp-stock-title">Exemplaires en stock</h2></div>
        <ul class="cp-rows">${skeletonRows(3)}</ul>
      </section>`;
  }
  if (phase === 'error') {
    return `
      <section class="cp-panel cp-notice" aria-labelledby="cp-error-title" data-testid="stock-error">
        <span class="cp-notice-icon" aria-hidden="true">${icon('alert')}</span>
        <h2 class="cp-notice-title" id="cp-error-title">Le stock n’a pas pu se charger</h2>
        <p class="cp-notice-text">Les exemplaires de cette version n’ont pas pu être récupérés. Les détails de la carte restent disponibles plus bas.</p>
        <div class="cp-notice-actions"><button class="sf-btn sf-btn--primary" type="button" data-retry>${icon('refresh')}Réessayer</button></div>
      </section>`;
  }
  if (lines.length) {
    return `
      <section class="cp-panel" aria-labelledby="cp-stock-title" data-testid="stock-table">
        <div class="cp-panel-head"><h2 class="cp-h2" id="cp-stock-title">Exemplaires en stock <span class="se-muted">(${lines.length})</span></h2></div>
        <ul class="cp-rows" aria-label="Exemplaires de cette version, triés par finition puis par état">${lines.map((sl) => row(s, sl)).join('')}
        </ul>
      </section>`;
  }
  if (otherList.length) {
    const k = otherList.length;
    return `
      <section class="cp-panel cp-notice" aria-labelledby="cp-nostock-title" data-testid="no-stock-notice">
        <span class="cp-notice-icon" aria-hidden="true">${icon('info')}</span>
        <h2 class="cp-notice-title" id="cp-nostock-title">Aucun exemplaire de cette version en stock</h2>
        <p class="cp-notice-text">${esc(p.setCode)} #${esc(p.number)} n’est pas disponible pour le moment. ${k} autre${k > 1 ? 's' : ''} version${k > 1 ? 's' : ''} de ${esc(nameFr(card))} ${k > 1 ? 'sont en stock, vous pouvez réserver l’une d’elles' : 'est en stock, vous pouvez la réserver'}.</p>
      </section>`;
  }
  return `
      <section class="cp-panel cp-notice" aria-labelledby="cp-sold-title" data-testid="sold-out-notice">
        <span class="cp-notice-icon" aria-hidden="true">${icon('info')}</span>
        <h2 class="cp-notice-title" id="cp-sold-title">Épuisé dans toutes les versions</h2>
        <p class="cp-notice-text">Aucun exemplaire de ${esc(nameFr(card))} n’est disponible pour le moment, quelle que soit la version. Les arrivages sont ajoutés au fil de la semaine.</p>
        <div class="cp-notice-actions"><a class="sf-btn sf-btn--primary" href="${link('/arrivals/')}">Voir les arrivages</a><a class="sf-btn" href="#sf-q" data-focus-search>Chercher une autre carte</a></div>
      </section>`;
}

function rail(s, card, list) {
  return `
    <section class="cp-section cp-section--wide" aria-labelledby="cp-versions-title" data-testid="other-versions">
      <h2 class="cp-h2" id="cp-versions-title">Autres versions en stock <span class="se-muted">(${list.length})</span></h2>
      <ul class="cp-version-rail" aria-label="Autres versions en stock">${list.map((x) => {
        const n = W.availableOf(s, x.id);
        const st = W.stockLabel(n, 'rail');
        return `
        <li>
          <a class="cp-version" href="${link('/card/', { id: x.id })}" data-printing="${x.id}">
            ${x.image ? `<img class="se-card-img" src="${x.image}" alt="" width="488" height="680" loading="lazy">` : placeholder(nameFr(card), x)}
            <span class="cp-version-cap"><span class="se-setcode">${esc(x.setCode)}</span><span class="se-num">#${esc(x.number)}</span></span>
            <span class="cp-version-treat">${esc(x.treatment)}</span>
            <span class="cp-version-price"><span>À partir de</span> <strong class="se-num">${W.euro(W.fromPrice(s, x.id))}</strong></span>
            <span class="sf-stock sf-stock--${st.cls}">${st.text}</span>
          </a>
        </li>`;
      }).join('')}
      </ul>
    </section>`;
}

function details(s, card, p, set) {
  const faceDl = (f) => `
          <dl class="cp-dl">
            <div><dt>Type</dt><dd>${esc(f.typeFr)}</dd></div>
            <div><dt>Coût de mana</dt><dd class="se-num">${manaCost(f.manaCost, W.manaValue({ manaCost: f.manaCost }))}</dd></div>
            ${f.text ? `<div class="cp-dl-wide"><dt>Texte</dt><dd>${esc(f.text)}</dd></div>` : ''}
            ${f.pt ? `<div><dt>Force / Endurance</dt><dd class="se-num">${esc(f.pt)}</dd></div>` : ''}
          </dl>`;
  const faces = card.faces
    ? card.faces.map((f, i) => `<div class="cp-face"><h3 class="cp-face-title">${i ? 'Face arrière' : 'Face avant'} — ${esc(f.name)}</h3>${faceDl(f)}</div>`).join('')
    : `<div class="cp-face">${faceDl({ typeFr: card.typeFr, manaCost: card.manaCost, text: card.text, pt: card.pt })}</div>`;
  return `
    <section class="cp-panel" aria-labelledby="cp-details-title" data-testid="card-details">
      <div class="cp-panel-head"><h2 class="cp-h2" id="cp-details-title">Détails de la carte</h2></div>
      <div class="cp-panel-body">
        ${faces}
        <dl class="cp-dl">
          <div><dt>Extension</dt><dd>${esc(set ? set.name : '')} (${esc(p.setCode)})</dd></div>
          <div><dt>Numéro</dt><dd class="se-num">${esc(p.number)}${set && set.printedTotal ? ' / ' + set.printedTotal : ''}</dd></div>
          <div><dt>Rareté</dt><dd>${esc(p.rarity)}</dd></div>
          <div class="cp-dl-wide"><dt>Légalités</dt><dd><ul class="cp-legal" aria-label="Légalités par format">${FORMATS.map((f) => `<li><span>${f}</span><b>${LEGAL[card.legal[f]] || 'Non légale'}</b></li>`).join('')}</ul></dd></div>
        </dl>
      </div>
    </section>`;
}

/* ---------------------------------------------------------------- render */

function render(opts) {
  const before = snapFx();
  draw(opts);
  animateFx(before, opts);
}

function draw(opts) {
  const s = SITE.state();
  const p = W.printing(s, id);
  if (!p) {
    main.innerHTML = `
    <section class="cp-panel cp-notice cp-missing" aria-labelledby="cp-missing-title">
      <span class="cp-notice-icon" aria-hidden="true">${icon('search-x')}</span>
      <h1 class="cp-notice-title" id="cp-missing-title">Cette carte n’existe pas</h1>
      <p class="cp-notice-text">Le lien est peut-être incomplet. Cherchez la carte par son nom ou par son set et son numéro.</p>
      <div class="cp-notice-actions"><a class="sf-btn sf-btn--primary" href="${link('/search/')}">Voir toutes les cartes</a></div>
    </section>`;
    document.title = 'Carte introuvable · TNT';
    return;
  }
  const card = W.card(s, p.cardId);
  const set = W.setOf(s, p.setCode);
  const lines = phase === 'ready' ? rows(s, p) : [];
  const otherList = phase === 'ready' ? others(s, card, p) : [];
  const total = lines.reduce((n, sl) => n + W.available(s, sl), 0);
  if (openCond && !lines.some((sl) => sl.id === openCond)) openCond = null;
  const back = lastSearch(card);
  // Focus survives a re-render (stepper, add, condition badge).
  const focusKey = document.activeElement && main.contains(document.activeElement) ? document.activeElement.dataset.key : null;
  // A double-faced card keeps the face shown across re-renders.
  const backFace = !!(main.querySelector('#cp-face-back') || {}).checked;

  // "Autres versions en stock": the rail under the hero; a one-line notice
  // in the content column when only this version is in stock; nothing when
  // the card is sold out everywhere (8.3).
  const alone = phase === 'ready' && lines.length && !otherList.length;
  main.innerHTML = `
<div class="cp-wrap">
  <a class="cp-back" href="${esc(back.href)}" data-testid="back-to-results">${icon('chevron-left')}${esc(back.label)}</a>
  <div class="cp-top">
    ${art(card, p, set)}
    <div class="cp-content">
      ${phase === 'ready' ? head(s, card, p, set, total, otherList.length) : head(s, card, p, set, 1, 0).replace(/<div class="cp-summary">[\s\S]*?<\/div>/, '<div class="cp-summary"><span class="sk sk-shine" style="--w:11rem"></span></div>')}
      ${stockBlock(s, card, p, lines, otherList)}
      ${alone ? `<section class="cp-section" aria-labelledby="cp-also-title" data-testid="other-printings">
        <h2 class="cp-h2" id="cp-also-title">Autres versions en stock</h2>
        <p class="cp-notice-text">Cette carte n’a pas d’autre version en stock.</p>
      </section>` : ''}
    </div>
  </div>
  <div class="cp-below">
    ${otherList.length ? rail(s, card, otherList) : ''}
    ${details(s, card, p, set)}
  </div>
</div>`;
  if (backFace && main.querySelector('#cp-face-back')) main.querySelector('#cp-face-back').checked = true;
  document.title = `${nameFr(card)} · ${p.setCode} #${p.number} · TNT`;
  if (focusKey) { const f = main.querySelector(`[data-key="${focusKey}"]`); if (f && !f.disabled) f.focus(); else if (f) (main.querySelector(`[data-key="add-${focusKey.split('-').slice(1).join('-')}"]`) || f).focus(); }
}

// Faked stock request: skeleton rows (details render at once), then the
// rows, or the error with "Réessayer" (8.3 states).
function loadStock() {
  clearTimeout(loadT);
  phase = 'loading';
  render();
  loadT = setTimeout(() => {
    if (failNext) { failNext = false; phase = 'error'; } else phase = 'ready';
    render();
  }, slow ? 1600 : 350);
}

/* ---------------------------------------------------------------- motion */

// README « Motion » catalogue, played by SITE.fx (/shared/fx.js). The page
// re-renders with innerHTML, so render() snapshots what it compares first
// and animates only the differences: a live update or a stepper click
// never replays the entrances.
const txtIn = (root, sel) => { const n = root && root.querySelector(sel); return n ? n.textContent : null; };
const priceNum = (t) => parseFloat(String(t).replace(/[^\d,.-]/g, '').replace(',', '.'));
function snapFx() {
  const lines = $$('.cp-row[data-line]', main);
  return {
    first: !main.childElementCount,
    skeleton: !!$('.cp-row--sk', main),
    rows: new Map(lines.map((n) => [n.dataset.line, n.dataset.sig])),
    qty: new Map(lines.map((n) => [n.dataset.line, txtIn(n, '.cp-stepper-value')])),
    incart: new Map(lines.map((n) => [n.dataset.line, txtIn(n, '.cp-incart')])),
    summary: txtIn(main, '.cp-summary'),
    notice: txtIn(main, '.cp-notice-title'),
    rail: new Set($$('.cp-version[data-printing]', main).map((n) => n.dataset.printing)),
    // The open condition description: a render throws it away, so its node
    // is kept to play its exit (SITE.fx.leave).
    pop: SITE.fx.grab($('.cp-pop', main)),
    popFor: openPopFor(),
  };
}
const openPopFor = () => { const b = $('.cp-cond-btn[aria-expanded="true"]', main); return b ? b.dataset.cond : null; };
const isSheet = () => !window.matchMedia('(min-width: 64rem)').matches;
function animateFx(b, opts) {
  const FX = SITE.fx;
  // Condition description: the old one leaves (shrinks back to its badge,
  // or the sheet drops), a new one grows from its badge (or the sheet rises).
  const popFor = openPopFor();
  if (b.pop && b.popFor !== popFor) FX.leave(b.pop, isSheet() ? '0 1.5rem' : '0 -0.25rem', isSheet() ? {} : { scale: '0.96' });
  else if (b.pop) b.pop.node.remove();
  const pop = $('.cp-pop', main);
  if (pop && popFor !== b.popFor) {
    if (isSheet()) FX.enter(pop, '0 1.5rem');
    else FX.run(pop, [{ opacity: 0, translate: '0 -0.25rem', scale: '0.96' }, { opacity: 1, translate: '0 0', scale: '1' }]);
  }
  if (b.first) return;
  // Another version (rail, back / forward): the image, the content and what
  // is below come in one after the other.
  if (opts && opts.swap) { FX.stagger($$('.cp-art, .cp-content, .cp-below > *', main), '0 0.375rem'); return; }
  // Stock rows: after the skeleton they rise one after the other; a new line
  // (another tab) arrives the same way; a line whose stock or price changed
  // is tinted and its price rises or drops into place.
  const rowsNow = $$('.cp-row[data-line]', main);
  const fresh = b.skeleton ? rowsNow : rowsNow.filter((n) => !b.rows.has(n.dataset.line));
  if (fresh.length) FX.stagger(fresh);
  rowsNow.forEach((n) => {
    const id = n.dataset.line;
    const was = b.rows.get(id);
    if (!b.skeleton && was !== undefined && was !== n.dataset.sig) {
      FX.flash(n);
      const [, wasPrice] = was.split('|');
      const price = $('.cp-price', n);
      if (price && Number(wasPrice) !== Number(n.dataset.sig.split('|')[1])) FX.bump(price, Number(n.dataset.sig.split('|')[1]) < Number(wasPrice) ? -1 : 1);
    }
    // Stepper: the new value rises (+) or drops (−).
    const v = $('.cp-stepper-value', n);
    const q = b.qty.get(id);
    if (v && q != null && v.textContent !== q) FX.bump(v, Number(v.textContent) < Number(q) ? -1 : 1);
    // « Déjà n dans votre panier »: slides in, then fades to its new text.
    const inCart = $('.cp-incart', n);
    const had = b.incart.get(id);
    if (inCart && had == null && b.rows.has(id)) FX.enter(inCart, '0 -0.25rem');
    else if (inCart && had != null && inCart.textContent !== had) FX.fade(inCart);
  });
  // Summary (« En stock · n exemplaires », « Plus que 1 », « Épuisé ») fades
  // to its new text; a notice (no stock, sold out, error) comes in.
  const summary = $('.cp-summary', main);
  if (summary && summary.textContent !== b.summary) FX.fade(summary.firstElementChild);
  const notice = $('.cp-notice', main);
  if (notice && txtIn(main, '.cp-notice-title') !== b.notice) FX.enter(notice, '0 0.375rem');
  // Rail: its versions slide in from the right when it appears, a version
  // newly in stock grows in.
  const versions = $$('.cp-version[data-printing]', main);
  if (versions.length && !b.rail.size) FX.stagger(versions.map((n) => n.parentNode), '0.75rem 0');
  else versions.forEach((n) => { if (!b.rail.has(n.dataset.printing)) FX.grow(n.parentNode); });
}
// Recto / Verso: the face shown turns in (a half flip around its vertical axis).
main.addEventListener('change', (e) => {
  if (!e.target.matches('.cp-flip-input')) return;
  const face = $(e.target.id === 'cp-face-back' ? '.cp-face--back' : '.cp-face--front', main);
  const T = SITE.tok();
  SITE.fx.run(face, [{ opacity: 0.4, scale: '0.15 1' }, { opacity: 1, scale: '1 1' }], { duration: T.base + 40 });
});

/* ---------------------------------------------------------------- actions */

function addToCart(slId) {
  const s = SITE.state();
  const sl = s.stockLines.find((x) => x.id === slId);
  if (!sl) return;
  const max = W.available(s, sl) - W.cartQty(s, slId);
  const n = Math.min(qty.get(slId) || 1, max);
  if (n <= 0) return;
  SITE.update((st) => {
    const line = st.cart.lines.find((l) => l.stockLineId === slId);
    if (line) line.quantity += n; else st.cart.lines.push({ stockLineId: slId, quantity: n });
  });
  qty.delete(slId);
  // The world update re-rendered the page synchronously: « Ajouter » pops
  // (the header cart badge bumps, shared/frame.js).
  SITE.fx.pop(main.querySelector(`[data-key="add-${slId}"]`));
  // Non-blocking confirmation with "Voir le panier" (8.3, 4.7).
  toast(`Ajouté au panier : ${n} × ${sl.condition}, ${sl.language}, ${W.finishLabel(s, sl.finish)}`, { label: 'Voir le panier', onClick: () => { location.href = link('/cart/'); } });
}

function setCond(slId, refocus) {
  const prev = openCond;
  openCond = slId;
  render();
  const key = slId || prev;
  if (refocus && key) { const b = main.querySelector(`[data-key="cond-${key}"]`); if (b) b.focus(); }
  if (slId) {
    // Bottom sheet (< 1024px): focus its close button; popover: stay on the badge.
    const close = main.querySelector('[data-pop-close]');
    if (close && close.offsetParent) close.focus();
    else { const b = main.querySelector(`[data-key="cond-${slId}"]`); if (b) b.focus(); }
  }
}

// Moving to another version: new URL without a full reload (8.3).
function go(printingId) {
  id = printingId;
  openCond = null;
  history.pushState(null, '', link('/card/', { id }));
  window.scrollTo({ top: 0, behavior: 'auto' });
  phase = 'ready';
  render({ swap: true });
  const h = main.querySelector('.cp-title, h1');
  if (h) h.focus({ preventScroll: true });
}

main.addEventListener('click', (e) => {
  const t = e.target.closest('button, a');
  if (!t || !main.contains(t)) return;
  if (t.matches('[data-step]')) {
    const s = SITE.state();
    const sl = s.stockLines.find((x) => x.id === t.dataset.line);
    const max = W.available(s, sl) - W.cartQty(s, sl.id);
    qty.set(sl.id, Math.max(1, Math.min(max, (qty.get(sl.id) || 1) + Number(t.dataset.step))));
    render();
    return;
  }
  if (t.matches('[data-add]')) { addToCart(t.dataset.add); return; }
  if (t.matches('[data-cond]')) { setCond(openCond === t.dataset.cond ? null : t.dataset.cond, openCond === t.dataset.cond); return; }
  if (t.matches('[data-pop-close]')) { setCond(null, true); return; }
  if (t.matches('[data-retry]')) { loadStock(); return; }
  if (t.matches('[data-focus-search]')) { e.preventDefault(); const q = $('#sf-q'); if (q) q.focus(); return; }
  if (t.matches('a[data-printing]') && !e.ctrlKey && !e.metaKey && !e.shiftKey && e.button === 0) { e.preventDefault(); go(t.dataset.printing); }
});
// The description closes on Escape or a click outside (no focus trap, 8.8).
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && openCond) { e.preventDefault(); setCond(null, true); }
});
document.addEventListener('pointerdown', (e) => {
  if (openCond && !e.target.closest('.cp-condwrap')) setCond(null);
});
window.addEventListener('popstate', () => {
  id = SITE.param('id') || 'mh2-138';
  openCond = null;
  phase = 'ready';
  render({ swap: true });
});
// The world changed (this tab's cart, or another tab: stock entry, stock
// page, another storefront tab): the page follows without the skeleton.
SITE.subscribe(() => { if (phase === 'ready') render(); });

SITE.addMock('Exemple : version sans stock (PMH2 #138s)', () => go('pmh2-138s'));
SITE.addMock('Exemple : carte double face (NEO #141)', () => go('neo-141'));
SITE.addMock('Exemple : épuisé partout (MH2 #12)', () => go('mh2-12'));
SITE.addMock('Simuler un chargement lent (bascule)', () => { slow = !slow; toast(slow ? 'Chargement lent : activé (1,6 s)' : 'Chargement lent : désactivé'); });
SITE.addMock('Simuler une erreur au prochain chargement', () => { failNext = true; toast('Le prochain chargement du stock échouera (rechargez ou changez de version).'); });
// Changing version does not reload the stock; a failing or slow load is
// seen on the next page load or « Réessayer ». Make the mock usable at once:
SITE.addMock('Recharger le stock', () => loadStock());

loadStock();

})();
