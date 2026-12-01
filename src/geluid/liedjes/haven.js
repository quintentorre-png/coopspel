// Oost 3: Oostelijk Havengebied: een zeemanslied (6/8) met een fluitje, golvend ritme. D mineur.
// Gecomponeerd voor Coop Fighter (spoor Geluid, Q 1-12: elk deel eigen muziek).
export const haven = {
  naam: "Oost 3: Oostelijk Havengebied",
  tempo: 132,
  maat: 12,
  klank: {'lead': 'fluit', 'tweede': 'zacht'},
  mix: {'lead': {'volume': 0.2, 'filter': 3500}},
  delen: {
    intro: {
      akkoorden: ['Dm', 'Dm'],
      tweede: 'stil', bas: 'shanty', drums: 'shanty',
    },
    A: {
      akkoorden: ['Dm', 'C', 'Dm', 'A', 'Dm', 'C', 'Am', 'Dm'],
      melodie: `
        A4:4 D5:2 D5:4 E5:2 | E5:4 C5:2 G4:4 C5:2 | D5:4 F5:2 A5:4 F5:2 | E5:6 C#5:6 |
        A4:4 D5:2 D5:4 E5:2 | F5:4 E5:2 C5:4 E5:2 | C5:4 B4:2 A4:4 C5:2 | D5:12`,
      tweede: 'stil', bas: 'shanty', drums: 'shanty',
    },
    B: {
      akkoorden: ['F', 'C', 'Dm', 'Am', 'Bb', 'F', 'A', 'A'],
      melodie: `
        F5:4 A5:2 C6:4 A5:2 | G5:4 E5:2 C5:6 | D5:4 F5:2 A5:4 D6:2 | C6:6 A5:6 |
        Bb5:4 A5:2 G5:4 F5:2 | A5:4 G5:2 F5:4 C5:2 | E5:4 F5:2 G5:4 A5:2 | C#5:6 E5:6`,
      tweede: 'echo', bas: 'shanty', drums: 'shanty',
    },
    C: {   // kalme zee: even in majeur
      akkoorden: ['Bb', 'F', 'C', 'F', 'Bb', 'F', 'Gm', 'A'],
      melodie: `
        D5:6 F5:6 | C5:6 A4:6 | C5:4 E5:2 G5:4 E5:2 | F5:12 |
        D5:4 F5:2 Bb5:4 F5:2 | A5:4 C6:2 A5:4 F5:2 | G5:4 Bb5:2 D5:4 G5:2 | E5:6 C#5:6`,
      tweede: 'arpLangzaam', bas: 'heel', drums: 'wals',
    },
  },
  volgorde: ['intro', 'A', 'B', 'A2', 'C', 'A'],
  lus: 1,
};
// A2: dezelfde melodie in een ander jasje, zodat de lus niet gaat vervelen.
haven.delen.A2 = { ...haven.delen.A, tweede: 'arpLangzaam' };
