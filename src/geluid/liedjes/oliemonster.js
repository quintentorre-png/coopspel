// Baas: het Olie-Monster (Zuidoost): zwaar, traag en kleverig: een dreunende bas en lage koperstoten. C mineur.
// Gecomponeerd voor Coop Fighter (spoor Geluid, Q 1-12: elk deel eigen muziek).
export const oliemonster = {
  naam: "Baas: het Olie-Monster (Zuidoost)",
  tempo: 96,
  klank: {'lead': 'koper', 'tweede': 'zacht', 'bas': 'zwaar'},
  mix: {'lead': {'volume': 0.16, 'filter': null}, 'bas': {'volume': 0.32}},
  delen: {
    intro: {
      akkoorden: ['Cm', 'G'],
      tweede: 'stil', bas: 'pedaal', drums: 'dreig',
    },
    A: {
      akkoorden: ['Cm', 'Cm', 'Ab', 'G', 'Cm', 'Cm', 'Ab', 'G'],
      melodie: `
        C5:6 Eb5:2 D5:4 C5:4 | G4:8 r:4 G4:4 | Ab4:6 C5:2 Eb5:4 D5:4 | D5:8 B4:8 |
        C5:6 Eb5:2 G5:4 F#5:4 | G5:8 Eb5:8 | F5:4 Eb5:4 D5:4 C5:4 | B4:8 D5:8`,
      tweede: 'stil', bas: 'pedaal', drums: 'dreig',
    },
    B: {
      akkoorden: ['Fm', 'Fm', 'Cm', 'Cm', 'Ab', 'Bb', 'G', 'G'],
      melodie: `
        F5:6 Ab5:2 C6:8 | Bb5:4 Ab5:4 F5:8 | Eb5:6 G5:2 C6:8 | Bb5:4 G5:4 Eb5:8 |
        C5:4 Eb5:4 Ab5:8 | D5:4 F5:4 Bb5:8 | B5:8 G5:8 | D5:4 F5:4 Ab5:4 B5:4`,
      tweede: 'arpLangzaam', bas: 'pedaal', drums: 'industrie',
    },
  },
  volgorde: ['intro', 'A', 'B', 'A2'],
  lus: 1,
};
// A2: dezelfde melodie in een ander jasje, zodat de lus niet gaat vervelen.
oliemonster.delen.A2 = { ...oliemonster.delen.A, tweede: 'echo', drums: 'industrie' };
