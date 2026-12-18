// Het losse eindgevecht voor de escape room (Q 13-12): ?statusquo
//
// Kies je figuur (KiesScene) en je staat meteen op het plein bij Status Quo. Hij zegt één zin en het gevecht begint.
//   Gewonnen: kort scherm met de code (klein geschreven, zodat niet de hele kamer meekijkt) en een RESTART-knop.
//   Knock-out: GAME OVER, eerlijk doorgeven aan het volgende team. Opnieuw spelen kan altijd.
// RESTART en VOLGENDE TEAM gaan allebei terug naar het kiesscherm. Er wordt niks bewaard.
import { TEGEL } from '../config.js';
import { CODE } from './Code612.js';
import { geluid } from '../geluid/Geluid.js';

const KIES = { los: true, naar: 'eindgevecht' };

export const eindgevechtSysteem = (scene, level) => {
  // Meteen op het plein, een paar stappen binnen de arena: dan begint Status Quo zodra je landt.
  const a = level.arena;
  const x = (a.start + 5) * TEGEL; const y = a.vloer * TEGEL - 20;
  scene.held.setPosition(x, y);
  scene.checkpoint = { x, y };
  // Geen voorfase (onverslaanbaar of geschokt): gewoon vechten.
  if (scene.baas) scene.baas.voorfaseKlaar = true;
  scene.events.once('statusQuoVerslagen', () => scene.time.delayedCall(600, () => toonCode(scene)));
  return {};
};

function naarKies(scene) {
  if (scene.koOpruimen) scene.koOpruimen();
  scene.scene.stop('hud');
  scene.scene.start('spelers', { naar: KIES.naar });   // terug naar het eerste menu: 1 of 2 spelers (Q 18-12)
}

// Een knop onderin. Pas na een paar tellen te gebruiken, zodat je hem niet per ongeluk wegdrukt.
function knop(laag, scene, tekst, y, wacht) {
  const k = laag.add.text(200, y, tekst, {
    fontFamily: 'monospace', fontSize: '10px', fontStyle: 'bold', color: '#1a1423',
    backgroundColor: '#f2b33d', padding: { x: 10, y: 4 },
  }).setOrigin(0.5).setScrollFactor(0).setDepth(92).setAlpha(0);
  let klaar = false;
  const ga = () => { if (klaar) return; klaar = true; kb && kb.off('keydown', toets); geluid.effect('munt', { toon: 1.2 }); naarKies(scene); };
  const toets = (e) => { if (['Space', 'Enter', 'KeyX'].includes(e.code)) ga(); };
  const kb = laag.input.keyboard;
  laag.time.delayedCall(wacht, () => {
    laag.tweens.add({ targets: k, alpha: 1, duration: 300 });
    laag.tweens.add({ targets: k, scale: 1.06, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.inOut', delay: 300 });
    k.setInteractive({ useHandCursor: true }).on('pointerdown', ga);
    if (kb) kb.on('keydown', toets);
  });
  return k;
}

// Gewonnen: kort en klein. De code zelf staat in kleine letters in een kadertje.
function toonCode(scene) {
  const laag = scene.scene.get('hud') || scene;
  scene.physics.pause();
  scene.klaar = true; scene.rapportBezig = true;   // de held doet niks meer (en springen herstart niet)
  const doek = laag.add.rectangle(0, 0, 400, 224, 0x0d0a14, 0).setOrigin(0).setScrollFactor(0).setDepth(90);
  laag.tweens.add({ targets: doek, fillAlpha: 0.9, duration: 500 });
  const stuk = (y, tekst, stijl) => {
    const t = laag.add.text(200, y, tekst, { fontFamily: 'monospace', align: 'center', ...stijl })
      .setOrigin(0.5, 0).setScrollFactor(0).setDepth(91).setAlpha(0);
    laag.tweens.add({ targets: t, alpha: 1, duration: 400, delay: 300 });
    return t;
  };
  const kop = stuk(20, 'STATUS QUO VERSLAGEN!', { fontSize: '18px', color: '#f2b33d', stroke: '#1a1423', strokeThickness: 4 });
  laag.tweens.add({ targets: kop, scale: { from: 1.5, to: 1 }, duration: 500, ease: 'Back.out', delay: 300 });
  stuk(50, 'Goed gedaan, team. Hier is jullie code:', { fontSize: '8px', color: '#ffffff' });
  // Het kadertje met de code: klein, zodat alleen wie vlak voor het scherm zit het kan lezen.
  const kader = laag.add.rectangle(200, 79, 26, 12, 0x2a2038).setStrokeStyle(1, 0x5a4a6e).setScrollFactor(0).setDepth(91).setAlpha(0);
  laag.tweens.add({ targets: kader, alpha: 1, duration: 400, delay: 300 });
  // Alleen 'VT323' (zonder monospace): dan maakt Lettertype.js hem niet vanzelf groter.
  stuk(74, CODE, { fontFamily: 'VT323', fontSize: '9px', color: '#e8d27a' });
  stuk(98, 'Het zijn 2 tickets. Boven in de kamer van Quinten zit bij het scherm\neen puzzel met een codeslot. Vul de code daar in.',
    { fontSize: '6px', color: '#d8d2e4', lineSpacing: 2 });
  stuk(132, 'Vergeet het codeslot niet!', { fontSize: '8px', color: '#ff6f9c' });
  stuk(160, 'Gezien? Klik dan op RESTART, dan kan het volgende team.', { fontSize: '6px', color: '#9a96a3' });
  knop(laag, scene, 'RESTART', 196, 2500);
  geluid.effect('munt', { toon: 1.5 });
}

// Knock-out (vanuit Knockout.js, onder GAME OVER): eerlijk doorgeven.
export function volgendTeam(scene, laag, tekst) {
  tekst.setY(80);
  const t = laag.add.text(200, 112, 'Status Quo wint deze ronde.\nGeef eerlijk door aan het volgende team.', {
    fontFamily: 'monospace', fontSize: '8px', color: '#efeae0', align: 'center', lineSpacing: 2,
  }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(92).setAlpha(0);
  laag.tweens.add({ targets: t, alpha: 1, duration: 300 });
  knop(laag, scene, 'VOLGENDE TEAM', 168, 600);
}
