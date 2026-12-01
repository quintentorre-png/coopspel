// Noord 4: wegrennen voor de Grondgrijper (Q 1-12: "veel intenser, je begint met wegrennen van een bulldozer").
// Snel en opgejaagd, maar laag en rond: stoer koper in het middenregister, een zware drijvende bas
// en jaagdrums. D klein, 172 bpm. Als de Grondgrijper vastzit bij de sloot, komt het NoordOogst-nummer terug.
export const grijperjacht = {
  naam: 'Noord 4: wegrennen voor de Grondgrijper',
  tempo: 172,
  klank: { lead: 'koper', tweede: 'zacht', bas: 'zwaar' },
  mix: { lead: { volume: 0.16, filter: 1500 }, tweede: { volume: 0.05, filter: 1200 }, hihat: 0.022 },
  delen: {
    intro: {   // de motor slaat aan
      akkoorden: ['Dm', 'Dm'],
      tweede: 'stil', bas: 'drijf', drums: 'intro',
    },
    A: {
      akkoorden: ['Dm', 'Dm', 'Bb', 'C', 'Dm', 'Dm', 'Bb', 'A'],
      melodie: `
        D4:2 D4:2 F4:2 D4:2 A4:4 G4:2 F4:2 | E4:2 F4:2 G4:2 A4:2 F4:4 D4:4 |
        D4:2 D4:2 F4:2 D4:2 Bb4:4 A4:2 G4:2 | C5:6 Bb4:2 A4:4 G4:4 |
        D4:2 D4:2 F4:2 D4:2 A4:4 G4:2 F4:2 | E4:2 F4:2 G4:2 A4:2 D5:4 C5:4 |
        Bb4:4 A4:4 G4:4 F4:4 | E4:8 C#4:4 E4:4`,
      tweede: 'akkoord', bas: 'drijf', drums: 'jacht',
    },
    B: {
      akkoorden: ['Gm', 'Gm', 'Dm', 'Dm', 'Bb', 'C', 'A', 'A'],
      melodie: `
        G4:8 Bb4:8 | D5:12 C5:4 | A4:8 F4:8 | D4:16 |
        Bb4:6 A4:2 G4:8 | C5:6 Bb4:2 A4:8 | A4:4 Bb4:4 C#5:4 E5:4 | A4:16`,
      tweede: 'arp', bas: 'drijf', drums: 'jacht',
    },
  },
  volgorde: ['intro', 'A', 'B', 'A2'],
  lus: 1,
};
// A2: zelfde melodie, nu met harde fabrieksdrums: hij komt dichterbij.
grijperjacht.delen.A2 = { ...grijperjacht.delen.A, drums: 'industrie' };
