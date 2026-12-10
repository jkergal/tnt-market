/* {{PROTOTYPE_TITLE}} — screen transitions + interactions.

   Structural difference from a mockup: instead of one static file per
   state, this renders every scoped screen once into #app and shows only
   the active one — so drag/drop, form feedback, loading/error timing, and
   multi-step flows are actually experienced, not just described. */
(function () {
'use strict';

const { Store } = window.PROTOTYPE;

let S = Store.load();
const save = () => Store.save(S);

/* ------------------------------------------------------------- helpers */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const el = (h) => { const d = document.createElement('div'); d.innerHTML = h.trim(); return d.firstElementChild; };
// Use esc() whenever fake data is interpolated into a view's HTML.
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

let toastT;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('on');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2200);
}

/* --------------------------------------------------------------- views */

// TODO: replace with the screens scoped in Step 1/2. One function per
// view; each returns a root element with class="view". Navigation between
// views uses data attributes, wired once in wire():
//   <button data-goto="1">Next</button>   -> goTo(1)
//   <div data-dropzone>…</div>            -> wireDropzone()
function viewStep0() {
  return el(`
    <section class="view">
      <h1>{{PROTOTYPE_TITLE}}</h1>
      <p>Replace this view with the flow's first real screen.</p>
    </section>
  `);
}

// Ordered list of views: the index is the step number used by goTo().
// Add one entry per scoped screen/state, in flow order.
const VIEWS = [
  viewStep0,
  // viewStep1,
  // viewStep2,
];

/* ------------------------------------------------------------ transitions */

// Views stay in the DOM; goTo() toggles the [hidden] attribute, which is
// an instant switch (`[hidden]` = display:none). For an animated
// enter/exit, toggle a class instead (e.g. `.is-active`) and animate
// opacity/transform in index.html — display:none cannot be transitioned.
function goTo(step) {
  const max = VIEWS.length - 1;
  S.step = Math.max(0, Math.min(Number(step) || 0, max));
  save();
  $$('#app > .view').forEach((view, i) => { view.hidden = i !== S.step; });
}

/* -------------------------------------------------------- interactions */

// Example pattern for a drag & drop interaction — adapt or delete. Real
// dragover/drop feedback is exactly what a static mockup can't show;
// keep genuinely slow/server-side parts faked (see the setTimeout below)
// unless Step 1.4 scoped them as needing to be real.
function wireDropzone(root) {
  $$('[data-dropzone]', root).forEach((zone) => {
    ['dragenter', 'dragover'].forEach((evt) =>
      zone.addEventListener(evt, (e) => { e.preventDefault(); zone.classList.add('is-dragging'); })
    );
    ['dragleave', 'drop'].forEach((evt) =>
      zone.addEventListener(evt, () => zone.classList.remove('is-dragging'))
    );
    zone.addEventListener('drop', (e) => {
      e.preventDefault();
      zone.classList.add('is-uploading');
      // Faked: real upload would go through a server. This always succeeds
      // after a fixed delay so the loading state can actually be seen.
      setTimeout(() => {
        zone.classList.remove('is-uploading');
        zone.classList.add('is-done');
        toast('Uploaded (faked)');
      }, 1200);
    });
  });
}

// Wires every interaction of a freshly rendered view. Add per-view
// wiring here (form submit, toggles, …).
function wire(root) {
  $$('[data-goto]', root).forEach((btn) =>
    btn.addEventListener('click', () => goTo(btn.dataset.goto))
  );
  wireDropzone(root);
}

function render() {
  const app = $('#app');
  app.innerHTML = '';
  VIEWS.forEach((viewFn) => {
    const view = viewFn();
    app.appendChild(view);
    wire(view);
  });
  // Clamped in goTo(): a stored step beyond the current number of views
  // (e.g. after removing a screen) falls back to the last one, never blank.
  goTo(S.step);
}

/* ------------------------------------------------------------- actions */

$('#reset').addEventListener('click', () => {
  location.search = 'reset';
});

render();

})();
