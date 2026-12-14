/* {{PAGE_TITLE}} — page of the {{SITE_TITLE}} prototype site.
   Source mockup: {{MOCKUP_PATH}} (or "no anchor").
   Reads the shared world with SITE.state(), changes it only with
   SITE.update(), and re-renders on SITE.subscribe() so actions from other
   pages or tabs show up live. Links to other pages use SITE.link(). */
(function () {
'use strict';

const SITE = window.SITE;
const { $, $$, el, esc, link, toast } = SITE;

// Page-local UI state that must not be shared (open panel, current view,
// typed query…). Anything another page must see goes in SITE.state().
const ui = { view: 0 };

/* --------------------------------------------------------------- views */

// TODO: replace with the page's real markup, copied from its mockup and
// filled from SITE.state(). Several views = in-page states sharing one URL.
function viewMain(s) {
  return el(`
    <section class="view">
      <h1>{{PAGE_TITLE}}</h1>
      <p>Remplacer par le premier état réel de la page.</p>
      <a href="${link('/')}">Plan du site</a>
    </section>
  `);
}

const VIEWS = [viewMain];

/* -------------------------------------------------------------- wiring */

function wire(root) {
  $$('[data-goto]', root).forEach((btn) =>
    btn.addEventListener('click', () => { ui.view = Number(btn.dataset.goto) || 0; render(); })
  );
  // Example of a change to the shared world, with undo instead of a
  // confirmation:
  // $('[data-add]', root)?.addEventListener('click', () => {
  //   SITE.update((s) => { s.cart.push({ id: …, qty: 1 }); });
  //   toast('Ajouté au panier', { label: 'Annuler', onClick: () => SITE.update((s) => { s.cart.pop(); }) });
  // });
}

/* -------------------------------------------------------------- motion */

// Every state change animates (README « Motion » catalogue, SITE.fx), but
// only what changed across a render: snapshot before, diff after, so
// typing or a live update never replays an entrance. Extend both functions
// with what this page shows (row ids, chips, counts, open layers).
function snapFx(app) {
  return {
    first: !app.childElementCount,
    rows: new Set($$('[data-row]', app).map((n) => n.dataset.row)),
    pressed: new Set($$('[aria-pressed="true"][data-fk]', app).map((n) => n.dataset.fk)),
    count: ($('[data-count]', app) || {}).textContent,
    // A layer the render may throw away: keep its node to play its exit.
    // layer: SITE.fx.grab($('.panel.is-open', app)),
  };
}
function animateFx(app, b) {
  const FX = SITE.fx;
  const rows = $$('[data-row]', app).filter((n) => b.first || !b.rows.has(n.dataset.row));
  if (rows.length) FX.stagger(rows);
  $$('[aria-pressed="true"][data-fk]', app).forEach((n) => { if (!b.pressed.has(n.dataset.fk)) FX.pop(n); });
  const count = $('[data-count]', app);
  if (count && !b.first && b.count !== undefined && count.textContent !== b.count) FX.fade(count);
  // if (b.layer && !$('.panel.is-open', app)) FX.leave(b.layer, '0 -0.25rem');
}

/* ------------------------------------------------------------- render */

function render() {
  const s = SITE.state();
  const app = $('#app');
  const before = snapFx(app);
  app.innerHTML = '';
  VIEWS.forEach((viewFn, i) => {
    const view = viewFn(s);
    view.hidden = i !== ui.view;
    app.appendChild(view);
    wire(view);
  });
  animateFx(app, before);
}

SITE.subscribe(render);
render();

})();
