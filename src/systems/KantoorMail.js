// Je computer in het kantoor van Westpoort (Q 2-12). Bij je bureau druk je omhoog: tien ongelezen mails, allemaal
// heel saai (koffieautomaat, urenregistratie, declaraties). Je moet ze allemaal openen (Q 2-12; was drie). De collega die uitlegt hoe het kantoorleven gaat, stuurt je
// terug naar je bureau als je dat nog niet gedaan hebt.
//
//   kantoorMail({ x, y, nodig, collega })
//     x, y     je bureau (tegels; y = de vloer waar je op staat)
//     nodig    zoveel mails moet je openen (10 = allemaal)
//     collega  tegel-x van de collega: voorbij haar (op dezelfde verdieping) mag je pas als je je mail hebt gedaan
import { kiesUit } from '../ui/Schermkeuze.js';
import { geluid } from '../geluid/Geluid.js';

const T = 16;

// Tien heel saaie mails (Q 2-12: geen gebrabbel meer, maar saaie business en administratie).
const MAILS = [
  { van: 'Facilitair', onderwerp: 'Koffieautomaat 3e verdieping',
    tekst: ['Beste collega\'s,', '', 'De koffieautomaat op de 3e verdieping is', 'morgen tussen 10:00 en 10:15 buiten gebruik', 'wegens periodiek onderhoud.', '', 'Met vriendelijke groet,', 'Team Facilitair'] },
  { van: 'HR', onderwerp: 'Herinnering: urenregistratie week 48',
    tekst: ['Beste medewerker,', '', 'Uit onze gegevens blijkt dat je uren voor', 'week 48 nog niet volledig zijn ingevuld.', 'Graag vóór vrijdag 12:00 aanvullen in het', 'systeem, onder kostenplaats 4410-B.', '', 'Met vriendelijke groet,', 'HR'] },
  { van: 'Planning', onderwerp: 'RE: RE: FW: Overleg verplaatst',
    tekst: ['Hoi allemaal,', '', 'Het overleg over het overleg van dinsdag', 'is verplaatst naar woensdag, zelfde tijd.', 'De agenda volgt na het vooroverleg.', '', 'Groet,', 'Planning'] },
  { van: 'Financiën', onderwerp: 'Declaraties Q4',
    tekst: ['Beste collega\'s,', '', 'Declaraties voor Q4 graag uiterlijk de 15e', 'indienen, inclusief bonnetje (pdf, max 2 MB).', 'Declaraties zonder grootboekcode worden', 'retour gestuurd.', '', 'Met vriendelijke groet,', 'Financiën'] },
  { van: 'IT-servicedesk', onderwerp: 'Uw wachtwoord verloopt over 3 dagen',
    tekst: ['Geachte gebruiker,', '', 'Uw wachtwoord verloopt over 3 dagen.', 'Het nieuwe wachtwoord moet minimaal 14 tekens', 'bevatten en mag niet lijken op uw vorige', '12 wachtwoorden.', '', 'IT-servicedesk'] },
  { van: 'Management', onderwerp: 'Kwartaalcijfers (bijlage)',
    tekst: ['Team,', '', 'In de bijlage de kwartaalcijfers. De omzet', 'is 0,3% hoger dan het vorige kwartaal en', '0,2% lager dan begroot. We blijven sturen', 'op de KPI\'s.', '', 'Bijlage: kwartaal_def_v7_DEF2.xlsx'] },
  { van: 'Facilitair', onderwerp: 'Gevonden voorwerp: blauwe paraplu',
    tekst: ['Beste collega\'s,', '', 'Bij de receptie ligt een blauwe paraplu.', 'Is hij van jou? Meld je bij de receptie.', 'Na vrijdag gaat hij naar het magazijn.', '', 'Team Facilitair'] },
  { van: 'Compliance', onderwerp: 'Verplichte e-learning: printerbeleid',
    tekst: ['Beste medewerker,', '', 'Je hebt de verplichte e-learning', '"Verantwoord printen (module 1 t/m 6)" nog', 'niet afgerond. Duur: ca. 45 minuten.', 'Na afloop volgt een toets van 30 vragen.', '', 'Compliance'] },
  { van: 'Planning', onderwerp: 'Uitnodiging: afstemming over afstemming',
    tekst: ['Je bent uitgenodigd voor:', '', 'Afstemming over afstemming (tweewekelijks)', 'Locatie: vergaderruimte De Polder', 'Duur: 60 minuten', 'Agenda: volgt', '', 'Accepteren / Weigeren / Misschien'] },
  { van: 'HR', onderwerp: 'Nieuw formulier verlofaanvraag',
    tekst: ['Beste collega\'s,', '', 'Per 1 januari gebruiken we formulier', 'VA-2b in plaats van VA-2a. Het oude', 'formulier blijft geldig tot 1 januari.', 'Het nieuwe formulier staat op het intranet.', '', 'Met vriendelijke groet,', 'HR'] },
].map((m) => ({ ...m, tekst: m.tekst.join('\n') }));

export const kantoorMail = ({ x = 5, y = 13, nodig = 10, collega = 9 } = {}) => (scene) => {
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
    const lijst = () => ({ titel: kopTekst(), kopregel: '', onder: '<- of Esc = sluiten' });
    kiesUit(s, {
      titel: kopTekst(), regels: lijstRegels(), onder: '<- of Esc = sluiten', breed: 330, hoog: 172, regelHoogte: 13, sluitKnop: true,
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
          onder: `<- terug   ${Math.min(gelezen.size, nodig)}/${nodig} gelezen`,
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
      s.omhoogBezet = bij;   // Q 13-12: bij je computer gaat omhoog naar je mail, niet naar een gesprek
      if (bij && s.besturing.net('omhoog')) { openPostvak(); return; }
      // De collega stuurt je terug zolang je je mail niet hebt gedaan (alleen op jullie verdieping).
      const grens = collega * T + T / 2 + 22;
      if (gelezen.size < nodig && h.x > grens && Math.abs(h.body.bottom - vloer) < 20) {
        h.setVelocity(0, 0);
        h.setPosition(grens - 34, h.y);
        const nog = nodig - gelezen.size;
        s.startGesprek([
          { spreker: 'Collega', tekst: gelezen.size === 0
            ? 'Ho, ho. Waar ga jij heen? Eerst je mail. Allemaal. Zo gaat dat hier.'
            : `Nog ${nog} ${nog === 1 ? 'mail' : 'mails'}. Daarna mag je koffie halen. Dat is normaal.` },
        ]);
      }
    },
  };
};
