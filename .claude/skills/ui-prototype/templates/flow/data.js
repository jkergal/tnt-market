/* {{PROTOTYPE_TITLE}} — interaction prototype.
   Everything is fake: no server, no real validation, localStorage only.
   Field names/shapes should mirror the real POC/page read in Step 2 when
   one exists, so the fake interactions stay honest to real behavior. */

const STORE_KEY = '{{FLOW_SLUG}}-prototype-v1';

// Reopened across a review session. Bump STORE_KEY's suffix (-v2, -v3, ...)
// whenever the stored shape changes, and list the old key(s) here so
// they get purged from returning visitors' localStorage.
const OBSOLETE_KEYS = [];
try { OBSOLETE_KEYS.forEach((k) => localStorage.removeItem(k)); } catch (_) {}

// Escape hatch: `?reset` wipes storage and strips itself from the URL so a
// reload doesn't replay it.
try {
  if (/(^|[?&])reset($|[=&])/.test(location.search)) {
    localStorage.removeItem(STORE_KEY);
    history.replaceState(null, '', location.pathname);
  }
} catch (_) {}

/* ---------------------------------------------------------------- state */

// TODO: replace with the flow's actual state shape from Step 1/2 — the
// current step/screen index plus whatever data the scoped interactions
// operate on (e.g. upload status, form field values, drag state).
const SEED = {
  step: 0,
};

/* ----------------------------------------------------------------- store */

const Store = {
  // Stored state is merged over SEED, so a field added to SEED later
  // still gets its default for a returning visitor (bump STORE_KEY for
  // incompatible shape changes, not for additions).
  load() {
    const seed = structuredClone(SEED);
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        const stored = JSON.parse(raw);
        if (stored && typeof stored === 'object') return { ...seed, ...stored };
      }
    } catch (_) {}
    return seed;
  },
  save(state) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (_) {}
  },
};

window.PROTOTYPE = { STORE_KEY, SEED, Store };
