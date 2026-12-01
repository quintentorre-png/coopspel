// Bazen (Handschoenen, Olie-Monster, Grote Grijpers, Mister Money): stevig en spannend, E mineur.
// Elke baas krijgt een eigen toonhoogte en tempo (zie lijst.js).
export const baas = {
  naam: 'Baasgevecht (Grote Grijpers)',
  tempo: 156,
  delen: {
    intro: {
      akkoorden: ['Em', 'B'],
      tweede: 'arp', bas: 'drijf', drums: 'intro',
    },
    A: {
      akkoorden: ['Em', 'C', 'D', 'B', 'Em', 'C', 'Am', 'B'],
      melodie: `
        E5:3 E5:3 G5:2 B5:4 A5:2 G5:2 | G5:6 E5:2 C5:4 E5:4 |
        F#5:3 F#5:3 A5:2 D6:4 C6:2 A5:2 | B5:8 F#5:4 D#5:4 |
        E5:3 E5:3 G5:2 B5:4 E6:4 | D6:4 C6:4 B5:4 G5:4 |
        A5:4 C6:4 E5:4 A5:4 | B5:8 D#5:4 F#5:4`,
      lead: { volume: 0.13 },
      tweede: 'echo', bas: 'drijf', drums: 'vol',
    },
    B: {
      akkoorden: ['C', 'D', 'Em', 'Em', 'C', 'D', 'B', 'B'],
      melodie: `
        E5:8 G5:4 C6:4 | D6:8 A5:4 F#5:4 | G5:4 F#5:2 E5:2 B4:4 E5:4 | E5:12 r:4 |
        C6:4 B5:4 A5:4 G5:4 | A5:4 B5:4 C6:4 D6:4 | D#6:8 B5:4 F#5:4 | B5:8 A5:4 F#5:4`,
      lead: { volume: 0.13 },
      tweede: 'arp', bas: 'drijf', drums: 'vol',
    },
  },
  volgorde: ['intro', 'A', 'B', 'A2'],
  lus: 1,
};
// A2: dezelfde melodie met een andere tweede stem, voor een langere lus.
baas.delen.A2 = { ...baas.delen.A, tweede: 'arp' };
