// Tier-Daten für den Schweizer Tierwohl-Label-Guide.
// Die Tiers folgen dem STS-Label-Kompass (Schweizer Tierschutz STS), geprüft am 5.12.2026:
//   S = Sehr gut, A = Gut, B = Ausreichend, C = Unbefriedigend.
// null = kein Produkt für dieses Tier oder (noch) keine STS-Bewertung.
// pts = STS-«Punkte bis zur Bestwertung», wo nachgeschlagen (weniger ist besser).

export const CHECKED_ON = '5. Dezember 2026';
export const STS_URL = 'https://sts-label-kompass.ch/label-produkt-suchen/';

export const SPECIES = [
  { id: 'beef', name: 'Rind', scene: 'Alpweide',
    tip: 'Bei Rindern macht die Weide den grossen Unterschied. Natura-Beef-Kälber bleiben rund 10 Monate bei der Mutter.' },
  { id: 'milk', name: 'Milch', scene: 'Milchweide',
    tip: 'Nur KAGfreiland-Milch ist «sehr gut» bewertet. Milch nach Schweizer Gesetzesminimum gilt als «unbefriedigend».' },
  { id: 'veal', name: 'Kalb', scene: 'Mutter und Kalb',
    tip: 'Achte auf Kälber, die mit der Mutter aufwachsen: Natura-Veal und KAGfreiland sind das einzige «sehr gute» Kalbfleisch.' },
  { id: 'pork', name: 'Schwein', scene: 'Gemütlicher Hof',
    tip: 'Über 40 % der Schweizer Schweine haben keinen Auslauf und keine eingestreute Liegefläche. Die meisten Labels bieten Schweinen keine Weide.' },
  { id: 'chicken', name: 'Poulet', scene: 'Bauernhof',
    tip: 'Konventionelle Masthühner leben etwa 34 bis 36 Tage. Bio-Suisse-Poulets sind langsam wachsende Rassen und leben mindestens 63 Tage.' },
  { id: 'eggs', name: 'Eier', scene: 'Hühnerhof',
    tip: 'Seit dem 1. Januar 2026 werden in der Schweiz keine männlichen Küken mehr nach dem Schlüpfen getötet. Bio-Betriebe ziehen die Brüder auf.' }
];

export const TIERS = [
  { id: 'S', name: 'Offene Weide', sts: 'Sehr gut', short: 'sehr empfehlenswert' },
  { id: 'A', name: 'Weide mit Unterstand', sts: 'Gut', short: 'empfehlenswert' },
  { id: 'B', name: 'Stall mit Auslauf', sts: 'Ausreichend', short: 'nur Mindestanforderungen' },
  { id: 'C', name: 'Nur drinnen', sts: 'Unbefriedigend', short: 'davon wird abgeraten' }
];

export const STORES = [
  { id: 'all', name: 'Alle' },
  { id: 'coop', name: 'Coop' },
  { id: 'migros', name: 'Migros' },
  { id: 'specialty', name: 'Fachhandel' }
];

const KNOSPE_RULES = [
  'Masthühner sind langsam wachsende Rassen und leben mindestens 63 Tage',
  'Höchstens 2000 Legehennen pro Stall, mit mindestens 5 m² Weide pro Henne',
  'Sauen werden nie im Kastenstand fixiert, Ferkel säugen mindestens 42 Tage',
  'Rinder fressen mindestens 95 % Grundfutter, Weidegang ist Pflicht',
  'Seit dem 1. Januar 2026 werden alle Bruderhähne aufgezogen'
];

export const LABELS = [
  {
    id: 'kag', name: 'KAGfreiland', org: 'Unabhängiges Tierwohl-Label',
    aka: ['kag', 'freiland'], stores: ['specialty'],
    t: { chicken: 'S', eggs: 'S', pork: 'S', beef: 'S', veal: 'S', milk: 'S' },
    rules: [
      'Höchstens 2000 Legehennen und 500 Masthühner pro Herde',
      'Masthühner haben während mindestens zwei Dritteln ihres Lebens täglich Weide',
      'Galtsauen haben täglich Weide, ab 25 °C mit Dusche oder Suhle',
      'Schlachttiertransporte dauern höchstens 2 Stunden'
    ],
    caveat: 'Bei Coop und Migros selten. Eher im Bioladen, Hofladen oder bei der Metzgerei.'
  },
  {
    id: 'demeter', name: 'Demeter', org: 'Biodynamisch',
    aka: ['biodynamisch', 'hahn im glück'], stores: ['coop', 'migros', 'specialty'],
    t: { chicken: 'S', eggs: 'S', pork: 'A', beef: 'A', veal: 'A', milk: 'A' },
    rules: [
      'Baut auf den Bio-Suisse-Richtlinien auf',
      'Enthornen von Rindern ist verboten',
      'Für jede Legehenne wird ein männliches Küken derselben Rasse aufgezogen'
    ],
    caveat: 'Kleines Sortiment im Supermarkt. Bei Schwein, Rind, Kalb und Milch nur «gut», nicht «sehr gut».'
  },
  {
    id: 'knospe', name: 'Bio Suisse Knospe', org: 'Schweizer Bio-Standard',
    aka: ['knospe', 'bio suisse', 'bio', 'bud'], stores: ['coop', 'migros', 'specialty'],
    t: { chicken: 'S', eggs: 'S', pork: 'A', beef: 'A', veal: 'A', milk: 'A' },
    pts: { pork: 17, beef: 22 },
    rules: KNOSPE_RULES,
    caveat: 'Der STS bewertet bei Schweinen die Weide und bei Rindern Fressplätze und Weide noch als Schwachpunkte.'
  },
  {
    id: 'naturaplan', name: 'Coop Naturaplan', org: 'Coop-Biolinie, Schweizer Produkte mit Knospe',
    aka: ['naturaplan', 'coop bio'], stores: ['coop'],
    t: { chicken: 'S', eggs: 'S', pork: 'A', beef: 'A', veal: 'A', milk: 'A' },
    pts: { pork: 17, beef: 22 },
    rules: KNOSPE_RULES,
    caveat: 'Auf die Knospe achten. Coop Bio 365 ist eine günstigere Biolinie ohne Knospe.'
  },
  {
    id: 'migrosbio', name: 'Migros Bio mit Knospe', org: 'Schweizer Migros-Bio-Produkte',
    aka: ['migros bio', 'bio'], stores: ['migros'],
    t: { chicken: 'S', eggs: 'S', pork: 'A', beef: 'A', veal: 'A', milk: 'A' },
    pts: { pork: 17, beef: 22 },
    rules: KNOSPE_RULES,
    caveat: 'Importierte Migros-Bio-Produkte tragen keine Knospe und erfüllen mindestens die schwächeren EU-Bio-Regeln.'
  },
  {
    id: 'naturafarm', name: 'Coop Naturafarm', org: 'Coop-Tierwohllinie, nicht bio',
    aka: ['naturafarm'], stores: ['coop'],
    t: { chicken: 'S', eggs: 'S', pork: 'A', beef: null, veal: null, milk: null },
    pts: { pork: 23 },
    rules: [
      'Poulet und Eier bewertet der STS «sehr gut», gleich wie Bio Suisse',
      'Kein Kastenstand, gutes Licht und Nestbaumaterial für Schweine',
      'Nicht bio, konventionelles Futter ist erlaubt'
    ],
    caveat: 'Naturafarm-Schweine haben keine Weide, was der STS als «unbefriedigend» bewertet.'
  },
  {
    id: 'naturabeef', name: 'Natura-Beef und Natura-Veal', org: 'Mutterkuh Schweiz',
    aka: ['natura beef', 'natura veal', 'mutterkuh'], stores: ['coop', 'specialty'],
    t: { chicken: null, eggs: null, pork: null, beef: 'S', veal: 'S', milk: null },
    rules: [
      'Kälber bleiben bis etwa 10 Monate bei der Mutter',
      'Sommerweide und Winterauslauf, auf Stroh',
      'Kein Soja, kein Palmöl und keine Leistungsförderer im Futter'
    ],
    caveat: 'Es gibt auch Natura-Beef Bio, das zusätzlich die Bio-Suisse-Richtlinien erfüllt.'
  },
  {
    id: 'silvestri', name: 'Silvestri', org: 'Weidelabel für Schweine und Rinder',
    aka: ['silvestri', 'freilandschwein', 'alpschwein', 'weiderind'], stores: ['specialty'],
    t: { chicken: null, eggs: null, pork: 'S', beef: 'S', veal: 'A', milk: null },
    rules: [
      'Freiland- und Alpschweine vom STS «sehr gut» bewertet',
      'Weiderinder «sehr gut» bewertet'
    ],
    caveat: 'Vor allem bei Metzgereien und im Fachhandel erhältlich.'
  },
  {
    id: 'ipsuisse', name: 'IP-Suisse', org: 'Integrierte Produktion (Marienkäfer)',
    aka: ['ip suisse', 'marienkäfer', 'terrasuisse', 'wiesenmilch'], stores: ['migros', 'coop'],
    t: { chicken: 'A', eggs: 'A', pork: 'A', beef: 'A', veal: 'A', milk: 'A' },
    pts: { pork: 23, beef: 22 },
    rules: [
      'IP-Suisse-Freilandpoulet ist «gut» bewertet',
      'Besonders tierfreundliche Stallhaltung (BTS) und regelmässiger Auslauf (RAUS)',
      'Nicht bio, konventionelles Futter ist erlaubt'
    ],
    caveat: 'Bei Migros oft als TerraSuisse verkauft. Bei Schwein und Rind bewertet der STS die Weide als unbefriedigend.'
  },
  {
    id: 'wintergarten', name: 'Coop «Mit Wintergarten»', org: 'Hinweis auf BTS-Poulet, seit Oktober 2025',
    aka: ['wintergarten', 'bts'], stores: ['coop'], trap: true,
    t: { chicken: 'B', eggs: null, pork: null, beef: null, veal: null, milk: null },
    rules: [
      'Ein überdachter Bereich mit Tageslicht, kein Auslauf ins Freie',
      'Die Poulets leben etwa 35 Tage und kommen erst ab etwa dem 22. Tag hinaus'
    ],
    caveat: 'Klingt nach Freiland, ist es aber nicht. Der STS bewertet BTS- und RAUS-Poulet als «ausreichend».'
  },
  {
    id: 'btsraus', name: 'BTS + RAUS ohne Label', org: 'Tierwohlprogramme des Bundes',
    aka: ['bts', 'raus'], stores: ['coop', 'migros'],
    t: { chicken: 'B', eggs: 'B', pork: null, beef: null, veal: 'B', milk: 'A' },
    rules: ['Besonders tierfreundliche Stallhaltung (BTS) und regelmässiger Auslauf (RAUS)'],
    caveat: 'Steht selten auf der Packung, ist aber die Basis vieler Supermarktlinien.'
  },
  {
    id: 'organicnobud', name: 'Bio ohne Knospe', org: 'Migros-Bio-Importe, Coop Bio 365, EU-Bio',
    aka: ['bio 365', 'eu bio', 'eu-bio', 'import bio'], stores: ['coop', 'migros'], unrated: true,
    t: { chicken: 'B', eggs: 'B', pork: 'B', beef: 'B', veal: 'B', milk: 'B' },
    rules: ['Erfüllt mindestens die EU-Bio-Regeln, die bis zu 4800 Masthühner pro Stallabteil erlauben'],
    caveat: 'Noch nicht vom STS bewertet. Der STS rät von EU-Bio-Fleisch ab, stuft es aber über Suisse Garantie ein. Diese Einstufung ist eine Schätzung.'
  },
  {
    id: 'suissegarantie', name: 'Suisse Garantie', org: 'Schweizer Herkunftslabel',
    aka: ['suisse garantie', 'schweizer kreuz', 'schweizer fleisch'], stores: ['coop', 'migros'],
    t: { chicken: null, eggs: 'B', pork: 'B', beef: 'B', veal: 'B', milk: 'B' },
    pts: { pork: 34 },
    rules: ['Garantiert Schweizer Herkunft und das gesetzliche Minimum', 'Für Schweine sind weder Auslauf noch Weide vorgeschrieben'],
    caveat: 'Ein Herkunftslabel, kein Tierwohl-Label.'
  },
  {
    id: 'optigal', name: 'Migros Optigal (Standard)', org: 'Migros-Pouletprogramm',
    aka: ['optigal', 'migros poulet', 'poulet'], stores: ['migros'], changing: 'Umstellung bis Ende 2027',
    t: { chicken: 'C', eggs: null, pork: null, beef: null, veal: null, milk: null },
    rules: [
      'Heute: schnell wachsende Masthühner, die etwa 34 bis 36 Tage drinnen leben',
      'Umstellung auf eine langsamer wachsende Rasse und IP-Suisse-Regeln von Herbst 2026 bis Ende 2027'
    ],
    caveat: 'Auch nach der Umstellung gibt es keinen Auslauf ins Freie. Die Einstufung wird neu geprüft, sobald der STS die neuen Poulets bewertet.'
  },
  {
    id: 'swisslaw', name: 'Schweizer Fleisch ohne Label', org: 'Gesetzliches Minimum in der Schweiz',
    aka: ['konventionell', 'ohne label', 'standard'], stores: ['coop', 'migros'],
    t: { chicken: 'C', eggs: 'C', pork: 'B', beef: null, veal: 'B', milk: 'C' },
    pts: { pork: 35 },
    rules: [
      'Höchstens 18 000 Legehennen pro Betrieb',
      'Transport: höchstens 6 Stunden Fahrzeit, 8 Stunden insgesamt',
      'Für Schweine sind weder Auslauf noch Wühlmaterial vorgeschrieben'
    ],
    caveat: 'Das Kupieren von Schwänzen und die Kastration ohne Betäubung sind in der Schweiz verboten, aber über 40 % der Schweine haben keinen Auslauf.'
  },
  {
    id: 'imports', name: 'Import ohne geprüften Standard', org: 'EU-Minimum oder unbekannte Standards',
    aka: ['import', 'importiert', 'restaurant', 'takeaway', 'eu'], stores: ['coop', 'migros', 'specialty'],
    t: { chicken: 'C', eggs: 'C', pork: null, beef: null, veal: 'C', milk: 'C' },
    rules: [
      'Seit Juli 2025 müssen schmerzhafte Eingriffe ohne Betäubung deklariert werden, auch im Restaurant',
      'Etwa die Hälfte des Fleischs wird in Restaurants, Kantinen und Take-aways gegessen'
    ],
    caveat: 'Steht auf Packung oder Menü «Kastration, Enthornen oder Schwanzkupieren ohne Betäubung», lieber weglassen.'
  }
];

export const QUICK_RULES = [
  { title: 'Auf die Knospe achten', text: 'Das Knospe-Logo zählt mehr als das Wort «Bio». Importierte Biolinien folgen schwächeren Regeln.' },
  { title: 'Wintergarten ist nicht draussen', text: 'Coop-Poulet «Mit Wintergarten» hat Tageslicht, aber keine Weide.' },
  { title: 'M-Check-Sterne bei Migros', text: '3 Sterne bedeuten nur das gesetzliche Minimum. Besser 4 oder 5.' }
];
