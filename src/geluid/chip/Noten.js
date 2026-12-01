// Zet een nummer (zie liedjes/) om in noten per stap. Eén stap = een zestiende noot.
// Melodie schrijf je als tekst: 'A4:4 C5:2 E5:2 r:4' (noot:lengte in zestienden, r = rust).
// Akkoorden per maat: 'Am', 'F', 'G', 'E', 'C7' ... Bas, tweede stem en drums
// komen uit de akkoorden en een gekozen stijl, zodat je ze niet noot voor noot hoeft te schrijven.

const NAMEN = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };

export function midi(noot) {
  const m = /^([A-G][#b]?)(-?\d)$/.exec(noot);
  if (!m) throw new Error('Onbekende noot: ' + noot);
  return 12 * (Number(m[2]) + 1) + NAMEN[m[1]];
}
const freq = (m) => 440 * Math.pow(2, (m - 69) / 12);

// Akkoord -> tonen (midi, rond octaaf 3 voor de bas).
function akkoord(naam) {
  const m = /^([A-G][#b]?)(m?)(7?)$/.exec(naam);
  if (!m) throw new Error('Onbekend akkoord: ' + naam);
  const grond = NAMEN[m[1]] + 48; // octaaf 3
  const tonen = [grond, grond + (m[2] ? 3 : 4), grond + 7];
  if (m[3]) tonen.push(grond + (m[2] ? 10 : 10));
  return tonen;
}

function leesMelodie(tekst) {
  const uit = [];
  for (const stuk of tekst.trim().split(/\s+/)) {
    const [n, l] = stuk.split(':');
    uit.push({ noot: n === 'r' ? null : n, lengte: Number(l || 1) });
  }
  return uit;
}

const STANDAARD = {
  // Q 1-12: melodie was snerpend. Nu een zachte golf met filter, iets zachter dan de rest.
  lead:  { duty: 'zacht', volume: 0.15, filter: 2600, zacht: true },
  tweede:{ duty: 'zacht', volume: 0.055, filter: 1800, zacht: true },
  bas:   { volume: 0.26 },
  kick: 0.38, snare: 0.12, hihat: 0.035,
};

export function maakNummer(lied) {
  const stapTijd = 60 / lied.tempo / 4;
  const stappen = [];
  const deelBijStap = {};
  const mix = { ...STANDAARD, ...(lied.mix || {}) };
  const zet = (stap, e) => { (stappen[stap] ||= []).push(e); };
  let begin = 0, lusStap = 0;

  lied.volgorde.forEach((naam, i) => {
    const deel = lied.delen[naam];
    if (!deel) throw new Error('Onbekend deel: ' + naam);
    if (i === lied.lus) lusStap = begin;
    deelBijStap[begin] = naam;
    const lengte = deel.akkoorden.length * 16;

    // Melodie
    const melodie = deel.melodie ? leesMelodie(deel.melodie) : [];
    let s = 0;
    const lead = { ...mix.lead, ...(deel.lead || {}) };
    for (const m of melodie) {
      if (m.noot) zet(begin + s, { kanaal: 'lead', freq: freq(midi(m.noot)), duur: m.lengte, duty: lead.duty, volume: lead.volume, filter: lead.filter, zacht: lead.zacht, vibrato: m.lengte >= 6 });
      s += m.lengte;
    }
    if (deel.melodie && s !== lengte) console.warn(`Deel ${naam}: melodie is ${s} stappen, maten zijn ${lengte}`);

    // Tweede stem
    const tw = { ...mix.tweede, ...(deel.tweedeMix || {}) };
    if (deel.tweede === 'echo') {
      // Zachte echo van de melodie, drie zestienden later (klinkt ruimtelijk, niet druk).
      let t = 0;
      for (const m of melodie) {
        if (m.noot && t + 3 < lengte) zet(begin + t + 3, { kanaal: 'tweede', freq: freq(midi(m.noot)), duur: Math.min(m.lengte, lengte - t - 3), duty: tw.duty, volume: tw.volume, filter: tw.filter, zacht: tw.zacht });
        t += m.lengte;
      }
    } else if (deel.tweede === 'arp' || deel.tweede === 'arpLangzaam') {
      const elk = deel.tweede === 'arp' ? 2 : 4;
      deel.akkoorden.forEach((a, maat) => {
        const t = akkoord(a).slice(0, 3).map((x) => x + 12);
        const reeks = [t[0], t[1], t[2], t[1] ];
        for (let k = 0; k < 16; k += elk) zet(begin + maat * 16 + k, { kanaal: 'tweede', freq: freq(reeks[(k / elk) % 4] + 12), duur: elk, duty: tw.duty, volume: tw.volume, filter: tw.filter, zacht: tw.zacht });
      });
    } else if (deel.tweede && deel.tweede !== 'stil') {
      let t = 0;
      for (const m of leesMelodie(deel.tweede)) {
        if (m.noot) zet(begin + t, { kanaal: 'tweede', freq: freq(midi(m.noot)), duur: m.lengte, duty: tw.duty, volume: tw.volume * 1.6, filter: tw.filter, zacht: tw.zacht, vibrato: m.lengte >= 6 });
        t += m.lengte;
      }
    }

    // Bas (driehoek)
    const basVol = mix.bas.volume;
    deel.akkoorden.forEach((a, maat) => {
      const g = akkoord(a)[0] - 12, kwint = akkoord(a)[2] - 12, o = begin + maat * 16;
      const b = (k, m, d) => zet(o + k, { kanaal: 'bas', freq: freq(m), duur: d, volume: basVol });
      switch (deel.bas) {
        case 'drijf': for (let k = 0; k < 16; k += 2) b(k, k % 4 === 0 ? g : g + 12, 2); break;           // achtsten, octaaf op en neer
        case 'stap':  [0, 4, 8, 12].forEach((k, j) => b(k, [g, kwint, g + 12, kwint][j], 4)); break;   // kwarten, wandelend
        case 'heel':  b(0, g, 16); break;
        case 'stil':  break;
        default:      [0, 6, 8, 14].forEach((k) => b(k, k === 14 ? kwint : g, k === 6 || k === 14 ? 2 : 6)); // springerig
      }
    });

    // Drums
    for (let maat = 0; maat < deel.akkoorden.length; maat++) {
      const o = begin + maat * 16;
      const d = (k, soort, v) => zet(o + k, { kanaal: 'ruis', soort, volume: v });
      const laatste = maat === deel.akkoorden.length - 1;
      switch (deel.drums) {
        case 'vol':
          [0, 6, 8].forEach((k) => d(k, 'kick', mix.kick));
          [4, 12].forEach((k) => d(k, 'snare', mix.snare));
          for (let k = 0; k < 16; k += 2) d(k, 'hihat', mix.hihat * (k % 4 === 2 ? 1 : 0.6));
          if (laatste && deel.roffel !== false) [13, 14, 15].forEach((k) => d(k, 'snare', mix.snare * 0.8));
          break;
        case 'licht':
          d(0, 'kick', mix.kick * 0.8); d(8, 'kick', mix.kick * 0.6); d(12, 'snare', mix.snare * 0.7);
          for (let k = 2; k < 16; k += 4) d(k, 'hihat', mix.hihat * 0.8);
          break;
        case 'intro':
          d(0, 'kick', mix.kick);
          if (laatste) [8, 10, 12, 13, 14, 15].forEach((k) => d(k, 'snare', mix.snare * (0.5 + k / 30)));
          else d(8, 'kick', mix.kick * 0.7);
          break;
        default: break;
      }
    }
    begin += lengte;
  });

  return { stapTijd, stappen, lengte: begin, lusStap, deelBijStap, duurSeconden: begin * stapTijd };
}
