// Namen laten opvallen in gesprekken (Q 1-12): vijanden rood, organisaties goud, personen groen.
//
// Werkt vanzelf: namen uit de lijsten hieronder worden in elke dialoogtekst gekleurd.
// Zelf markeren kan ook, in elke tekst:  [v:De Makelaar]  [o:Buurtcoöp West]  [p:Floor]
//   v = vijand (rood), o = organisatie (goud), p = persoon (groen).
// Mist er een naam? Zet hem in de lijst hieronder, dan werkt het overal tegelijk.
// In tekstwolkjes boven iemands hoofd worden de markeringen gewoon weggehaald (zonder kleur).

export const KLEUR = { v: '#ff6b6b', o: '#f2b33d', p: '#7fe08a' };

// Eigennamen: hoofdletters precies zo. Langste eerst wint vanzelf.
const NAMEN = {
  v: ['Status Quo', 'Fossiel & Co', 'De Oude Economie', 'Oude Economie', 'Het Olie-Monster', 'Olie-Monster',
    'De Grote Grijpers', 'Grote Grijpers', 'De Grote Grijper', 'Grote Grijper', 'Mister Money', 'Het Lege Pak'],
  o: ['Community Wealth Building', 'Meentcoop', 'RuParé', 'Ru Paré', 'De Nieuwe Meent', 'Nieuwe Meent', 'NoordOogst',
    'De Groene Hub', 'Groene Hub', 'Eureka!', 'Eureka', 'De Eester', 'Eester', 'Tuinen van West', 'Kaskantine',
    'PWA', 'Dynamo', 'Stadsdorp'],
  p: ['Community Wealth Building man', 'CWB-man', 'Romée', 'Ian', 'Louisa', 'Lauri', 'Floor', 'Menno', 'Pauline'],
};
// Vijanden als gewone woorden (ook met hoofdletter aan het begin van een zin).
const VIJANDWOORDEN = ['makelaars?', 'ratten', 'rat', 'meeuwen', 'meeuw', 'zakenmensen', 'zakenman', 'zakenmannen',
  'huisjeskoe(?:ien)?', 'huisjesmelkers?', 'geldwolven', 'geldwolf', 'wolven', 'geldgraaiers?', 'systeemverdedigers?',
  'wurgcontracten', 'wurgcontract', 'beleggers?', 'speculanten', 'speculant', 'ja-knikkers?', 'olievreters?', 'opkoopbrieven', 'huurverhogers?',
  'lobbypakken', 'leegstandsspoken', 'fatbikes?', 'kiloknallers?', 'grondgrijpers?', 'snoepmechs?', 'gifspuiten', 'gifspuit', 'opschalers?',
  // Zuidoost (Q 1-12)
  'rendementdenkers?', 'datacentrales?', 'olievaten', 'olievat', 'energieprijzen', 'energieprijs', 'kraaien', 'kauwen', 'lobby\'s'];

const ontsnap = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const LETTER = 'A-Za-zÀ-ÿ';
const regels = [];
Object.entries(NAMEN).forEach(([soort, lijst]) => lijst.forEach((n) => regels.push({ soort, bron: ontsnap(n), lang: n.length, vlag: '' })));
VIJANDWOORDEN.forEach((w) => regels.push({ soort: 'v', bron: w, lang: w.replace(/[^a-z]/g, '').length, vlag: 'i' }));
regels.sort((a, b) => b.lang - a.lang);
const PATROON = regels.map((r) => ({ ...r, re: new RegExp(`(?<![${LETTER}])(?:${r.bron})(?![${LETTER}])`, `g${r.vlag}`) }));

// Tekst met markeringen -> { tekst: kale tekst, stukken: [{ van, tot, soort }] }
export function markeer(invoer) {
  let tekst = '';
  const stukken = [];
  // 1. eigen markeringen [v:...]
  const hand = /\[([vop]):([^\]]+)\]/g;
  let laatste = 0; let m;
  while ((m = hand.exec(invoer))) {
    tekst += invoer.slice(laatste, m.index);
    stukken.push({ van: tekst.length, tot: tekst.length + m[2].length, soort: m[1] });
    tekst += m[2];
    laatste = m.index + m[0].length;
  }
  tekst += invoer.slice(laatste);
  // 2. bekende namen, niet over een ander stuk heen
  const vrij = (van, tot) => stukken.every((s) => tot <= s.van || van >= s.tot);
  PATROON.forEach(({ re, soort }) => {
    re.lastIndex = 0;
    let r;
    while ((r = re.exec(tekst))) {
      if (vrij(r.index, r.index + r[0].length)) stukken.push({ van: r.index, tot: r.index + r[0].length, soort });
    }
  });
  stukken.sort((a, b) => a.van - b.van);
  return { tekst, stukken };
}

// Voor tekstwolkjes: alleen de markeringen weg.
export function kaal(tekst) { return String(tekst).replace(/\[([vop]):([^\]]+)\]/g, '$2'); }
