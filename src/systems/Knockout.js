// Verliezen (Q, 30-11): geen hartjes meer? Dan gaat de held knock-out (niet dood).
// Hij wankelt, valt plat met draaiende sterretjes, en dan komt het verliesscherm
// waar de buurt je weer overeind helpt. Daarna sta je op bij het laatste checkpoint.
//
// Los testen: ?level=nieuwwest&verlies (dan begin je met één hartje).
// Zonder &verlies werkt het spel nog zoals eerst (meteen opnieuw), tot Q het goedkeurt.

import { veiligBij } from './Verdrinken.js';

export const KO_AAN = () => new URLSearchParams(location.search).has('verlies');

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
  scene.time.delayedCall(1700, () => {
    scene.koOpruimen = weg;
    scene.scene.launch('verlies', { level: scene });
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
