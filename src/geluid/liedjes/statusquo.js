// Status Quo verschijnt (Q 1-12): traag, grijs en dreigend. Het motief probeert steeds één stapje
// omhoog (B naar C) en valt altijd terug: er verandert niets. Eronder tikt een klok, als op een kantoor.
// B mineur, 76 bpm, laag orgel over een zware pedaalbas.
export const statusquo = {
  naam: 'Status Quo verschijnt',
  tempo: 76,
  klank: { lead: 'orgel', tweede: 'zacht', bas: 'zwaar' },
  mix: { lead: { volume: 0.16, filter: 1700 }, tweede: { volume: 0.06, filter: 1200 } },
  delen: {
    intro: {
      akkoorden: ['Bm'],
      tweede: 'stil', bas: 'pedaal', drums: 'klok',
    },
    A: {
      akkoorden: ['Bm', 'C', 'Bm', 'Bm', 'Gm', 'Gm', 'F#', 'Bm'],
      melodie: `
        B4:4 B4:4 B4:4 C5:4 | B4:16 | B4:4 B4:4 B4:4 C5:4 | B4:8 F#4:8 |
        D5:4 D5:4 D5:4 Eb5:4 | D5:16 | C5:4 B4:4 A#4:4 C5:4 | B4:16`,
      tweede: 'akkoord', bas: 'pedaal', drums: 'klok',
    },
    B: {
      akkoorden: ['Bm', 'C', 'Bm', 'Bm', 'Em', 'Em', 'F#', 'F#'],
      melodie: `
        F4:8 B4:8 | C5:16 | F4:8 B4:8 | B4:16 |
        G4:4 G4:4 G4:4 Ab4:4 | G4:16 | F#4:4 F#4:4 F#4:4 G4:4 | F#4:16`,
      tweede: 'arpLangzaam', bas: 'heel', drums: 'dreig',
    },
  },
  volgorde: ['intro', 'A', 'B', 'A2'],
  lus: 1,
};
// A2: zelfde motief, maar nu met de dreigende trommels eronder.
statusquo.delen.A2 = { ...statusquo.delen.A, tweede: 'arpLangzaam', drums: 'dreig' };
