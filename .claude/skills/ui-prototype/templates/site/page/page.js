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

/* ------------------------------------------------------------- render */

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

function render() {
  const s = SITE.state();
  const app = $('#app');
  app.innerHTML = '';
  VIEWS.forEach((viewFn, i) => {
    const view = viewFn(s);
    view.hidden = i !== ui.view;
    app.appendChild(view);
    wire(view);
  });
}

SITE.subscribe(render);
render();

})();
