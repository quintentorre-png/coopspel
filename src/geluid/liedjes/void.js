// De void (Q 1-12): Status Quo trekt je de grond in. Donker, traag en leeg: het hoofdthema van Nieuw-West
// in stukjes, laag en in mineur, met gaten erin. In deel B schudt alles: dreigende trommels en een
// zakkende lijn. A klein, 60 bpm, geen hoge tonen.
export const voidNummer = {
  naam: 'De void (Status Quo trekt je de grond in)',
  tempo: 60,
  klank: { lead: 'zacht', tweede: 'zacht', bas: 'zwaar' },
  mix: { lead: { volume: 0.15, filter: 1000 }, tweede: { volume: 0.05, filter: 900 } },
  delen: {
    intro: {
      akkoorden: ['Am'],
      tweede: 'stil', bas: 'heel', drums: 'geen',
    },
    A: {
      akkoorden: ['Am', 'Am', 'Dm', 'Cm', 'Cm', 'Am', 'D', 'D'],
      melodie: `
        A3:8 C4:8 | E4:12 r:4 | D4:8 C4:4 D4:4 | Eb4:16 |
        r:16 | A3:4 C4:4 E4:4 G4:4 | F#4:16 | r:16`,
      tweede: 'arpLangzaam', bas: 'heel', drums: 'geen',
    },
    B: {   // het scherm schudt
      akkoorden: ['Am', 'Cm', 'Dm', 'A'],
      melodie: `E4:16 | Eb4:16 | D4:16 | C#4:16`,
      tweede: 'stil', bas: 'pedaal', drums: 'dreig',
    },
  },
  volgorde: ['intro', 'A', 'B', 'A2'],
  lus: 1,
};
voidNummer.delen.A2 = { ...voidNummer.delen.A, tweede: 'stil' };
