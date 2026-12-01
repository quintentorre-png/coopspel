// Zet een nummer (zie liedjes/) om in noten per stap. Eén stap = een zestiende noot.
// Melodie schrijf je als tekst: 'A4:4 C5:2 E5:2 r:4 | ...' (noot:lengte in stappen, r = rust, | = maatstreep).
// Akkoorden per maat: 'Am', 'F', 'G', 'E', 'C7', 'Bb' ... Bas, tweede stem en drums komen uit de
// akkoorden en een gekozen stijl, zodat je ze niet noot voor noot hoeft te schrijven.
//
// Per nummer (Q 1-12: de muziek moet echt divers zijn):
//   tempo, maat (16 = 4/4, 12 = 3/4 of 6/8), swing (0 tot 0.35, achtsten huppelen), transponeer (halve tonen)
//   klank: { lead, tweede, bas }  lead/tweede: zacht, tokkel, fluit, orgel, koper, bel;  bas: driehoek, pluk, zwaar
//   per deel: bas-stijl, drum-stijl, tweede-stijl (zie de lijsten hieronder)

const NAMEN = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };

export function midi(noot) {
  const m = /^([A-G][#b]?)(-?\d)$/.exec(noot);
  if (!m) throw new Error('Onbekende noot: ' + noot);
  return 12 * (Number(m[2]) + 1) + NAMEN[m[1]];
}
let TR = 0;   // transponeren (halve tonen), per nummer gezet in maakNummer
const freq = (m) => 440 * Math.pow(2, (m + TR - 69) / 12);

// Akkoord -> tonen (midi, octaaf 3).
export function akkoord(naam) {
  const m = /^([A-G][#b]?)(m?)(7?)$/.exec(naam);
  if (!m) throw new Error('Onbekend akkoord: ' + naam);
  const grond = NAMEN[m[1]] + 48;
  const tonen = [grond, grond + (m[2] ? 3 : 4), grond + 7];
  if (m[3]) tonen.push(grond + 10);
  return tonen;
}

export function leesMelodie(tekst) {
  const uit = [];
  for (const stuk of tekst.trim().split(/\s+/)) {
    if (stuk === '|') continue;
    const [n, l] = stuk.split(':');
    uit.push({ noot: n === 'r' ? null : n, lengte: Number(l || 1) });
  }
  return uit;
}

const STANDAARD = {
  lead:  { volume: 0.15, filter: 2600 },
  tweede:{ volume: 0.055, filter: 1800 },
  bas:   { volume: 0.26 },
  kick: 0.38, snare: 0.12, hihat: 0.035, tom: 0.3, klap: 0.1,
};

// Bas-stijlen. g = grondtoon, k = kwint (midi, octaaf 2), M = stappen per maat. Elk: [stap, toon, lengte].
const BAS = {
  drijf:      (g, k, M) => Array.from({ length: M / 2 }, (_, i) => [i * 2, i % 2 ? g + 12 : g, 2]),
  stap:       (g, k) => [[0, g, 4], [4, k, 4], [8, g + 12, 4], [12, k, 4]],
  heel:       (g, k, M) => [[0, g, M]],
  springerig: (g, k) => [[0, g, 6], [6, g, 2], [8, g, 6], [14, k, 2]],
  syncoop:    (g, k) => [[0, g, 3], [3, g + 12, 3], [6, g, 2], [10, k, 2], [12, g + 12, 2], [14, g, 2]],
  polka:      (g, k) => [[0, g, 3], [8, k, 3]],                                    // boem ... boem (de 'tsjak' doet de tweede stem)
  pedaal:     (g, k, M) => Array.from({ length: M / 2 }, (_, i) => [i * 2, g, 1]),  // steeds dezelfde lage toon: dreigend
  kaseko:     (g, k) => [[0, g, 2], [3, g, 2], [6, k, 2], [8, g + 12, 2], [11, g, 2], [14, k, 2]],
  wandel:     (g, k) => [[0, g, 4], [4, g + 4, 4], [8, k, 4], [12, k + 2, 4]],      // jazzy wandelbas
  wals:       (g, k) => [[0, g, 4], [4, k, 4], [8, k, 4]],                         // 3/4: boem tsjing tsjing
  shanty:     (g, k) => [[0, g, 5], [6, k, 5]],                                    // 6/8: twee grote tellen
  stil:       () => [],
};

// Drum-stijlen: [stap, soort, sterkte]. 'laatste' = laatste maat van een deel (roffel).
const DRUMS = {
  vol: (laatste) => [[0, 'kick', 1], [6, 'kick', 1], [8, 'kick', 1], [4, 'snare', 1], [12, 'snare', 1],
    ...[0, 2, 4, 6, 8, 10, 12, 14].map((k) => [k, 'hihat', k % 4 === 2 ? 1 : 0.6]),
    ...(laatste ? [[13, 'snare', 0.8], [14, 'snare', 0.8], [15, 'snare', 0.8]] : [])],
  licht: () => [[0, 'kick', 0.8], [8, 'kick', 0.6], [12, 'snare', 0.7], [2, 'hihat', 0.8], [6, 'hihat', 0.8], [10, 'hihat', 0.8], [14, 'hihat', 0.8]],
  intro: (laatste) => laatste ? [[0, 'kick', 1], ...[8, 10, 12, 13, 14, 15].map((k) => [k, 'snare', 0.5 + k / 30])] : [[0, 'kick', 1], [8, 'kick', 0.7]],
  jacht: (laatste) => [[0, 'kick', 0.9], [4, 'kick', 0.9], [8, 'kick', 0.9], [12, 'kick', 0.9], [4, 'snare', 1], [12, 'snare', 1],
    [2, 'hihat', 1.1], [6, 'hihat', 1.1], [10, 'hihat', 1.1], [14, 'hihat', 1.1], ...(laatste ? [[14, 'snare', 0.8], [15, 'snare', 0.8]] : [])],
  // Kaseko (Surinaams): rollende snare met accenten tussen de tellen, grote trom op 1 en net voor 3.
  kaseko: (laatste) => [[0, 'kick', 1], [6, 'kick', 0.9], [8, 'kick', 0.7], [14, 'kick', 0.6],
    [3, 'snare', 0.9], [4, 'snare', 0.5], [7, 'snare', 0.9], [10, 'snare', 0.5], [11, 'snare', 0.9], [12, 'snare', 0.5], [15, 'snare', 0.7],
    ...[0, 2, 4, 6, 8, 10, 12, 14].map((k) => [k, 'hihat', 0.7]), ...(laatste ? [[13, 'snare', 0.8], [14, 'snare', 0.9]] : [])],
  polka: () => [[0, 'kick', 0.9], [8, 'kick', 0.8], [4, 'klap', 0.8], [12, 'klap', 0.8], [6, 'hihat', 0.6], [14, 'hihat', 0.6]],
  marcheer: (laatste) => [[0, 'kick', 0.9], [8, 'kick', 0.8], [4, 'snare', 0.8], [12, 'snare', 0.8], [13, 'snare', 0.4], [14, 'snare', 0.5], [15, 'snare', 0.6],
    [2, 'snare', 0.25], [10, 'snare', 0.25], ...(laatste ? [8, 9, 10, 11].map((k) => [k, 'snare', 0.5]) : [])],
  boombap: () => [[0, 'kick', 1], [7, 'kick', 0.7], [10, 'kick', 0.9], [4, 'snare', 1], [12, 'snare', 1],
    ...[0, 2, 4, 6, 8, 10, 12, 14].map((k) => [k, 'hihat', k % 4 === 0 ? 0.9 : 0.5])],
  vierkant: () => [[0, 'kick', 1], [4, 'kick', 1], [8, 'kick', 1], [12, 'kick', 1], [4, 'klap', 0.8], [12, 'klap', 0.8],
    [2, 'hihat', 1.2], [6, 'hihat', 1.2], [10, 'hihat', 1.2], [14, 'hihat', 1.2]],
  industrie: () => [[0, 'kick', 1], [8, 'kick', 1], [10, 'kick', 0.6], [4, 'klap', 1], [12, 'klap', 1], [14, 'tom', 0.6], [15, 'tom', 0.5],
    ...[1, 5, 9, 13].map((k) => [k, 'hihat', 0.6])],
  dreig: (laatste) => [[0, 'kick', 1], [10, 'kick', 0.7], [8, 'tom', 0.7], ...(laatste ? [[12, 'tom', 0.6], [13, 'tom', 0.7], [14, 'tom', 0.8], [15, 'tom', 0.9]] : [])],
  wals: () => [[0, 'kick', 0.7], [4, 'hihat', 0.8], [8, 'hihat', 0.8]],
  walsVol: () => [[0, 'kick', 0.9], [4, 'snare', 0.6], [8, 'snare', 0.6], [2, 'hihat', 0.5], [6, 'hihat', 0.5], [10, 'hihat', 0.5]],
  shanty: (laatste) => [[0, 'kick', 1], [6, 'snare', 0.7], [2, 'hihat', 0.6], [4, 'hihat', 0.6], [8, 'hihat', 0.6], [10, 'hihat', 0.6],
    ...(laatste ? [[9, 'snare', 0.4], [10, 'snare', 0.5], [11, 'snare', 0.6]] : [])],
  // Swingjazz: ride-bekken op de tellen en net ervoor, zachte snare op 2 en 4.
  jazz: () => [[0, 'kick', 0.6], [8, 'kick', 0.5], [4, 'snare', 0.5], [12, 'snare', 0.5],
    [0, 'hihat', 1], [4, 'hihat', 1], [6, 'hihat', 0.7], [8, 'hihat', 1], [12, 'hihat', 1], [14, 'hihat', 0.7]],
  klok: () => [[0, 'kick', 0.7], [4, 'hihat', 1], [8, 'hihat', 0.5], [12, 'hihat', 1]],   // tik ... tak: een kantoorklok (Status Quo)
  geen: () => [],
};
DRUMS.stil = DRUMS.geen;

export function maakNummer(lied) {
  TR = lied.transponeer || 0;
  const M = lied.maat || 16;
  const LO = (lied.leadOctaaf || 0) * 12;   // melodie een octaaf lager of hoger (Q 1-12: niets schels)
  const stapTijd = 60 / lied.tempo / 4;
  const stappen = [];
  const deelBijStap = {};
  const mix = { ...STANDAARD, ...(lied.mix || {}) };
  const klank = { lead: 'zacht', tweede: 'zacht', bas: 'driehoek', ...(lied.klank || {}) };
  const zet = (stap, e) => { (stappen[stap] ||= []).push(e); };
  let begin = 0, lusStap = 0;

  lied.volgorde.forEach((naam, i) => {
    const deel = lied.delen[naam];
    if (!deel) throw new Error('Onbekend deel: ' + naam);
    if (i === lied.lus) lusStap = begin;
    deelBijStap[begin] = naam;
    const lengte = deel.akkoorden.length * M;
    const lead = { ...mix.lead, ...(deel.lead || {}) };
    const tw = { ...mix.tweede, ...(deel.tweedeMix || {}) };
    const lk = deel.klank || klank.lead, tk = deel.tweedeKlank || klank.tweede;
    const noot = (kanaal, k, n, duur, o, kl, extra = {}) => zet(begin + k, {
      kanaal, freq: freq(midi(n) + (kanaal === 'lead' ? LO : 0)), duur, volume: o.volume * (extra.keer || 1), filter: o.filter, klank: kl, vibrato: duur >= 6 });
    const toon = (kanaal, k, m, duur, o, kl, keer = 1) => zet(begin + k, { kanaal, freq: freq(m), duur, volume: o.volume * keer, filter: o.filter, klank: kl });

    // Melodie
    const melodie = deel.melodie ? leesMelodie(deel.melodie) : [];
    let s = 0;
    for (const m of melodie) { if (m.noot) noot('lead', s, m.noot, m.lengte, lead, lk); s += m.lengte; }
    if (deel.melodie && s !== lengte) console.warn(`${lied.naam} ${naam}: melodie is ${s} stappen, maten zijn ${lengte}`);

    // Tweede stem
    const stijl = deel.tweede || 'stil';
    if (stijl === 'echo') {
      // Zachte echo van de melodie, drie stappen later.
      let t = 0;
      for (const m of melodie) { if (m.noot && t + 3 < lengte) noot('tweede', t + 3, m.noot, Math.min(m.lengte, lengte - t - 3), tw, tk); t += m.lengte; }
    } else if (stijl === 'arp' || stijl === 'arpLangzaam' || stijl === 'arpSnel') {
      const elk = { arp: 2, arpLangzaam: 4, arpSnel: 1 }[stijl];
      deel.akkoorden.forEach((a, maat) => {
        const t = akkoord(a).slice(0, 3).map((x) => x + 24);
        const reeks = [t[0], t[1], t[2], t[1]];
        for (let k = 0; k < M; k += elk) toon('tweede', maat * M + k, reeks[(k / elk) % 4], elk, tw, tk, stijl === 'arpSnel' ? 0.8 : 1);
      });
    } else if (stijl === 'akkoord' || stijl === 'tsjak') {
      // Korte akkoordtikken tussen de tellen (markt, ska, polka): om en om terts en kwint.
      const plekken = M === 12 ? [4, 8] : (stijl === 'tsjak' ? [4, 12] : [2, 6, 10, 14]);
      deel.akkoorden.forEach((a, maat) => {
        const t = akkoord(a).map((x) => x + 24);
        plekken.forEach((k, j) => toon('tweede', maat * M + k, t[1 + (j % 2)], 1, tw, tk, 1.5));
      });
    } else if (stijl !== 'stil') {
      // Eigen tegenmelodie als tekst.
      let t = 0;
      for (const m of leesMelodie(stijl)) { if (m.noot) noot('tweede', t, m.noot, m.lengte, tw, tk, { keer: 1.6 }); t += m.lengte; }
    }

    // Bas
    const basStijl = BAS[deel.bas] || BAS.springerig;
    const bk = deel.basKlank || klank.bas;
    deel.akkoorden.forEach((a, maat) => {
      const tonen = akkoord(a), g = tonen[0] - 12, kw = tonen[2] - 12;
      for (const [k, m, d] of basStijl(g, kw, M)) if (k < M) toon('bas', maat * M + k, m, d, mix.bas, bk);
    });

    // Drums
    const drums = DRUMS[deel.drums] || DRUMS.geen;
    for (let maat = 0; maat < deel.akkoorden.length; maat++) {
      for (const [k, soort, v] of drums(maat === deel.akkoorden.length - 1)) {
        if (k < M) zet(begin + maat * M + k, { kanaal: 'ruis', soort, volume: (mix[soort] || 0.1) * v });
      }
    }
    begin += lengte;
  });

  return { stapTijd, stappen, lengte: begin, lusStap, deelBijStap, duurSeconden: begin * stapTijd,
    swing: M === 16 ? (lied.swing || 0) : 0 };
}
