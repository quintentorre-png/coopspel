// Het einde van het spel (Q 30-11): na Status Quo komen de vier hoofdpersonen die je hielp je bedanken
// (de Community Wealth Building man, de bewoonster van De Nieuwe Meent, de Energiepionier en de voedselman uit Noord).
// Als laatste feliciteert Romée je, en dan rolt de aftiteling (AftitelingScene).
//
// In het level: systemen: [einde({ x, vloer })]  (tegels). Wacht op scene.events 'statusQuoVerslagen'.
import { TEGEL } from '../config.js';
import { Persoon } from '../objects/Persoon.js';
import { speel } from './Art.js';
import { markeerGehaald } from '../kaart/plekken.js';
import { baasVerslagen } from './Score.js';

export const einde = (o = {}) => (scene, level) => {
  const vloer = (o.vloer ?? 34) * TEGEL;
  const midden = (o.x ?? 0) * TEGEL;
  const wie = level.eindPersonen || [];
  const romee = level.eindRomee;
  let bezig = false;

  const loopBinnen = (p, doelX, ms) => new Promise((klaar) => {
    scene.tweens.add({ targets: p, x: doelX, duration: ms, ease: 'Sine.out', onUpdate: () => p.wolkje.setX(p.x), onComplete: klaar });
  });

  scene.events.once('statusQuoVerslagen', async () => {
    if (bezig) return; bezig = true;
    baasVerslagen(scene);   // Status Quo telt als baas voor de score
    const held = scene.held;
    held.setVelocity(0, 0);
    // Iedereen komt van links en rechts het plein op.
    const plekken = [-90, -50, 50, 90];
    const mensen = wie.map((w, i) => {
      const start = midden + (plekken[i] < 0 ? -260 : 260);
      const p = new Persoon(scene, start, vloer, [], w.figuur);
      p.setFlipX(plekken[i] > 0);
      return p;
    });
    await Promise.all(mensen.map((p, i) => loopBinnen(p, midden + plekken[i], 1400 + i * 200)));
    held.setPosition(midden, held.y);
    const praten = (regels) => new Promise((klaar) => {
      scene.inGesprek = true; scene.physics.pause();
      scene.hud.dialoog.open(regels, () => { scene.inGesprek = false; scene.physics.resume(); klaar(); });
    });
    // Wie aan de beurt is zwaait (als er een zwaai-animatie is), daarna weer stil.
    const zwaai = (p, f) => ['_zwaai', '_zwaaien'].map((s) => f + s).find((k) => scene.anims.exists(k));
    for (let i = 0; i < wie.length; i++) {
      scene.hartjes(mensen[i].x, mensen[i].y - 50, 5);
      const z = zwaai(mensen[i], wie[i].figuur);
      if (z) mensen[i].play(z);
      await praten(wie[i].gesprek);
      if (z) speel(mensen[i], wie[i].figuur, 'stil');
    }
    // Romée als laatste (Q): zij was ook de eerste die je sprak.
    if (romee) {
      const r = new Persoon(scene, midden, vloer - 260, [], romee.figuur);
      r.setAlpha(0);
      scene.tweens.add({ targets: r, alpha: 1, y: vloer, duration: 700, ease: 'Bounce.out' });
      await new Promise((k) => scene.time.delayedCall(800, k));
      if (scene.anims.exists(`${romee.figuur}_juichen`)) r.play(`${romee.figuur}_juichen`);
      else speel(r, romee.figuur, 'stil');
      scene.hartjes(r.x, r.y - 50, 10);
      await praten(romee.gesprek);
    }
    // Feest! Dan de aftiteling.
    for (let i = 0; i < 30; i++) scene.time.delayedCall(i * 60, () => scene.hartjes(midden + Phaser.Math.Between(-180, 180), vloer - Phaser.Math.Between(40, 140), 1));
    // Eerst het scorerapport van de eindwereld (Q 1-12), dan de aftiteling.
    scene.time.delayedCall(2200, () => scene.toonWereldRapport(() => {
      scene.cameras.main.fadeOut(1200, 0, 0, 0);
      scene.cameras.main.once('camerafadeoutcomplete', () => {
        scene.scene.stop('hud');
        // Zuid gehaald: dan staat op de kaart alles op groen.
        if (scene.vanKaart) { markeerGehaald(scene.vanKaart); markeerGehaald(scene.levelNaam); }
        scene.scene.start('aftiteling', { munten: scene.munten });
      });
    }));
  });
  return {};
};
