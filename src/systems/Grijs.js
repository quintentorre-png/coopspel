// De grijze wereld (Q 1-12): Westpoort en Ruigoord, na de void (zie systems/Hoop.js).
//
// In een level: systemen: [grijzeWereld({ ... })]
//   kleurVan, kleurTot   (tegels) tussen deze x-en komt de kleur langzaam terug (Ruigoord). Zonder: alles grijs.
//   glitchVanaf          (tegels) vanaf hier flitst de kleur af en toe even terug, steeds vaker en langer naar rechts.
//   glitchTot            (tegels) hier zijn de flitsen het vaakst en langst (standaard glitchVanaf + 60).
//   duwers               nummers (vanaf 1) van de 'N'-mensen die je wegduwen als je ze knuffelt of tegen ze aan loopt.
//   lopers               { nr: [van, tot, snelheid?] } (tegels): die mensen lopen heen en weer (pakmensen op weg naar een
//                        vergadering). Met een lage snelheid sloffen ze (loopanimatie trager mee).
//   depri                true: de held loopt langzaam en sjokkerig, met hangend hoofd.
//   duwZinnen            wat een pakmens zegt als hij je wegduwt.
//   mompel               { totX, zinnen }: op de achtergrond zegt steeds iemand in beeld iets deprimerends (Q 3-12:
//                        "dit is normaal, zo hoort het, het kan niet anders"). Nooit twee tegelijk of in de maat.
import { TEGEL } from '../config.js';
import { geluid } from '../geluid/Geluid.js';
import { maakZwartWit, zetKleur } from './Hoop.js';

const MOMPEL_ZINNEN = [
  'Zwart-wit. Alle kleuren die ik nodig heb!', 'Dit is normaal.', 'Dit is hoe het hoort.', 'Het kan niet anders!',
  'Zo gaat het nou eenmaal.', 'Grijs is ook een kleur.', 'Nog 38 jaar tot mijn pensioen. Fijn.', 'Kleur leidt alleen maar af.',
  'Niet nadenken. Gewoon doen.', 'Er is geen alternatief.', 'Weer een vergadering. Heerlijk.', 'Alles is prima. Echt.',
  'Ik droom nooit meer. Scheelt tijd.', 'Vroeger wilde ik iets anders. Gek hè?', 'Mijn KPI\'s zijn groen. Nou ja. Grijs.',
  'Dit is normaal. Dit is normaal.', 'Zo hoort het.', 'Ik ben een getal. Een goed getal.', 'Maandag. Altijd maandag.',
];
const DUW_ZINNEN = ['Doe normaal.', 'Ga aan het werk.', 'Niet zo raar doen.', 'Dit is normaal.', 'Wat doe jij nou?', 'Ongepast.'];

export const grijzeWereld = (o = {}) => (scene) => new GrijzeWereld(scene, o);

class GrijzeWereld {
  constructor(scene, o) {
    this.s = scene; this.o = o;
    this.fx = maakZwartWit(scene, 0);
    this.kleur = 0; this.glitch = 0; this.volgendeGlitch = 3;
    this.mompelNa = 1.5; this.mompelLaatst = null; this.mompelZinnen = [];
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
      if (loop) {
        p.loopVan = loop[0] * TEGEL; p.loopTot = (loop[1] + 1) * TEGEL; p.loopKant = 1; p.setFlipX(false);
        p.loopSnel = loop[2] || 38;
        if (p.anims) p.anims.timeScale = Math.max(0.4, p.loopSnel / 38);
      }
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
        const verder = Phaser.Math.Clamp((tx - o.glitchVanaf) / ((o.glitchTot ?? o.glitchVanaf + 60) - o.glitchVanaf), 0, 1);
        // Q 3-12: kleur glitcht naar binnen, steeds vaker en steeds langer.
        this.glitch = 0.08 + Math.random() * 0.15 + verder * (0.35 + Math.random() * 0.6);
        this.volgendeGlitch = Phaser.Math.Linear(6, 0.9, verder) * (0.6 + Math.random() * 0.8);
        s.cameras.main.shake(70, 0.0025);
        if (Math.random() < 0.5) geluid.effect('munt', { toon: 0.5 + Math.random(), volume: 0.25 });
      }
    }
    if (this.glitch > 0) this.glitch -= dt;
    zetKleur(this.fx, this.glitch > 0 ? Math.max(this.kleur, 0.85) : this.kleur);

    if (o.mompel && !s.inGesprek) this.mompelen(dt, tx);

    // Pakmensen lopen heen en weer en duwen je weg als je in de weg loopt.
    (s.lvl.personen || []).forEach((p) => {
      if (!p.duwt) return;
      if (p.duwPauze > 0) p.duwPauze -= dt;
      if (p.loopVan != null && !s.inGesprek) {
        p.x += p.loopKant * p.loopSnel * dt;
        if (p.x > p.loopTot) { p.x = p.loopTot; p.loopKant = -1; }
        if (p.x < p.loopVan) { p.x = p.loopVan; p.loopKant = 1; }
        p.setFlipX(p.loopKant < 0);
        if (p.wolkje) p.wolkje.x = p.x;
        if (Math.abs(held.x - p.x) < 12 && Math.abs(held.y - p.y) < 20 && held.neerTijd <= 0) this.duw(p, held, (o.duwZinnen || DUW_ZINNEN)[Math.floor(Math.random() * 6) % (o.duwZinnen || DUW_ZINNEN).length]);
      }
    });
  }

  // Iemand in beeld (niet degene van net, niet je collega die je aanspreekt) zegt iets deprimerends.
  mompelen(dt, tx) {
    const s = this.s; const held = s.held; const m = this.o.mompel;
    if (m.totX != null && tx > m.totX) return;
    this.mompelNa -= dt;
    if (this.mompelNa > 0) return;
    this.mompelNa = 1.8 + Math.random() * 2.6;
    const zicht = s.cameras.main.worldView;
    const wie = (s.lvl.personen || []).filter((p) => p.active && p !== this.mompelLaatst && !p.vanzelf
      && p.x > zicht.x + 20 && p.x < zicht.right - 20 && p.y - p.displayHeight > zicht.y + 50 && p.y < zicht.bottom + 10
      && Math.abs(p.y - held.y) < 140 && !(p.zegt && p.zegt.active));
    if (!wie.length) return;
    const p = Phaser.Utils.Array.GetRandom(wie);
    const zinnen = m.zinnen || MOMPEL_ZINNEN;
    let zin; let pogingen = 0;
    do { zin = Phaser.Utils.Array.GetRandom(zinnen); } while (this.mompelZinnen.includes(zin) && ++pogingen < 12);
    this.mompelZinnen.push(zin); if (this.mompelZinnen.length > 6) this.mompelZinnen.shift();
    this.mompelLaatst = p;
    if (s.zegIets) s.zegIets(p, zin);
  }

  zetTerug() { this.kleur = 0; }
}
