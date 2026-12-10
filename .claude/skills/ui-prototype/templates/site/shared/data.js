/* {{SITE_TITLE}} — the fake world, shared by every page of the site.
   This is the seed only: pages never edit this object, they read and
   change the persisted copy through window.SITE (shared/store.js).

   Write the COMPLETE data model on the first call (see site.md, Step 3a),
   so later pages almost never change its shape. Rules for later calls:
   - add entities or fields freely;
   - never rename or remove a field an existing page uses without
     updating that page in the same call;
   - bump STORE_VERSION in store.js after an incompatible change;
   - document every entity and field in the site README (Data model).
   Field names mirror the real code when it exists. Display strings are
   French. Values are realistic — never lorem ipsum. */
window.SITE_DATA = {
  // Who is browsing. Pages that depend on the role read it; the mock bar
  // can switch it when the README says so.
  session: {
    role: 'customer', // 'customer' | 'staff' | 'admin'
    userName: 'Camille Martin',
  },

  // TODO (first call): replace with the full fake world. For a card shop,
  // typically: cards, printings, referencePrices, priceSnapshots,
  // stockLines, entrySessions, customers, cart, orders, sales.
  // Prefer flat arrays of records with stable ids, referenced by id
  // (e.g. stockLines[i].printingId), like the real tables would be.
};
