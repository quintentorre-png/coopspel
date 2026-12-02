// Een nieuwe kracht krijgen (Q 1-12): net als bij het coöperatiezwaard een korte filmpje.
// Alles staat stil, de kracht daalt draaiend en glinsterend uit de lucht naar je toe, je houdt hem omhoog,
// flits, en de naam van de kracht komt groot in beeld (lichtblauw, de kleur van krachten in gesprekken).
//
//   krijgKracht(scene, 'schild' | 'bliksem' | 'haak', verder)
// Testen: ?level=oost5&kracht=schild (of bliksem, haak).
import { geluid } from '../geluid/Geluid.js';

const LICHTBLAUW = '#7cc8ff';

export const KRACHTEN = {
  schild: { naam: 'SCHILDSTOOT!', kracht: 'de kracht van wooncoöperaties', uitleg: 'dashen = erdoorheen beuken', kleur: 0xf2b33d },
  bliksem: { naam: 'BLIKSEMSCHOT!', kracht: 'de kracht van energiecoöperaties', uitleg: 'slaan vasthouden, loslaten = bliksem', kleur: 0xf2d23d },
  haak: { naam: 'RANKENHAAK!', kracht: 'de kracht van voedselcoöperaties', uitleg: 'D vasthouden bij een bonenknoop', kleur: 0x6fbf4a },
  // Na de ceremonie in Ruigoord (Q 1-12): een vlam met witte kern, zwarte vlammen en witte rand (Q 2-12, plaatje
  // kracht_hoop in assets/ceremonie). Daarna zijn alle wapens zwart-wit (HoopWapens.js) en slaan ze 1,33x harder.
  hoop: { naam: 'RADICALE HOOP!', kracht: 'de kracht van radicale hoop', uitleg: 'je slagen 1,33x sterker, nu kun je Status Quo raken', kleur: 0xffffff },
};

// De plaatjes van de krachten (getekend, 16x16).
function maakPlaatjes(scene) {
  const teken = (key, f) => {
    if (scene.textures.exists(key)) return;
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    f(g); g.generateTexture(key, 16, 16); g.destroy();
  };
  teken('kracht_schild', (g) => {
    // Gouden schild met een huisje erop.
    g.fillStyle(0x1a1423).fillRect(2, 1, 12, 9).fillRect(3, 10, 10, 2).fillRect(5, 12, 6, 2).fillRect(7, 14, 2, 2);
    g.fillStyle(0xf2b33d).fillRect(3, 2, 10, 8).fillRect(4, 10, 8, 2).fillRect(6, 12, 4, 2);
    g.fillStyle(0xfff4b0).fillRect(3, 2, 10, 1).fillRect(3, 2, 1, 7);
    g.fillStyle(0x1a1423).fillRect(7, 4, 2, 1).fillRect(6, 5, 4, 1).fillRect(5, 6, 6, 1).fillRect(6, 7, 4, 3);
    g.fillStyle(0xf2b33d).fillRect(7, 8, 2, 2);
  });
  teken('kracht_bliksem', (g) => {
    const vorm = [[9, 0], [3, 8], [7, 8], [5, 15], [13, 6], [9, 6], [12, 0]];
    g.fillStyle(0x1a1423).fillPoints(vorm.map(([x, y]) => ({ x, y })), true);
    g.fillStyle(0xf2d23d).fillPoints([[9, 1], [4, 7], [8, 7], [7, 12], [12, 7], [8, 7], [11, 1]].map(([x, y]) => ({ x, y })), true);
    g.fillStyle(0xffffff).fillRect(9, 2, 1, 3);
  });
  teken('kracht_hoop', (g) => {
    // Een zwart-wit zwaard: zwarte kling met witte rand, wit gevest.
    g.fillStyle(0x1a1423).fillRect(7, 0, 3, 11).fillRect(4, 10, 9, 2).fillRect(7, 12, 3, 4);
    g.fillStyle(0xffffff).fillRect(8, 1, 1, 9).fillRect(5, 10, 7, 1).fillRect(8, 13, 1, 2);
    g.fillStyle(0x6e6a7c).fillRect(9, 2, 1, 7);
  });
  teken('kracht_haak', (g) => {
    // Een krul van bonenrank met blaadjes, onderaan een haak.
    g.fillStyle(0x1a1423).fillRect(7, 0, 3, 11).fillRect(4, 10, 3, 4).fillRect(4, 13, 7, 3).fillRect(10, 11, 3, 3);
    g.fillStyle(0x6fbf4a).fillRect(8, 0, 1, 11).fillRect(5, 11, 1, 3).fillRect(5, 14, 5, 1).fillRect(11, 12, 1, 1);
    g.fillStyle(0x3f8a3a).fillRect(3, 2, 4, 3).fillRect(10, 5, 4, 3);
    g.fillStyle(0x9be07a).fillRect(4, 3, 2, 1).fillRect(11, 6, 2, 1);
  });
}

export function krijgKracht(scene, soort, verder) {
  const k = KRACHTEN[soort];
  const held = scene.held;
  if (!k || !held) { if (verder) verder(); return; }
  maakPlaatjes(scene);
  scene.inGesprek = true;
  scene.physics.pause();
  held.setVelocity(0, 0);
  if (held.naloop) held.naloop();
  if (scene.anims.exists('heldz_stil') && held.zwaard) held.play('heldz_stil', true);
  else if (scene.anims.exists('held_stil')) held.play('held_stil', true);

  // In de opgestoken vuist (laatste beeld van heldz_omhoog, 96x64: vuist op (56, 9)), net als het zwaard.
  const f = held.flipX ? -1 : 1;
  const doelX = held.x + (56 - 96 * held.originX) * held.scaleX * f;
  const doelY = held.y + (9 - 64 * held.originY) * held.scaleY - 12;
  const cam = scene.cameras.main;
  const ding = scene.add.image(doelX, cam.worldView.top - 20, `kracht_${soort}`).setDepth(30);
  const basis = 24 / Math.max(16, ding.width);   // 16x16 getekend = 1,5x; de hoopvlam is 32x32
  ding.setScale(basis);
  const glans = scene.add.circle(doelX, doelY, 6, 0x9ee6ff, 0.8).setDepth(29).setAlpha(0);
  geluid.effect('munt');
  const spoor = scene.time.addEvent({ delay: 60, repeat: 22, callback: () => {
    const g = scene.add.rectangle(ding.x + Phaser.Math.Between(-7, 7), ding.y + Phaser.Math.Between(-7, 7), 2, 2,
      Phaser.Math.RND.pick([0x9ee6ff, 0xffffff, k.kleur, 0x7cc8ff])).setDepth(29);
    scene.tweens.add({ targets: g, alpha: 0, y: g.y + 6, duration: 500, onComplete: () => g.destroy() });
  } });
  scene.tweens.add({ targets: ding, angle: 720, duration: 1400, ease: 'Cubic.easeOut' });
  scene.tweens.add({
    targets: ding, y: doelY, duration: 1400, ease: 'Cubic.easeOut',
    onComplete: () => {
      spoor.remove();
      // Pakken en omhoog houden.
      const pose = held.zwaard && scene.anims.exists('heldz_omhoog') ? 'heldz_omhoog' : null;
      if (pose) {
        held.play(pose);
        const beelden = held.anims.currentAnim.frames;
        held.anims.pause(beelden[beelden.length - 1]);
      }
      ding.setAngle(0);
      scene.tweens.add({ targets: ding, scale: basis * 4 / 3, duration: 300, yoyo: true, repeat: 2, ease: 'Sine.easeInOut' });
      cam.flash(160, 158, 230, 255);
      cam.shake(160, 0.005);
      scene.tweens.add({ targets: glans, alpha: 0.9, scale: 10, duration: 500, yoyo: true });
      if (scene.hartjes) scene.hartjes(held.x, held.body.top - 10, 6);

      // De naam groot in beeld (vast op het scherm).
      const t = (y, tekst, maat, extra = {}) => scene.add.text(200, y, tekst, {
        fontFamily: 'monospace', fontSize: maat, color: LICHTBLAUW, stroke: '#1a1423', strokeThickness: 4, align: 'center', ...extra,
      }).setOrigin(0.5).setScrollFactor(0).setDepth(60);
      const balk = scene.add.rectangle(200, 55, 400, 72, 0x1a1423, 0.75).setScrollFactor(0).setDepth(59).setScale(1, 0);
      const boven = t(32, 'NIEUWE KRACHT', '7px', { color: '#efeae0', strokeThickness: 3 });
      const naam = t(52, k.naam, '16px', { fontStyle: 'bold' }).setScale(3).setAlpha(0);
      const onder = t(76, `${k.kracht}\n${k.uitleg}`, '6px', { color: '#c8e8ff', strokeThickness: 3, lineSpacing: -2 }).setAlpha(0);
      scene.tweens.add({ targets: balk, scaleY: 1, duration: 180, ease: 'Quad.easeOut' });
      scene.tweens.add({ targets: naam, scale: 1, alpha: 1, duration: 280, ease: 'Back.easeOut' });
      scene.tweens.add({ targets: onder, alpha: 1, delay: 350, duration: 300 });
      boven.setAlpha(0); scene.tweens.add({ targets: boven, alpha: 1, duration: 250 });

      scene.time.delayedCall(2600, () => {
        scene.tweens.add({
          targets: [balk, boven, naam, onder, ding], alpha: 0, duration: 300,
          onComplete: () => {
            [balk, boven, naam, onder, ding, glans].forEach((o) => o.destroy());
            if (pose) { held.anims.resume(); }
            if (held.naloop) held.naloop();
            scene.inGesprek = false;
            if (verder) verder();
          },
        });
      });
    },
  });
}
