// Verliezen (Q, 30-11): geen hartjes meer? Dan gaat de held knock-out (niet dood).
// Hij wankelt, valt plat met draaiende sterretjes, en dan komt het verliesscherm
// waar de buurt je weer overeind helpt. Daarna sta je op bij het laatste checkpoint.
//
// Los testen: ?level=nieuwwest&verlies (dan begin je met één hartje).
// Q 1-12: staat altijd aan: de held valt om, GAME OVER, en het level begint opnieuw. Met &snel meteen opnieuw.

import { veiligBij } from './Verdrinken.js';
import { volgendTeam } from './Eindgevecht.js';

export const KO_AAN = () => !new URLSearchParams(location.search).has('snel');
export const KO_TEST = () => new URLSearchParams(location.search).has('verlies');

// Een klein geel sterretje (getekend, als er geen plaatje voor is).
function maakSter(scene) {
  if (scene.textures.exists('ko_ster')) return;
  const g = scene.make.graphics({ x: 0, y: 0, add: false });
  g.fillStyle(0x2a1a08).fillRect(2, 0, 3, 7).fillRect(0, 2, 7, 3);
  g.fillStyle(0xffe14a).fillRect(3, 1, 1, 5).fillRect(1, 3, 5, 1).fillRect(2, 2, 3, 3);
  g.generateTexture('ko_ster', 7, 7);
  g.destroy();
}

// Sterretjes die rond het hoofd draaien. Geeft een functie terug om ze weg te halen.
function draaiendeSterren(scene, held) {
  maakSter(scene);
  const sterren = [0, 1, 2].map(() => scene.add.image(held.x, held.y, 'ko_ster').setDepth(held.depth + 1));
  let hoek = 0;
  const draai = (tijd, delta) => {
    hoek += delta * 0.006;
    const plat = Math.abs(held.angle) > 45;
    const kopX = held.x + (plat ? -Math.sign(held.angle) * 22 : 0);
    const kopY = plat ? held.y - 8 : held.getBounds().top - 2;
    sterren.forEach((s, i) => {
      const a = hoek + i * (Math.PI * 2 / 3);
      s.setPosition(kopX + Math.cos(a) * 10, kopY + Math.sin(a) * 3);
      s.setScale(Math.sin(a) > 0 ? 1 : 0.7);
    });
  };
  scene.events.on('update', draai);
  return () => { scene.events.off('update', draai); sterren.forEach((s) => s.destroy()); };
}

export function startKnockout(scene) {
  if (scene.ko) return;
  scene.ko = true;
  const held = scene.held;
  scene.physics.pause();
  held.setVelocity(0, 0);
  held.slagBeeld && held.slagBeeld.setVisible(false);
  held.setAlpha(1).clearTint();
  const cam = scene.cameras.main;
  cam.stopFollow();
  cam.flash(120, 255, 255, 255);
  cam.shake(180, 0.006);
  cam.pan(held.x, held.y - 20, 600, 'Sine.easeInOut');
  cam.zoomTo(1.7, 700, 'Sine.easeInOut');

  const anims = scene.anims;
  let weg = () => {};
  held.setFlipX(held.kijkt < 0);
  if (anims.exists('held_verlies')) {
    // Eigen plaatjes (met sterretjes erin): wankelen, plat vallen, en dan blijven liggen.
    held.setAngle(0);
    held.play('held_verlies');
    held.once('animationcomplete', () => anims.exists('held_verlies_lus') && held.play('held_verlies_lus'));
  } else {
    // Nog geen plaatje: wankelen, en dan plat achterover.
    if (anims.exists('held_geraakt')) held.play('held_geraakt');
    weg = draaiendeSterren(scene, held);
    const kant = -held.kijkt;
    scene.tweens.chain({
      targets: held,
      tweens: [
        { angle: 12, duration: 140, yoyo: true, repeat: 1, ease: 'Sine.easeInOut' },
        { angle: -12, duration: 140, yoyo: true, ease: 'Sine.easeInOut' },
        { angle: kant * 90, duration: 260, ease: 'Bounce.easeOut' },
      ],
    });
  }
  scene.time.delayedCall(1300, () => {
    scene.koOpruimen = weg;
    // Q 1-12 (avond): niet speels. Gewoon GAME OVER en het level opnieuw.
    const naarVerlies = () => gameOver(scene);
    // Samen spelen: is er een vriend in de buurt, dan eerst wachten op een knuffel (src/samen/SamenVechten.js).
    if (scene.samenWacht && scene.samenWacht(naarVerlies)) return;
    naarVerlies();
  });
}

// Na het verliesscherm opnieuw beginnen: bij het checkpoint (samen weer op) of vanaf het begin.
export function bewaarKeuze(scene, keuze) {
  scene.registry.set('koHerstart', {
    level: scene.levelNaam,
    checkpoint: keuze === 'checkpoint' ? { ...scene.checkpoint } : null,
  });
}

// In create(): komen we van het verliesscherm? Dan daar neerzetten en overeind laten krabbelen.
export function naKnockout(scene) {
  const k = scene.registry.get('koHerstart');
  if (!k || k.level !== scene.levelNaam) return;
  scene.registry.remove('koHerstart');
  const held = scene.held;
  if (k.checkpoint) {
    scene.checkpoint = veiligBij(scene, { ...k.checkpoint }); // nooit boven water opstaan
    held.setPosition(scene.checkpoint.x, scene.checkpoint.y - 2);
    scene.lvl.personen.forEach((p) => { if (p.x < k.checkpoint.x) p.alGesproken = true; });
  }
  // Overeind krabbelen.
  held.opstaan = 1000;
  held.setFlipX(held.kijkt < 0);
  if (scene.anims.exists('held_opstaan')) held.play('held_opstaan');
  else {
    held.setAngle(held.kijkt * -90);
    scene.tweens.add({ targets: held, angle: 0, duration: 500, delay: 250, ease: 'Back.easeOut' });
  }
  held.onkwetsbaar = 2000;
  scene.time.delayedCall(450, () => scene.hartjes(held.x, held.body.top - 6, 8));
}

// GAME OVER: het beeld wordt donker, de tekst verschijnt, en het level begint opnieuw.
function gameOver(scene) {
  // In de HUD-laag tekenen: die zoomt niet mee met de camera van het level.
  const laag = scene.scene.get('hud') || scene;
  const doek = laag.add.rectangle(0, 0, 400, 224, 0x000000, 0).setOrigin(0).setScrollFactor(0).setDepth(90);
  // Q 2-12: zoals het was, maar GAME OVER in gouden pixelletters (voorstel 1).
  const tekst = (laag.textures.exists('gameover_titel')
    ? laag.add.image(200, 104, 'gameover_titel')
    : laag.add.text(200, 104, 'GAME OVER', {
      fontFamily: 'monospace', fontSize: '24px', fontStyle: 'bold', color: '#efeae0', stroke: '#1a1423', strokeThickness: 5,
    })).setOrigin(0.5).setScrollFactor(0).setDepth(91).setAlpha(0);
  laag.tweens.add({ targets: doek, fillAlpha: 0.85, duration: 600 });
  laag.tweens.add({ targets: tekst, alpha: 1, duration: 400, delay: 300 });
  // Q 2-12: daarna kies je zelf: opnieuw, of terug naar de kaart.
  // Het losse eindgevecht (?statusquo): alleen door naar het volgende team.
  if (scene.levelData && scene.levelData.eindgevecht) { scene.time.delayedCall(1100, () => volgendTeam(scene, laag, tekst)); return; }
  scene.time.delayedCall(1100, () => kiesNaGameOver(scene, laag, doek, tekst));
}

function opnieuw(scene) {
  if (scene.koOpruimen) scene.koOpruimen();
  scene.ko = false;
  // Niet op null zetten: update() loopt nog één beeld en leest het checkpoint (dat gaf een crash
  // zodra je voorbij een checkpoint was, en dan bleef het spel hangen op GAME OVER; Q 1-12).
  scene.checkpoint = { ...scene.lvl.start };
  scene.herstart();
}

function naarKaart(scene) {
  if (scene.koOpruimen) scene.koOpruimen();
  const vorige = typeof scene.vanKaart === 'string' ? scene.vanKaart : null;
  scene.scene.stop('hud');
  scene.scene.start('kaart', { vorige });
}

// Twee knoppen onder GAME OVER. Pijltjes kiezen, spatie / enter / X (of tikken) bevestigt.
function kiesNaGameOver(scene, laag, doek, tekst) {
  const KEUZES = [['OPNIEUW', () => opnieuw(scene)], ['TERUG NAAR DE KAART', () => naarKaart(scene)]];
  let keuze = 0; let klaar = false;
  tekst.setY(80);
  const knoppen = KEUZES.map(([t], i) => {
    const k = laag.add.text(200, 114 + i * 32, t, { // Q 2-12: knoppen verder uit elkaar, ze overlapten
      fontFamily: 'monospace', fontSize: '10px', fontStyle: 'bold', color: '#efeae0',
      backgroundColor: '#1a1423', padding: { x: 8, y: 4 },
    }).setOrigin(0.5).setScrollFactor(0).setDepth(92).setAlpha(0).setInteractive({ useHandCursor: true });
    laag.tweens.add({ targets: k, alpha: 1, duration: 300, delay: i * 120 });
    k.on('pointerdown', () => { keuze = i; toon(); kies(); });
    return k;
  });
  // Klein goud pijltje vóór de gekozen knop.
  const pijl = laag.add.triangle(0, 0, 0, 0, 0, 7, 4, 3.5, 0xf2b33d).setOrigin(0.5).setScrollFactor(0).setDepth(92).setAlpha(0);
  laag.tweens.add({ targets: pijl, alpha: 1, duration: 300 });
  const toon = () => {
    knoppen.forEach((k, i) => k.setColor(i === keuze ? '#1a1423' : '#efeae0')
      .setBackgroundColor(i === keuze ? '#f2b33d' : '#1a1423'));
    const k = knoppen[keuze];
    pijl.setPosition(k.x - k.displayWidth / 2 - 6, k.y);
  };
  const opruimen = () => { kb && kb.off('keydown', toets); [doek, tekst, pijl, ...knoppen].forEach((o) => o.destroy()); };
  const kies = () => {
    if (klaar) return;
    klaar = true;
    opruimen();
    KEUZES[keuze][1]();
  };
  const toets = (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) { keuze = 1 - keuze; toon(); }
    else if (['Space', 'Enter', 'KeyX'].includes(e.code)) kies();
  };
  const kb = laag.input.keyboard;
  if (kb) kb.on('keydown', toets);
  toon();
}
