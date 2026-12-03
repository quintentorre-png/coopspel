// Een klein keuzescherm midden in het level (Q 2-12): het mailprogramma in het kantoor van Westpoort en de vraag
// van de ceremoniemeester ("Ben je er klaar voor?"). Zolang het open is staat het spel stil, net als bij een gesprek.
//
//   kiesUit(scene, { titel, regels: [{ tekst, vet }], kopregel, onder, breed, hoog, lettergrootte }, (i) => ...)
//     omhoog / omlaag  kiezen
//     spring / slaan   kiezen = bevestigen (geeft i)
//     links            terug / sluiten (geeft -1), alleen als terugMag (alsTerug(api) mag dat afvangen: true = niet sluiten)
//   Telefoon: tik op een regel = die kiezen.
//   sluitKnop: true  een grote rode knop SLUITEN rechtsboven (Q 3-12: je kwam moeilijk weg van de computer).
//                    Tikken/klikken erop, of Escape, sluit het scherm meteen (geeft -1).
// Geeft een object terug met .sluit() en .zetRegels(regels) (om de lijst bij te werken zonder te sluiten).
const KLEUR = { rand: 0xe8eaec, achter: 0x1c1f24, balk: 0x3a4048, kies: 0x6a7480, tekst: '#e8eaec', zacht: '#9aa2aa' };

export function kiesUit(scene, o, klaar) {
  const s = scene;
  const B = o.breed || 300; const H = o.hoog || 168;
  const x0 = 200 - B / 2; const y0 = (o.y ?? 112) - H / 2;
  const groep = s.add.container(0, 0).setScrollFactor(0).setDepth(200);
  const regelH = o.regelHoogte || 12;
  const grootte = o.lettergrootte || '8px';
  let keuze = o.begin || 0;
  let regels = o.regels;
  let beelden = [];

  groep.add(s.add.rectangle(x0 - 3, y0 - 3, B + 6, H + 6, KLEUR.rand).setOrigin(0));
  groep.add(s.add.rectangle(x0, y0, B, H, KLEUR.achter).setOrigin(0));
  const kop = s.add.rectangle(x0, y0, B, 13, KLEUR.balk).setOrigin(0);
  groep.add(kop);
  const titel = s.add.text(x0 + 5, y0 + 2, o.titel || '', { fontFamily: 'monospace', fontSize: '8px', color: KLEUR.tekst });
  groep.add(titel);
  const kopregel = s.add.text(x0 + 5, y0 + 17, o.kopregel || '', { fontFamily: 'monospace', fontSize: grootte, color: KLEUR.zacht, wordWrap: { width: B - 10 } });
  groep.add(kopregel);
  const onder = s.add.text(x0 + B - 5, y0 + H - 3, o.onder || '', { fontFamily: 'monospace', fontSize: '7px', color: KLEUR.zacht }).setOrigin(1, 1);
  groep.add(onder);
  // De sluitknop: groot, rood, met een kruis, op de rand van het scherm (ook goed te raken met een duim).
  let knop = null;
  if (o.sluitKnop) {
    // Rechtsonder in het scherm, wit met zwart (de wereld is zwart-wit, dus rood zou grijs worden).
    const kb = 66; const kh = 18; const kx = x0 + B - kb - 4; const ky = y0 + H - kh - 4;
    knop = { x: kx - 6, y: ky - 8, b: kb + 12, h: kh + 16 };   // tikvlak iets groter dan de knop
    const vlak = s.add.rectangle(kx, ky, kb, kh, 0xffffff).setOrigin(0).setStrokeStyle(2, 0x000000);
    const kt = s.add.text(kx + kb / 2, ky + kh / 2, 'X  SLUITEN', { fontFamily: 'monospace', fontSize: '10px', color: '#000000', fontStyle: 'bold' }).setOrigin(0.5);
    groep.add(vlak); groep.add(kt);
    onder.setOrigin(0, 1).setX(x0 + 6);   // de uitleg dan linksonder
  }
  const balk = s.add.rectangle(x0 + 3, 0, B - 6, regelH, KLEUR.kies).setOrigin(0);
  groep.add(balk);
  const startY = () => y0 + 17 + (kopregel.text ? kopregel.height + 4 : 0);

  const teken = () => {
    beelden.forEach((b) => b.destroy());
    beelden = regels.map((r, i) => {
      const t = s.add.text(x0 + 7, startY() + i * regelH + 2, r.tekst, {
        fontFamily: 'monospace', fontSize: grootte, color: r.zacht ? KLEUR.zacht : KLEUR.tekst, fontStyle: r.vet ? 'bold' : 'normal',
      });
      groep.add(t);
      return t;
    });
    balk.setY(startY() + keuze * regelH).setVisible(regels.length > 0);
  };
  teken();

  // Het spel stilzetten zoals bij een gesprek (LevelScene doet dan niks met de knoppen).
  s.inGesprek = true; s.filmBezig = true;
  s.physics.pause();
  if (s.held) s.held.setVelocity(0, 0);
  const b = s.besturing;
  let wacht = 0.15;   // de druk waarmee je het opende telt niet mee
  let dicht = false;

  const sluit = (uitkomst) => {
    if (dicht) return;
    dicht = true;
    s.events.off('postupdate', stap);
    if (esc) esc.off('down', escNu);
    groep.destroy();
    s.inGesprek = false; s.filmBezig = false;
    s.gesprekPauze = 600;
    s.physics.resume();
    if (klaar && uitkomst !== undefined) klaar(uitkomst);
  };
  const kies = (i) => { if (o.alsGekozen) o.alsGekozen(i, api); else sluit(i); };
  const stap = (tijd, deltaMs) => {
    if (dicht) return;
    if (wacht > 0) { wacht -= deltaMs / 1000; return; }
    if (b.net('omlaag') && keuze < regels.length - 1) { keuze++; teken(); }
    else if (b.net('omhoog') && keuze > 0) { keuze--; teken(); }
    else if (b.net('spring') || b.net('sla') || (o.rechtsKiest && b.net('rechts'))) kies(keuze);
    else if (o.terugMag && b.net('links')) { if (!(o.alsTerug && o.alsTerug(api))) sluit(-1); }
  };
  s.events.on('postupdate', stap);
  // Escape sluit altijd (als er een sluitknop is).
  const esc = o.sluitKnop && s.input.keyboard ? s.input.keyboard.addKey('ESC') : null;
  const escNu = () => { if (!dicht) sluit(-1); };
  if (esc) esc.on('down', escNu);
  // Telefoon: tik op een regel.
  const tik = (p) => {
    if (dicht || wacht > 0) return;
    if (knop && p.x > knop.x && p.x < knop.x + knop.b && p.y > knop.y && p.y < knop.y + knop.h) { sluit(-1); return; }
    const i = Math.floor((p.y - startY()) / regelH);
    if (p.x > x0 && p.x < x0 + B && i >= 0 && i < regels.length) { keuze = i; teken(); kies(i); }
  };
  s.input.on('pointerdown', tik);
  groep.once('destroy', () => s.input.off('pointerdown', tik));

  const api = {
    sluit,
    zetRegels(nieuw, opties = {}) {
      regels = nieuw; keuze = Math.min(opties.keuze ?? keuze, Math.max(0, regels.length - 1));
      if (opties.titel !== undefined) titel.setText(opties.titel);
      if (opties.kopregel !== undefined) kopregel.setText(opties.kopregel);
      if (opties.onder !== undefined) onder.setText(opties.onder);
      wacht = 0.12;
      teken();
    },
  };
  return api;
}
