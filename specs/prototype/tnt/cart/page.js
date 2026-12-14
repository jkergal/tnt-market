/* TNT Market — cart and reservation (storefront), ux.md 8.5, 8.6
   (confirmation) and 8.14 (inline sign-in).
   Source mockup: specs/mockup/tnt/cart/consolidated/ (cart, empty,
   inline-sign-in, summary, stock-conflict, confirmation). No real page
   exists: behaviour comes from ux.md 8.5, 8.6, 8.14, 4.7, 5 and the mockup
   README.

   One URL, four steps switched in place (pushState, back works):
     /cart/                   cart (or the empty cart)
     /cart/?step=sign-in      inline sign-in (8.14), visitor only
     /cart/?step=summary      « Récapitulatif » (signed-in customer only)
     /cart/?order=<number>    confirmation of that order (8.6)
   Every state is computed from the shared world: cart.lines (stock line
   ids), stock lines and their available copies (stock minus copies held by
   orders). Confirming creates an order (status « received », short number)
   whose lines hold the copies, so /search/, /card/, the arrivals of /home/
   and /admin/stock/ show the lower availability at once.

   Faked: the sign-in (any e-mail and password signs in the seed customer
   with that e-mail, else Camille Martin; « Créer un compte » creates a
   customer), its server round trip and the confirmation round trip
   (timers), the cart loading skeleton, and through the « Proto » panel a
   stock conflict (another customer's order takes copies), a confirmation
   error and wrong credentials. */
(function () {
'use strict';

const SITE = window.SITE;
const W = SITE.world;
const { $, $$, esc, icon, link, toast } = SITE;
const main = $('#sf-main');

/* ------------------------------------------------------------ page memory */

let loaded = false;          // first load: skeleton lines (faked)
let slow = false;            // « Simuler un chargement lent »
let failConfirm = false;     // « Simuler une erreur à la prochaine confirmation »
let conflictNext = false;    // « Simuler un conflit de stock à la prochaine confirmation »
let badCredentials = false;  // « Simuler des identifiants incorrects »
let busy = null;             // 'auth' | 'confirm' while a faked round trip runs
let confirmError = false;    // the last confirmation failed (« Réessayer »)
let removed = [];            // lines removed in place: { key, quantity, index, label }
let merge = null;            // merge notice after sign-in: { added, notes[] }
let conflict = null;         // last stock conflict: { count, gone: [vm], reduced: Map(key → { from, to }) }
let tab = 'in';              // sign-in block tab: 'in' | 'up'
let showPw = false;
let authErr = null;          // { field: 'email' | 'password' | 'name' | 'form', msg, exists }
const draft = { email: '', password: '', name: '' };
let quiet = false;           // this page is changing the world: it renders itself

// Prefill like the frozen mockup (a browser would autofill): the e-mail of
// the seed customer the fake sign-in falls back to.
(function prefill() {
  const s = SITE.state();
  const c = s.customers.find((x) => x.id === 'c-camille');
  if (c) { draft.email = c.email; draft.password = 'motdepasse12'; }
})();

/* ---------------------------------------------------------------- helpers */

const nameFr = (c) => W.nameIn(c, 'fr');
const finishCls = (f) => (f === 'normal' ? 'se-finish' : 'se-finish se-finish--' + f);
const pl = (n, one, many) => (n > 1 ? many : one);
const lastSearch = () => {
  try {
    const v = JSON.parse(sessionStorage.getItem('tnt-last-search') || 'null');
    if (v && v.url) return v.url;
  } catch (_) {}
  return link('/home/');
};
function mutate(fn) { quiet = true; try { SITE.update(fn); } finally { quiet = false; } }

// View model of one line (cart line, conflict snapshot or order line).
function vm(s, sl, qty, price) {
  const p = W.printing(s, sl.printingId);
  const real = s.stockLines.find((x) => x.id === sl.id);
  const c = W.card(s, p.cardId);
  return {
    key: sl.id, printingId: p.id, name: nameFr(c), setCode: p.setCode, number: p.number, image: p.image,
    condition: sl.condition, condName: W.condName(s, sl.condition), language: sl.language,
    finish: sl.finish, finLabel: W.finishLabel(s, sl.finish), qty, price,
    avail: real ? W.available(s, real) : 0,
  };
}
// The cart lines whose stock line still exists, in cart order.
function cartRows(s) {
  return s.cart.lines.map((l, index) => {
    const sl = s.stockLines.find((x) => x.id === l.stockLineId);
    if (!sl) return null;
    return Object.assign(vm(s, sl, l.quantity, W.linePrice(s, sl)), { index, sl });
  }).filter(Boolean);
}
const sum = (rows) => ({
  lines: rows.length,
  cards: rows.reduce((n, r) => n + r.qty, 0),
  total: Math.round(rows.reduce((n, r) => n + r.qty * r.price, 0) * 100) / 100,
});
const customerOf = (s, id) => s.customers.find((c) => c.id === id) || null;
const orderOf = (s, number) => s.orders.find((o) => o.number === number) || null;

/* ------------------------------------------------------------------ route */

const STEP_OF = { cart: null, signin: 'sign-in', summary: 'summary' };
function routed() {
  const p = new URLSearchParams(location.search);
  if (p.get('order')) return 'confirmation';
  if (p.get('step') === 'sign-in') return 'signin';
  if (p.get('step') === 'summary') return 'summary';
  return 'cart';
}
// The step this URL can show for the current world: a visitor cannot see
// the summary, a signed-in customer skips the sign-in, an empty cart has
// nothing to reserve (except the conflict that just emptied it).
function resolve(s) {
  let v = routed();
  const signed = !!s.session.customerId;
  if (v === 'confirmation' && !orderOf(s, SITE.param('order'))) v = 'cart';
  if (v === 'signin' && signed) v = 'summary';
  if (v === 'summary' && !signed) v = 'signin';
  if ((v === 'signin' || v === 'summary') && !s.cart.lines.length && !(v === 'summary' && conflict)) v = 'cart';
  return v;
}
function urlOf(view, extra) {
  if (view === 'confirmation') return link('/cart/', { order: extra });
  return link('/cart/', STEP_OF[view] ? { step: STEP_OF[view] } : {});
}

/* ----------------------------------------------------------------- blocks */

function thumb(v) {
  const href = link('/card/', { id: v.printingId });
  const img = v.image
    ? `<img class="se-card-img" src="${v.image}" alt="" width="488" height="680" loading="lazy">`
    : `<span class="sf-card-placeholder"><span>${esc(v.setCode)} #${esc(v.number)}</span></span>`;
  return `<a class="ct-thumb" href="${href}" tabindex="-1" aria-hidden="true">${img}</a>`;
}
function attrs(v) {
  return `<div class="ct-attrs"><span class="se-cond se-cond--${v.condition.toLowerCase()}">${esc(v.condition)}<span class="se-visually-hidden"> (${esc(v.condName)})</span></span><span class="se-lang">${esc(v.language)}</span><span class="${finishCls(v.finish)}">${esc(v.finLabel)}</span></div>`;
}
const what = (v) => `${v.name}, ${v.condition}, ${v.language}, ${v.finLabel}`;

// mode: 'edit' (cart), 'read' (summary), 'order' (confirmation), 'gone'
// (conflict: no longer available). flag: { cls, text } under the line.
function line(v, mode, flag) {
  const st = W.stockLabel(v.avail, 'line');
  const gone = mode === 'gone';
  const total = W.euro(v.price * (gone ? (v.was || 1) : v.qty));
  let buy;
  if (mode === 'edit') {
    buy = `
            <div class="cp-stepper" role="group" aria-label="Quantité : ${esc(what(v))}" data-testid="cart-quantity">
              <button class="cp-stepper-btn" type="button" aria-label="Retirer un exemplaire" data-step="-1" data-line="${v.key}" data-key="minus-${v.key}"${v.qty <= 1 ? ' disabled' : ''}>${icon('minus')}</button>
              <output class="cp-stepper-value" aria-label="Quantité choisie">${v.qty}</output>
              <button class="cp-stepper-btn" type="button" aria-label="Ajouter un exemplaire (maximum ${v.avail})" data-step="1" data-line="${v.key}" data-key="plus-${v.key}"${v.qty >= v.avail ? ' disabled' : ''}>${icon('plus')}</button>
            </div>
            <button class="ct-remove" type="button" data-testid="cart-remove" aria-label="Retirer du panier : ${esc(what(v))}" data-remove="${v.key}" data-key="remove-${v.key}">${icon('trash')}<span>Retirer</span></button>`;
  } else {
    buy = `
            <p class="ct-qty-static">Quantité <b class="se-num">${gone ? 0 : v.qty}</b></p>`;
  }
  return `
        <li class="ct-line${gone ? ' ct-line--gone' : ''}" data-testid="cart-line" data-line="${v.key}" data-sig="${v.avail}|${v.price}">
          ${thumb(v)}
          <div class="ct-info">
            <h3 class="ct-name"><a href="${link('/card/', { id: v.printingId })}" data-key="name-${v.key}">${esc(v.name)}</a></h3>
            <p class="ct-print"><span class="se-setcode">${esc(v.setCode)}</span><span class="se-num">#${esc(v.number)}</span></p>
            ${attrs(v)}
            <p class="ct-unit se-num">${W.euro(v.price)} l’unité</p>
            ${mode === 'order' || gone ? '' : `<p class="sf-stock sf-stock--${st.cls}" data-testid="line-availability">${st.text}</p>`}
            ${flag ? `<p class="ct-flag${flag.cls ? ' ' + flag.cls : ''}" data-testid="line-conflict" data-flag="${v.key}">${icon('alert')}<span>${esc(flag.text)}</span></p>` : ''}
          </div>
          <div class="ct-buy">${buy}
            <p class="ct-line-total se-num" data-testid="line-total">${total}</p>
          </div>
        </li>`;
}
function removedRow(r) {
  return `
        <li class="ct-line ct-line--removed" data-testid="cart-line-removed" data-removed="${r.key}">
          <p class="ct-removed-msg">${esc(r.label)}</p>
          <p class="ct-removed-act" role="status"><strong>Retiré</strong><span aria-hidden="true">·</span><button class="ct-undo" type="button" data-testid="cart-undo" data-undo="${r.key}" data-key="undo-${r.key}" aria-label="Annuler le retrait : ${esc(r.label)}">${icon('undo')}Annuler</button></p>
        </li>`;
}
function skeletonLines(n) {
  return Array.from({ length: n }, (_, i) => `
        <li class="ct-line ct-line--sk" aria-hidden="true" style="--sk-delay:${-i * 0.35}s">
          <span class="ct-thumb sk-card sk-shine"></span>
          <div class="ct-info"><span class="sk sk-shine" style="--w:12rem"></span><span class="sk sk-shine" style="--w:4.5rem"></span><span class="sk sk-shine" style="--w:7rem"></span><span class="sk sk-shine" style="--w:6rem"></span></div>
          <div class="ct-buy"><span class="sk-btn sk-shine" style="--w:8.5rem"></span><span class="sk sk-shine" style="--w:4.5rem"></span></div>
        </li>`).join('');
}
// Inserts extra rows (removed lines, gone lines) back at their place.
function withInserts(rows, inserts) {
  const out = rows.slice();
  inserts.slice().sort((a, b) => a.index - b.index).forEach((x) => out.splice(Math.min(x.index, out.length), 0, x));
  return out;
}

function steps(s, cur, n) {
  const check = icon('check');
  const signed = !!s.session.customerId;
  const cart = cur === 'cart' ? `<li><span aria-current="step">Panier (${n})</span></li>` : `<li>${check}<a href="${urlOf('cart')}" data-go="cart">Panier (${n})</a></li>`;
  const auth = cur === 'signin' ? '<li><span aria-current="step">Connexion</span></li>' : cur === 'summary' && signed ? `<li>${check}<span>Connexion</span></li>` : '<li><span>Connexion</span></li>';
  const recap = cur === 'summary' ? '<li><span aria-current="step">Récapitulatif</span></li>' : '<li><span>Récapitulatif</span></li>';
  return `
  <ol class="ct-steps" aria-label="Étapes de la réservation" data-testid="reservation-steps">
      ${cart}
      ${auth}
      ${recap}
    </ol>`;
}

function summaryPanel(t, action) {
  const sk = !loaded;
  return `
    <section class="ct-summary" aria-labelledby="ct-sum-title" data-testid="cart-summary">
      <h2 class="ct-sum-title" id="ct-sum-title">Récapitulatif</h2>
      <dl class="ct-sum-rows">
        <div><dt>Sous-total (${sk ? '…' : `${t.lines} ${pl(t.lines, 'ligne', 'lignes')}`})</dt><dd class="se-num">${sk ? '<span class="sk sk-shine" style="--w:4rem"></span>' : W.euro(t.total)}</dd></div>
        <div><dt>Retrait</dt><dd>En boutique, sans frais</dd></div>
      </dl>
      <p class="ct-total-row"><span class="ct-total-label">${sk ? 'Total' : `Total · ${t.cards} ${pl(t.cards, 'carte', 'cartes')}`}</span><strong class="ct-total se-num" data-testid="cart-total">${sk ? '<span class="sk sk-shine" style="--w:5rem"></span>' : W.euro(t.total)}</strong></p>
      ${action}
    </section>`;
}
// Primary action of a step. While its faked round trip runs it shows a
// spinner and its busy label, stays focusable (aria-disabled, so focus is
// not lost) and ignores clicks.
function cta(label, busyLabel, attrsHtml, disabled, submit) {
  const on = !!(busy && busyLabel);
  return `<button class="sf-btn sf-btn--primary ct-cta" type="${submit ? 'submit' : 'button'}" ${attrsHtml}${on ? ' aria-busy="true" aria-disabled="true"' : ''}${disabled ? ' disabled' : ''}>${on ? `${icon('refresh', 'ct-spin')}${busyLabel}` : label}</button>`;
}

function pickup(s, customer, withNote) {
  const shop = s.shop;
  return `
    <section class="cp-panel ct-aside" aria-labelledby="ct-pickup-title" data-testid="pickup-info">
      <div class="cp-panel-head"><h2 class="cp-h2" id="ct-pickup-title">Retrait en boutique</h2></div>
      <div class="cp-panel-body">
        ${withNote ? `<p class="ct-note" data-testid="pickup-reminder">${icon('info')}<span><strong>Paiement et retrait en boutique</strong>, pas de paiement en ligne.</span></p>` : ''}
        <dl class="ct-dl">
          <div><dt>Adresse</dt><dd>${esc(shop.name)}, ${esc(shop.address)}</dd></div>
          <div><dt>Réservation au nom de</dt><dd>${customer ? esc(customer.firstName + ' ' + customer.lastName) : '—'}</dd></div>
          <div><dt>Horaires</dt><dd><dl class="ct-hours">${shop.hoursTable.map(([d, h]) => `<dt>${esc(d)}</dt><dd>${esc(h)}</dd>`).join('')}</dl></dd></div>
        </dl>
      </div>
    </section>`;
}

/* ------------------------------------------------------------------ views */

function viewCart(s) {
  const rows = cartRows(s);
  if (loaded && !rows.length && !removed.length) {
    document.title = 'Panier · Troc\x27n\x27Troll';
    return `
<div class="ct-wrap">
  <h1 class="ct-title" tabindex="-1">Panier</h1>
  <section class="cp-panel ct-empty" aria-labelledby="ct-empty-title" data-testid="empty-cart">
    <span class="ct-empty-icon" aria-hidden="true">${icon('cart')}</span>
    <h2 class="ct-empty-title" id="ct-empty-title">Votre panier est vide</h2>
    <p class="ct-empty-text">Cherchez une carte ou parcourez les derniers arrivages pour la réserver en ligne et la retirer en boutique.</p>
    <div class="ct-empty-actions">
      <a class="sf-btn sf-btn--primary" href="${link('/search/')}" data-testid="empty-search-link" data-focus-search>${icon('search')}Rechercher une carte</a>
      <a class="sf-btn" href="${link('/arrivals/')}" data-testid="empty-arrivals-link">Voir les derniers arrivages</a>
    </div>
  </section>
</div>`;
  }
  const t = sum(rows);
  const items = withInserts(rows.map((r) => ({ index: r.index, html: line(r, 'edit') })), removed.map((r) => ({ index: r.index, html: removedRow(r) })));
  document.title = `Panier (${t.lines}) · Troc'n'Troll`;
  return `
<div class="ct-wrap">
  <a class="ct-back" href="${esc(lastSearch())}" data-testid="back-to-results">${icon('chevron-left')}Continuer mes achats</a>
  <h1 class="ct-title" tabindex="-1">Panier <span class="se-muted">(${loaded ? t.lines : '…'})</span></h1>
  ${steps(s, 'cart', loaded ? t.lines : '…')}
  <div class="ct-layout ct-layout--cart">
    <section class="cp-panel ct-lines" aria-labelledby="ct-lines-title" data-testid="cart-lines"${loaded ? '' : ' aria-busy="true"'}>
      <div class="cp-panel-head"><h2 class="cp-h2" id="ct-lines-title">Votre panier <span class="se-muted">(${loaded ? t.lines : '…'})</span></h2></div>
      <ul class="ct-list">${loaded ? items.map((x) => x.html).join('') : skeletonLines(Math.max(1, Math.min(3, s.cart.lines.length)))}
      </ul>
    </section>
    <p class="ct-note ct-aside" data-testid="pickup-reminder">${icon('info')}<span><strong>Paiement et retrait en boutique</strong>, pas de paiement en ligne.</span></p>
    ${summaryPanel(t, cta('Réserver', null, 'data-testid="reserve-button" data-reserve', loaded && !t.lines))}
  </div>
</div>`;
}

function authForm(s, n) {
  const err = (field) => (authErr && authErr.field === field ? `<p class="ct-field-error" id="ct-err-${field}" data-err>${icon('alert')}<span>${esc(authErr.msg)}${authErr.exists ? ' <button type="button" data-to-signin>Se connecter</button>' : ''}</span></p>` : '');
  const inv = (field) => (authErr && authErr.field === field ? ` aria-invalid="true" aria-describedby="ct-err-${field}"` : '');
  const pw = (id, ac, describe) => `
        <div class="ct-field">
          <label class="ct-label" for="${id}">Mot de passe</label>
          <div class="ct-input-wrap">
            <input class="ct-input" id="${id}" type="${showPw ? 'text' : 'password'}" name="password" value="${esc(draft.password)}" autocomplete="${ac}" data-testid="signin-password" data-draft="password" data-key="pw-${tab}"${authErr && authErr.field === 'password' ? ` aria-invalid="true" aria-describedby="ct-err-password${describe ? ' ' + describe : ''}"` : describe ? ` aria-describedby="${describe}"` : ''}>
            <button class="ct-pw-toggle" type="button" aria-pressed="${showPw}" aria-controls="${id}" aria-label="${showPw ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}" data-testid="password-toggle" data-pw data-key="pwt-${tab}">${icon('eye')}</button>
          </div>
          ${describe ? `<p class="ct-hint" id="${describe}">8 caractères minimum.</p>` : ''}
          ${err('password')}
        </div>`;
  const formErr = authErr && authErr.field === 'form'
    ? `<div class="ct-banner ct-banner--error" role="alert" tabindex="-1" data-form-err>${icon('alert')}<div class="ct-banner-body"><p class="ct-banner-title">${esc(authErr.msg)}</p><p class="ct-banner-list">Vérifiez l’adresse et le mot de passe, puis réessayez.</p></div></div>` : '';
  const hint = `<p class="ct-hint">Votre panier de ${n} ${pl(n, 'ligne', 'lignes')} est conservé pendant la connexion.</p>`;
  const email = (ac) => `
        <div class="ct-field">
          <label class="ct-label" for="ct-email">Adresse e-mail</label>
          <input class="ct-input" id="ct-email" type="email" name="email" value="${esc(draft.email)}" autocomplete="${ac}" inputmode="email" data-testid="signin-email" data-draft="email" data-key="email"${inv('email')}>
          ${err('email')}
        </div>`;
  if (tab === 'in') {
    return `
      <form class="ct-form" id="ct-panel-in" role="tabpanel" aria-labelledby="ct-tab-in" action="#" novalidate data-auth="in">
        ${formErr}${hint}${email('email')}${pw('ct-password', 'current-password')}
        <a class="ct-forgot" href="${link('/account/')}" data-testid="forgot-password">Mot de passe oublié ?</a>
        ${cta('Se connecter et réserver', busy === 'auth' ? 'Connexion…' : null, 'data-testid="signin-submit" data-key="submit-in"', false, true)}
      </form>`;
  }
  return `
      <form class="ct-form" id="ct-panel-up" role="tabpanel" aria-labelledby="ct-tab-up" action="#" novalidate data-auth="up">
        ${formErr}${hint}
        <div class="ct-field">
          <label class="ct-label" for="ct-name">Prénom et nom</label>
          <input class="ct-input" id="ct-name" type="text" name="name" value="${esc(draft.name)}" autocomplete="name" data-testid="signup-name" data-draft="name" data-key="name" aria-describedby="ct-name-hint${authErr && authErr.field === 'name' ? ' ct-err-name' : ''}"${authErr && authErr.field === 'name' ? ' aria-invalid="true"' : ''}>
          <p class="ct-hint" id="ct-name-hint">Affiché au comptoir lors du retrait.</p>
          ${err('name')}
        </div>
        ${email('email')}${pw('ct-password-new', 'new-password', 'ct-pw-rule')}
        ${cta('Créer mon compte et réserver', busy === 'auth' ? 'Création du compte…' : null, 'data-testid="signup-submit" data-key="submit-up"', false, true)}
      </form>`;
}

function viewSignin(s) {
  const rows = cartRows(s);
  const t = sum(rows);
  document.title = 'Connexion · Panier · Troc\x27n\x27Troll';
  return `
<div class="ct-wrap">
  <a class="ct-back" href="${esc(lastSearch())}" data-testid="back-to-results">${icon('chevron-left')}Continuer mes achats</a>
  <h1 class="ct-title" tabindex="-1">Se connecter pour réserver</h1>
  ${steps(s, 'signin', t.lines)}
  <div class="ct-layout ct-layout--auth">
    <section class="cp-panel ct-auth" aria-labelledby="ct-auth-title" data-testid="signin-block">
      <h2 class="se-visually-hidden" id="ct-auth-title">Connexion ou création de compte</h2>
      <div class="ct-tabs" role="tablist" aria-label="Accès au compte">
        <button class="ct-tab" type="button" role="tab" id="ct-tab-in" aria-selected="${tab === 'in'}" aria-controls="ct-panel-in"${tab === 'in' ? '' : ' tabindex="-1"'} data-testid="signin-tab" data-tab="in" data-key="tab-in">Se connecter</button>
        <button class="ct-tab" type="button" role="tab" id="ct-tab-up" aria-selected="${tab === 'up'}" aria-controls="ct-panel-up"${tab === 'up' ? '' : ' tabindex="-1"'} data-testid="signup-tab" data-tab="up" data-key="tab-up">Créer un compte</button>
      </div>
      ${authForm(s, t.lines)}
    </section>
    <section class="cp-panel ct-recap" aria-labelledby="ct-recap-title" data-testid="cart-recap">
      <div class="cp-panel-head"><h2 class="cp-h2" id="ct-recap-title">Votre panier <span class="se-muted">(${t.lines})</span></h2><a class="ct-link" href="${urlOf('cart')}" data-go="cart" data-testid="edit-cart">Modifier</a></div>
      <ul>${rows.map((r) => `
        <li class="ct-mini" data-line="${r.key}" data-sig="${r.avail}|${r.price}">
          ${r.image ? `<img class="se-card-img" src="${r.image}" alt="" width="488" height="680" loading="lazy">` : `<span class="sf-card-placeholder"><span>${esc(r.setCode)}</span></span>`}
          <span class="ct-mini-text"><span class="ct-mini-name">${esc(r.name)}</span><span class="ct-mini-meta">${esc(r.setCode)} #${esc(r.number)} · ${esc(r.condition)} · ${esc(r.language)} · ${esc(r.finLabel)} · × ${r.qty}</span></span>
          <span class="ct-mini-price se-num">${W.euro(r.qty * r.price)}</span>
        </li>`).join('')}
      </ul>
      <p class="ct-recap-total"><span>Total · ${t.cards} ${pl(t.cards, 'carte', 'cartes')}</span><strong class="se-num ct-total">${W.euro(t.total)}</strong></p>
    </section>
  </div>
</div>`;
}

function viewSummary(s) {
  const rows = cartRows(s);
  const t = sum(rows);
  const customer = customerOf(s, s.session.customerId);
  const flags = conflict ? conflict.reduced : new Map();
  const lineItems = rows.map((r) => {
    const f = flags.get(r.key);
    return { index: r.index, html: line(r, 'read', f ? { cls: '', text: `Plus que ${f.to} disponible${f.to > 1 ? 's' : ''} · quantité ramenée de ${f.from} à ${f.to}` } : null) };
  });
  const goneItems = conflict ? conflict.gone.map((g) => ({ index: g.index, html: line(g, 'gone', { cls: 'ct-flag--danger', text: 'N’est plus disponible · retirée de la réservation' }) })) : [];
  const items = withInserts(lineItems, goneItems);
  let banner = '';
  if (confirmError) {
    banner = `
  <div class="ct-banner ct-banner--error" role="alert" tabindex="-1" data-testid="confirm-error" data-banner="error">
    ${icon('alert')}
    <div class="ct-banner-body">
      <p class="ct-banner-title">La réservation n’a pas abouti.</p>
      <p class="ct-banner-list">Votre panier est intact et rien n’a été réservé. Réessayez dans un instant.</p>
      <div class="ct-banner-actions"><button class="sf-btn" type="button" data-confirm data-key="retry">${icon('refresh')}Réessayer</button></div>
    </div>
  </div>`;
  } else if (conflict) {
    banner = `
  <div class="ct-banner ct-banner--warn" role="alert" tabindex="-1" data-testid="stock-conflict-notice" data-banner="conflict">
    ${icon('alert')}
    <div class="ct-banner-body">
      <p class="ct-banner-title">Le stock a changé : ${conflict.count} ${conflict.count > 1 ? 'lignes ont été ajustées' : 'ligne a été ajustée'}.</p>
      <p class="ct-banner-list">Votre réservation n’est pas encore confirmée. ${t.lines ? 'Vérifiez les lignes signalées, puis confirmez à nouveau.' : 'Plus aucune carte de votre panier n’est disponible.'}</p>
    </div>
  </div>`;
  } else if (merge) {
    banner = `
  <div class="ct-banner ct-banner--ok" role="status" data-testid="merge-notice" data-banner="merge">
    ${icon('info')}
    <div class="ct-banner-body">
      <p class="ct-banner-title">${merge.added ? `${merge.added} ${merge.added > 1 ? 'cartes de votre panier précédent ont été ajoutées' : 'carte de votre panier précédent a été ajoutée'}.` : 'Votre panier précédent a été réuni avec celui-ci.'}</p>
      ${merge.notes.length ? `<ul class="ct-banner-list">${merge.notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>` : ''}
    </div>
  </div>`;
  }
  document.title = 'Récapitulatif · Panier · Troc\x27n\x27Troll';
  return `
<div class="ct-wrap">
  <a class="ct-back" href="${urlOf('cart')}" data-go="cart" data-testid="back-to-results">${icon('chevron-left')}Retour au panier</a>
  <h1 class="ct-title" tabindex="-1">Récapitulatif de la réservation</h1>
  ${steps(s, 'summary', t.lines)}${banner}
  <div class="ct-layout ct-layout--cart">
    <section class="cp-panel ct-lines" aria-labelledby="ct-lines-title" data-testid="cart-lines"${loaded ? '' : ' aria-busy="true"'}>
      <div class="cp-panel-head"><h2 class="cp-h2" id="ct-lines-title">Vos cartes <span class="se-muted">(${t.lines})</span></h2></div>
      <ul class="ct-list">${loaded ? items.map((x) => x.html).join('') : skeletonLines(Math.max(1, Math.min(3, s.cart.lines.length)))}
      </ul>
    </section>
    ${pickup(s, customer, true)}
    ${summaryPanel(t, cta('Confirmer la réservation', busy === 'confirm' ? 'Confirmation…' : null, 'data-testid="confirm-reservation" data-confirm data-key="confirm"', loaded && !t.lines))}
  </div>
</div>`;
}

function viewConfirmation(s) {
  const o = orderOf(s, SITE.param('order'));
  const customer = customerOf(s, o.customerId);
  const rows = o.lines.map((l) => vm(s, { id: l.stockLineId, printingId: l.printingId, condition: l.condition, language: l.language, finish: l.finish }, l.quantity, l.unitPrice));
  const t = sum(rows);
  document.title = `Réservation ${o.number} confirmée · Troc'n'Troll`;
  return `
<div class="ct-wrap">
  <h1 class="ct-title" tabindex="-1">Réservation confirmée</h1>
  <section class="cp-panel ct-confirm" aria-labelledby="ct-order-label" data-testid="order-confirmation">
    <span class="ct-confirm-icon" aria-hidden="true">${icon('check')}</span>
    <p class="ct-confirm-label" id="ct-order-label">Votre numéro de commande</p>
    <p class="ct-order-number se-num" data-testid="order-number">${esc(o.number)}</p>
    <p class="ct-confirm-status">À retirer et payer en boutique</p>
    <p class="ct-hint">Présentez ce numéro au comptoir. Pour annuler, contactez la boutique au ${esc(s.shop.phone)}.</p>
    <div class="ct-confirm-actions">
      <a class="sf-btn sf-btn--primary" href="${link('/account/orders/')}" data-testid="my-orders-link">Mes commandes</a>
      <a class="sf-btn" href="${esc(lastSearch())}" data-testid="continue-shopping-link">Continuer mes achats</a>
    </div>
  </section>
  <div class="ct-layout ct-layout--auth">
    <section class="cp-panel ct-lines" aria-labelledby="ct-lines-title" data-testid="order-lines">
      <div class="cp-panel-head"><h2 class="cp-h2" id="ct-lines-title">Votre commande <span class="se-muted">(${t.lines})</span></h2></div>
      <ul class="ct-list">${rows.map((r) => line(r, 'order')).join('')}
      </ul>
      <p class="ct-recap-total"><span>Total · ${t.cards} ${pl(t.cards, 'carte', 'cartes')}</span><strong class="se-num ct-total" data-testid="order-total">${W.euro(t.total)}</strong></p>
    </section>
    ${pickup(s, customer, false)}
  </div>
</div>`;
}

/* ---------------------------------------------------------------- render */

let current = null;
function render(opts) {
  const s = SITE.state();
  const view = resolve(s);
  if (view !== routed()) history.replaceState(null, '', urlOf(view, SITE.param('order')));
  // Focus and caret survive a re-render (typing, stepper, live update).
  const a = document.activeElement;
  const focusKey = a && main.contains(a) ? a.dataset.key : null;
  const caret = a && a.tagName === 'INPUT' ? [a.selectionStart, a.selectionEnd] : null;
  const before = snapFx();
  const changed = current !== view;
  current = view;
  main.innerHTML = view === 'confirmation' ? viewConfirmation(s) : view === 'summary' ? viewSummary(s) : view === 'signin' ? viewSignin(s) : viewCart(s);
  if (focusKey) {
    const f = main.querySelector(`[data-key="${focusKey}"]`);
    if (f && !f.disabled) { f.focus({ preventScroll: true }); if (caret && f.setSelectionRange) try { f.setSelectionRange(caret[0], caret[1]); } catch (_) {} }
  }
  animateFx(before, Object.assign({ swap: changed && before.view != null }, opts));
}

// In-place navigation between the steps (pushState, back works).
function go(view, opts) {
  const o = opts || {};
  const url = urlOf(view, o.order);
  if (o.replace) history.replaceState(null, '', url); else history.pushState(null, '', url);
  if (view !== 'cart') removed = [];
  if (view === 'cart') { conflict = null; confirmError = false; }
  if (view === 'cart' || view === 'signin') merge = null;
  authErr = null;
  window.scrollTo({ top: 0, behavior: 'auto' });
  render({ swap: true });
  const h = main.querySelector('.ct-title');
  if (h) h.focus({ preventScroll: true });
}

/* ---------------------------------------------------------------- motion */

// README « Motion » catalogue, played by SITE.fx (/shared/fx.js). Pages
// re-render with innerHTML, so render() snapshots what it compares first
// and animates only the differences: typing, a stepper click or a live
// update never replays an entrance.
const txt = (sel, root) => { const n = (root || main).querySelector(sel); return n ? n.textContent : null; };
const euroNum = (t) => parseFloat(String(t).replace(/[^\d,-]/g, '').replace(',', '.'));
function snapFx() {
  const lines = $$('[data-line]', main).filter((n) => n.matches('.ct-line, .ct-mini'));
  return {
    view: current,
    first: !main.childElementCount,
    sk: !!$('.ct-line--sk', main),
    lines: new Map(lines.map((n) => [n.dataset.line, n.dataset.sig])),
    qty: new Map(lines.map((n) => [n.dataset.line, txt('.cp-stepper-value, .ct-qty-static b', n)])),
    totals: new Map(lines.map((n) => [n.dataset.line, txt('.ct-line-total, .ct-mini-price', n)])),
    removed: new Set($$('[data-removed]', main).map((n) => n.dataset.removed)),
    flags: new Set($$('[data-flag]', main).map((n) => n.dataset.flag)),
    banner: ($('[data-banner]', main) || {}).dataset ? $('[data-banner]', main).dataset.banner : null,
    total: txt('.ct-total'),
    label: txt('.ct-total-label'),
    tab: ($('.ct-tab[aria-selected="true"]', main) || {}).id || null,
    pw: ($('[data-pw]', main) || { getAttribute: () => null }).getAttribute('aria-pressed'),
  };
}
function animateFx(b, opts) {
  const FX = SITE.fx;
  if (b.first) return;
  // Another step (cart → sign-in → summary → confirmation, back / forward):
  // the blocks of the page come in one after the other.
  if (opts && opts.swap) {
    FX.stagger($$('.ct-wrap > *, .ct-layout > *', main).filter((n) => !n.classList.contains('ct-layout')), '0 0.375rem');
    const icn = $('.ct-confirm-icon', main);
    if (icn) { FX.pop(icn, { delay: 120, fill: 'backwards' }); FX.grow($('.ct-order-number', main), { delay: 180, fill: 'backwards' }); }
    return;
  }
  // Skeleton → lines rise one after the other; a line back from « Annuler »
  // or added in another tab arrives the same way.
  const now = $$('[data-line]', main).filter((n) => n.matches('.ct-line, .ct-mini'));
  const fresh = b.sk ? now : now.filter((n) => !b.lines.has(n.dataset.line));
  if (fresh.length) FX.stagger(fresh);
  now.forEach((n) => {
    const id = n.dataset.line;
    if (b.sk || !b.lines.has(id)) return;
    // Stock or price changed (another tab): tinted, availability fades.
    if (b.lines.get(id) !== n.dataset.sig) { FX.flash(n); FX.fade($('.sf-stock', n)); }
    // Quantity (stepper, conflict): the value and the line total move.
    const q = txt('.cp-stepper-value, .ct-qty-static b', n);
    const was = b.qty.get(id);
    if (q != null && was != null && q !== was) FX.bump($('.cp-stepper-value, .ct-qty-static b', n), Number(q) < Number(was) ? -1 : 1);
    const tot = txt('.ct-line-total, .ct-mini-price', n);
    const wasTot = b.totals.get(id);
    if (tot !== wasTot && wasTot != null) FX.bump($('.ct-line-total, .ct-mini-price', n), euroNum(tot) < euroNum(wasTot) ? -1 : 1);
  });
  // « Retiré · Annuler » fades in where the line was.
  $$('[data-removed]', main).forEach((n) => { if (!b.removed.has(n.dataset.removed)) FX.enter(n, '0 0'); });
  // Conflict flags grow in; a new banner drops in.
  $$('[data-flag]', main).forEach((n) => { if (!b.flags.has(n.dataset.flag)) FX.grow(n); });
  const banner = $('[data-banner]', main);
  if (banner && banner.dataset.banner !== b.banner) FX.enter(banner, '0 -0.375rem');
  // Totals: the amount rises or drops, the label fades.
  const total = txt('.ct-total');
  if (total && b.total && total !== b.total && !b.sk) FX.bump($('.ct-total', main), euroNum(total) < euroNum(b.total) ? -1 : 1);
  const label = txt('.ct-total-label');
  if (label && b.label && label !== b.label) FX.fade($('.ct-total-label', main));
  // Sign-in tabs: the selected tab pops, its panel comes in.
  const tabNow = ($('.ct-tab[aria-selected="true"]', main) || {}).id || null;
  if (tabNow && b.tab && tabNow !== b.tab) { FX.pop($('#' + tabNow, main)); FX.enter($('[role="tabpanel"]', main), '0 0.25rem'); }
  const pw = $('[data-pw]', main);
  if (pw && b.pw != null && pw.getAttribute('aria-pressed') !== b.pw) FX.pop(pw);
}

/* ---------------------------------------------------------------- actions */

function setQty(key, step) {
  const s = SITE.state();
  const r = cartRows(s).find((x) => x.key === key);
  if (!r) return;
  const q = Math.max(1, Math.min(r.avail, r.qty + step));
  if (q === r.qty) return;
  mutate((st) => { const l = st.cart.lines.find((x) => x.stockLineId === key); if (l) l.quantity = q; });
  render();
}

function removeLine(key) {
  const s = SITE.state();
  const r = cartRows(s).find((x) => x.key === key);
  if (!r) return;
  removed.push({ key, quantity: r.qty, index: r.index, label: `${r.name} · ${r.setCode} #${r.number}, ${r.condition}, ${r.language}, ${r.finLabel}` });
  // The other removed lines keep their place: indexes after it shift down.
  removed.forEach((x) => { if (x.key !== key && x.index > r.index) x.index -= 1; });
  mutate((st) => { st.cart.lines = st.cart.lines.filter((l) => l.stockLineId !== key); });
  render();
  const u = main.querySelector(`[data-key="undo-${key}"]`);
  if (u) u.focus();
}

function undoRemove(key) {
  const r = removed.find((x) => x.key === key);
  if (!r) return;
  removed = removed.filter((x) => x.key !== key);
  removed.forEach((x) => { if (x.index >= r.index) x.index += 1; });
  mutate((st) => {
    if (st.cart.lines.some((l) => l.stockLineId === key)) return;
    st.cart.lines.splice(Math.min(r.index, st.cart.lines.length), 0, { stockLineId: key, quantity: r.quantity });
  });
  render();
  const b = main.querySelector(`[data-key="remove-${key}"]`);
  if (b) b.focus();
}

// Faked sign-in: the customer with that e-mail, else Camille Martin; sign
// up creates a customer (e-mail not verified, 8.14). The account's previous
// cart joins this one: the same stock line is merged, every quantity is
// capped at the available copies, and what changed is noted.
function signIn(customerId, newCustomer) {
  const notes = [];
  let added = 0;
  mutate((st) => {
    if (newCustomer) st.customers.push(newCustomer);
    const prev = (st.accountCarts && st.accountCarts[customerId]) || [];
    prev.forEach((pl0) => {
      const sl = st.stockLines.find((x) => x.id === pl0.stockLineId);
      if (!sl) return;
      const avail = W.available(st, sl);
      const name = nameFr(W.card(st, W.printing(st, sl.printingId).cardId));
      const cur = st.cart.lines.find((l) => l.stockLineId === sl.id);
      if (cur) {
        const want = cur.quantity + pl0.quantity;
        const q = Math.min(want, avail);
        if (q <= 0) { st.cart.lines = st.cart.lines.filter((l) => l !== cur); notes.push(`${name} : n’est plus disponible, retirée du panier.`); return; }
        if (q < want) notes.push(`${name} : quantité ramenée à ${q}.`);
        cur.quantity = q;
        return;
      }
      const q = Math.min(pl0.quantity, avail);
      if (q <= 0) { notes.push(`${name} : n’est plus disponible, non ajoutée.`); return; }
      if (q < pl0.quantity) notes.push(`${name} : quantité ramenée à ${q}.`);
      st.cart.lines.push({ stockLineId: sl.id, quantity: q });
      added += q;
    });
    if (st.accountCarts) delete st.accountCarts[customerId];
    st.cart.customerId = customerId;
    st.session.customerId = customerId;
  });
  merge = added || notes.length ? { added, notes } : null;
  busy = null;
  go('summary', { replace: true });
}

function validate(form) {
  const kind = form.dataset.auth;
  const s = SITE.state();
  const email = draft.email.trim();
  if (kind === 'up' && !draft.name.trim()) return { field: 'name', msg: 'Saisissez votre prénom et votre nom.' };
  if (!email) return { field: 'email', msg: 'Saisissez votre adresse e-mail.' };
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { field: 'email', msg: 'Adresse e-mail incomplète, par exemple nom@exemple.fr.' };
  if (kind === 'up' && s.customers.some((c) => c.email.toLowerCase() === email.toLowerCase())) return { field: 'email', msg: 'Un compte existe déjà avec cet email.', exists: true };
  if (!draft.password) return { field: 'password', msg: 'Saisissez votre mot de passe.' };
  if (kind === 'up' && draft.password.length < 8) return { field: 'password', msg: 'Le mot de passe doit contenir au moins 8 caractères.' };
  return null;
}

function submitAuth(form) {
  if (busy) return;
  const kind = form.dataset.auth;
  authErr = validate(form);
  if (authErr) {
    render();
    const f = main.querySelector(`[data-draft="${authErr.field}"]`);
    if (f) f.focus();
    SITE.fx.shake(main.querySelector('[data-err]'));
    return;
  }
  busy = 'auth';
  render();
  // Faked server round trip; the fields keep what was typed (8.14).
  setTimeout(() => {
    const s = SITE.state();
    if (kind === 'in' && badCredentials) {
      badCredentials = false;
      busy = null;
      authErr = { field: 'form', msg: 'Email ou mot de passe incorrect' };
      render();
      const banner = main.querySelector('[data-form-err]');
      if (banner) { banner.focus(); SITE.fx.shake(banner); }
      return;
    }
    if (kind === 'in') {
      const match = s.customers.find((c) => c.email.toLowerCase() === draft.email.trim().toLowerCase());
      signIn(match ? match.id : 'c-camille');
      return;
    }
    const parts = draft.name.trim().split(/\s+/);
    const c = { id: W.uid('c'), firstName: parts[0], lastName: parts.slice(1).join(' '), email: draft.email.trim(), emailVerified: false, phone: '', createdAt: s.world.today };
    signIn(c.id, c);
  }, slow ? 1600 : 600);
}

// Short order number (A4, format to decide): 4 characters without the
// ambiguous 0 O 1 I, unique in the world.
function newNumber(s) {
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let n;
  do { n = Array.from({ length: 4 }, () => A[Math.floor(Math.random() * A.length)]).join(''); } while (s.orders.some((o) => o.number === n));
  return n;
}
const orderLines = (id, rows) => rows.map((r, i) => ({ id: id + '-l' + (i + 1), stockLineId: r.key, printingId: r.printingId, finish: r.finish, condition: r.condition, language: r.language, quantity: r.qty, unitPrice: r.price, picked: false, missing: false }));

// Faked « stock conflict »: another customer reserves first. Their order
// takes every available copy of the first line and all but one copy of
// another line of 2 or more, so the conflict check below finds them.
function simulateRival() {
  mutate((st) => {
    const rows = cartRows(st);
    if (!rows.length) return;
    const take = [];
    if (rows[0].avail > 0) take.push(Object.assign({}, rows[0], { qty: rows[0].avail }));
    const r1 = rows.find((r, i) => i > 0 && r.qty >= 2 && r.avail >= r.qty);
    if (r1) take.push(Object.assign({}, r1, { qty: r1.avail - r1.qty + 1 }));
    if (!take.length) return;
    const number = newNumber(st);
    const id = 'o-' + number.toLowerCase();
    const at = W.nowIso();
    st.orders.push({ id, number, customerId: 'c-antoine', createdAt: at, status: 'received', history: [{ status: 'received', at }], lines: orderLines(id, take) });
  });
}

function confirmReservation() {
  if (busy) return;
  busy = 'confirm';
  confirmError = false;
  render();
  // « Réessayer » left with the error banner: focus goes to the busy action.
  if (!main.contains(document.activeElement)) { const b = main.querySelector('[data-key="confirm"]'); if (b) b.focus(); }
  // Faked server round trip (the server checks the stock line by line, D14).
  setTimeout(() => {
    busy = null;
    if (failConfirm) {
      failConfirm = false;
      confirmError = true;
      render();
      const b = main.querySelector('[data-banner="error"]');
      if (b) b.focus();
      return;
    }
    if (conflictNext) { conflictNext = false; simulateRival(); }
    const s = SITE.state();
    const rows = cartRows(s);
    const gone = rows.filter((r) => r.avail <= 0);
    const reduced = rows.filter((r) => r.avail > 0 && r.qty > r.avail);
    if (gone.length || reduced.length) {
      // Adjusted line by line, never refused as a whole (8.5, D14).
      conflict = {
        count: gone.length + reduced.length,
        gone: gone.map((r) => Object.assign({}, r, { was: r.qty, qty: 0 })),
        reduced: new Map(reduced.map((r) => [r.key, { from: r.qty, to: r.avail }])),
      };
      merge = null;
      const goneIds = new Set(gone.map((r) => r.key));
      mutate((st) => {
        st.cart.lines = st.cart.lines.filter((l) => !goneIds.has(l.stockLineId));
        st.cart.lines.forEach((l) => { const f = conflict.reduced.get(l.stockLineId); if (f) l.quantity = f.to; });
      });
      render();
      const b = main.querySelector('[data-banner="conflict"]');
      if (b) b.focus();
      return;
    }
    // The order holds the copies: available quantities drop everywhere.
    const number = newNumber(s);
    const id = 'o-' + number.toLowerCase();
    const at = W.nowIso();
    const cust = s.session.customerId;
    mutate((st) => {
      st.orders.push({ id, number, customerId: cust, createdAt: at, status: 'received', history: [{ status: 'received', at }], lines: orderLines(id, rows) });
      st.cart.lines = [];
      if (st.accountCarts) delete st.accountCarts[cust];
    });
    conflict = null; merge = null; removed = [];
    go('confirmation', { order: number, replace: true });
  }, slow ? 1600 : 700);
}

/* ----------------------------------------------------------------- events */

main.addEventListener('click', (e) => {
  const t = e.target.closest('button, a');
  if (!t || !main.contains(t)) return;
  const plain = !e.ctrlKey && !e.metaKey && !e.shiftKey && e.button === 0;
  if (t.matches('[data-step]')) { setQty(t.dataset.line, Number(t.dataset.step)); return; }
  if (t.matches('[data-remove]')) { removeLine(t.dataset.remove); return; }
  if (t.matches('[data-undo]')) { undoRemove(t.dataset.undo); return; }
  if (t.matches('[data-reserve]')) { go(SITE.state().session.customerId ? 'summary' : 'signin'); return; }
  if (t.matches('[data-confirm]')) { confirmReservation(); return; }
  if (t.matches('[data-tab]')) { setTab(t.dataset.tab); return; }
  if (t.matches('[data-pw]')) {
    showPw = !showPw;
    render();
    return;
  }
  if (t.matches('[data-to-signin]')) { authErr = null; setTab('in'); return; }
  if (t.matches('[data-focus-search]') && plain) { const q = $('#sf-q'); if (q) { e.preventDefault(); q.focus(); } return; }
  if (t.matches('a[data-go]') && plain) { e.preventDefault(); go(t.dataset.go); }
});
function setTab(v) {
  if (tab === v) return;
  tab = v;
  authErr = null;
  render();
  const b = main.querySelector(`[data-tab="${v}"]`);
  if (b) b.focus();
}
// ARIA tabs: arrows, Home and End move between the two tabs.
main.addEventListener('keydown', (e) => {
  if (!e.target.matches('[role="tab"]')) return;
  const keys = { ArrowLeft: 'in', ArrowRight: 'up', Home: 'in', End: 'up' };
  if (!(e.key in keys)) return;
  e.preventDefault();
  setTab(e.key === 'ArrowLeft' || e.key === 'ArrowRight' ? (tab === 'in' ? 'up' : 'in') : keys[e.key]);
});
main.addEventListener('input', (e) => {
  const f = e.target.dataset && e.target.dataset.draft;
  if (f) draft[f] = e.target.value;
});
main.addEventListener('submit', (e) => {
  const form = e.target.closest('form[data-auth]');
  if (!form) return;
  e.preventDefault();
  submitAuth(form);
});
window.addEventListener('popstate', () => {
  removed = [];
  if (routed() === 'cart') { conflict = null; confirmError = false; }
  authErr = null;
  render({ swap: true });
});
// The world changed (another tab: stock entry, stock page, card page, the
// « Proto » panel): the page follows without the skeleton.
SITE.subscribe(() => { if (!quiet) render(); });

/* ------------------------------------------------------------ « Proto » */

SITE.addMock('Simuler un conflit de stock à la prochaine confirmation', () => { conflictNext = true; toast('À la prochaine confirmation, un autre client aura réservé des exemplaires de votre panier.'); });
SITE.addMock('Simuler une erreur à la prochaine confirmation', () => { failConfirm = true; toast('La prochaine confirmation échouera (panier intact, « Réessayer »).'); });
SITE.addMock('Simuler des identifiants incorrects à la prochaine connexion', () => { badCredentials = true; toast('La prochaine connexion répondra « Email ou mot de passe incorrect ».'); });
SITE.addMock('Simuler un chargement lent (bascule)', () => { slow = !slow; toast(slow ? 'Chargement lent : activé (1,6 s)' : 'Chargement lent : désactivé'); });
SITE.addMock('Remplir le panier (exemple de la maquette)', () => {
  // The three lines of the cart mockup, capped at what is still available.
  SITE.update((st) => {
    const want = [['mh2-138', 'foil', 'NM', 'FR', 1], ['neo-141', 'normal', 'EX', 'EN', 2], ['dmu-107', 'foil', 'NM', 'EN', 1]];
    st.cart.lines = want.map(([p, f, c, l, q]) => {
      const sl = st.stockLines.find((x) => x.printingId === p && x.finish === f && x.condition === c && x.language === l);
      const n = sl ? Math.min(q, W.available(st, sl)) : 0;
      return n > 0 ? { stockLineId: sl.id, quantity: n } : null;
    }).filter(Boolean);
  });
  if (current === 'confirmation') go('cart');
  toast(SITE.state().cart.lines.length ? 'Panier rempli' : 'Plus aucun exemplaire disponible pour l’exemple');
});

// Faked cart request: skeleton lines on the first load (ux.md 8.5 loading).
render();
setTimeout(() => { loaded = true; render(); }, slow ? 1600 : 350);

})();
