/* TNT Market — the fake world, shared by every page of the site.
   This is the seed only: pages never edit this object, they read and
   change the persisted copy through window.SITE (shared/store.js).

   The data model is complete from the first call (site.md, Step 3a) and
   derived from the .project/ux.md glossary and screens. Rules for later
   calls:
   - add entities or fields freely;
   - never rename or remove a field an existing page uses without
     updating that page in the same call;
   - bump STORE_VERSION in store.js after an incompatible change;
   - document every entity and field in the site README (Data model).
   Display strings are French. Values are realistic: real card names, set
   codes and collector numbers (a few numbers of bonus sheets are copied
   from the mockups as they are).

   The fake "today" of the whole world is WORLD.today (2026-12-10): price
   snapshots, ages and dates are relative to it. */
(function () {
'use strict';

const TODAY = '2026-12-10';

/* ------------------------------------------------------------- reference lists */

// Cardmarket condition scale (glossary "Condition").
const conditions = [
  { code: 'MT', name: 'Mint' },
  { code: 'NM', name: 'Near Mint' },
  { code: 'EX', name: 'Excellent' },
  { code: 'GD', name: 'Good' },
  { code: 'LP', name: 'Light Played' },
  { code: 'PL', name: 'Played' },
  { code: 'PO', name: 'Poor' },
];

// The twelve languages of a copy (8.9 "Pour cet ajout"), with the French name.
const languages = [
  { code: 'EN', name: 'Anglais' },
  { code: 'FR', name: 'Français' },
  { code: 'DE', name: 'Allemand' },
  { code: 'ES', name: 'Espagnol' },
  { code: 'IT', name: 'Italien' },
  { code: 'PT', name: 'Portugais' },
  { code: 'JA', name: 'Japonais' },
  { code: 'KO', name: 'Coréen' },
  { code: 'RU', name: 'Russe' },
  { code: 'ZHS', name: 'Chinois simplifié' },
  { code: 'ZHT', name: 'Chinois traditionnel' },
  { code: 'PH', name: 'Phyrexian' },
];

// Finish of a copy (glossary "Finish"): labels as shown in the UI.
const finishes = [
  { code: 'normal', label: 'Normal' },
  { code: 'foil', label: 'Foil' },
  { code: 'etched', label: 'Etched' },
];

/* ------------------------------------------------------------------- catalogue */

// Sets. `related` = the sets proposed together by the set lock (8.9).
const sets = [
  { code: 'MH3', name: 'Modern Horizons 3', releasedAt: '2024-06-14' },
  { code: 'LTR', name: 'Le Seigneur des Anneaux : chroniques de la Terre du Milieu', releasedAt: '2023-06-23' },
  { code: 'MUL', name: "Légendes du Multivers", releasedAt: '2023-04-21' },
  { code: 'ONE', name: 'Phyrexia : Tous ne font qu’un', releasedAt: '2023-02-10' },
  { code: 'DMU', name: 'Dominaria Uni', releasedAt: '2022-09-09' },
  { code: '2X2', name: 'Double Masters 2022', releasedAt: '2022-07-08' },
  { code: 'SNC', name: 'Les rues de la Nouvelle-Capenna', releasedAt: '2022-04-29' },
  { code: 'NEO', name: 'Kamigawa : la dynastie néon', releasedAt: '2022-02-18' },
  { code: 'MH2', name: 'Modern Horizons 2', releasedAt: '2021-06-18' },
  { code: 'H2R', name: 'Modern Horizons 2 Timeshifts', releasedAt: '2021-06-18' },
  { code: 'PMH2', name: 'Modern Horizons 2 Promos', releasedAt: '2021-06-18' },
  { code: 'STA', name: 'Archive mystique de Strixhaven', releasedAt: '2021-04-23' },
  { code: 'CMR', name: 'Légendes de Commander', releasedAt: '2020-11-20' },
  { code: '2XM', name: 'Double Masters', releasedAt: '2020-08-07' },
  { code: 'MH1', name: 'Modern Horizons', releasedAt: '2019-06-14' },
  { code: 'DOM', name: 'Dominaria', releasedAt: '2018-04-27' },
  { code: 'A25', name: 'Masters 25', releasedAt: '2018-03-16' },
  { code: 'THS', name: 'Theros', releasedAt: '2013-09-27' },
  { code: 'DKA', name: 'Obscure ascension', releasedAt: '2012-02-03' },
  { code: 'ISD', name: 'Innistrad', releasedAt: '2011-09-30' },
  { code: 'M10', name: 'Édition 2010', releasedAt: '2009-07-17' },
  { code: 'CON', name: 'Conflux', releasedAt: '2009-02-06' },
  { code: '3ED', name: 'Édition révisée', releasedAt: '1994-04-01' },
  { code: 'ARN', name: 'Arabian Nights', releasedAt: '1993-12-17' },
];

// Set lock groups proposed in the search bar slot (8.9 "related sets").
const setLockGroups = [
  { id: 'mh2', label: 'MH2 + H2R', codes: ['MH2', 'H2R', 'PMH2'], note: 'Modern Horizons 2, Timeshifts et promos' },
  { id: 'mh3', label: 'MH3', codes: ['MH3'], note: 'Modern Horizons 3' },
  { id: 'ltr', label: 'LTR', codes: ['LTR'], note: 'Le Seigneur des Anneaux' },
  { id: 'one', label: 'ONE', codes: ['ONE'], note: 'Phyrexia : Tous ne font qu’un' },
  { id: 'dmu', label: 'DMU', codes: ['DMU'], note: 'Dominaria Uni' },
  { id: 'neo', label: 'NEO', codes: ['NEO'], note: 'Kamigawa : la dynastie néon' },
  { id: '2x2', label: '2X2', codes: ['2X2'], note: 'Double Masters 2022' },
];

// Oracle cards. names: the five search languages (4.1); a missing
// language falls back to English. colors: W U B R G (C = colourless).
const cards = [
  { id: 'ragavan', names: { en: 'Ragavan, Nimble Pilferer', fr: 'Ragavan, chapardeur agile', de: 'Ragavan, flinker Langfinger', it: 'Ragavan, Ladruncolo Agile', es: 'Ragavan, ratero ágil' }, typeLine: 'Legendary Creature — Monkey Pirate', manaCost: '{R}', colors: ['R'] },
  { id: 'lightning-bolt', names: { en: 'Lightning Bolt', fr: 'Foudre', de: 'Blitzschlag', it: 'Fulmine', es: 'Rayo' }, typeLine: 'Instant', manaCost: '{R}', colors: ['R'] },
  { id: 'counterspell', names: { en: 'Counterspell', fr: 'Contresort', de: 'Gegenzauber', it: 'Contromagia', es: 'Contrahechizo' }, typeLine: 'Instant', manaCost: '{U}{U}', colors: ['U'] },
  { id: 'thoughtseize', names: { en: 'Thoughtseize', fr: 'Saisie de pensée', de: 'Gedankenraub', it: 'Strappapensieri', es: 'Arrebato mental' }, typeLine: 'Sorcery', manaCost: '{B}', colors: ['B'] },
  { id: 'sheoldred', names: { en: 'Sheoldred, the Apocalypse', fr: "Sheoldred, l'Apocalypse", de: 'Sheoldred, die Apokalypse', it: "Sheoldred, l'Apocalisse", es: 'Sheoldred, el Apocalipsis' }, typeLine: 'Legendary Creature — Phyrexian Praetor', manaCost: '{2}{B}{B}', colors: ['B'] },
  { id: 'the-one-ring', names: { en: 'The One Ring', fr: "L'Anneau Unique", de: 'Der Eine Ring', it: "L'Unico Anello", es: 'El Anillo Único' }, typeLine: 'Legendary Artifact', manaCost: '{4}', colors: ['C'] },
  { id: 'orcish-bowmasters', names: { en: 'Orcish Bowmasters', fr: 'Maîtres archers orques', de: 'Orkische Bogenmeister', it: 'Maestri Arcieri Orcheschi', es: 'Maestros arqueros orcos' }, typeLine: 'Creature — Orc Archer', manaCost: '{1}{B}', colors: ['B'] },
  { id: 'atraxa', names: { en: 'Atraxa, Grand Unifier', fr: 'Atraxa, grande unificatrice', de: 'Atraxa, große Vereinigerin', it: 'Atraxa, Grande Unificatrice', es: 'Atraxa, gran unificadora' }, typeLine: 'Legendary Creature — Phyrexian Angel', manaCost: '{3}{G}{W}{U}{B}', colors: ['G', 'W', 'U', 'B'] },
  { id: 'fable', names: { en: 'Fable of the Mirror-Breaker // Reflection of Kiki-Jiki', fr: 'Fable du Briseur de miroir // Reflet de Kiki-Jiki', de: 'Fabel vom Spiegelbrecher // Spiegelbild von Kiki-Jiki', it: 'Favola del Rompispecchi // Riflesso di Kiki-Jiki', es: 'Fábula del Rompespejos // Reflejo de Kiki-Jiki' }, typeLine: 'Enchantment — Saga // Enchantment Creature — Goblin Shaman', manaCost: '{2}{R}', colors: ['R'] },
  { id: 'solitude', names: { en: 'Solitude', fr: 'Solitude', de: 'Einsamkeit', it: 'Solitudine', es: 'Soledad' }, typeLine: 'Creature — Elemental Incarnation', manaCost: '{3}{W}{W}', colors: ['W'] },
  { id: 'fury', names: { en: 'Fury', fr: 'Furie', de: 'Raserei', it: 'Furia', es: 'Furia' }, typeLine: 'Creature — Elemental Incarnation', manaCost: '{3}{R}{R}', colors: ['R'] },
  { id: 'grief', names: { en: 'Grief', fr: 'Chagrin', de: 'Kummer', it: 'Dolore', es: 'Pena' }, typeLine: 'Creature — Elemental Incarnation', manaCost: '{2}{B}{B}', colors: ['B'] },
  { id: 'endurance', names: { en: 'Endurance', fr: 'Endurance', de: 'Ausdauer', it: 'Resistenza', es: 'Resistencia' }, typeLine: 'Creature — Elemental Incarnation', manaCost: '{1}{G}{G}', colors: ['G'] },
  { id: 'urzas-saga', names: { en: "Urza's Saga", fr: "Saga d'Urza", de: 'Urzas Saga', it: 'Saga di Urza', es: 'Saga de Urza' }, typeLine: 'Enchantment Land — Urza’s Saga', manaCost: '', colors: ['C'] },
  { id: 'ledger-shredder', names: { en: 'Ledger Shredder', fr: 'Broyeur de registres', de: 'Kontenschredder', it: 'Distruggiregistri', es: 'Trituradora de registros' }, typeLine: 'Creature — Bird Advisor', manaCost: '{1}{U}', colors: ['U'] },
  { id: 'mana-crypt', names: { en: 'Mana Crypt', fr: 'Crypte de mana', de: 'Manakrypta', it: 'Cripta del Mana', es: 'Cripta de maná' }, typeLine: 'Artifact', manaCost: '{0}', colors: ['C'] },
  { id: 'badlands', names: { en: 'Badlands', fr: 'Badlands' }, typeLine: 'Land — Swamp Mountain', manaCost: '', colors: ['C'] },
  { id: 'underground-sea', names: { en: 'Underground Sea', fr: 'Underground Sea' }, typeLine: 'Land — Island Swamp', manaCost: '', colors: ['C'] },
  { id: 'juzam-djinn', names: { en: 'Juzám Djinn' }, typeLine: 'Creature — Djinn', manaCost: '{2}{B}{B}', colors: ['B'] },
  { id: 'dragons-rage-channeler', names: { en: "Dragon's Rage Channeler", fr: 'Canaliseur de la rage du dragon', de: 'Drachenwut-Kanalisierer', it: "Incanalatore dell'Ira del Drago", es: 'Canalizador de la furia dracónica' }, typeLine: 'Creature — Human Shaman', manaCost: '{R}', colors: ['R'] },
  { id: 'murktide-regent', names: { en: 'Murktide Regent', fr: 'Régente de la marée trouble', de: 'Trübflut-Regentin', it: 'Reggente di Marea Torbida', es: 'Regente de Marea Turbia' }, typeLine: 'Creature — Dragon', manaCost: '{5}{U}{U}', colors: ['U'] },
  { id: 'esper-sentinel', names: { en: 'Esper Sentinel', fr: "Sentinelle d'Esper", de: 'Esper-Wachposten', it: 'Sentinella di Esper', es: 'Centinela de Esper' }, typeLine: 'Artifact Creature — Human Soldier', manaCost: '{W}', colors: ['W'] },
  { id: 'thalia', names: { en: 'Thalia, Guardian of Thraben', fr: 'Thalia, gardienne de Thraben', de: 'Thalia, Wächterin von Thraben', it: 'Thalia, Guardiana di Thraben', es: 'Thalia, guardiana de Thraben' }, typeLine: 'Legendary Creature — Human Soldier', manaCost: '{1}{W}', colors: ['W'] },
  { id: 'snapcaster-mage', names: { en: 'Snapcaster Mage', fr: 'Mage de Snapcaster', de: 'Schnappschuss-Magier', it: 'Mago Lanciafulmine', es: 'Mago de conjuros instantáneos' }, typeLine: 'Creature — Human Wizard', manaCost: '{1}{U}', colors: ['U'] },
  { id: 'path-to-exile', names: { en: 'Path to Exile', fr: "Chemin de l'exil", de: 'Pfad in die Verbannung', it: "Via dell'Esilio", es: 'Camino al exilio' }, typeLine: 'Instant', manaCost: '{W}', colors: ['W'] },
  { id: 'sol-ring', names: { en: 'Sol Ring', fr: 'Anneau solaire', de: 'Sonnenring', it: 'Anello del Sole', es: 'Anillo solar' }, typeLine: 'Artifact', manaCost: '{1}', colors: ['C'] },
  { id: 'brainstorm', names: { en: 'Brainstorm', fr: 'Remue-méninges', de: 'Brainstorm', it: 'Brainstorm', es: 'Lluvia de ideas' }, typeLine: 'Instant', manaCost: '{U}', colors: ['U'] },
  { id: 'dark-ritual', names: { en: 'Dark Ritual', fr: 'Rituel sombre', de: 'Dunkles Ritual', it: 'Rito Oscuro', es: 'Ritual oscuro' }, typeLine: 'Instant', manaCost: '{B}', colors: ['B'] },
  { id: 'llanowar-elves', names: { en: 'Llanowar Elves', fr: 'Elfes de Llanowar', de: 'Elfen von Llanowar', it: 'Elfi di Llanowar', es: 'Elfos de Llanowar' }, typeLine: 'Creature — Elf Druid', manaCost: '{G}', colors: ['G'] },
  { id: 'delver', names: { en: 'Delver of Secrets // Insectile Aberration', fr: 'Fouineur des secrets // Aberration insectile', de: 'Geheimnissucher // Insektenhafte Monstrosität', it: 'Indagatore di Segreti // Aberrazione Insettoide', es: 'Indagador de secretos // Aberración insectoide' }, typeLine: 'Creature — Human Wizard // Creature — Human Insect', manaCost: '{U}', colors: ['U'] },
  { id: 'wrenn-and-six', names: { en: 'Wrenn and Six', fr: 'Wrenn et Six', de: 'Wrenn und Sechs', it: 'Wrenn e Sei', es: 'Wrenn y Seis' }, typeLine: 'Legendary Planeswalker — Wrenn', manaCost: '{R}{G}', colors: ['R', 'G'] },
  { id: 'phlage', names: { en: "Phlage, Titan of Fire's Fury", fr: 'Phlage, titan de la fureur du feu', de: 'Phlage, Titan des Feuerzorns', it: 'Phlage, Titano della Furia del Fuoco', es: 'Phlage, titán de la furia ígnea' }, typeLine: 'Legendary Creature — Elder Giant', manaCost: '{1}{R}{W}', colors: ['R', 'W'] },
  { id: 'nadu', names: { en: 'Nadu, Winged Wisdom', fr: 'Nadu, sagesse ailée', de: 'Nadu, geflügelte Weisheit', it: 'Nadu, Saggezza Alata', es: 'Nadu, sabiduría alada' }, typeLine: 'Legendary Creature — Bird Wizard', manaCost: '{1}{G}{U}', colors: ['G', 'U'] },
  { id: 'ocelot-pride', names: { en: 'Ocelot Pride', fr: 'Fierté des ocelots', de: 'Ozelotrudel', it: 'Branco di Ocelot', es: 'Manada de ocelotes' }, typeLine: 'Creature — Cat', manaCost: '{W}', colors: ['W'] },
];

// Printings. id = "<set>-<collector number>" lowercase. image: a file of
// shared/assets/cards/ or null (the page shows the labelled 63:88
// placeholder, 8.9 "image not loaded yet"). treatment: the short label of
// the reserved tile line (4.2), '' for a regular printing.
const P = (id, cardId, setCode, number, rarity, finishList, treatment, image) =>
  ({ id, cardId, setCode, number, rarity, finishes: finishList, treatment: treatment || '', image: image ? '/shared/assets/cards/' + image : null });
const NF = ['normal', 'foil'];
const printings = [
  P('mh2-138', 'ragavan', 'MH2', '138', 'Mythique', NF, '', 'ragavan-mh2-138.jpg'),
  P('mh2-315', 'ragavan', 'MH2', '315', 'Mythique', NF, 'Borderless', 'ragavan-mh2-315.jpg'),
  P('h2r-11', 'ragavan', 'H2R', '11', 'Mythique', NF, 'Timeshifts', 'ragavan-h2r-11.jpg'),
  P('mul-21', 'ragavan', 'MUL', '21', 'Mythique', NF, 'Showcase', 'ragavan-mul-21.jpg'),
  P('pmh2-138s', 'ragavan', 'PMH2', '138s', 'Mythique', ['foil'], 'Promo prerelease', 'ragavan-pmh2-138s.jpg'),
  P('2x2-117', 'lightning-bolt', '2X2', '117', 'Peu commune', NF, '', 'lightning-bolt-2x2-117.jpg'),
  P('sta-42', 'lightning-bolt', 'STA', '42', 'Rare', NF, 'Archive mystique', null),
  P('a25-141', 'lightning-bolt', 'A25', '141', 'Peu commune', NF, '', null),
  P('m10-146', 'lightning-bolt', 'M10', '146', 'Commune', NF, '', null),
  P('mh2-267', 'counterspell', 'MH2', '267', 'Peu commune', NF, 'Retro frame', 'counterspell-mh2-267.jpg'),
  P('sta-15', 'counterspell', 'STA', '15', 'Rare', NF, 'Archive mystique', null),
  P('2xm-107', 'thoughtseize', '2XM', '107', 'Rare', NF, '', 'thoughtseize-2xm-107.jpg'),
  P('ths-107', 'thoughtseize', 'THS', '107', 'Rare', NF, '', null),
  P('dmu-107', 'sheoldred', 'DMU', '107', 'Mythique', NF, '', 'sheoldred-dmu-107.jpg'),
  P('ltr-246', 'the-one-ring', 'LTR', '246', 'Mythique', NF, '', 'the-one-ring-ltr-246.jpg'),
  P('ltr-103', 'orcish-bowmasters', 'LTR', '103', 'Rare', NF, '', 'orcish-bowmasters-ltr-103.jpg'),
  P('ltr-405', 'orcish-bowmasters', 'LTR', '405', 'Rare', NF, 'Borderless', null),
  P('one-196', 'atraxa', 'ONE', '196', 'Mythique', NF, '', 'atraxa-one-196.jpg'),
  P('neo-141', 'fable', 'NEO', '141', 'Rare', NF, '', 'fable-neo-141.jpg'),
  P('mh2-32', 'solitude', 'MH2', '32', 'Mythique', ['normal', 'foil', 'etched'], '', 'solitude-mh2-32.jpg'),
  P('mh2-126', 'fury', 'MH2', '126', 'Mythique', NF, '', 'fury-mh2-126.jpg'),
  P('mh2-88', 'grief', 'MH2', '88', 'Mythique', NF, '', null),
  P('mh2-171', 'endurance', 'MH2', '171', 'Mythique', NF, '', null),
  P('mh2-259', 'urzas-saga', 'MH2', '259', 'Rare', NF, '', 'urzas-saga-mh2-259.jpg'),
  P('snc-46', 'ledger-shredder', 'SNC', '46', 'Rare', NF, '', 'ledger-shredder-snc-46.jpg'),
  P('2xm-270', 'mana-crypt', '2XM', '270', 'Mythique', NF, '', 'mana-crypt-2xm-270.jpg'),
  P('3ed-282', 'badlands', '3ED', '282', 'Rare', ['normal'], '', 'badlands-3ed-282.jpg'),
  P('3ed-290', 'underground-sea', '3ED', '290', 'Rare', ['normal'], '', 'underground-sea-3ed-290.jpg'),
  P('arn-29', 'juzam-djinn', 'ARN', '29', 'Rare', ['normal'], '', 'juzam-djinn-arn-29.jpg'),
  P('mh2-130', 'dragons-rage-channeler', 'MH2', '130', 'Peu commune', NF, '', null),
  P('mh2-52', 'murktide-regent', 'MH2', '52', 'Mythique', NF, '', null),
  P('mh2-12', 'esper-sentinel', 'MH2', '12', 'Rare', NF, '', null),
  P('dka-24', 'thalia', 'DKA', '24', 'Rare', NF, '', null),
  P('isd-78', 'snapcaster-mage', 'ISD', '78', 'Rare', NF, '', null),
  P('con-15', 'path-to-exile', 'CON', '15', 'Peu commune', NF, '', null),
  P('2xm-25', 'path-to-exile', '2XM', '25', 'Peu commune', NF, '', null),
  P('cmr-472', 'sol-ring', 'CMR', '472', 'Peu commune', NF, '', null),
  P('sta-13', 'brainstorm', 'STA', '13', 'Rare', NF, 'Archive mystique', null),
  P('a25-82', 'dark-ritual', 'A25', '82', 'Commune', NF, '', null),
  P('dom-168', 'llanowar-elves', 'DOM', '168', 'Commune', NF, '', null),
  P('isd-51', 'delver', 'ISD', '51', 'Commune', NF, '', null),
  P('mh1-217', 'wrenn-and-six', 'MH1', '217', 'Mythique', NF, '', null),
  P('mh3-197', 'phlage', 'MH3', '197', 'Mythique', NF, '', null),
  P('mh3-193', 'nadu', 'MH3', '193', 'Mythique', NF, '', null),
  P('mh3-38', 'ocelot-pride', 'MH3', '38', 'Mythique', NF, '', null),
];

/* ------------------------------------------------------------- price snapshots */

// Cardmarket trend price per printing and finish (glossary "Price
// snapshot"): [printingId, finish, P7 (8 days of snapshots ago = J-7),
// P0 (today), days listed]. Chosen so the five trend levels of 4.12 all
// occur. `days listed` < 8 leaves the oldest snapshots empty (trend null):
// the printing or finish was priced less than 7 days ago, so the trend is
// "Tendance indisponible".
// Dashboard (8.18, 2026-12-14): the J-7 value of nine printings in stock
// was lowered so the « Plus fortes hausses du stock » ranking has 13 rises
// (6 strong) and 5 falls. Only P7 changed: today's price, so every sale
// price of the site, is unchanged.
const TRENDS = [
  ['mh2-138', 'normal', 28.40, 30.82], ['mh2-138', 'foil', 42.00, 41.60],
  ['mh2-315', 'normal', 39.50, 40.10], ['mh2-315', 'foil', 61.00, 58.90],
  ['h2r-11', 'normal', 30.10, 37.60], ['h2r-11', 'foil', 39.00, 47.00],
  ['mul-21', 'normal', 21.00, 19.40], ['mul-21', 'foil', 26.00, 25.20],
  ['pmh2-138s', 'foil', 55.00, 54.00],
  ['2x2-117', 'normal', 1.10, 1.09], ['2x2-117', 'foil', 3.20, 3.40],
  ['sta-42', 'normal', 6.80, 7.10], ['sta-42', 'foil', 14.00, 13.50],
  ['a25-141', 'normal', 1.40, 1.35], ['a25-141', 'foil', 4.80, 4.90],
  ['m10-146', 'normal', 1.90, 1.95], ['m10-146', 'foil', 9.50, 9.20],
  ['mh2-267', 'normal', 0.80, 0.85], ['mh2-267', 'foil', 2.10, 2.20],
  ['sta-15', 'normal', 5.20, 5.40], ['sta-15', 'foil', 12.00, 12.60],
  ['2xm-107', 'normal', 8.20, 10.50], ['2xm-107', 'foil', 12.40, 15.70],
  ['ths-107', 'normal', 12.80, 12.90], ['ths-107', 'foil', 38.00, 37.00],
  ['dmu-107', 'normal', 72.00, 89.10], ['dmu-107', 'foil', 82.00, 101.00],
  ['ltr-246', 'normal', 68.00, 56.40], ['ltr-246', 'foil', 92.00, 70.00],
  ['ltr-103', 'normal', 41.80, 44.00], ['ltr-103', 'foil', 58.00, 60.00],
  ['ltr-405', 'normal', 48.00, 49.50], ['ltr-405', 'foil', 70.00, 73.00],
  ['one-196', 'normal', 20.60, 25.90], ['one-196', 'foil', 34.00, 33.00],
  ['neo-141', 'normal', 18.00, 14.10], ['neo-141', 'foil', 24.00, 22.00],
  ['mh2-32', 'normal', 21.80, 21.80], ['mh2-32', 'foil', 30.00, 31.00], ['mh2-32', 'etched', 26.00, 24.50],
  ['mh2-126', 'normal', 22.00, 21.00], ['mh2-126', 'foil', 31.00, 30.00],
  ['mh2-88', 'normal', 7.90, 8.60], ['mh2-88', 'foil', 14.00, 15.00],
  ['mh2-171', 'normal', 14.00, 15.00], ['mh2-171', 'foil', 22.00, 24.00],
  ['mh2-259', 'normal', 28.50, 34.00], ['mh2-259', 'foil', 52.00, 55.00],
  ['snc-46', 'normal', 2.90, 2.95], ['snc-46', 'foil', 5.00, 5.40],
  ['2xm-270', 'normal', 148.00, 182.00], ['2xm-270', 'foil', 240.00, 235.00],
  ['3ed-282', 'normal', 165.00, 171.00],
  ['3ed-290', 'normal', 640.00, 660.00],
  ['arn-29', 'normal', 950.00, 1010.00],
  ['mh2-130', 'normal', 1.30, 0.70], ['mh2-130', 'foil', 3.10, 2.90],
  ['mh2-52', 'normal', 9.50, 9.40], ['mh2-52', 'foil', 16.00, 15.20],
  ['mh2-12', 'normal', 6.00, 6.20], ['mh2-12', 'foil', 9.00, 9.40],
  ['dka-24', 'normal', 7.50, 7.40], ['dka-24', 'foil', 32.00, 33.00],
  ['isd-78', 'normal', 9.80, 10.20], ['isd-78', 'foil', 45.00, 46.00],
  ['con-15', 'normal', 4.20, 4.30], ['con-15', 'foil', 30.00, 29.00],
  ['2xm-25', 'normal', 2.40, 2.50], ['2xm-25', 'foil', 5.80, 6.00],
  ['cmr-472', 'normal', 1.80, 1.90], ['cmr-472', 'foil', 6.50, 6.80],
  ['sta-13', 'normal', 4.10, 4.00], ['sta-13', 'foil', 9.00, 9.30],
  ['a25-82', 'normal', 0.60, 0.65], ['a25-82', 'foil', 3.00, 3.10],
  ['dom-168', 'normal', 0.25, 0.30], ['dom-168', 'foil', 1.40, 1.50],
  ['isd-51', 'normal', 1.60, 1.50], ['isd-51', 'foil', 12.00, 11.50],
  ['mh1-217', 'normal', 52.00, 50.00], ['mh1-217', 'foil', 80.00, 78.00],
  ['mh3-197', 'normal', 15.00, 19.20], ['mh3-197', 'foil', 22.00, 23.00],
  ['mh3-193', 'normal', 6.20, 6.00], ['mh3-193', 'foil', 9.00, 9.80, 3],
  ['mh3-38', 'normal', 24.00, 23.50], ['mh3-38', 'foil', 30.00, 31.00],
];

const addDays = (iso, n) => { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
// Deterministic wiggle so the curves look like real daily prices.
const wiggle = (seed, i) => Math.sin(seed * 12.9898 + i * 78.233) * 0.5;
const round2 = (n) => Math.round(n * 100) / 100;

// 8 snapshots per printing and finish: J-7 … today (one per day).
const priceSnapshots = [];
TRENDS.forEach(([printingId, finish, p7, p0, listed], k) => {
  const days = listed || 8;
  for (let i = 0; i < 8; i++) {
    const t = i / 7;
    const amp = Math.abs(p0 - p7) * 0.18 + p0 * 0.012;
    let v = p7 + (p0 - p7) * t + (i === 0 || i === 7 ? 0 : wiggle(k + 1, i) * amp);
    priceSnapshots.push({ printingId, finish, date: addDays(TODAY, i - 7), trend: i < 8 - days ? null : round2(i === 0 ? p7 : i === 7 ? p0 : v) });
  }
});

/* ---------------------------------------------------------------- pricing rules */

// 8.13: sale price = Cardmarket trend × coefficient, minus the condition
// and language discounts, never under the floor. Applied live to every
// stock line whose priceMode is 'rule'.
const pricingRules = {
  coefficient: 1.10,
  floor: 0.20,
  conditionDiscounts: { MT: 0, NM: 0, EX: 0.10, GD: 0.20, LP: 0.30, PL: 0.45, PO: 0.60 },
  languageDiscounts: { EN: 0, FR: 0, DE: 0.05, ES: 0.05, IT: 0.05, PT: 0.10, JA: 0, KO: 0.10, RU: 0.15, ZHS: 0.10, ZHT: 0.10, PH: 0 },
  updatedAt: '2026-11-28T09:30:00',
  updatedBy: 'u-lea',
};

/* -------------------------------------------------------------------- people */

const staff = [
  { id: 'u-lea', name: 'Léa Martin', initials: 'LM', role: 'admin' },
  { id: 'u-hugo', name: 'Hugo Petit', initials: 'HP', role: 'staff' },
];

const customers = [
  { id: 'c-camille', firstName: 'Camille', lastName: 'Martin', email: 'camille.martin@exemple.fr', emailVerified: true, phone: '06 12 45 78 90', createdAt: '2025-09-14' },
  { id: 'c-julien', firstName: 'Julien', lastName: 'Lefèvre', email: 'julien.lefevre@exemple.fr', emailVerified: true, phone: '06 22 31 08 44', createdAt: '2025-11-02' },
  { id: 'c-sarah', firstName: 'Sarah', lastName: 'Benali', email: 'sarah.benali@exemple.fr', emailVerified: false, phone: '07 61 23 55 10', createdAt: '2026-12-06' },
  { id: 'c-thomas', firstName: 'Thomas', lastName: 'Garnier', email: 'thomas.garnier@exemple.fr', emailVerified: true, phone: '06 74 90 12 33', createdAt: '2026-02-20' },
  { id: 'c-manon', firstName: 'Manon', lastName: 'Roux', email: 'manon.roux@exemple.fr', emailVerified: true, phone: '06 03 88 47 21', createdAt: '2026-05-11' },
  { id: 'c-kevin', firstName: 'Kévin', lastName: 'Morel', email: 'kevin.morel@exemple.fr', emailVerified: true, phone: '06 59 14 72 06', createdAt: '2026-07-30' },
  { id: 'c-ines', firstName: 'Inès', lastName: 'Fontaine', email: 'ines.fontaine@exemple.fr', emailVerified: false, phone: '07 45 66 19 82', createdAt: '2026-12-08' },
  { id: 'c-antoine', firstName: 'Antoine', lastName: 'Dubois', email: 'antoine.dubois@exemple.fr', emailVerified: true, phone: '06 38 27 51 64', createdAt: '2025-12-19' },
  // Dashboard (8.18): two customers of the « Commandes à relancer » sample.
  { id: 'c-julienm', firstName: 'Julien', lastName: 'Moreau', email: 'julien.moreau@exemple.fr', emailVerified: true, phone: '06 81 02 36 57', createdAt: '2026-03-02' },
  { id: 'c-thomasg', firstName: 'Thomas', lastName: 'Girard', email: 'thomas.girard@exemple.fr', emailVerified: false, phone: '07 12 54 90 33', createdAt: '2026-11-28' },
];

/* --------------------------------------------------------------------- stock */

// Stock lines (glossary): printing + condition + language + finish, with a
// quantity, a price and a date added. price null + priceMode 'rule' = the
// pricing rules price (computed live); priceMode 'manual' = override.
// sessionId: the entry session that created it, when there is one.
let lineSeq = 0;
const S = (printingId, finish, condition, language, quantity, addedAt, extra) => Object.assign({
  id: 'sl-' + String(++lineSeq).padStart(3, '0'), printingId, condition, language, finish, quantity,
  price: null, priceMode: 'rule', addedAt, addedBy: 'u-lea', sessionId: null,
}, extra || {});
const stockLines = [
  // Older stock (entered before the open session).
  S('mh2-138', 'normal', 'NM', 'EN', 1, '2026-11-12T10:20:00'),
  S('mh2-138', 'foil', 'NM', 'FR', 2, '2026-11-12T10:21:00', { price: 44.90, priceMode: 'manual' }),
  S('mh2-315', 'normal', 'EX', 'EN', 1, '2026-10-30T16:05:00'),
  S('mul-21', 'normal', 'NM', 'JA', 1, '2026-11-20T11:40:00'),
  S('2x2-117', 'normal', 'NM', 'EN', 9, '2026-09-03T15:00:00'),
  S('a25-141', 'normal', 'EX', 'FR', 3, '2026-08-21T14:10:00'),
  S('sta-42', 'foil', 'NM', 'JA', 1, '2026-11-05T17:30:00', { price: 24.90, priceMode: 'manual' }),
  S('mh2-267', 'normal', 'NM', 'EN', 6, '2026-09-10T09:50:00'),
  S('2xm-107', 'normal', 'NM', 'FR', 2, '2026-10-02T13:15:00'),
  S('ltr-246', 'normal', 'NM', 'FR', 1, '2026-11-25T10:00:00'),
  S('ltr-103', 'normal', 'NM', 'FR', 2, '2026-11-18T18:20:00'),
  S('one-196', 'foil', 'NM', 'EN', 1, '2026-10-11T12:00:00'),
  S('neo-141', 'normal', 'NM', 'FR', 2, '2026-10-21T15:45:00'),
  S('mh2-32', 'normal', 'NM', 'EN', 2, '2026-09-27T11:00:00'),
  S('mh2-126', 'normal', 'NM', 'FR', 1, '2026-11-29T16:30:00'),
  S('mh2-88', 'normal', 'NM', 'EN', 3, '2026-09-27T11:05:00'),
  S('mh2-171', 'foil', 'EX', 'EN', 1, '2026-09-27T11:06:00'),
  S('mh2-259', 'normal', 'NM', 'FR', 2, '2026-11-08T10:30:00'),
  S('2xm-270', 'normal', 'EX', 'EN', 1, '2026-07-15T17:00:00', { price: 199.00, priceMode: 'manual' }),
  S('3ed-282', 'normal', 'LP', 'EN', 1, '2026-06-02T14:00:00'),
  S('3ed-290', 'normal', 'GD', 'FR', 1, '2026-06-02T14:02:00'),
  S('arn-29', 'normal', 'PL', 'EN', 1, '2026-05-18T11:20:00', { price: 950.00, priceMode: 'manual' }),
  S('mh2-130', 'normal', 'NM', 'FR', 7, '2026-08-30T10:10:00'),
  S('mh2-52', 'normal', 'NM', 'EN', 2, '2026-09-27T11:10:00'),
  S('dka-24', 'normal', 'EX', 'FR', 1, '2026-10-05T16:00:00'),
  S('isd-78', 'normal', 'NM', 'EN', 2, '2026-10-05T16:05:00'),
  S('con-15', 'normal', 'LP', 'FR', 3, '2026-08-12T13:00:00'),
  S('cmr-472', 'normal', 'NM', 'FR', 8, '2026-09-18T10:00:00'),
  S('sta-13', 'normal', 'NM', 'JA', 2, '2026-11-05T17:35:00'),
  S('dom-168', 'normal', 'NM', 'FR', 12, '2026-07-01T09:00:00'),
  S('mh1-217', 'normal', 'EX', 'EN', 1, '2026-10-14T15:20:00'),
  S('mh3-197', 'normal', 'NM', 'FR', 2, '2026-12-08T11:00:00'),
  S('mh3-38', 'foil', 'NM', 'EN', 1, '2026-12-08T11:02:00'),
  // Sold out: kept at quantity 0 so the storefront can show "Épuisé".
  S('dmu-107', 'normal', 'NM', 'EN', 0, '2026-09-12T10:00:00'),
];

/* ------------------------------------------------------------- entry sessions */

// The open session of Léa (the resume-session state of 8.9). Lines are
// stored oldest first; the page shows them newest first. kind 'add' =
// a copy entered in stock (stockLineId), kind 'aside' = a set-aside card
// ("À résoudre", outside the stock). status: 'ok' | 'failed' (8.9 "Échec").
const sessionLines = [];
// Undo stack of the session (newest last): what "Annuler" / Ctrl+Z reverts.
const sessionUndo = [];
let seq = 0;
function sessionAdd(printingId, finish, condition, language, quantity, at, status) {
  const line = { id: 'el-' + String(++seq).padStart(3, '0'), kind: 'add', printingId, finish, condition, language, quantity, at, status: status || 'ok', stockLineId: null, price: null };
  if (line.status === 'ok') {
    const sl = S(printingId, finish, condition, language, quantity, at, { sessionId: 'es-1202' });
    stockLines.push(sl);
    line.stockLineId = sl.id;
    sessionUndo.push({ kind: 'add', lineId: line.id, stockLineId: sl.id, qty: quantity, createdLine: true, createdStock: true, prevAt: null, prevPrice: { price: null, priceMode: 'rule' } });
  }
  sessionLines.push(line);
}
function sessionAside(text, note, at) {
  const id = 'el-' + String(++seq).padStart(3, '0');
  sessionLines.push({ id, kind: 'aside', text, note, at, status: 'ok' });
  sessionUndo.push({ kind: 'aside', lineId: id });
}
sessionAdd('snc-46', 'normal', 'NM', 'FR', 2, '2026-12-02T14:07:00');
sessionAdd('mh2-32', 'etched', 'LP', 'FR', 1, '2026-12-02T14:19:00');
sessionAdd('mh2-267', 'normal', 'GD', 'FR', 3, '2026-12-02T14:33:00');
sessionAside('jace voile', 'texte illisible, à vérifier', '2026-12-02T15:02:00');
sessionAdd('ltr-103', 'foil', 'NM', 'EN', 1, '2026-12-02T15:20:00');
sessionAdd('2xm-107', 'normal', 'EX', 'EN', 1, '2026-12-02T15:48:00');
sessionAdd('mh2-138', 'normal', 'NM', 'FR', 2, '2026-12-02T16:10:00');
sessionAdd('one-196', 'normal', 'NM', 'FR', 1, '2026-12-02T16:41:00');
sessionAside('liliana voile', 'bord abîmé', '2026-12-02T17:05:00');
sessionAside('ragvan japonais', 'promo, texte en japonais', '2026-12-02T17:30:00');
sessionAdd('ltr-246', 'normal', 'NM', 'EN', 1, '2026-12-02T17:58:00');
sessionAdd('neo-141', 'foil', 'EX', 'FR', 1, '2026-12-02T18:12:00', 'failed');
sessionAdd('2x2-117', 'normal', 'NM', 'FR', 4, '2026-12-02T18:31:00');
sessionAdd('dmu-107', 'foil', 'NM', 'FR', 1, '2026-12-02T18:42:00');

// Latest arrivals (home 8.1 "Ajoutés au stock aujourd'hui et hier"):
// lines entered today (world.today) and yesterday, outside the open
// session. Pushed after the session lines so earlier line ids stay stable.
[
  ['dmu-107', 'foil', 'NM', 'EN', 1, '2026-12-10T11:42:00'],
  ['2x2-117', 'normal', 'EX', 'FR', 8, '2026-12-10T11:30:00'],
  ['mh2-315', 'foil', 'NM', 'EN', 1, '2026-12-10T11:18:00'],
  ['ltr-246', 'normal', 'EX', 'EN', 2, '2026-12-10T10:55:00'],
  ['neo-141', 'normal', 'EX', 'EN', 4, '2026-12-10T10:31:00'],
  ['ltr-103', 'foil', 'NM', 'FR', 1, '2026-12-10T10:12:00'],
  ['h2r-11', 'foil', 'NM', 'EN', 1, '2026-12-10T09:58:00'],
  ['mh2-267', 'normal', 'NM', 'FR', 12, '2026-12-09T17:40:00'],
  ['mh2-32', 'normal', 'LP', 'EN', 3, '2026-12-09T17:22:00'],
  ['snc-46', 'foil', 'NM', 'EN', 5, '2026-12-09T16:05:00'],
  ['one-196', 'foil', 'EX', 'EN', 1, '2026-12-09T15:47:00'],
  ['2xm-107', 'foil', 'NM', 'EN', 2, '2026-12-09T15:10:00'],
  ['mh2-259', 'normal', 'EX', 'EN', 2, '2026-12-09T14:36:00'],
  ['mh2-126', 'foil', 'NM', 'FR', 1, '2026-12-09T11:20:00'],
].forEach(([p, f, c, l, q, at]) => stockLines.push(S(p, f, c, l, q, at)));

const entrySessions = [
  {
    id: 'es-1125', staffId: 'u-lea', startedAt: '2026-11-25T09:40:00', lastAddAt: '2026-11-25T12:15:00', endedAt: '2026-11-25T12:20:00',
    setLock: null, stickyCondition: 'NM', stickyLanguage: 'FR', lines: [], undo: [],
  },
  {
    id: 'es-1202', staffId: 'u-lea', startedAt: '2026-12-02T14:05:00', lastAddAt: '2026-12-02T18:42:00', endedAt: null,
    // setLock: id of a setLockGroups entry, or null.
    setLock: null, stickyCondition: 'NM', stickyLanguage: 'FR', lines: sessionLines, undo: sessionUndo,
  },
];

/* ------------------------------------------------------- cart, orders, sales */

const byKey = (p, f, c, l) => stockLines.find((s) => s.printingId === p && s.finish === f && s.condition === c && s.language === l);

// Cart of this browser (8.5). Lines hold stock line ids. customerId: the
// signed-in customer it belongs to, null while the visitor is anonymous
// (the cart works without an account, D13). Seed: the three lines of the
// cart mockup (Ragavan MH2 #138 Foil, Fable NEO #141, Sheoldred DMU #107).
const cart = {
  customerId: null,
  lines: [
    { stockLineId: byKey('mh2-138', 'foil', 'NM', 'FR').id, quantity: 1 },
    { stockLineId: byKey('neo-141', 'normal', 'EX', 'EN').id, quantity: 2 },
    { stockLineId: byKey('dmu-107', 'foil', 'NM', 'EN').id, quantity: 1 },
  ],
};
// Carts kept with a customer account (8.14 "Cart merge"): the cart a
// customer left while signed in. On sign-in its lines join the browser
// cart (same stock line merged, quantity capped at the available copies).
// Seed: Camille's previous cart (two new cards + Ragavan ×2, capped to 2).
const accountCarts = {
  'c-camille': [
    { stockLineId: byKey('mh2-138', 'foil', 'NM', 'FR').id, quantity: 2 },
    { stockLineId: byKey('2x2-117', 'normal', 'NM', 'EN').id, quantity: 1 },
    { stockLineId: byKey('mh2-259', 'normal', 'NM', 'FR').id, quantity: 1 },
  ],
};

// Orders (8.6, 8.11, 8.12). status: 'received' (« Reçue ») | 'ready'
// (« Prête à retirer ») | 'collected' (« Retirée ») | 'cancelled'
// (« Annulée »). history: one timestamp per status change. Lines copy the
// copy attributes and unit price at reservation time; received and ready
// orders hold their copies (available quantity = quantity − held).
const O = (id, number, customerId, history, lineSpecs) => ({
  id, number, customerId, createdAt: history[0].at,
  status: history[history.length - 1].status,
  history,
  lines: lineSpecs.map(([p, f, c, l, q, unitPrice], i) => ({ id: id + '-l' + (i + 1), stockLineId: (byKey(p, f, c, l) || {}).id || null, printingId: p, finish: f, condition: c, language: l, quantity: q, unitPrice, picked: false, missing: false })),
});
const orders = [
  O('o-4f7k', '4F7K', 'c-julien', [{ status: 'received', at: '2026-12-08T19:12:00' }], [
    ['mh2-138', 'normal', 'NM', 'EN', 1, 33.90], ['mh2-267', 'normal', 'NM', 'EN', 2, 0.94], ['ltr-103', 'normal', 'NM', 'FR', 1, 48.40],
  ]),
  O('o-9c2m', '9C2M', 'c-sarah', [{ status: 'received', at: '2026-12-09T08:47:00' }], [
    ['2x2-117', 'normal', 'NM', 'EN', 4, 1.20], ['cmr-472', 'normal', 'NM', 'FR', 1, 2.09],
  ]),
  O('o-h3tq', 'H3TQ', 'c-thomas', [{ status: 'received', at: '2026-12-09T21:30:00' }], [
    ['mh2-259', 'normal', 'NM', 'FR', 1, 37.40], ['mh3-197', 'normal', 'NM', 'FR', 1, 21.12],
  ]),
  O('o-r8wd', 'R8WD', 'c-ines', [{ status: 'received', at: '2026-12-10T09:05:00' }], [
    ['neo-141', 'normal', 'NM', 'FR', 1, 15.51],
  ]),
  O('o-k5nb', 'K5NB', 'c-manon', [{ status: 'received', at: '2026-12-06T14:20:00' }, { status: 'ready', at: '2026-12-06T17:02:00', by: 'u-hugo' }], [
    ['mh2-32', 'normal', 'NM', 'EN', 1, 23.98], ['dom-168', 'normal', 'NM', 'FR', 4, 0.33],
  ]),
  O('o-p2vx', 'P2VX', 'c-kevin', [{ status: 'received', at: '2026-12-04T10:00:00' }, { status: 'ready', at: '2026-12-04T15:41:00', by: 'u-lea' }], [
    ['isd-78', 'normal', 'NM', 'EN', 1, 11.22],
  ]),
  O('o-t6hj', 'T6HJ', 'c-camille', [{ status: 'received', at: '2026-11-27T18:00:00' }, { status: 'ready', at: '2026-11-28T10:12:00', by: 'u-lea' }, { status: 'collected', at: '2026-11-29T16:45:00', by: 'u-hugo' }], [
    ['mh2-88', 'normal', 'NM', 'EN', 1, 9.46], ['mh2-52', 'normal', 'NM', 'EN', 1, 10.34],
  ]),
  O('o-b7lz', 'B7LZ', 'c-antoine', [{ status: 'received', at: '2026-12-01T12:30:00' }, { status: 'ready', at: '2026-12-01T16:00:00', by: 'u-hugo' }, { status: 'collected', at: '2026-12-03T11:20:00', by: 'u-lea' }], [
    ['3ed-282', 'normal', 'LP', 'EN', 1, 131.67],
  ]),
  O('o-z1qa', 'Z1QA', 'c-julien', [{ status: 'received', at: '2026-11-20T20:10:00' }, { status: 'cancelled', at: '2026-11-30T10:00:00', by: 'u-lea' }], [
    ['con-15', 'normal', 'LP', 'FR', 2, 3.31],
  ]),
];

// 4F7K is half prepared, as in the order-preparation mockup (one line of
// three already checked, `partially-picked`).
orders[0].lines[2].picked = true;

// Dashboard (8.18) « Commandes à relancer »: three orders « Prête à retirer »
// for 7 days or more (16, 9 and 8 days on 10 Dec.), as in the dashboard
// mockup (8QZ2 « À annuler », 2MHC and 7TRA « À relancer »). They hold
// their copies like every ready order.
orders.push(
  O('o-8qz2', '8QZ2', 'c-julienm', [{ status: 'received', at: '2026-11-22T21:14:00' }, { status: 'ready', at: '2026-11-24T15:30:00', by: 'u-lea' }], [
    ['mh2-259', 'normal', 'NM', 'FR', 1, 37.40], ['mh2-88', 'normal', 'NM', 'EN', 1, 9.46], ['mh2-52', 'normal', 'NM', 'EN', 1, 10.34], ['2x2-117', 'normal', 'NM', 'EN', 2, 1.20],
  ]),
  O('o-2mhc', '2MHC', 'c-sarah', [{ status: 'received', at: '2026-11-30T18:02:00' }, { status: 'ready', at: '2026-12-01T12:10:00', by: 'u-hugo' }], [
    ['con-15', 'normal', 'LP', 'FR', 1, 3.31], ['isd-78', 'normal', 'NM', 'EN', 1, 11.22],
  ]),
  O('o-7tra', '7TRA', 'c-thomasg', [{ status: 'received', at: '2026-12-01T09:48:00' }, { status: 'ready', at: '2026-12-02T16:25:00', by: 'u-lea' }], [
    ['mh1-217', 'normal', 'EX', 'EN', 1, 49.50],
  ]),
);

// Sales = money taken at the counter, one per collected order (8.18 revenue).
const sales = [
  { id: 'sa-1', orderId: 'o-t6hj', at: '2026-11-29T16:45:00', total: 19.80, staffId: 'u-hugo' },
  { id: 'sa-2', orderId: 'o-b7lz', at: '2026-12-03T11:20:00', total: 131.67, staffId: 'u-lea' },
];

// Opening hours (A16: a constant of the application in the MVP), by
// weekday (0 = Sunday): [opening hour, closing hour] or null when closed.
// Same as shop.hoursTable (storefront footer).
const OPENING = [null, null, [11, 19], [11, 19], [11, 19], [11, 19], [10, 19]];

// Dashboard (8.18) revenue history: collected orders, one sale each, on
// every open day from 27 Oct. to today, so the « Jour », « Semaine » and
// « Mois » curves and their comparisons (last open day, last week, last
// month) come from the world. Deterministic (seeded random): the same
// history on every reset. Today (Thursday 10 Dec.) has three pick-ups
// before 15 h, as in the mockup. Lines copy a real printing at its rule
// price of today; their copies already left the stock.
(function seedHistory() {
  let seedN = 20261210;
  const rnd = () => { seedN = (seedN + 0x6D2B79F5) | 0; let t = seedN; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
  const pad2 = (n) => String(n).padStart(2, '0');
  const stamp = (day, hours) => { const h = Math.floor(hours); const m = Math.floor((hours - h) * 60); return `${day}T${pad2(h)}:${pad2(m)}:00`; };
  const disc = { NM: 0, EX: 0.10, LP: 0.30 };
  const pool = TRENDS.filter(([, , , p0, listed]) => !listed && p0 >= 2 && p0 <= 120)
    .map(([p, f, , p0]) => [p, f, p0]);
  const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const taken = new Set(orders.map((o) => o.number));
  const number = () => { let n; do { n = Array.from({ length: 4 }, () => pick(ALPHA)).join(''); } while (taken.has(n)); taken.add(n); return n; };
  const who = customers.map((c) => c.id);
  let seq = 0;
  for (let k = -44; k <= 0; k++) {
    const day = addDays(TODAY, k);
    const hours = OPENING[new Date(day + 'T12:00:00Z').getUTCDay()];
    if (!hours) continue;
    let times;
    if (k === 0) times = [11 + 40 / 60, 13 + 20 / 60, 14 + 35 / 60];
    else {
      const n = (hours[0] === 10 ? 4 : 2) + Math.floor(rnd() * 3);
      times = Array.from({ length: n }, () => hours[0] + 0.3 + rnd() * (hours[1] - hours[0] - 0.6)).sort((a, b) => a - b);
    }
    times.forEach((t) => {
      const at = stamp(day, t);
      const createdDay = addDays(day, -(1 + Math.floor(rnd() * 3)));
      const createdAt = stamp(createdDay, 8 + rnd() * 14);
      const readyAt = stamp(addDays(createdDay, 1), 11.2 + rnd() * 2);
      const staffId = rnd() < 0.5 ? 'u-lea' : 'u-hugo';
      const nLines = 1 + Math.floor(rnd() * 4);
      const specs = [];
      for (let i = 0; i < nLines; i++) {
        const [p, f, p0] = pick(pool);
        if (specs.some((x) => x[0] === p && x[1] === f)) continue;
        const cond = pick(['NM', 'NM', 'NM', 'EX', 'LP']);
        const lang = pick(['EN', 'EN', 'FR']);
        const unit = Math.max(pricingRules.floor, round2(p0 * pricingRules.coefficient * (1 - disc[cond])));
        specs.push([p, f, cond, lang, unit < 3 ? 1 + Math.floor(rnd() * 3) : 1, unit]);
      }
      const id = 'o-h' + String(++seq).padStart(3, '0');
      const o = O(id, number(), pick(who), [
        { status: 'received', at: createdAt },
        { status: 'ready', at: readyAt < at ? readyAt : stamp(day, t - 0.2), by: staffId },
        { status: 'collected', at, by: staffId },
      ], specs);
      o.lines.forEach((l) => { l.picked = true; });
      orders.push(o);
      const total = round2(o.lines.reduce((sum, l) => sum + l.quantity * l.unitPrice, 0));
      sales.push({ id: 'sa-h' + String(seq).padStart(3, '0'), orderId: id, at, total, staffId });
    });
  }
})();

// Audit log. Two families:
// - stock line changes ("Journal" and line history, 8.10, constitution
//   IV): kind 'add' | 'qty' | 'attr' | 'remove' | 'price' | 'undo', with
//   stockLineId, line (attributes), before, after (only the touched fields:
//   qty = available copies, or copies added for an add; price + priceMode;
//   condition, language, finish, printingId; null = no line) and note.
//   Shape and display: shared/domain.js (audit, auditValue);
// - other events (type 'session.start' | 'session.end' | 'order.status'),
//   with a detail text only; the Journal leaves them out.
const auditLog = [
  { id: 'au-1', at: '2026-12-02T14:05:00', staffId: 'u-lea', type: 'session.start', detail: 'Session de saisie ouverte' },
  { id: 'au-2', at: '2026-12-06T17:02:00', staffId: 'u-hugo', type: 'order.status', detail: 'Commande K5NB : prête à retirer' },
];

// Sale price by the pricing rules from today's trend, to stamp past
// entries with a realistic "(règle)" price (same formula as domain.js).
const P0 = new Map(TRENDS.map(([p, f, , p0]) => [p + '|' + f, p0]));
function rulePrice(sl) {
  const v = P0.get(sl.printingId + '|' + sl.finish);
  if (v == null) return null;
  const R = pricingRules;
  return Math.max(R.floor, round2(v * R.coefficient * (1 - (R.conditionDiscounts[sl.condition] || 0)) * (1 - (R.languageDiscounts[sl.language] || 0))));
}
let auSeq = 0;
const A = (at, staffId, kind, sl, before, after, note, extra) => auditLog.push(Object.assign({
  id: 'au-s' + String(++auSeq).padStart(3, '0'), at, staffId, type: 'stock.' + kind, kind, stockLineId: sl.id,
  line: { printingId: sl.printingId, condition: sl.condition, language: sl.language, finish: sl.finish }, before, after, note: note || '',
}, extra || {}));
const localPlus = (iso, n) => { const [d, t] = iso.split('T'); const [h, m] = t.split(':').map(Number); const tot = h * 60 + m + n; return `${d}T${String(Math.floor(tot / 60)).padStart(2, '0')}:${String(tot % 60).padStart(2, '0')}:00`; };
const line = (id) => stockLines.find((x) => x.id === id);
const lineOf = (p, f, c, l) => byKey(p, f, c, l);

// Who entered the older lines: Léa and Hugo take turns.
stockLines.forEach((sl, i) => { if (!sl.sessionId && i % 3 === 1) sl.addedBy = 'u-hugo'; });

// One "Ajout" per line, at its date added (session lines name their session).
const sessionDay = 'Session de saisie du 2 déc.';
stockLines.forEach((sl) => {
  const special = { 'sl-002': 2, 'sl-030': 15 };   // quantity at creation when it changed since
  const qty = special[sl.id] != null ? special[sl.id] : sl.quantity;
  A(sl.addedAt, sl.addedBy, 'add', sl, null, { qty, price: rulePrice(sl), priceMode: 'rule' }, sl.sessionId ? sessionDay : '', sl.sessionId ? { sessionId: sl.sessionId } : null);
});
// Manual prices set a few minutes after the add (single edits).
['sl-007', 'sl-019', 'sl-022'].forEach((id) => {
  const sl = line(id);
  A(localPlus(sl.addedAt, 6), sl.addedBy, 'price', sl, { price: rulePrice(sl), priceMode: 'rule' }, { price: sl.price, priceMode: 'manual' });
});

// Ragavan MH2 #138 NM FR Foil (sl-002): the line-history mockup story.
{
  const sl = line('sl-002');
  A('2026-12-09T09:47:00', 'u-hugo', 'qty', sl, { qty: 2 }, { qty: 3 });
  A('2026-12-09T09:49:00', 'u-hugo', 'undo', sl, { qty: 3 }, { qty: 2 }, 'Annule « Quantité 2 → 3 » de 9 h 47', { undoOf: 'au-s' + String(auSeq).padStart(3, '0') });
  A('2026-12-10T10:12:00', 'u-lea', 'price', sl, { price: rulePrice(sl), priceMode: 'rule' }, { price: 44.90, priceMode: 'manual' });
}

// Bulk price edit: three lines −5 %, marked manual (9 déc. 11 h 42).
{
  const ids = [lineOf('mh2-315', 'normal', 'EX', 'EN'), lineOf('2x2-117', 'normal', 'NM', 'EN'), lineOf('mh2-130', 'normal', 'NM', 'FR')];
  ids.forEach((sl) => {
    const before = rulePrice(sl);
    sl.price = round2(before * 0.95); sl.priceMode = 'manual';
    A('2026-12-09T11:42:00', 'u-lea', 'price', sl, { price: before, priceMode: 'rule' }, { price: sl.price, priceMode: 'manual' }, 'Modification en bloc · 3 lignes, −5 %', { bulkId: 'bk-1209' });
  });
}

// Thoughtseize 2XM #107 (sl-009): condition corrected after a check.
A('2026-12-08T17:28:00', 'u-lea', 'attr', line('sl-009'), { condition: 'EX' }, { condition: 'NM' }, 'Correction après contrôle de la carte');
// Llanowar Elves DOM #168 (sl-030): count after an inventory (15 → 12 in
// the box; 4 are held by order K5NB, so the available figure is 11 → 8).
A('2026-12-07T16:10:00', 'u-hugo', 'qty', line('sl-030'), { qty: 11 }, { qty: 8 }, 'Inventaire du lundi');
// A line removed from stock (no longer in stockLines).
{
  const gone = { id: 'sl-r01', printingId: 'ltr-103', condition: 'LP', language: 'FR', finish: 'normal' };
  A('2026-11-20T15:30:00', 'u-hugo', 'add', gone, null, { qty: 1, price: rulePrice(gone), priceMode: 'rule' });
  A('2026-12-09T11:05:00', 'u-hugo', 'remove', gone, { qty: 1 }, null, 'Carte abîmée, retirée de la vente');
}

/* ------------------------------------------------- storefront card details */

// Storefront fields (card page "Détails de la carte", search filters 8.2).
// Added for /search/ and /card/; nothing else reads them. Per card:
// typeFr (French type line), text (French rules text, paraphrased), pt
// (power / toughness or null), legal (format → 'legal' | 'banned';
// a missing format = not legal), faces (double-faced cards: one entry
// per face with name, typeFr, manaCost, text, pt).
const L5 = { Modern: 'legal', Legacy: 'legal', Vintage: 'legal', Commander: 'legal' };
const ALL = Object.assign({ Pioneer: 'legal' }, L5);
const CARD_INFO = {
  ragavan: ['Créature légendaire — Singe pirate', 'Chaque fois que Ragavan inflige des blessures de combat à un joueur, créez un jeton Trésor, puis exilez la carte du dessus de la bibliothèque de ce joueur. Jusqu’à la fin du tour, vous pouvez lancer cette carte. Ruée {1}{R}.', '2 / 1', Object.assign({}, L5, { Modern: 'banned' })],
  'lightning-bolt': ['Éphémère', 'La Foudre inflige 3 blessures à n’importe quelle cible.', null, L5],
  counterspell: ['Éphémère', 'Contrecarrez le sort ciblé.', null, L5],
  thoughtseize: ['Rituel', 'Le joueur ciblé révèle sa main. Vous y choisissez une carte non-terrain. Ce joueur se défausse de cette carte. Vous perdez 2 points de vie.', null, ALL],
  sheoldred: ['Créature légendaire — Praetor phyrexian', 'Contact mortel. Chaque fois que vous piochez une carte, vous gagnez 2 points de vie. Chaque fois qu’un adversaire pioche une carte, il perd 2 points de vie.', '4 / 5', ALL],
  'the-one-ring': ['Artefact légendaire', 'Indestructible. Quand l’Anneau Unique arrive, si vous l’avez lancé, vous gagnez la protection contre tout jusqu’à votre prochain tour. Au début de votre entretien, vous perdez 1 point de vie par marqueur de fardeau. {T} : mettez un marqueur de fardeau, puis piochez une carte par marqueur.', null, Object.assign({ Pioneer: 'legal' }, L5)],
  'orcish-bowmasters': ['Créature — Orc archer', 'Flash. Quand les Maîtres archers orques arrivent et chaque fois qu’un adversaire pioche une carte autre que la première de son étape de pioche, ils infligent 1 blessure à n’importe quelle cible. Puis amassez 1.', '1 / 1', L5],
  atraxa: ['Créature légendaire — Ange horreur phyrexian', 'Vol, vigilance, lien de vie. Quand Atraxa arrive, révélez les dix cartes du dessus de votre bibliothèque. Pour chaque type de carte, mettez-en une de ce type dans votre main, puis mettez le reste au-dessous.', '7 / 7', ALL],
  fable: ['Enchantement — Saga', '', null, ALL, [
    { name: 'Fable of the Mirror-Breaker', typeFr: 'Enchantement — Saga', manaCost: '{2}{R}', text: 'I — Créez un jeton Gobelin chaman 2/2 rouge. II — Défaussez jusqu’à deux cartes, puis piochez autant. III — Exilez cette Saga, puis renvoyez-la transformée.', pt: null },
    { name: 'Reflection of Kiki-Jiki', typeFr: 'Créature-enchantement — Gobelin chaman', manaCost: '', text: '{1}, {T} : créez un jeton qui est une copie d’une autre créature non légendaire ciblée que vous contrôlez, sauf qu’il a la célérité. Sacrifiez-le au début de l’étape de fin.', pt: '2 / 2' },
  ]],
  solitude: ['Créature — Incarnation élémentaire', 'Flash. Lien de vie. Quand Solitude arrive, exilez jusqu’à une autre créature ciblée. Son contrôleur gagne autant de points de vie que sa force. Évocation : exilez une carte blanche de votre main.', '3 / 2', L5],
  fury: ['Créature — Incarnation élémentaire', 'Double initiative. Quand Fury arrive, elle inflige 4 blessures réparties comme vous le souhaitez entre des créatures ou planeswalkers ciblés. Évocation : exilez une carte rouge de votre main.', '3 / 3', L5],
  grief: ['Créature — Incarnation élémentaire', 'Menace. Quand Grief arrive, l’adversaire ciblé révèle sa main ; vous y choisissez une carte non-terrain, il s’en défausse. Évocation : exilez une carte noire de votre main.', '3 / 2', Object.assign({}, L5, { Modern: 'banned' })],
  endurance: ['Créature — Incarnation élémentaire', 'Flash. Portée. Quand Endurance arrive, jusqu’à un joueur ciblé met toutes les cartes de son cimetière au-dessous de sa bibliothèque. Évocation : exilez une carte verte de votre main.', '3 / 4', L5],
  'urzas-saga': ['Terrain-enchantement — Saga d’Urza', 'I — Ce terrain gagne « {T} : ajoutez {C} ». II — Il gagne « {2}, {T} : créez un jeton Construct ». III — Cherchez un artefact au coût de mana {0} ou {1} et mettez-le sur le champ de bataille.', null, L5],
  'ledger-shredder': ['Créature — Oiseau conseiller', 'Vol. Chaque fois qu’un joueur lance son deuxième sort à chaque tour, le Broyeur de registres se connive.', '1 / 3', ALL],
  'mana-crypt': ['Artefact', 'Au début de votre entretien, jouez à pile ou face. Si vous perdez, la Crypte de mana vous inflige 3 blessures. {T} : ajoutez {C}{C}.', null, { Vintage: 'legal', Legacy: 'banned', Commander: 'banned' }],
  badlands: ['Terrain — Marais et montagne', '({T} : ajoutez {B} ou {R}.)', null, { Legacy: 'legal', Vintage: 'legal', Commander: 'legal' }],
  'underground-sea': ['Terrain — Île et marais', '({T} : ajoutez {U} ou {B}.)', null, { Legacy: 'legal', Vintage: 'legal', Commander: 'legal' }],
  'juzam-djinn': ['Créature — Djinn', 'Au début de votre entretien, le Djinn de Juzám vous inflige 1 blessure.', '5 / 5', { Legacy: 'legal', Vintage: 'legal', Commander: 'legal' }],
  'dragons-rage-channeler': ['Créature — Humain chaman', 'Chaque fois que vous lancez un sort non-créature, surveillez 1. Délire : tant qu’il y a quatre types de cartes dans votre cimetière, il gagne +2/+2 et le vol, et attaque à chaque combat si possible.', '1 / 1', L5],
  'murktide-regent': ['Créature — Dragon', 'Exploration. Vol. La Régente arrive avec un marqueur +1/+1 par carte d’éphémère et de rituel exilée avec elle. Chaque fois qu’une carte d’éphémère ou de rituel quitte votre cimetière, mettez un marqueur +1/+1 sur elle.', '3 / 3', L5],
  'esper-sentinel': ['Créature-artefact — Humain soldat', 'Chaque fois qu’un adversaire lance son premier sort non-créature à chaque tour, piochez une carte à moins que ce joueur ne paie {X}, X étant la force de la Sentinelle.', '1 / 1', L5],
  thalia: ['Créature légendaire — Humain soldat', 'Initiative. Les sorts non-créature coûtent {1} de plus à lancer.', '2 / 1', ALL],
  'snapcaster-mage': ['Créature — Humain sorcier', 'Flash. Quand le Mage arrive, une carte d’éphémère ou de rituel ciblée dans votre cimetière gagne la rétrospective jusqu’à la fin du tour.', '2 / 1', L5],
  'path-to-exile': ['Éphémère', 'Exilez la créature ciblée. Son contrôleur peut chercher une carte de terrain de base et la mettre sur le champ de bataille engagée.', null, L5],
  'sol-ring': ['Artefact', '{T} : ajoutez {C}{C}.', null, { Vintage: 'legal', Commander: 'legal', Legacy: 'banned' }],
  brainstorm: ['Éphémère', 'Piochez trois cartes, puis mettez deux cartes de votre main au-dessus de votre bibliothèque dans n’importe quel ordre.', null, L5],
  'dark-ritual': ['Éphémère', 'Ajoutez {B}{B}{B}.', null, { Legacy: 'legal', Vintage: 'legal', Commander: 'legal' }],
  'llanowar-elves': ['Créature — Elfe druide', '{T} : ajoutez {G}.', '1 / 1', ALL],
  delver: ['Créature — Humain sorcier', '', null, L5, [
    { name: 'Delver of Secrets', typeFr: 'Créature — Humain sorcier', manaCost: '{U}', text: 'Au début de votre entretien, regardez la carte du dessus de votre bibliothèque. Vous pouvez la révéler. Si c’est un éphémère ou un rituel, transformez le Fouineur.', pt: '1 / 1' },
    { name: 'Insectile Aberration', typeFr: 'Créature — Humain insecte', manaCost: '', text: 'Vol.', pt: '3 / 2' },
  ]],
  'wrenn-and-six': ['Planeswalker légendaire — Wrenn', '+1 : renvoyez jusqu’à une carte de terrain ciblée de votre cimetière dans votre main. −1 : Wrenn et Six inflige 1 blessure à n’importe quelle cible. −7 : emblème.', null, Object.assign({}, L5, { Legacy: 'banned' })],
  phlage: ['Créature légendaire — Géant ancien', 'Quand Phlage arrive, sacrifiez-le à moins qu’il n’ait été lancé par évasion. Chaque fois qu’il arrive ou attaque, il inflige 3 blessures à n’importe quelle cible et vous gagnez 3 points de vie. Évasion.', '6 / 6', L5],
  nadu: ['Créature légendaire — Oiseau sorcier', 'Vol. Les créatures que vous contrôlez ont : « Chaque fois que cette créature devient la cible d’un sort ou d’une capacité, révélez la carte du dessus de votre bibliothèque. »', '3 / 4', Object.assign({}, L5, { Modern: 'banned' })],
  'ocelot-pride': ['Créature — Chat', 'Initiative, lien de vie. Au début de votre étape de fin, si vous avez gagné des points de vie ce tour, créez un jeton Chat 1/1.', '1 / 1', L5],
};
cards.forEach((c) => {
  const [typeFr, text, pt, legal, faces] = CARD_INFO[c.id] || ['', '', null, {}];
  Object.assign(c, { typeFr, text, pt, legal, faces: faces || null });
});
// Printed set sizes, for "138 / 303" on the card page (invented when the
// real figure does not matter).
const SET_TOTALS = { MH3: 303, LTR: 281, MUL: 65, ONE: 271, DMU: 281, '2X2': 331, SNC: 281, NEO: 302, MH2: 303, H2R: 24, PMH2: 30, STA: 63, CMR: 361, '2XM': 332, MH1: 254, DOM: 269, A25: 249, THS: 249, DKA: 158, ISD: 264, M10: 249, CON: 145, '3ED': 306, ARN: 92 };
sets.forEach((x) => { x.printedTotal = SET_TOTALS[x.code] || null; });
// Condition descriptions (8.8), following Cardmarket's grading.
const CONDITION_TEXT = {
  MT: 'Carte parfaite, comme sortie du booster : aucun défaut, même à la loupe.',
  NM: 'Carte quasi neuve : aucun défaut visible à plat, tout au plus de très légères marques de manipulation sur les bords ou les coins.',
  EX: 'Carte très bien conservée : quelques petites marques sur les bords ou les coins, une surface propre, aucun pli.',
  GD: 'Carte jouée avec soin : bords blanchis par endroits, petites rayures en surface, toujours sans pli.',
  LP: 'Carte jouée : bords et coins usés, rayures visibles, la carte reste à plat et jouable sous pochette.',
  PL: 'Carte très jouée : usure marquée, petits plis possibles, encore jouable sous pochette opaque.',
  PO: 'Carte abîmée : plis, déchirures ou taches importantes. Pour une collection de jeu, pas pour l’échange.',
};
conditions.forEach((c) => { c.description = CONDITION_TEXT[c.code]; });

/* -------------------------------------------------------------------- export */

window.SITE_DATA = {
  // pricesAt: time of the daily price snapshot (8.18 « Derniers prix
  // enregistrés : aujourd’hui à 06:00 »).
  world: { today: TODAY, pricesAt: '06:00' },
  // hoursTable, email: storefront footer (rows of search-results' footer).
  shop: {
    name: 'Troc\x27n\x27Troll', address: '14 rue de la Monnaie, 35000 Rennes', phone: '02 99 31 42 87', hours: 'Mardi au samedi, 11 h – 19 h',
    email: 'boutique@tnt-market.example',
    hoursTable: [['Mardi – vendredi', '11 h – 19 h'], ['Samedi', '10 h – 19 h'], ['Dimanche, lundi', 'Fermé']],
    // Same hours by weekday (0 = Sunday), for the dashboard revenue (8.18).
    openingHours: OPENING,
  },

  // Who is browsing. staffId: the signed-in staff member of the
  // back-office (role read from staff[]); customerId: the signed-in
  // customer of the storefront, null = visitor (the cart page signs one in,
  // the « Proto » panel signs them out). The mock bar switches staffId.
  session: { staffId: 'u-lea', customerId: null },

  conditions, languages, finishes,
  sets, setLockGroups, cards, printings, priceSnapshots, pricingRules,
  staff, customers,
  stockLines, entrySessions,
  cart, accountCarts, orders, sales, auditLog,
};

})();
