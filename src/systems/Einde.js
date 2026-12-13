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
import { VOLGORDE, kiesAnim } from './Figuren.js';
import { voeten } from './Drietal.js';

export const einde = (o = {}) => Object.assign((scene, level) => {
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
    // Q 1-12: wie samen met iemand het woord doet (w.samen), staat er vlak naast, iets verder naar buiten.
    const plekken = [-76, -36, 44, 104];
    const mensen = wie.map((w, i) => {
      const start = midden + (plekken[i] < 0 ? -260 : 260);
      const p = new Persoon(scene, start, vloer, [], w.figuur);
      p.setFlipX(plekken[i] > 0);
      return p;
    });
    const maatjes = wie.map((w, i) => {
      if (!w.samen || !scene.textures.exists(w.samen)) return null;
      const p = new Persoon(scene, midden + (plekken[i] < 0 ? -300 : 300), vloer, [], w.samen);
      p.setFlipX(plekken[i] > 0);
      p.doel = midden + plekken[i] + (plekken[i] < 0 ? -26 : 26);
      return p;
    });
    // Q 1-12: en een juichende menigte uit de hele stad erachter (level.eindJuichers: figuren).
    const juichers = (level.eindJuichers || []).filter((f) => scene.textures.exists(f)).map((f, i, alle) => {
      const links = i % 2 === 0;
      const doel = midden + (links ? -1 : 1) * (40 + Math.floor(i / 2) * 34) + (links ? -14 : 14) * ((i >> 1) % 2);
      const p = new Persoon(scene, midden + (links ? -330 : 330), vloer - 6, [], f).setDepth(3);
      p.setFlipX(!links);
      p.anims.stop(); p.setFrame(0);
      scene.tweens.add({ targets: p, y: p.y - Phaser.Math.Between(8, 14), duration: Phaser.Math.Between(220, 300), yoyo: true, repeat: -1, ease: 'Quad.out', delay: Phaser.Math.Between(0, 400) });
      loopBinnen(p, doel, 1600 + i * 120).then(() => {
        scene.time.addEvent({ delay: Phaser.Math.Between(900, 1600), loop: true, callback: () => scene.hartjes(p.x, p.y - 50, 1) });
      });
      return p;
    });
    // Q 1-12: je twee maatjes (de andere figuren) komen ook en staan vlak naast je.
    const eigen = held.fig ? held.fig.id : 'sterk';
    const buren = VOLGORDE.filter((id) => id !== eigen).map((id, i) => {
      const k = kiesAnim(scene, id, 'lopen', true);
      if (!k) return null;
      const a = scene.add.sprite(midden + (i ? 240 : -240), vloer, k).setScale(0.9).setDepth(8).setFlipX(!!i);
      a.play(k); voeten(a); a.fig = id; a.doel = midden + (i ? 20 : -18);
      return a;
    }).filter(Boolean);
    const buurBinnen = (a) => new Promise((klaar) => scene.tweens.add({ targets: a, x: a.doel, duration: 1500, ease: 'Sine.out', onComplete: () => {
      const k = kiesAnim(scene, a.fig, 'stil', true); if (k) { a.play(k); voeten(a); }
      a.setFlipX(a.x > midden);
      klaar();
    } }));
    await Promise.all([...mensen.map((p, i) => loopBinnen(p, midden + plekken[i], 1400 + i * 200)),
      ...maatjes.filter(Boolean).map((p) => loopBinnen(p, p.doel, 1700)), ...buren.map(buurBinnen)]);
    // Bij het bedankje steken jullie alle drie je spullen omhoog.
    buren.forEach((a) => { const k = kiesAnim(scene, a.fig, 'omhoog', true); if (k) { a.play(k); voeten(a); const b = a.anims.currentAnim.frames; a.anims.pause(b[b.length - 1]); } });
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
      const m = maatjes[i]; const zm = m && zwaai(m, wie[i].samen);
      if (zm) m.play(zm);
      await praten(wie[i].gesprek);
      if (z) speel(mensen[i], wie[i].figuur, 'stil');
      if (zm) speel(m, wie[i].samen, 'stil');
    }
    // Romée als laatste (Q): zij was ook de eerste die je sprak.
    if (romee) {
      // Q 1-12: ze valt niet uit de lucht, ze komt namens Meentcoop gewoon het plein op lopen.
      const r = new Persoon(scene, midden + 280, vloer, [], romee.figuur);
      r.setFlipX(true);
      await loopBinnen(r, midden + 26, 1500);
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
}, { isEinde: true });   // het losse eindgevecht (Eindgevecht.js) laat dit einde weg
