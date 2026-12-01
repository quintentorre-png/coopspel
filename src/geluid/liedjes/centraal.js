// Eindwereld Centraal: gespannen maar melodieus. C mineur; de melodie is het hoofdthema in mineur.
export const centraal = {
  naam: 'Centraal',
  tempo: 140,
  delen: {
    intro: {
      akkoorden: ['Cm', 'Cm'],
      tweede: 'arp', bas: 'drijf', drums: 'intro',
    },
    A: {
      akkoorden: ['Cm', 'Ab', 'Eb', 'G', 'Cm', 'Ab', 'Fm', 'G'],
      melodie: `
        C5:4 Eb5:2 G5:2 F5:4 Eb5:2 F5:2 | G5:6 Eb5:2 C5:4 Eb5:4 |
        Bb4:4 Eb5:2 G5:2 Bb5:4 Ab5:2 G5:2 | F5:10 r:2 D5:2 Eb5:2 |
        C5:4 Eb5:2 G5:2 C6:4 Bb5:2 G5:2 | Ab5:6 G5:2 F5:4 Eb5:4 |
        C5:4 F5:4 Ab5:4 G5:4 | G5:8 B4:4 D5:4`,
      tweede: 'echo', bas: 'drijf', drums: 'vol',
    },
    B: {
      akkoorden: ['Ab', 'Bb', 'Eb', 'Cm', 'Ab', 'Bb', 'G', 'G'],
      melodie: `
        C5:8 Eb5:4 Ab5:4 | D5:8 F5:4 Bb5:4 | G5:6 Bb5:2 G5:4 Eb5:4 | C6:12 r:4 |
        Ab5:4 G5:4 F5:4 Eb5:4 | F5:4 G5:4 Ab5:4 Bb5:4 | B5:8 G5:4 D5:4 | G5:8 F5:4 D5:4`,
      lead: { volume: 0.13 },
      tweede: 'arp', bas: 'drijf', drums: 'vol',
    },
    C: {   // klimmend, de spanning loopt op
      akkoorden: ['Fm', 'Cm', 'Ab', 'G', 'Fm', 'Cm', 'D', 'G'],
      melodie: `
        F5:4 Ab5:4 C6:4 Ab5:4 | G5:8 Eb5:4 C5:4 | Ab5:6 G5:2 F5:4 Eb5:4 | D5:12 r:4 |
        F5:4 Ab5:4 C6:4 Eb6:4 | D6:8 C6:4 G5:4 | F#5:4 A5:4 C6:4 A5:4 | G5:8 D5:4 B4:4`,
      lead: { volume: 0.13 },
      tweede: 'echo', bas: 'drijf', drums: 'vol',
    },
  },
  volgorde: ['intro', 'A', 'B', 'A2', 'C', 'A'],
  lus: 1,
};
// A2: dezelfde melodie, ander jasje (andere tweede stem en drums), zodat de lus niet gaat vervelen.
centraal.delen.A2 = { ...centraal.delen.A, tweede: 'arp', drums: 'licht' };
