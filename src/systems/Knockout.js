// Verliezen (Q, 30-11): geen hartjes meer? Dan gaat de held knock-out (niet dood).
// Hij wankelt, valt plat met draaiende sterretjes, en dan komt het verliesscherm
// waar de buurt je weer overeind helpt. Daarna sta je op bij het laatste checkpoint.
//
// Los testen: ?level=nieuwwest&verlies (dan begin je met één hartje).
// Q 1-12: staat nu altijd aan ("doe iets leuks"). Met &snel ga je zoals vroeger meteen opnieuw.

import { veiligBij } from './Verdrinken.js';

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
  koShow(scene, held);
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
  scene.time.delayedCall(2300, () => {
    const vogels = scene.koVogels || (() => {});
    scene.koOpruimen = () => { weg(); vogels(); };
    const naarVerlies = () => scene.scene.launch('verlies', { level: scene });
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

// Q 1-12: "Doe iets leuks." De held wordt de lucht in gelanceerd, maakt een salto, klapt met een BOEM!
// op de grond (stofwolkjes) en dan cirkelen er twee duifjes rond zijn hoofd. Tjilp.
function maakDuif(scene) {
  if (scene.textures.exists('ko_duif_0')) return;
  [0, 1].forEach((f) => {
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0x1a1423).fillRect(1, 2, 9, 5).fillRect(0, 3, 11, 3);          // rand
    g.fillStyle(0x9aa0b0).fillRect(2, 3, 7, 3);                                 // lijf
    g.fillStyle(0x5d6a8a).fillRect(8, 2, 2, 2);                                 // kopje
    g.fillStyle(0xf2a03d).fillRect(10, 3, 1, 1);                                // snaveltje
    g.fillStyle(0xffffff).fillRect(9, 2, 1, 1);                                 // oogje
    if (f === 0) g.fillStyle(0x1a1423).fillRect(3, 0, 4, 2).fillStyle(0xd8dce6).fillRect(4, 0, 2, 2);   // vleugel omhoog
    else g.fillStyle(0x1a1423).fillRect(3, 6, 4, 2).fillStyle(0xd8dce6).fillRect(4, 6, 2, 1);           // vleugel omlaag
    g.generateTexture(`ko_duif_${f}`, 11, 8);
    g.destroy();
  });
}

function koShow(scene, held) {
  const grond = held.y;
  const kant = -held.kijkt || 1;
  // Omhoog gelanceerd met een salto, dan neer.
  scene.tweens.add({ targets: held, y: grond - 34, x: held.x + kant * 10, duration: 280, ease: 'Quad.out', yoyo: false,
    onComplete: () => scene.tweens.add({ targets: held, y: grond, x: held.x + kant * 8, duration: 240, ease: 'Quad.in', onComplete: () => land() }) });
  const draai = { a: 0 };
  scene.tweens.add({ targets: draai, a: 360 * kant, duration: 500, ease: 'Sine.inOut',
    onUpdate: () => { if (!scene.anims.exists('held_verlies')) return; held.setAngle(draai.a); }, onComplete: () => held.setAngle(0) });
  const land = () => {
    scene.cameras.main.shake(160, 0.01);
    // BOEM! in stripstijl
    const boem = scene.add.text(held.x, grond - 30, 'BOEM!', {
      fontFamily: 'monospace', fontSize: '14px', fontStyle: 'bold', color: '#f2b33d', stroke: '#1a1423', strokeThickness: 4,
    }).setOrigin(0.5).setDepth(60).setScale(0.2).setAngle(-8);
    scene.tweens.add({ targets: boem, scale: 1, duration: 160, ease: 'Back.out' });
    scene.tweens.add({ targets: boem, alpha: 0, y: boem.y - 10, delay: 700, duration: 300, onComplete: () => boem.destroy() });
    // stofwolkjes naar links en rechts
    for (let i = 0; i < 8; i++) {
      const k = i % 2 ? 1 : -1;
      const w = scene.add.circle(held.x + k * 4, grond - 2, 2 + Math.random() * 2, 0xe8dcc8).setDepth(held.depth + 1).setAlpha(0.9);
      scene.tweens.add({ targets: w, x: w.x + k * (14 + Math.random() * 18), y: w.y - 3 - Math.random() * 6, scale: 2, alpha: 0,
        duration: 450 + Math.random() * 250, ease: 'Quad.out', onComplete: () => w.destroy() });
    }
    // twee duifjes die rond zijn hoofd vliegen
    maakDuif(scene);
    const duiven = [0, 1].map(() => scene.add.image(held.x, grond - 20, 'ko_duif_0').setDepth(held.depth + 2));
    let hoek = 0; let tijdF = 0;
    const vlieg = (tijd, delta) => {
      hoek += delta * 0.004; tijdF += delta;
      const plat = scene.anims.exists('held_verlies');
      const kopX = held.x + (plat ? kant * -16 : 0);
      const kopY = grond - 22;
      duiven.forEach((d, i) => {
        const a = hoek + i * Math.PI;
        d.setPosition(kopX + Math.cos(a) * 16, kopY + Math.sin(a) * 4);
        d.setFlipX(Math.sin(a) > 0);
        d.setTexture(`ko_duif_${Math.floor(tijdF / 120) % 2}`);
        d.setDepth(Math.sin(a) > 0 ? held.depth + 2 : held.depth - 1);
      });
    };
    scene.events.on('update', vlieg);
    const tjilp = scene.add.text(held.x + kant * -16, grond - 40, 'tjilp!', {
      fontFamily: 'monospace', fontSize: '7px', color: '#efeae0', stroke: '#1a1423', strokeThickness: 2,
    }).setOrigin(0.5).setDepth(60).setAlpha(0);
    scene.tweens.add({ targets: tjilp, alpha: 1, y: tjilp.y - 4, delay: 500, duration: 250, yoyo: true, hold: 500, onComplete: () => tjilp.destroy() });
    scene.koVogels = () => { scene.events.off('update', vlieg); duiven.forEach((d) => d.destroy()); };
  };
}
