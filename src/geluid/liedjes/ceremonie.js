// De ceremonie in Ruigoord (Q 1-12): het wave-gevecht in de kerk. Eerst rituele trommels en een
// spannende lijn in Fis klein, dan steeds harder, en in deel B het hoofdthema in A groot:
// radicale hoop. Laag koper, drijvende bas. 148 bpm.
export const ceremonie = {
  naam: 'De ceremonie (radicale hoop)',
  tempo: 148,
  klank: { lead: 'koper', tweede: 'zacht', bas: 'zwaar' },
  mix: { lead: { volume: 0.16, filter: 1600 }, tweede: { volume: 0.05, filter: 1300 }, hihat: 0.025 },
  delen: {
    intro: {   // rituele trommels
      akkoorden: ['F#m', 'F#m'],
      tweede: 'stil', bas: 'pedaal', drums: 'dreig',
    },
    A: {
      akkoorden: ['F#m', 'F#m', 'D', 'D', 'E', 'E', 'D', 'C#'],
      melodie: `
        F#4:4 F#4:2 A4:2 C#5:4 B4:4 | A4:4 G#4:4 F#4:8 | F#4:4 F#4:2 A4:2 D5:4 C#5:4 | B4:16 |
        E4:4 E4:2 G#4:2 B4:4 A4:4 | G#4:4 F#4:4 E4:8 | D4:4 F#4:4 A4:4 B4:4 | C#5:16`,
      tweede: 'akkoord', bas: 'drijf', drums: 'dreig',
    },
    B: {   // radicale hoop: het hoofdthema in A groot
      akkoorden: ['A', 'F#m', 'A', 'E', 'D', 'A', 'D', 'A'],
      melodie: `
        A4:2 A4:2 C#5:2 E5:2 D5:4 C#5:2 D5:2 | E5:6 C#5:2 A4:4 C#5:4 |
        E4:2 E4:2 A4:2 C#5:2 E5:4 D5:2 C#5:2 | B4:8 G#4:4 B4:4 |
        A4:2 A4:2 C#5:2 E5:2 F#5:4 E5:2 D5:2 | E5:6 C#5:2 A4:4 C#5:4 |
        D5:4 F#5:4 E5:4 D5:4 | C#5:8 A4:8`,
      tweede: 'arp', bas: 'drijf', drums: 'vol',
    },
  },
  volgorde: ['intro', 'A', 'A2', 'B'],
  lus: 1,
};
// A2: zelfde lijn, nu met jaagdrums: de waves worden zwaarder.
ceremonie.delen.A2 = { ...ceremonie.delen.A, tweede: 'arp', drums: 'jacht' };
