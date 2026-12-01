// Ruigoord (Q 1-12): het kunstenaars- en hippiedorp. Hier komt de kleur terug. Warm, losjes en hoopvol:
// een fluitje en getokkelde akkoorden in G mixolydisch, huppelend. In deel B het hoofdthema van
// Nieuw-West, maar nu in G groot en vrolijk: er is een andere manier. 104 bpm.
export const ruigoord = {
  naam: 'Ruigoord (de kleur komt terug)',
  tempo: 104,
  swing: 0.25,
  klank: { lead: 'fluit', tweede: 'tokkel', bas: 'pluk' },
  mix: { lead: { volume: 0.16, filter: 2000 }, tweede: { volume: 0.055, filter: 1800 } },
  delen: {
    intro: {
      akkoorden: ['G', 'F'],
      tweede: 'arp', bas: 'heel', drums: 'geen',
    },
    A: {
      akkoorden: ['G', 'G', 'F', 'F', 'G', 'Dm', 'C', 'G'],
      melodie: `
        G4:4 B4:4 D5:6 C5:2 | B4:4 A4:4 G4:8 | F4:4 A4:4 C5:6 B4:2 | A4:12 r:4 |
        G4:4 B4:4 D5:4 E5:4 | F5:6 E5:2 D5:8 | C5:4 B4:4 A4:4 F4:4 | G4:16`,
      tweede: 'arp', bas: 'springerig', drums: 'licht',
    },
    B: {   // het hoofdthema, nu hoopvol
      akkoorden: ['G', 'Em', 'F', 'F', 'C', 'G', 'C', 'G'],
      melodie: `
        G4:2 G4:2 B4:2 D5:2 C5:4 B4:2 C5:2 | D5:6 B4:2 G4:4 B4:4 |
        F4:2 F4:2 A4:2 C5:2 D5:4 C5:2 B4:2 | A4:8 F4:4 A4:4 |
        G4:2 G4:2 B4:2 D5:2 E5:4 D5:2 C5:2 | D5:6 B4:2 G4:4 B4:4 |
        C5:4 E5:4 D5:4 C5:4 | B4:8 G4:8`,
      tweede: 'akkoord', bas: 'stap', drums: 'licht',
    },
  },
  volgorde: ['intro', 'A', 'B', 'A2'],
  lus: 1,
};
// A2: met handgeklap erbij.
ruigoord.delen.A2 = { ...ruigoord.delen.A, drums: 'polka' };
