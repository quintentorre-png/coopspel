// De grijze wereld (Q 1-12): Westpoort en Ruigoord, na de void (zie systems/Hoop.js).
//
// In een level: systemen: [grijzeWereld({ ... })]
//   kleurVan, kleurTot   (tegels) tussen deze x-en komt de kleur langzaam terug (Ruigoord). Zonder: alles grijs.
//   glitchVanaf          (tegels) vanaf hier flitst de kleur af en toe even terug, steeds vaker naar rechts.
//   duwers               nummers (vanaf 1) van de 'N'-mensen die je wegduwen als je ze knuffelt of tegen ze aan loopt.
//   lopers               { nr: [van, tot] } (tegels): die mensen lopen heen en weer (pakmensen op weg naar een vergadering).
//   depri                true: de held loopt langzaam en sjokkerig, met hangend hoofd.
//   duwZinnen            wat een pakmens zegt als hij je wegduwt.
import { TEGEL } from '../config.js';
import { geluid } from '../geluid/Geluid.js';
import { maakZwartWit, zetKleur } from './Hoop.js';

const DUW_ZINNEN = ['Doe normaal.', 'Ga aan het werk.', 'Niet zo raar doen.', 'Dit is normaal.', 'Wat doe jij nou?', 'Ongepast.'];

export const grijzeWereld = (o = {}) => (scene) => new GrijzeWereld(scene, o);

class GrijzeWereld {
  constructor(scene, o) {
    this.s = scene; this.o = o;
    this.fx = maakZwartWit(scene, 0);
    this.kleur = 0; this.glitch = 0; this.volgendeGlitch = 3;
    const held = scene.held;
    if (o.depri && held) {
      // Sjokken: langzamer lopen en minder hoog springen (Q: "je karakter is ook een beetje depri").
      held.fig = { ...held.fig, loop: (held.fig.loop || 1) * 0.72 };
      held.depri = true;
    }
    // Pakmensen die je wegduwen.
    const zinnen = o.duwZinnen || DUW_ZINNEN;
    let z = 0;
    (scene.lvl.personen || []).forEach((p, i) => {
      const nr = i + 1;
      if (!(o.duwers || []).includes(nr)) return;
      p.duwt = true;
      p.geknuffeld = (h) => this.duw(p, h || held, zinnen[z++ % zinnen.length]);
      const loop = (o.lopers || {})[nr];
      if (loop) { p.loopVan = loop[0] * TEGEL; p.loopTot = (loop[1] + 1) * TEGEL; p.loopKant = 1; p.setFlipX(false); }
    });
  }

  // Een pakmens duwt je weg: je valt op de grond. Geen schade, wel vernederend.
  duw(p, held, zin) {
    if (!held || p.duwPauze > 0) return;
    p.duwPauze = 1.2;
    held.knuffelTijd = 0;
    held.neerTijd = 0; held.onkwetsbaar = 0;
    held.duwOm(p.x, 210);
    geluid.effect('geraakt', { toon: 0.7, volume: 0.6 });
    this.s.tweens.add({ targets: p, x: p.x + (held.x < p.x ? -4 : 4), duration: 90, yoyo: true });
    if (this.s.zegIets) this.s.zegIets(p, zin);
  }

  bijwerken(dt) {
    const s = this.s; const held = s.held; const o = this.o;
    if (!held) return;
    const tx = held.x / TEGEL;

    // Hoeveel kleur is er al terug?
    let doel = 0;
    if (o.kleurVan != null) doel = Phaser.Math.Clamp((tx - o.kleurVan) / (o.kleurTot - o.kleurVan), 0, 1) ** 2;   // lang grijs, pas bij de kerk echt kleur (Q 1-12)
    this.kleur += (doel - this.kleur) * Math.min(1, dt * 2);

    // Glitches: heel even kleur (en een schokje), vaker naarmate je verder komt.
    if (o.glitchVanaf != null && tx > o.glitchVanaf && !s.inGesprek) {
      this.volgendeGlitch -= dt;
      if (this.volgendeGlitch <= 0) {
        const verder = Phaser.Math.Clamp((tx - o.glitchVanaf) / 60, 0, 1);
        this.glitch = 0.08 + Math.random() * 0.18 + verder * 0.15;
        this.volgendeGlitch = Phaser.Math.Linear(6, 1.6, verder) * (0.6 + Math.random() * 0.8);
        s.cameras.main.shake(70, 0.0025);
        if (Math.random() < 0.5) geluid.effect('munt', { toon: 0.5 + Math.random(), volume: 0.25 });
      }
    }
    if (this.glitch > 0) this.glitch -= dt;
    zetKleur(this.fx, this.glitch > 0 ? Math.max(this.kleur, 0.85) : this.kleur);

    // Pakmensen lopen heen en weer en duwen je weg als je in de weg loopt.
    (s.lvl.personen || []).forEach((p) => {
      if (!p.duwt) return;
      if (p.duwPauze > 0) p.duwPauze -= dt;
      if (p.loopVan != null && !s.inGesprek) {
        p.x += p.loopKant * 38 * dt;
        if (p.x > p.loopTot) { p.x = p.loopTot; p.loopKant = -1; }
        if (p.x < p.loopVan) { p.x = p.loopVan; p.loopKant = 1; }
        p.setFlipX(p.loopKant < 0);
        if (p.wolkje) p.wolkje.x = p.x;
        if (Math.abs(held.x - p.x) < 12 && Math.abs(held.y - p.y) < 20 && held.neerTijd <= 0) this.duw(p, held, (o.duwZinnen || DUW_ZINNEN)[Math.floor(Math.random() * 6) % (o.duwZinnen || DUW_ZINNEN).length]);
      }
    });
  }

  zetTerug() { this.kleur = 0; }
}
