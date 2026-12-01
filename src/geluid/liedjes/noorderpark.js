// Noord 2: Noorderpark, Van der Pekbuurt en Mosveld (opnieuw, Q 1-12: de polka was te scherp).
// Nu een luie zondagmiddag in het park: een rustige shuffle in D groot, de melodie laag en rond
// met lange noten, een warm orgeltje als deken eronder. Geen schelle hoge tonen.
export const noorderpark = {
  naam: 'Noord 2: Noorderpark, Van der Pekbuurt en Mosveld',
  tempo: 100,
  swing: 0.22,
  klank: { lead: 'zacht', tweede: 'orgel', bas: 'pluk' },
  mix: { lead: { volume: 0.15, filter: 1700 }, tweede: { volume: 0.045, filter: 1100 } },
  delen: {
    intro: {
      akkoorden: ['D', 'Bm'],
      tweede: 'akkoord', bas: 'heel', drums: 'geen',
    },
    A: {
      akkoorden: ['D', 'Bm', 'G', 'A', 'D', 'Bm', 'Em', 'A'],
      melodie: `
        F#4:6 A4:2 D5:8 | B4:4 A4:4 F#4:8 | G4:4 B4:4 D5:6 B4:2 | A4:12 r:4 |
        F#4:6 A4:2 D5:6 E5:2 | F#5:4 D5:4 B4:8 | G4:4 B4:4 E5:4 D5:4 | C#5:12 r:4`,
      tweede: 'akkoord', bas: 'stap', drums: 'licht',
    },
    B: {
      akkoorden: ['G', 'A', 'F#m', 'Bm', 'G', 'A', 'D', 'D'],
      melodie: `
        B4:4 D5:4 G4:8 | C#5:4 E5:4 A4:8 | A4:4 C#5:4 F#5:6 E5:2 | D5:16 |
        B4:4 D5:4 G5:6 F#5:2 | E5:4 C#5:4 A4:8 | F#4:4 A4:4 D5:4 E5:4 | D5:12 r:4`,
      tweede: 'arpLangzaam', bas: 'stap', drums: 'licht',
    },
  },
  volgorde: ['intro', 'A', 'B', 'A2'],
  lus: 1,
};
// A2: zelfde melodie, de tweede stem kabbelt nu langzaam mee.
noorderpark.delen.A2 = { ...noorderpark.delen.A, tweede: 'arpLangzaam', drums: 'geen' };
