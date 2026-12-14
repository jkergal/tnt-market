/* TNT Market — shared state of the whole prototype site.
   Everything is fake: no server, localStorage only. Every page reads and
   writes the same state through window.SITE, so an action on one page
   shows up on every other page (and live in other open tabs).
   Loaded after shared/data.js, which defines window.SITE_DATA (the seed). */
(function () {
'use strict';

// Bump when the stored shape changes incompatibly (a renamed or removed
// field, a changed type). Added fields do not need a bump: stored state is
// merged over the seed. Every older "tnt-site-v*" key is purged.
const STORE_VERSION = 7;   // 7: dashboard: revenue history (collected orders and sales), three overdue ready orders, two customers, J-7 prices, shop.openingHours, world.pricesAt; 6: one picked line on order 4F7K (orders page), order line missingAt / missingBy; 2: structured audit log (Journal), seed stock edits; 3: storefront card, set, condition and shop fields; 4: seed arrivals of today and yesterday (home); 5: visitor session, cart of the cart mockup, account carts (cart page)
const PREFIX = 'tnt-site-v';
const STORE_KEY = PREFIX + STORE_VERSION;

try {
  Object.keys(localStorage)
    .filter((k) => k.startsWith(PREFIX) && k !== STORE_KEY)
    .forEach((k) => localStorage.removeItem(k));
} catch (_) {}

// Escape hatch: `?reset` on any page wipes the state and strips itself
// from the URL (other query parameters are kept).
try {
  const params = new URLSearchParams(location.search);
  if (params.has('reset')) {
    localStorage.removeItem(STORE_KEY);
    params.delete('reset');
    const qs = params.toString();
    history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '') + location.hash);
  }
} catch (_) {}

const seed = () => structuredClone(window.SITE_DATA);

function load() {
  const base = seed();
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const stored = JSON.parse(raw);
      // Shallow merge: a top-level entity added to the seed later still
      // gets its default for a returning visitor.
      if (stored && typeof stored === 'object') return { ...base, ...stored };
    }
  } catch (_) {}
  return base;
}

let S = load();
const listeners = new Set();
const notify = () => listeners.forEach((fn) => fn(S));

function persist() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); } catch (_) {}
}

// Another tab changed the state: reload it and re-render this page.
window.addEventListener('storage', (e) => {
  if (e.key === STORE_KEY || e.key === null) { S = load(); notify(); }
});

window.SITE = Object.assign(window.SITE || {}, {
  STORE_KEY,
  STORE_VERSION,
  // Read-only by convention: change the world only through update().
  state: () => S,
  // update((s) => { s.cart.push(line); }) — mutate the draft, then it is
  // persisted and every subscriber (this tab and other tabs) re-renders.
  update(fn) {
    fn(S);
    persist();
    notify();
  },
  subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
  reset() {
    try { localStorage.removeItem(STORE_KEY); } catch (_) {}
    S = seed();
    notify();
  },
});

})();
