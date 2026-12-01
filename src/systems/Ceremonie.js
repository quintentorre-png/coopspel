// De ceremonie in de kerk van Ruigoord (Q 1-12): een wave-gevecht, daarna de kracht Radicale Hoop.
//
// NOG NIET GEBOUWD: Q kiest eerst uit de voorstellen voor de waves. Tot dan:
//  - zonder iets in de link: een bordje "de ceremonie komt nog", en je blijft in Ruigoord;
//  - met &hoopnu in de link: je krijgt meteen Radicale Hoop (om de terugweg naar Zuid te testen).
// Na de hoop: de wereld krijgt weer kleur, Westpoort telt als gehaald en je gaat naar de kaart. Zuid is weer open.
import { krijgKracht } from './Krachtkrijgen.js';
import { zetHoop } from './Hoop.js';
import { markeerGehaald } from '../kaart/plekken.js';
import { gaNaar } from './Wissel.js';

export function startCeremonie(scene) {
  if (new URLSearchParams(location.search).has('hoopnu')) { geefHoop(scene); return; }
  scene.inGesprek = true;
  scene.physics.pause();
  const balk = scene.add.rectangle(200, 112, 300, 70, 0x1a1423, 0.9).setScrollFactor(0).setDepth(60).setStrokeStyle(2, 0xffffff);
  const tekst = scene.add.text(200, 112, 'DE CEREMONIE\n\nHier komt het wave-gevecht in de kerk.\nEerst kiest Q welke waves.', {
    fontFamily: 'monospace', fontSize: '8px', color: '#ffffff', align: 'center',
  }).setOrigin(0.5).setScrollFactor(0).setDepth(61);
  scene.time.delayedCall(3500, () => {
    balk.destroy(); tekst.destroy();
    scene.inGesprek = false; scene.physics.resume();
  });
}

// Na de ceremonie: Radicale Hoop krijgen, kleur terug, naar de kaart.
export function geefHoop(scene) {
  const fx = scene.systemen && scene.systemen.find((s) => s && s.fx);
  if (fx) fx.kleur = 1;
  scene.cameras.main.flash(500, 255, 255, 255);
  krijgKracht(scene, 'hoop', () => {
    zetHoop();
    markeerGehaald('westpoort');
    scene.inGesprek = true;
    scene.cameras.main.fadeOut(800, 0, 0, 0);
    scene.cameras.main.once('camerafadeoutcomplete', () => gaNaar(scene.game, '?kaart'));
  });
}
