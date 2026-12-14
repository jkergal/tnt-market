/* TNT Market — storefront home (/home/), ux.md 8.1.
   Source mockup: specs/mockup/tnt/home/consolidated/ (default,
   autocomplete-open, autocomplete-set-code, arrivals-loading, no-arrivals).
   - The central search field uses the shared storefront autocomplete
     (shared/autocomplete.js, ux.md 4.1).
   - "Derniers arrivages": the stock lines added today and yesterday
     (world.today) with available copies, newest first, 12 at most (6
     shown below 768px). Each tile is one stock line and opens the card
     page on its printing. Live: an add in stock entry shows up at once.
   - Click & Collect explainer, static.
   The "En vitrine" spotlight of default.html is not built (8.1, D36). */
(function () {
'use strict';

const SITE = window.SITE;
const W = SITE.world;
const { $, $$, esc, icon, link, toast } = SITE;
const main = $('#sf-main');

const MAX = 12;
let phase = 'loading';     // 'loading' | 'ready' | 'error'
let slow = false;          // « Simuler un chargement lent »
let failNext = false;      // « Simuler une erreur au prochain chargement »
let noArrivals = false;    // « Simuler aucun arrivage »
let loadT = 0;

/* ----------------------------------------------------------------- shell */

function shell() {
  main.innerHTML = `
  <section class="hm-hero" aria-labelledby="hm-title">
    <h1 class="hm-title" id="hm-title">Trouvez votre carte, réservez-la en ligne</h1>
    <div class="hm-combo">
      <form class="sf-search hm-search" role="search" action="/search/">
        ${icon('search')}
        <label class="se-visually-hidden" for="hm-q">Rechercher une carte</label>
        <input class="sf-search-input" id="hm-q" type="search" name="q" value="" placeholder="Rechercher une carte, un set…" autocomplete="off" enterkeyhint="search" data-testid="search-field">
        <button class="sf-search-clear" type="button" aria-label="Effacer la recherche" data-sf-clear hidden>${icon('x')}</button>
        <kbd class="se-kbd" aria-hidden="true">/</kbd>
        <button class="sf-search-submit" type="submit" aria-label="Rechercher">${icon('search')}<span>Rechercher</span></button>
      </form>
    </div>
  </section>
  <div data-under>
  <section class="hm-section" aria-labelledby="hm-arr-title" data-arrivals></section>
  <section class="hm-panel hm-info" aria-labelledby="hm-how-title" data-testid="how-it-works">
    <h2 class="hm-h2" id="hm-how-title">Click &amp; Collect</h2>
    <ol class="hm-steps">
      <li><b>Réservez en ligne</b><span>Ajoutez vos cartes au panier et confirmez : les exemplaires sont mis de côté pour vous.</span></li>
      <li><b>Nous préparons votre commande</b><span>Vous êtes prévenu dès qu'elle est prête à retirer.</span></li>
      <li><b>Payez et retirez en boutique</b><span>Le paiement se fait sur place : il n'y a pas de paiement en ligne.</span></li>
    </ol>
  </section>
  </div>`;
  const input = $('#hm-q');
  SITE.wireSearchForm(input.form);
  SITE.autocomplete(input, { combo: $('.hm-combo'), under: () => [$('[data-under]'), $('.sf-footer')] });
}

/* -------------------------------------------------------------- arrivals */

// Stock lines added today or yesterday with copies a customer can reserve.
function arrivals(s) {
  if (noArrivals) return [];
  return s.stockLines
    .filter((sl) => { const d = W.daysAgo(s, sl.addedAt); return d >= 0 && d <= 1 && W.available(s, sl) > 0; })
    .sort((a, b) => b.addedAt.localeCompare(a.addedAt))
    .slice(0, MAX);
}

const head = '<div class="hm-head"><h2 class="hm-h2" id="hm-arr-title">Derniers arrivages</h2><p class="hm-sub">Ajoutés au stock aujourd\'hui et hier</p></div>';
const more = () => `<div class="hm-more"><a class="sf-btn" href="${link('/arrivals/')}" data-testid="view-all-arrivals">Voir tous les arrivages${icon('arrow-right')}</a></div>`;

function placeholder(name, p) {
  return `<div class="sf-card-placeholder" role="img" aria-label="Illustration non disponible : ${esc(name)}"><b>${esc(name)}</b><span>${esc(p.setCode)} #${esc(p.number)}</span><span>Illustration à venir</span></div>`;
}

// Card colour halo on hover / focus (storefront.css `.sf-tile[data-glow]`),
// shared rule of every colour halo (W.glowKey).
function glowAttr(card) {
  const g = W.glowKey(card.colors);
  return g ? ` data-glow="${g}"` : '';
}

function tile(s, sl) {
  const p = W.printing(s, sl.printingId);
  const card = W.card(s, p.cardId);
  const set = W.setOf(s, p.setCode);
  const name = W.nameIn(card, 'fr');
  const href = link('/card/', { id: p.id });
  const avail = W.available(s, sl);
  const st = W.stockLabel(avail, 'rail');
  const price = W.linePrice(s, sl);
  const fin = sl.finish === 'normal' ? '' : ' se-finish--' + sl.finish;
  return `
      <li class="sf-tile" data-testid="arrival-tile" data-key="${sl.id}" data-sig="${avail}|${price}"${glowAttr(card)}>
        <a class="sf-tile-media" href="${href}" tabindex="-1" aria-hidden="true">${p.image ? `<img class="se-card-img" src="${p.image}" alt="" width="488" height="680" loading="lazy">` : placeholder(name, p)}</a>
        <div class="sf-tile-body">
          <h3 class="sf-tile-name"><a href="${href}">${esc(name)}</a></h3>
          <p class="hm-attrs"><span class="se-cond se-cond--${sl.condition.toLowerCase()}"><span aria-hidden="true">${sl.condition}</span><span class="se-visually-hidden">${esc(W.condName(s, sl.condition))}</span></span><span class="se-lang">${sl.language}</span><span class="se-finish${fin}">${esc(W.finishLabel(s, sl.finish))}</span></p>
          <p class="sf-tile-type" title="${esc(card.typeFr)}">${esc(card.typeFr)}</p>
          <p class="sf-tile-set" title="${esc(set ? set.name : p.setCode)}">${esc(set ? set.name : p.setCode)}</p>
          <p class="sf-tile-price"><span>${W.daysAgo(s, sl.addedAt) === 0 ? 'Arrivé aujourd\'hui' : 'Arrivé hier'}</span> <strong class="se-num">${W.euro(price)}</strong></p>
          <p class="sf-stock sf-stock--${st.cls}">${st.text}</p>
        </div>
      </li>`;
}

// Skeleton (arrivals-loading.html): the exact boxes of a real tile.
const SKW = [[78, 52, 82, 58], [34, 0, 78, 58], [86, 40, 76, 50], [70, 58, 88, 72], [58, 0, 66, 54], [82, 46, 74, 62]];
function skeleton() {
  return Array.from({ length: MAX }, (_, i) => {
    const [a, b, c, d] = SKW[i % SKW.length];
    return `
      <li class="sf-tile sf-tile--sk" style="--sk-delay:${(-(i % 4) * 0.35).toFixed(2)}s">
        <div class="sf-tile-media"><div class="sk-card sk-shine"><i></i><i></i><i></i></div></div>
        <div class="sf-tile-body">
          <div class="sf-tile-name"><span class="sk sk-shine" style="--w:${a}%"></span>${b ? `<br><span class="sk sk-shine" style="--w:${b}%"></span>` : ''}</div>
          <p class="hm-attrs hm-attrs--sk"><span class="sk-badge sk-shine" style="--w:2.25rem"></span><span class="sk-badge sk-shine" style="--w:2rem"></span><span class="sk-badge sk-shine" style="--w:3.25rem"></span></p>
          <p class="sf-tile-type"><span class="sk sk-shine" style="--w:${c}%"></span></p>
          <p class="sf-tile-set"><span class="sk sk-shine" style="--w:${d}%"></span></p>
          <p class="sf-tile-price"><span><span class="sk sk-shine" style="--w:5rem"></span></span> <strong><span class="sk sk-shine" style="--w:4.25rem"></span></strong></p>
          <p class="sf-stock sf-stock--sk"><span class="sk sk-shine" style="--w:5rem"></span></p>
        </div>
      </li>`;
  }).join('');
}

function render() {
  const sec = $('[data-arrivals]', main);
  const s = SITE.state();
  // Motion snapshot: what the section showed before this render.
  const before = { view: sec.dataset.view || '', sigs: new Map($$('[data-key]', sec).map((t) => [t.dataset.key, t.dataset.sig])) };
  sec.removeAttribute('aria-busy');
  let view;
  if (phase === 'loading') {
    view = 'loading';
    sec.setAttribute('aria-busy', 'true');
    sec.dataset.testid = 'arrivals';
    sec.innerHTML = `${head}<p class="se-visually-hidden" role="status">Chargement des derniers arrivages…</p><ul class="sf-grid hm-grid" aria-hidden="true" data-testid="arrivals-skeleton">${skeleton()}</ul>${more()}`;
  } else if (phase === 'error') {
    // Not frozen (8.1): the block says it failed and offers « Réessayer »;
    // the search above keeps working.
    view = 'error';
    sec.dataset.testid = 'arrivals-error';
    sec.innerHTML = `
    <div class="sf-empty hm-error" role="alert">
      <div class="sf-empty-icon">${icon('alert')}</div>
      <h2 class="sf-empty-title" id="hm-arr-title">Les derniers arrivages n’ont pas pu être chargés</h2>
      <p class="sf-empty-text">La recherche fonctionne toujours : trouvez votre carte avec le champ ci-dessus.</p>
      <div class="sf-empty-actions"><button class="sf-btn sf-btn--primary" type="button" data-retry>${icon('refresh')}Réessayer</button></div>
    </div>`;
  } else {
    const list = arrivals(s);
    if (!list.length) {
      view = 'empty';
      sec.dataset.testid = 'arrivals-empty';
      sec.innerHTML = `
    <div class="sf-empty">
      <div class="sf-empty-icon">${icon('search')}</div>
      <h2 class="sf-empty-title" id="hm-arr-title">Pas encore d'arrivage à afficher</h2>
      <p class="sf-empty-text">Les nouvelles cartes en stock apparaîtront ici dès leur mise en vente. En attendant, cherchez la carte qu'il vous faut : elle est peut-être déjà disponible.</p>
      <div class="sf-empty-actions">
        <a class="sf-btn sf-btn--primary" href="#hm-q" data-focus-search>${icon('search')}Rechercher une carte</a>
      </div>
    </div>`;
    } else {
      view = 'tiles';
      sec.dataset.testid = 'arrivals';
      sec.innerHTML = `${head}<ul class="sf-grid hm-grid" aria-label="Derniers arrivages">${list.map((sl) => tile(s, sl)).join('')}</ul>${more()}`;
    }
  }
  sec.dataset.view = view;
  animate(sec, before, view);
}

// Only what changed animates (README « Motion »): skeleton → tiles rise
// one after the other; a new arrival (another tab) rises in; a tile whose
// price or stock changed is tinted and its price bumps; an empty or error
// panel comes in 6px with its button.
function animate(sec, before, view) {
  if (view === 'tiles') {
    const tiles = $$('.sf-tile[data-key]', sec);
    if (before.view !== 'tiles') { SITE.fx.stagger(tiles); return; }
    const fresh = tiles.filter((t) => !before.sigs.has(t.dataset.key));
    SITE.fx.stagger(fresh);
    tiles.forEach((t) => {
      const old = before.sigs.get(t.dataset.key);
      if (old == null || old === t.dataset.sig) return;
      SITE.fx.flash(t);
      const [oa, op] = old.split('|').map(Number);
      const [na, np] = t.dataset.sig.split('|').map(Number);
      if (np !== op) SITE.fx.bump($('.sf-tile-price strong', t), np > op ? 1 : -1);
      if (na !== oa) SITE.fx.fade($('.sf-stock', t));
    });
  } else if ((view === 'empty' || view === 'error') && before.view !== view) {
    SITE.fx.enter($('.sf-empty', sec), '0 0.375rem');
    SITE.fx.stagger($$('.sf-empty-actions .sf-btn', sec));
  }
}

// Faked server call: the arrivals arrive after a short delay.
function load() {
  clearTimeout(loadT);
  phase = 'loading';
  render();
  loadT = setTimeout(() => {
    if (failNext) { failNext = false; phase = 'error'; } else phase = 'ready';
    render();
  }, slow ? 1600 : 450);
}

/* ---------------------------------------------------------------- events */

main.addEventListener('click', (e) => {
  const t = e.target.closest('button, a');
  if (!t) return;
  if (t.matches('[data-retry]')) { load(); return; }
  if (t.matches('[data-focus-search]')) {
    e.preventDefault();
    const q = $('#hm-q');
    window.scrollTo({ top: 0, behavior: 'auto' });
    q.focus();
  }
});

// The world changed (stock entry add, stock edit, an order, another tab):
// the arrivals follow at once, without the skeleton.
SITE.subscribe(() => { if (phase === 'ready') render(); });

SITE.addMock('Simuler un chargement lent (bascule)', () => { slow = !slow; toast(slow ? 'Chargement lent : activé (1,6 s)' : 'Chargement lent : désactivé'); });
SITE.addMock('Simuler une erreur au prochain chargement', () => { failNext = true; toast('Le prochain chargement des arrivages échouera.'); });
SITE.addMock('Simuler aucun arrivage (bascule)', () => { noArrivals = !noArrivals; toast(noArrivals ? 'Aucun arrivage : activé' : 'Aucun arrivage : désactivé'); load(); });
SITE.addMock('Recharger les arrivages', () => load());

shell();
load();

})();
