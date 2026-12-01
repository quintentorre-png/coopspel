// Nieuw-West: hoofdthema van het spel (proef 1, Q 1-12). A mineur, 144 tellen per minuut.
// Opbouw: intro, A, A2, B (rustiger), A, C (heldhaftig, hoog), A2, dan terug naar A.
// De lus duurt 48 maten, ongeveer 80 seconden.
// Melodie: noot:lengte in zestienden (4 = een tel, 16 = een maat), r = rust.

export const nieuwwest = {
  naam: 'Nieuw-West',
  tempo: 144,
  delen: {
    intro: {
      akkoorden: ['Am', 'Am'],
      melodie: 'r:16  r:8 E5:2 D5:2 C5:2 B4:2',
      tweede: 'arp', bas: 'drijf', drums: 'intro',
    },
    A: {
      akkoorden: ['Am', 'F', 'C', 'G', 'Am', 'F', 'G', 'E'],
      melodie: `
        A4:4 C5:2 E5:2 D5:4 C5:2 D5:2
        E5:6 C5:2 A4:4 C5:4
        G4:4 C5:2 E5:2 G5:4 F5:2 E5:2
        D5:10 r:2 B4:2 C5:2
        A4:4 C5:2 E5:2 A5:4 G5:2 E5:2
        F5:6 E5:2 D5:4 C5:4
        B4:4 D5:4 G5:4 F5:4
        E5:8 G#4:4 B4:4`,
      tweede: 'echo', bas: 'springerig', drums: 'vol',
    },
    A2: {
      akkoorden: ['Am', 'F', 'C', 'G', 'Am', 'F', 'G', 'Am'],
      melodie: `
        A4:4 C5:2 E5:2 D5:4 C5:2 D5:2
        E5:6 C5:2 A4:4 C5:4
        G4:4 C5:2 E5:2 G5:4 F5:2 E5:2
        D5:10 r:2 B4:2 C5:2
        A4:4 C5:2 E5:2 A5:4 G5:2 E5:2
        F5:6 E5:2 D5:4 C5:4
        B4:4 D5:4 G5:2 F5:2 E5:2 D5:2
        C5:4 B4:2 A4:10`,
      tweede: 'echo', bas: 'springerig', drums: 'vol',
    },
    B: {
      akkoorden: ['F', 'G', 'C', 'Am', 'F', 'G', 'E', 'E'],
      melodie: `
        C5:8 A4:4 C5:4
        D5:8 B4:4 D5:4
        E5:6 G5:2 E5:4 C5:4
        E5:12 C5:2 E5:2
        F5:8 E5:4 D5:4
        D5:4 E5:4 F5:4 G5:4
        G#5:8 E5:4 B4:4
        E5:8 D5:4 B4:4`,
      tweede: 'arpLangzaam', bas: 'stap', drums: 'licht',
    },
    C: {
      akkoorden: ['C', 'G', 'Am', 'F', 'C', 'G', 'F', 'G'],
      melodie: `
        E5:2 G5:2 C6:4 B5:2 C6:2 G5:4
        D6:4 B5:4 G5:4 D5:4
        C6:4 B5:2 A5:2 E5:4 A5:4
        A5:6 G5:2 F5:4 C5:4
        E5:2 G5:2 C6:4 B5:2 C6:2 E6:4
        D6:6 C6:2 B5:4 G5:4
        A5:4 G5:4 F5:4 A5:4
        G5:8 F5:2 E5:2 D5:2 B4:2`,
      lead: { volume: 0.13 },   // hoog: iets zachter
      tweede: 'echo', bas: 'drijf', drums: 'vol',
    },
  },
  volgorde: ['intro', 'A', 'A2', 'B', 'A', 'C', 'A2'],
  lus: 1,   // na het einde terug naar volgorde[1] (A), de intro speelt maar één keer
};
