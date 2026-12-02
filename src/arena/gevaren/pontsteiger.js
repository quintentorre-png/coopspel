// Pontsteiger (Houthavens, Q 2-12): de kade met het wachthokje, een houten steiger, een drijvende havenkraan in
// het midden (zie levels.js) en rechts open water.
// - Elke 40 seconden komt de pont aan (rechts). Het dek, de loopbrug en het dak van de brug zijn platforms (je
//   vaart mee). Er stapt een massa reizigers af die over de kraanponton en de steiger naar de kade loopt en het
//   scherm uit: ze duwen je opzij.
// - Huizenbubbels dobberen boven het water, precies als de stuiterbubbels in het hoofdspel (Q 2-12): je kunt er niet
//   op staan en ze doen geen pijn. In stuiterhouding (omlaag in de lucht) stuiter je erop: hoger, je dubbelsprong
//   terug, en hij knapt. Na even groeit er een nieuwe.
// - Vissen springen uit het IJ.
import { toeval, raakt, zacht, maakVlak, schuif, zetUit, koppelVlakken } from '../hulp.js';
import { Menigte } from './menigte.js';
import { borrel } from './westerpark.js';
import { kamer } from '../../samen/Kamer.js';

export const KADE = 272;           // bovenkant van kade, steiger, kraandek en pontdek
const WATER = 288;
const PONT_ELKE = 40; const PONT_START = 12;
const PONT_X = 613;                // midden van de pont als hij ligt (rechts naast de kraan)
const PONT_ONDER = 307;            // onderkant van het plaatje (ligt diep in het water)
const PONT_VLAKKEN = [[8, 236, 35], [80, 162, 54], [86, 148, 77]];   // zie src/levels/ij_dingen.js
// Vier bubbels: boven de steiger, tussen steiger en cabine, boven de giek en boven het open water rechts.
const BUBBELS = [[150, 196], [226, 170], [420, 84], [575, 196]];
const BUBBEL_R = 15;               // straal van het raakvlak (30 x 30, zoals de Stuiterbubbel)
const STUITER = 420;               // stuiterKracht van de Stuiterbubbel (src/objects/vijanden/soorten.js)
const BUBBEL_TERUG = 2.2;          // terugMs 2200, zoals in het hoofdspel
const MENSEN = 8;

export function pontsteigerGevaren(s, arena) { return new Pontsteiger(s, arena); }

class Pontsteiger {
  constructor(s, arena) {
    this.s = s; this.a = arena;
    this.vlakken = [];
    const heeftPont = s.textures.exists('ding_pont');
    this.pont = s.add.image(-999, PONT_ONDER, heeftPont ? 'ding_pont' : '__WHITE').setOrigin(0.5, 1).setDepth(-1);
    if (!heeftPont) this.pont.setDisplaySize(242, 99).setTint(0x8899bb);
    this.pontVlakken = PONT_VLAKKEN.map(([a, b]) => maakVlak(s, this.vlakken, b - a, 6));
    this.menigte = new Menigte(s, MENSEN, { diepte: 9, zout: 3 });
    this.bubbels = BUBBELS.map(([x, y], i) => {
      const tex = s.textures.exists('vijand_Huizenbubbel') ? 'vijand_Huizenbubbel' : '__WHITE';
      const beeld = s.add.sprite(x, y, tex).setScale(0.8).setDepth(-1);
      if (tex === '__WHITE') beeld.setDisplaySize(30, 30).setTint(0xbfe6ff).setAlpha(0.6);
      else if (s.anims.exists('vijand_Huizenbubbel_stil')) beeld.play({ key: 'vijand_Huizenbubbel_stil', startFrame: (i * 3) % s.anims.get('vijand_Huizenbubbel_stil').frames.length });
      return { x, y, i, beeld, weg: 0, nu: y };
    });
    this.vis = s.add.sprite(-999, -999, s.textures.exists('vijand_Snoek') ? 'vijand_Snoek' : '__WHITE').setScale(0.7).setDepth(13);
    this.kring = borrel(s, 'vijand_Snoek');
    this.visVak = null;
    koppelVlakken(s, s.held, this.vlakken);
  }

  koppel(sprite) { koppelVlakken(this.s, sprite, this.vlakken); }

  // Waar is de pont op tijd t? { x, u } of null als hij weg is.
  pontOp(t) {
    const k = Math.floor((t - PONT_START) / PONT_ELKE);
    const u = t - PONT_START - k * PONT_ELKE;
    if (t < PONT_START || u > 20) return null;
    let x;
    if (u < 5) x = PONT_X + (1 - zacht(u / 5)) * 420;
    else if (u < 15) x = PONT_X;
    else x = PONT_X + zacht((u - 15) / 5) * 420;
    return { x, u, k };
  }

  // De reizigers: na het aanleggen stappen ze een voor een af en lopen naar links het scherm uit.
  mensOp(t, i) {
    const k = Math.floor((t - PONT_START) / PONT_ELKE);
    const u = t - PONT_START - k * PONT_ELKE;
    if (t < PONT_START) return null;
    const begin = 5.6 + i * 0.85 + toeval(k * 10 + i, 41) * 0.4;
    if (u < begin) return null;
    const v = 34 + toeval(k * 10 + i, 42) * 18;
    const x = 520 - v * (u - begin);
    if (x < -30) return null;
    return { x, y: KADE, dir: -1 };
  }

  visOp(t) {
    const E = 3.4;
    const k = Math.floor(t / E); const u = t - k * E;
    if (k < 1) return null;
    const p0 = this.pontOp(k * E + 1);
    // Waar de pont ligt springt niks; dan onder de steiger.
    const x0 = p0 ? 110 + toeval(k, 51) * 120 : 500 + toeval(k, 51) * 120;
    const dir = toeval(k, 52) < 0.5 ? -1 : 1;
    // Net als in het hoofdspel: eerst borrelt het water, dan schiet hij recht omhoog en valt terug.
    if (u < 0.9) return { kring: true, x: x0 };
    const p = (u - 0.9) / 1.2;
    if (p > 1) return null;
    return { x: x0, y: WATER - 2 - (90 + toeval(k, 53) * 40) * 4 * p * (1 - p), dir, hoek: p < 0.5 ? -1.4 * dir : 1.4 * dir };
  }

  bijwerken(dt, t) {
    const s = this.s;
    // pont
    const p = this.pontOp(t);
    if (p) {
      this.pont.setPosition(Math.round(p.x), PONT_ONDER + (Math.sin(t * 1.7) > 0.6 ? 1 : 0)).setVisible(true);
      const links = p.x - 121;
      PONT_VLAKKEN.forEach(([a, b, h], i) => schuif(this.pontVlakken[i], links + (a + b) / 2, PONT_ONDER - h, dt));
    } else {
      this.pont.setVisible(false);
      this.pontVlakken.forEach(zetUit);
    }
    // reizigers
    this.menigte.bijwerken(t, (tt, i) => this.mensOp(tt, i));
    // huizenbubbels (dobberen op en neer; geen platform)
    const nu = performance.now() / 1000;
    this.bubbels.forEach((b) => {
      const weg = b.weg > nu;
      b.nu = b.y + Math.sin(t * 2 + b.i * 2) * 5;          // deinen 5, zoals stuiterBubbel()
      if (b.wasWeg && !weg) {                                 // een nieuwe groeit
        b.beeld.setScale(0.24);
        s.tweens.add({ targets: b.beeld, scaleX: 0.8, scaleY: 0.8, duration: 450, ease: 'Back.out' });
      }
      b.wasWeg = weg;
      b.beeld.setVisible(!weg).setPosition(b.x, b.nu);
    });
    // vis
    const v = this.visOp(t);
    this.kring.setVisible(!!(v && v.kring));
    if (v && v.kring) this.kring.setPosition(v.x, WATER + 6);
    const vliegt = v && !v.kring;
    this.vis.setVisible(!!vliegt);
    if (vliegt) {
      this.vis.setPosition(v.x, v.y).setRotation(v.hoek).setFlipX(v.dir < 0);
      if (s.anims.exists('vijand_Snoek_stil') && !this.vis.anims.isPlaying) this.vis.play('vijand_Snoek_stil');
    }
    this.visVak = vliegt ? new Phaser.Geom.Rectangle(v.x - 12, v.y - 7, 24, 14) : null;
  }

  knap(i) {
    const b = this.bubbels[i];
    if (!b || b.weg > performance.now() / 1000) return;
    b.weg = performance.now() / 1000 + BUBBEL_TERUG;
    // Plop: even het knap-plaatje.
    const s = this.s;
    if (s.anims.exists('vijand_Huizenbubbel_ko')) {
      const plop = s.add.sprite(b.beeld.x, b.beeld.y, 'vijand_Huizenbubbel_ko').setScale(0.8).setDepth(-1).play('vijand_Huizenbubbel_ko');
      plop.once('animationcomplete', () => plop.destroy());
    }
  }

  knapVanAnder(i) { this.knap(i); }

  // wie = de sprite (ik, of bij de scheidsrechter een bot). Bubbels doen nooit pijn; alleen wie in
  // stuiterhouding (held.pogo) van boven komt, stuitert (zelfde regel als Vijandbeheer.controleerAanraking).
  raakt(lijf, wie) {
    const nu = performance.now() / 1000;
    if (wie && wie.pogo && wie.pogoVlak && wie.stuiter && wie.body.velocity.y > -20) {
      for (const b of this.bubbels) {
        if (b.weg > nu) continue;
        const vak = new Phaser.Geom.Rectangle(b.x - BUBBEL_R, b.nu - BUBBEL_R, BUBBEL_R * 2, BUBBEL_R * 2);
        if (wie.body.bottom < vak.bottom && raakt(wie.pogoVlak, vak)) {
          this.knap(b.i);
          kamer.stuur('ap', { id: kamer.ik.id, l: this.s.levelNaam, i: b.i });
          wie.stuiter(STUITER);
          return null;
        }
      }
    }
    if (this.visVak && raakt(this.visVak, lijf)) return { x: this.visVak.centerX, k: 2 };
    return this.menigte.duwt(lijf);
  }

  dreigt(lijf) {
    if (this.visVak && Math.abs(this.visVak.centerX - lijf.centerX) < 40) return true;
    return false;
  }
}
