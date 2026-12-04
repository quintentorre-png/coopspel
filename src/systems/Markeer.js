// Namen laten opvallen in gesprekken (Q 1-12): vijanden rood, organisaties goud, personen groen,
// krachten die je krijgt lichtblauw (de kracht van ..., schildstoot, bliksemschot, rankenhaak).
//
// Werkt vanzelf: namen uit de lijsten hieronder worden in elke dialoogtekst gekleurd.
// Zelf markeren kan ook, in elke tekst:  [v:De Makelaar]  [o:Buurtcoöp West]  [p:Floor]  [k:de kracht van ...]
// Jouw eigen naam ({naam}) wordt vanzelf [n:...] (roze).
//   v = vijand (rood), o = organisatie (goud), p = persoon (groen), k = kracht (lichtblauw).
// Mist er een naam? Zet hem in de lijst hieronder, dan werkt het overal tegelijk.
// In tekstwolkjes boven iemands hoofd worden de markeringen gewoon weggehaald (zonder kleur).

// h = hoop (Q 3-12): fel wit met een gloed, zodat het ook in de zwart-witte wereld opvalt.
// n = jouw eigen naam (Q 3-12): altijd roze, een kleur die verder nergens voor gebruikt wordt.
export const KLEUR = { v: '#ff6b6b', o: '#f2b33d', p: '#7fe08a', k: '#7cc8ff', h: '#ffffff', n: '#ff8fdc' };

// Eigennamen: hoofdletters precies zo. Langste eerst wint vanzelf.
const NAMEN = {
  v: ['Status Quo', 'Fossiel & Co', 'De Oude Economie', 'Oude Economie', 'Het Olie-Monster', 'Olie-Monster',
    'Fossiel', 'De Grote Graaiers', 'Grote Graaiers', 'De Grote Graaier', 'Grote Graaier', 'Mister Money', 'Het Lege Pak', 'De Angst', 'de Angst'],
  o: ['Community Wealth Building', 'Coalitie Buurtplatformen', 'Meentcoop', 'De Bundel', 'Vrouw aan het IJ', 'RuParé', 'Ru Paré', 'De Nieuwe Meent', 'Nieuwe Meent', 'NoordOogst',
    'De Groene Hub', 'Groene Hub', 'Eureka!', 'Eureka', 'De Eester', 'Eester', 'Tuinen van West', 'Kaskantine',
    'PWA', 'Dynamo', 'Stadsdorp', 'Wat Niet Mag Wijken', 'De Ceuvel',
    'Red Amsterdam Noord', 'Coöperatief Noord', 'De Bol', 'Modestraat', 'De Bowling', 'Boven \'t Y', 'Afvalpaleis', 'Repair Café', 'Amsterdam Donut Coalitie'],
  p: ['Community Wealth Building man', 'Meentcoop man', 'CWB-man', 'Coöperatievrouw', 'Ru Paré-vrouw', 'Ian', 'Louisa', 'Lauri', 'Floor', 'Menno', 'Pauline', 'Voedselpionier', 'Ceuvelmaker'],
};
// Vijanden als gewone woorden (ook met hoofdletter aan het begin van een zin).
const VIJANDWOORDEN = ['makelaars?', 'ratten', 'rat', 'meeuwen', 'meeuw', 'zakenmensen', 'zakenman', 'zakenmannen',
  'huisjeskoe(?:ien)?', 'huisjesmelkers?', 'geldwolven', 'geldwolf', 'wolven', 'geldgraaiers?', 'systeemverdedigers?',
  'wurgcontracten', 'wurgcontract', 'beleggers?', 'speculanten', 'speculant', 'ja-knikkers?', 'olievreters?', 'opkoopbrieven', 'huurverhogers?',
  'lobbypakken', 'leegstandsspoken', 'fatbikes?', 'kiloknallers?', 'grondgrijpers?', 'Grondgraaier', 'grondgraaier', 'eindeloze opschalers', 'bonusfolders?', 'snoepmechs?', 'Hongerhouders?', 'hongerhouders?', 'Overdatumbak(?:ken)?', 'overdatumbak(?:ken)?', 'Verleidvliegers?', 'verleidvliegers?', 'Landvergiftigers?', 'landvergiftigers?', 'opschalers?', 'dwarsliggers?', 'Dwarsliggers?', 'paniekzaaiers?', 'Paniekzaaiers?', 'wantrouwen', 'Wantrouwen', 'doemscrollers?', 'Doemscrollers?',
  // Zuidoost (Q 1-12)
  'rendementdenkers?', 'datacentrales?', 'olieslurpers?', 'olievaten', 'olievat', 'energieprijzen', 'energieprijs', 'kraaien', 'kauwen', 'lobby\'s', 'gierigaards?', 'Gierigaards?',
  // Q 3-12: elke vijand die in een tekst genoemd wordt, krijgt kleur
  'snoepautomaten', 'snoepautomaat', 'automaten', 'grijpmachines?', 'mini-supermarkten', 'supermarkten', 'supermarkt', 'containers?', 'voedselverspillers?',
  'huizenbubbels?', 'stuiterbubbels?', 'melkers?', 'scooters?', 'deelscooters?', 'sloopkogels?', 'fossiele lobby', 'lobby',
  'technocraten', 'technocraat', 'schimmelwoningen', 'schimmelwoning', 'leegstandspook', 'antikraakhond(?:en)?', 'vakantiekoffers?',
  'folderjongens?', 'maatpakjes?', 'winkelwagen(?:s|tjes?)?', 'winkelkar(?:ren)?', 'roetwolk(?:en)?', 'pijpleidingworm(?:en)?',
  'meteropnemers?', 'boorrobots?', 'graaimachines?', 'graaimeeuwen?', 'sproeidrones?', 'asfaltwals(?:en)?', 'lobbypak',
  'prijsballon(?:nen)?', 'prikbubbels?', 'prikfles(?:sen)?', 'opkoopbrief', 'mini-bulldozers?', 'bulldozers?', 'snoeken', 'aalscholvers?', 'parkieten', 'reigers'];

// Krachten (Q 1-12), ook met hoofdletter aan het begin van een zin.
const KRACHTWOORDEN = ['de kracht van (?:woon|energie|voedsel)coöperaties', 'kracht van (?:woon|energie|voedsel)coöperaties',
  'coöperatiezwaard', 'schildstoot', 'bliksemschot', 'bliksemworp', 'bliksem', 'rankenhaak', 'een rank van onze bonen'];

const ontsnap = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const LETTER = 'A-Za-zÀ-ÿ';
const regels = [];
Object.entries(NAMEN).forEach(([soort, lijst]) => lijst.forEach((n) => regels.push({ soort, bron: ontsnap(n), lang: n.length, vlag: '' })));
VIJANDWOORDEN.forEach((w) => regels.push({ soort: 'v', bron: w, lang: w.replace(/[^a-z]/g, '').length, vlag: 'i' }));
KRACHTWOORDEN.forEach((w) => regels.push({ soort: 'k', bron: w, lang: w.length, vlag: 'i' }));
// Hoop (Q 3-12): "Radicale Hoop" en ook los "hoop" krijgen hun eigen gloed.
['radicale hoop', 'hoop'].forEach((w) => regels.push({ soort: 'h', bron: w, lang: w.length + 100, vlag: 'i' }));
regels.sort((a, b) => b.lang - a.lang);
const PATROON = regels.map((r) => ({ ...r, re: new RegExp(`(?<![${LETTER}])(?:${r.bron})(?![${LETTER}])`, `g${r.vlag}`) }));

// Tekst met markeringen -> { tekst: kale tekst, stukken: [{ van, tot, soort }] }
export function markeer(invoer) {
  let tekst = '';
  const stukken = [];
  // 1. eigen markeringen [v:...]
  const hand = /\[([vopkhn]):([^\]]+)\]/g;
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
export function kaal(tekst) { return String(tekst).replace(/\[([vopkhn]):([^\]]+)\]/g, '$2'); }
