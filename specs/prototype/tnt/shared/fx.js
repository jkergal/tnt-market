/* Motion helpers shared by every page of the site (SITE.fx). Prototype
   addition, no anchor. Every page uses them for the patterns of the README
   « Motion » catalogue instead of writing its own; a new pattern is added
   here and to the catalogue.

   The pages re-render with innerHTML, so a CSS entrance would replay on
   every keystroke: a page takes a snapshot of its DOM before a render and,
   after it, animates only what changed (see the « Motion » rules of the
   README). Web Animations API on opacity, translate and scale only
   (individual properties, so they compose with the transforms the mockup
   CSS already sets), except the changed-value tint (background-color,
   paint only). Nothing waits for an animation. Off under reduced motion
   or the « Animations » switch of the « Proto » panel (SITE.motion()).
   Loaded after frame.js (it needs SITE.motion and SITE.tok). */
(function () {
'use strict';

const SITE = window.SITE;
const { $$ } = SITE;

function run(el, keyframes, opts) {
  if (!el || !SITE.motion() || typeof el.animate !== 'function') return null;
  const T = SITE.tok();
  return el.animate(keyframes, Object.assign({ duration: T.base, easing: T.easeOut }, opts || {}));
}

const FX = {
  run,
  // Fade and slide in from `from` (a translate value).
  enter(el, from, opts) {
    return run(el, [{ opacity: 0, translate: from || '0 -0.25rem' }, { opacity: 1, translate: '0 0' }], opts);
  },
  // A control taking a new state (checked, pressed): a short press-and-release.
  pop(el, opts) {
    const T = SITE.tok();
    return run(el, [{ scale: '0.86' }, { scale: '1.08', offset: 0.6 }, { scale: '1' }], Object.assign({ duration: T.base + 60 }, opts));
  },
  // A chip or a badge appearing.
  grow(el, opts) {
    const T = SITE.tok();
    return run(el, [{ opacity: 0, scale: '0.8' }, { opacity: 1, scale: '1.04', offset: 0.65 }, { opacity: 1, scale: '1' }], Object.assign({ duration: T.base + 60 }, opts));
  },
  // A number that changed: the new value rises into place.
  bump(el, dir) {
    return run(el, [{ opacity: 0, translate: `0 ${dir < 0 ? '-0.45em' : '0.45em'}` }, { opacity: 1, translate: '0 0' }]);
  },
  // Text whose content changed in place.
  fade(el) {
    return run(el, [{ opacity: 0.25 }, { opacity: 1 }]);
  },
  // Invalid entry: a small horizontal shake.
  shake(el) {
    const T = SITE.tok();
    return run(el, [{ translate: '0 0' }, { translate: '-5px 0' }, { translate: '4px 0' }, { translate: '-2px 0' }, { translate: '1px 0' }, { translate: '0 0' }], { duration: T.slow });
  },
  // Rows arriving (search, filter, sort, page): one after the other, quickly.
  stagger(nodes, from) {
    const T = SITE.tok();
    nodes.forEach((n, i) => run(n, [{ opacity: 0, translate: from || '0 0.375rem' }, { opacity: 1, translate: '0 0' }], { duration: T.base + 60, delay: Math.min(i, 10) * 18, fill: 'backwards' }));
  },
  // An element whose stored values changed (save, edit, undo, another tab):
  // it starts success-tinted (--tnt-fresh-bg, base.css) and fades back to
  // its own background over the settle duration. A table row tints its
  // cells. `elapsed` resumes a tint that a later render cut short (the page
  // re-creates the element on every render).
  flash(el, elapsed) {
    if (!el || !SITE.motion()) return;
    const T = SITE.tok();
    if (elapsed >= T.settle) return;
    const tint = getComputedStyle(document.documentElement).getPropertyValue('--tnt-fresh-bg').trim();
    if (!tint) return;
    const targets = el.tagName === 'TR' ? $$(':scope > th, :scope > td', el) : [el];
    targets.forEach((c) => {
      const to = getComputedStyle(c).backgroundColor;
      const a = run(c, [{ backgroundColor: tint }, { backgroundColor: to }], { duration: T.settle, easing: T.easeOut });
      if (a && elapsed) a.currentTime = elapsed;
    });
  },
  // A chart line arriving: the element (an <svg> holding only the lines) is
  // revealed from left to right through clip-path (paint only, named in the
  // README). `pad` (px) keeps strokes and dots that overflow the box
  // visible. Returns the duration so callers can time what follows the
  // line (dots, labels) on its progress.
  draw(el, opts) {
    const T = SITE.tok();
    const o = Object.assign({ pad: 0, duration: 760, delay: 0 }, opts);
    const p = `${o.pad}px`;
    run(el, [{ clipPath: `inset(-${p} calc(100% + ${p}) -${p} -${p})` }, { clipPath: `inset(-${p} -${p} -${p} -${p})` }], { duration: o.duration, delay: o.delay, easing: T.easeInOut, fill: 'backwards' });
    return o.duration;
  },
  // Closing: a render throws the closing element away, so the page keeps
  // the old node (grab, before the render) and leave() plays its exit as a
  // ghost: the same node, pinned to the body where it stood, inert, then
  // removed. Its box, display and layer are frozen inline, because the
  // rules that placed it may depend on ancestors it no longer has.
  grab(el) {
    if (!el || !el.isConnected) return null;
    const rect = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    return { node: el, rect, display: cs.display, z: cs.zIndex === 'auto' ? '20' : cs.zIndex, scrollTop: el.scrollTop };
  },
  leave(g, to, opts) {
    if (!g) return;
    const { node, rect } = g;
    if (!SITE.motion() || !rect.width || !rect.height) { node.remove(); return; }
    const T = SITE.tok();
    node.inert = true;
    node.setAttribute('aria-hidden', 'true');
    [node, ...node.querySelectorAll('[id], [data-testid], [data-fk]')].forEach((n) => { n.removeAttribute('id'); n.removeAttribute('data-testid'); n.removeAttribute('data-fk'); });
    node.style.cssText += `;position:fixed;inset:auto;left:${rect.left}px;top:${rect.top}px;width:${rect.width}px;height:${rect.height}px;max-height:none;margin:0;transform:none;display:${g.display};z-index:${g.z};pointer-events:none;`;
    document.body.appendChild(node);
    node.scrollTop = g.scrollTop;
    const o = Object.assign({ scale: '1' }, opts);
    const a = run(node, [{ opacity: 1, translate: '0 0', scale: '1' }, { opacity: 0, translate: to || '0 0', scale: o.scale }], { duration: o.duration || T.base - 20, easing: T.easeIn, fill: 'forwards' });
    const done = () => node.remove();
    if (a) a.finished.then(done, done); else done();
  },
  // Plays an exit, then calls done (at once when motion is off).
  exit(el, to, done) {
    const T = SITE.tok();
    const a = run(el, [{ opacity: 1, translate: '0 0' }, { opacity: 0, translate: to || '0 0.5rem' }], { duration: T.base - 40, easing: T.easeIn, fill: 'forwards' });
    if (!a) { done(); return; }
    a.finished.then(done, done);
  },
};

SITE.fx = FX;
})();
