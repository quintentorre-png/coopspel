// Je computer in het kantoor van Westpoort (Q 2-12). Bij je bureau druk je omhoog: tien ongelezen mails, allemaal
// onleesbaar gebrabbel. Je moet er minstens drie openen. De collega die uitlegt hoe het kantoorleven gaat, stuurt je
// terug naar je bureau als je dat nog niet gedaan hebt.
//
//   kantoorMail({ x, y, nodig, collega })
//     x, y     je bureau (tegels; y = de vloer waar je op staat)
//     nodig    zoveel mails moet je openen (3)
//     collega  tegel-x van de collega: voorbij haar (op dezelfde verdieping) mag je pas als je je mail hebt gedaan
import { kiesUit } from '../ui/Schermkeuze.js';
import { geluid } from '../geluid/Geluid.js';

const T = 16;
const LETTERS = 'bdfgklmnprstvwz';
const KLINKERS = 'aeiouy';

// Gebrabbel: woorden die op woorden lijken, maar niks betekenen. Altijd hetzelfde (vaste zaadjes).
function brabbel(zaad, woorden) {
  let z = zaad * 9301 + 49297;
  const r = () => { z = (z * 9301 + 49297) % 233280; return z / 233280; };
  const uit = [];
  for (let w = 0; w < woorden; w++) {
    let woord = '';
    const lettergrepen = 1 + Math.floor(r() * 3);
    for (let l = 0; l < lettergrepen; l++) {
      woord += LETTERS[Math.floor(r() * LETTERS.length)] + KLINKERS[Math.floor(r() * KLINKERS.length)];
      if (r() < 0.4) woord += LETTERS[Math.floor(r() * LETTERS.length)];
    }
    uit.push(w === 0 ? woord[0].toUpperCase() + woord.slice(1) : woord);
  }
  return uit.join(' ');
}

const VAN = ['Mngmt', 'HR-tm', 'Plnng', 'Dr. Kwrtl', 'Fclts', 'Cmplnc', 'Sls-tm', 'IT-dsk', 'Bstr', 'Ctrlng'];
const KOP = ['RE: RE: FW: ', 'FW: ', 'RE: ', 'URGENT: ', '', 'RE: FW: ', 'Herinnering: ', '', 'RE: ', 'FW: FW: '];
const MAILS = VAN.map((van, i) => ({
  van,
  onderwerp: KOP[i] + brabbel(i + 3, 3),
  tekst: [brabbel(i + 20, 9), brabbel(i + 40, 8), brabbel(i + 60, 7), '', 'Mvg,', van].join('\n'),
}));

export const kantoorMail = ({ x = 5, y = 13, nodig = 3, collega = 9 } = {}) => (scene) => {
  const s = scene;
  const plekX = x * T + T / 2; const vloer = y * T;
  const gelezen = new Set();
  const pijl = s.add.image(plekX, vloer - 72, 'pijlOmhoog').setDepth(20).setVisible(false);
  s.tweens.add({ targets: pijl, y: pijl.y - 4, yoyo: true, repeat: -1, duration: 400 });
  // Een rood bolletje met het aantal ongelezen mails boven je bureau.
  const bol = s.add.circle(plekX + 14, vloer - 62, 5, 0xc03030).setDepth(19);
  const getal = s.add.text(plekX + 14, vloer - 62, '10', { fontFamily: 'monospace', fontSize: '6px', color: '#ffffff' }).setOrigin(0.5).setDepth(20);
  s.tweens.add({ targets: [bol, getal], scale: 1.15, yoyo: true, repeat: -1, duration: 600 });

  const lijstRegels = () => MAILS.map((m, i) => ({
    tekst: `${gelezen.has(i) ? '  ' : '* '}${m.van.padEnd(10)} ${m.onderwerp}`.slice(0, 50),
    vet: !gelezen.has(i), zacht: gelezen.has(i),
  }));
  const kopTekst = () => `Postvak IN   ${MAILS.length - gelezen.size} ongelezen`;

  const openPostvak = () => {
    geluid.effect('munt', { toon: 0.5, volume: 0.3 });
    let open = null;   // welke mail staat open (null = de lijst)
    const lijst = () => ({ titel: kopTekst(), kopregel: '', onder: '<- sluiten' });
    kiesUit(s, {
      titel: kopTekst(), regels: lijstRegels(), onder: '<- sluiten', breed: 330, hoog: 172, regelHoogte: 13,
      terugMag: true, rechtsKiest: true,
      alsTerug: (api) => {
        if (open === null) return false;
        api.zetRegels(lijstRegels(), { ...lijst(), keuze: open }); open = null; return true;
      },
      alsGekozen: (i, api) => {
        if (open !== null) {   // in een mail: terug naar de lijst
          api.zetRegels(lijstRegels(), { ...lijst(), keuze: open }); open = null; return;
        }
        open = i;
        if (!gelezen.has(i)) {
          gelezen.add(i);
          getal.setText(String(MAILS.length - gelezen.size));
          if (gelezen.size === nodig) geluid.effect('munt', { toon: 1.3, volume: 0.4 });
        }
        const m = MAILS[i];
        api.zetRegels([{ tekst: '[ terug ]' }], {
          titel: m.onderwerp.slice(0, 44),
          kopregel: `Van: ${m.van}\n\n${m.tekst}`,
          onder: `${Math.min(gelezen.size, nodig)}/${nodig} gelezen`,
          keuze: 0,
        });
      },
    }, () => {
      if (gelezen.size >= MAILS.length) { bol.setVisible(false); getal.setVisible(false); }
    });
  };

  return {
    gelezen,
    bijwerken() {
      const h = s.held;
      if (!h || s.inGesprek) return;
      const bij = Math.abs(h.x - plekX) < 14 && Math.abs(h.body.bottom - vloer) < 6 && h.opGrond;
      pijl.setVisible(bij);
      if (bij && s.besturing.net('omhoog')) { openPostvak(); return; }
      // De collega stuurt je terug zolang je je mail niet hebt gedaan (alleen op jullie verdieping).
      const grens = collega * T + T / 2 + 22;
      if (gelezen.size < nodig && h.x > grens && Math.abs(h.body.bottom - vloer) < 20) {
        h.setVelocity(0, 0);
        h.setPosition(grens - 34, h.y);
        const nog = nodig - gelezen.size;
        s.startGesprek([
          { spreker: 'Collega', tekst: gelezen.size === 0
            ? 'Ho, ho. Waar ga jij heen? Eerst je mail. Minstens drie. Zo gaat dat hier.'
            : `Nog ${nog} ${nog === 1 ? 'mail' : 'mails'}. Daarna mag je koffie halen. Dat is normaal.` },
        ]);
      }
    },
  };
};
