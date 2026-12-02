// Samen spelen (Q 1-12), stap 2: samen vechten.
// - Sla jij een vijand knock-out, dan gaat hij bij je vrienden ook knock-out (en andersom).
// - De baas van de kamer (wie er het eerst in zat) houdt bij waar de vijanden zijn. Staat een vijand
//   bij een vriend te ver weg van die plek, dan wordt hij er rustig naartoe geschoven.
// - Ga je knock-out terwijl er een vriend in hetzelfde deel is, dan blijf je liggen met "Knuffel mij!".
//   Je vriend loopt naar je toe en drukt omlaag (knuffel): je staat weer op met 3 hartjes.
//   Komt er na 20 seconden niemand, of ligt iedereen, dan gewoon het knock-out-scherm.
// - Met meer spelers is het moeilijker (Q 1-12, anders te makkelijk): vijanden kunnen meer hebben,
//   klappen van iedereen tellen samen op dezelfde vijand, en er komen extra vijanden bij.
import { kamer } from './Kamer.js';
import { SOORTEN } from '../objects/vijanden/soorten.js';

const VIJAND_MS = 250;      // de baas stuurt 4x per seconde waar de vijanden zijn
const TE_VER = 24;          // pas bijschuiven als een vijand verder dan dit afwijkt
const KNUFFEL_AFSTAND = 30;
const WACHT_MS = 20000;     // zo lang wachten op een knuffel
const OP_LEVENS = 3;
// Per extra speler: zoveel keer meer levens voor een vijand (2 spelers 1,6x, 3 spelers 2,2x).
const EXTRA_LEVENS = 0.6;

// Extra vijanden bij 2 of 3 spelers: bij 2 spelers één extra voor elke tweede vijand,
// bij 3 spelers ook voor de rest. Vriendelijke mensen, vaste dingen en bazen niet.
// Elke extra krijgt een vast nummer (1000 + plek in het level), zo heet hij bij iedereen hetzelfde.
// Komt er midden in een deel iemand bij, dan komen de extra's er ook dan bij.
function zetExtraNeer(scene, aantal, nieuw) {
  scene.lvl.vijandPlekken.forEach((p, i) => {
    const soort = SOORTEN[p.naam];
    if (!soort || soort.vriendelijk || soort.blokkeert || soort.draagbaar || soort.vast || soort.knuffel === 'blij') return;
    const nodig = aantal >= 3 || (aantal === 2 && i % 2 === 0);
    const nr = 1000 + i;
    if (!nodig || scene.vijanden.lijst.some((v) => v.samenNr === nr) || scene.samenExtraGehad.has(nr)) return;
    scene.samenExtraGehad.add(nr);
    const kant = i % 2 ? -1 : 1;
    const v = scene.vijanden.zetNeer(p.naam, p.x + kant * 22, p.y, p.extra);
    if (v) { v.samenNr = nr; nieuw(v); }
  });
}

export function koppelVechten(scene) {
  const lijst = scene.vijanden.lijst;
  scene.samenExtraGehad = new Set();
  // Hoeveel spelers zitten er nu in de kamer? (Hoogstens 3.)
  const telSpelers = () => Math.min(3, kamer.volgorde.length);
  const factor = (n) => 1 + EXTRA_LEVENS * (n - 1);

  // Een vijand klaarmaken voor samen spelen: meer levens, en klappen delen met de anderen.
  const maakKlaar = (v) => {
    if (v.samenKlaar) return;
    v.samenKlaar = true;
    v.samenBasis = v.levens;   // levens als je alleen speelt
    v.samenAf = 0;             // wat er al af is (door iedereen samen)
    v.levens = v.samenBasis * factor(aantal);
    const raak = v.raak.bind(v);
    v.raak = (...arg) => {
      const voor = v.levens;
      const uit = raak(...arg);
      const af = voor - v.levens;
      if (af > 0) {
        v.samenAf += af;
        if (!v.ko) kamer.stuur('raak', { id: kamer.ik.id, l: scene.levelNaam, n: v.samenNr, s: Math.round(af * 100) / 100 });
      }
      return uit;
    };
  };

  // Elke vijand krijgt een nummer: bij iedereen in dezelfde volgorde neergezet, dus dezelfde nummers.
  let aantal = telSpelers();
  lijst.forEach((v, i) => { if (v.samenNr === undefined) v.samenNr = i; });
  lijst.filter((v) => !v.soort.vriendelijk && !v.ko).forEach(maakKlaar);
  zetExtraNeer(scene, aantal, maakKlaar);

  // Meer (of minder) spelers: levens bijstellen, en extra vijanden erbij als er iemand bijkomt.
  const opAantal = () => {
    const n = telSpelers();
    if (n === aantal) return;
    aantal = n;
    lijst.forEach((v) => {
      if (!v.samenKlaar || !v.active || v.ko) return;
      v.levens = Math.max(0.5, v.samenBasis * factor(n) - v.samenAf);
    });
    zetExtraNeer(scene, n, maakKlaar);
  };
  const uitAantal = kamer.opWijziging(opAantal);
  const vijandMet = (nr) => lijst.find((v) => v.samenNr === nr);
  let vorigeVijandTijd = 0;
  const doel = new Map();    // nr -> { x, y } van de baas

  // 1. Knock-out delen.
  const opKO = (v) => {
    if (v.samenVanAnder || v.samenNr === undefined) return;
    kamer.stuur('ko', { id: kamer.ik.id, l: scene.levelNaam, n: v.samenNr });
  };
  scene.events.on('vijandKO', opKO);

  const opBericht = (soort, m) => {
    if (m.l && m.l !== scene.levelNaam) return;
    if (soort === 'ko') {
      const v = vijandMet(m.n);
      if (v && v.active && !v.ko) { v.samenVanAnder = true; v.sterf(); }
    } else if (soort === 'raak') {
      const v = vijandMet(m.n);
      if (!v || !v.active || v.ko) return;
      v.levens -= m.s;
      v.samenAf = (v.samenAf || 0) + m.s;
      v.setTintFill(0xffffff);
      scene.time.delayedCall(90, () => v.active && !v.ko && v.clearTint());
      if (v.levens < 0.01) { v.samenVanAnder = true; v.sterf(); }
    } else if (soort === 'v' && !kamer.ikBenBaas) {
      m.e.forEach(([nr, x, y]) => doel.set(nr, { x, y }));
    } else if (soort === 'op' && m.wie === kamer.ik.id) {
      opgeknuffeld(m.naam);
    }
  };
  const uit = kamer.opBericht(opBericht);

  // 2. Elk beeld: de baas stuurt de vijanden, de anderen schuiven bij. En: kan ik iemand opknuffelen?
  const elkBeeld = () => {
    const nu = performance.now();
    if (kamer.ikBenBaas) {
      if (kamer.spelers.size && nu - vorigeVijandTijd > VIJAND_MS) {
        vorigeVijandTijd = nu;
        const e = lijst.filter((v) => v.active && !v.ko && !v.soort.vriendelijk && v.samenNr !== undefined)
          .map((v) => [v.samenNr, Math.round(v.x), Math.round(v.y)]);
        if (e.length) kamer.stuur('v', { id: kamer.ik.id, l: scene.levelNaam, e });
      }
    } else {
      doel.forEach((d, nr) => {
        const v = vijandMet(nr);
        if (!v || !v.active || v.ko || v.soort.vriendelijk || !v.body || !v.body.enable) return;
        const dx = d.x - v.x; const dy = d.y - v.y;
        if (Math.abs(dx) > 120 || Math.abs(dy) > 120) { v.setPosition(d.x, d.y); return; }
        if (Math.abs(dx) > TE_VER) v.x += dx * 0.08;
        if (Math.abs(dy) > TE_VER) v.y += dy * 0.08;
      });
    }
    kijkKnuffel();
  };

  // Een vriend die knock-out ligt (zijn laatste berichtje zegt ko) en dichtbij is: omlaag = opknuffelen.
  const kijkKnuffel = () => {
    const held = scene.held;
    if (!held || scene.ko || !scene.besturing.net('omlaag')) return;
    kamer.spelers.forEach((s) => {
      const laatste = s.snaps[s.snaps.length - 1];
      if (!laatste || !laatste.ko || laatste.l !== scene.levelNaam) return;
      if (Math.abs(laatste.b[2] - held.x) > KNUFFEL_AFSTAND || Math.abs(laatste.b[3] - held.y) > 40) return;
      if (s.opgeknuffeldOp && performance.now() - s.opgeknuffeldOp < 2000) return;
      s.opgeknuffeldOp = performance.now();
      kamer.stuur('op', { id: kamer.ik.id, l: scene.levelNaam, wie: s.id, naam: kamer.ik.naam });
      held.kijkt = laatste.b[2] < held.x ? -1 : 1;
      if (held.knuffelNu) held.knuffelNu();
      scene.hartjes(laatste.b[2], laatste.b[3] - 20, 8);
    });
  };

  // 3. Zelf knock-out: wachten op een knuffel (Knockout.js vraagt dit voor het verliesscherm komt).
  let wacht = null;
  scene.samenWacht = (naarVerlies) => {
    const iemandOp = [...kamer.spelers.values()].some((s) => {
      const l = s.snaps[s.snaps.length - 1];
      return l && l.l === scene.levelNaam && !l.ko;
    });
    if (!iemandOp) return false;
    const bord = scene.add.text(scene.held.x, scene.held.y - 46, 'Knuffel mij!', {
      fontFamily: 'monospace', fontSize: '9px', color: '#ff8fc0', stroke: '#1a1423', strokeThickness: 3,
    }).setOrigin(0.5).setDepth(60);
    scene.tweens.add({ targets: bord, y: bord.y - 4, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    const klok = scene.time.delayedCall(WACHT_MS, () => { stopWacht(); naarVerlies(); });
    // Gaan alle vrienden ook knock-out (of weg)? Dan niet langer wachten.
    const kijk = scene.time.addEvent({ delay: 500, loop: true, callback: () => {
      const nogIemand = [...kamer.spelers.values()].some((s) => { const l = s.snaps[s.snaps.length - 1]; return l && l.l === scene.levelNaam && !l.ko; });
      if (!nogIemand) { stopWacht(); naarVerlies(); }
    } });
    wacht = { bord, klok, kijk };
    return true;
  };
  const stopWacht = () => {
    if (!wacht) return;
    wacht.bord.destroy(); wacht.klok.remove(); wacht.kijk.remove();
    wacht = null;
  };

  const opgeknuffeld = (doorWie) => {
    if (!wacht || !scene.ko) return;
    stopWacht();
    if (scene.koOpruimen) scene.koOpruimen();
    scene.koOpruimen = null;
    const held = scene.held;
    scene.tweens.killTweensOf(held);
    scene.ko = false;
    scene.physics.resume();
    const cam = scene.cameras.main;
    cam.zoomTo(1, 400, 'Sine.easeInOut');
    cam.startFollow(held, true, 1, 0.15, 0, 24);
    held.levens = OP_LEVENS;
    held.setAngle(0);
    held.opstaan = 800;
    held.onkwetsbaar = 2000;
    if (scene.anims.exists('held_opstaan')) held.play('held_opstaan');
    scene.hartjes(held.x, held.body.top - 6, 10);
    if (scene.hud) scene.hud.werkBij();
    const t = scene.add.text(held.x, held.y - 50, `${doorWie || 'Je maatje'} helpt je op!`, {
      fontFamily: 'monospace', fontSize: '8px', color: '#8be07a', stroke: '#1a1423', strokeThickness: 3,
    }).setOrigin(0.5).setDepth(60);
    scene.tweens.add({ targets: t, y: t.y - 14, alpha: 0, delay: 900, duration: 600, onComplete: () => t.destroy() });
  };

  scene.events.on('postupdate', elkBeeld);
  scene.events.once('shutdown', () => {
    scene.events.off('postupdate', elkBeeld);
    scene.events.off('vijandKO', opKO);
    uit();
    uitAantal();
    scene.samenWacht = null;
  });
}
