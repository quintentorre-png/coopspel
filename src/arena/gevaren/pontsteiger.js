// Pontsteiger (Houthavens, Q 2-12): de kade met het wachthokje, een brede houten steiger het IJ op, en water.
// - Elke 40 seconden komt de pont aan. Het dek, de loopbrug en het dak van de brug zijn platforms (je vaart mee).
//   Er stapt een massa reizigers af die over de steiger naar de kade loopt en het scherm uit: ze duwen je opzij.
// - Huizenbubbels zweven boven het water. Je kunt erop staan, maar na even knappen ze (en komen later terug).
// - Vissen springen uit het IJ.
import { toeval, raakt, zacht, maakVlak, schuif, zetUit, koppelVlakken } from '../hulp.js';
import { Menigte } from './menigte.js';
import { kamer } from '../../samen/Kamer.js';

export const KADE = 192;           // bovenkant van kade, steiger en pontdek
const PONT_ELKE = 40; const PONT_START = 12;
const PONT_X = 390;                // midden van de pont als hij ligt
const PONT_ONDER = 226;            // onderkant van het plaatje (ligt diep in het water)
const PONT_VLAKKEN = [[8, 236, 35], [80, 162, 54], [86, 148, 77]];   // zie src/levels/ij_dingen.js
const BUBBELS = [[318, 150], [392, 112], [452, 150]];
const BUBBEL_OP = 0.7;             // zolang kun je erop staan
const BUBBEL_TERUG = 5;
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
      else if (s.anims.exists('vijand_Huizenbubbel_stil')) beeld.play({ key: 'vijand_Huizenbubbel_stil', startFrame: i * 3 });
      return { x, y, i, beeld, vlak: maakVlak(s, this.vlakken, 30, 6), weg: 0, op: 0 };
    });
    this.vis = s.add.sprite(-999, -999, s.textures.exists('vijand_Snoek') ? 'vijand_Snoek' : '__WHITE').setScale(0.7).setDepth(13);
    this.kring = s.add.ellipse(0, 0, 18, 4).setStrokeStyle(1, 0xd8f0ff, 0.9).setDepth(13).setVisible(false);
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
    if (u < 5) x = PONT_X + (1 - zacht(u / 5)) * 380;
    else if (u < 15) x = PONT_X;
    else x = PONT_X + zacht((u - 15) / 5) * 380;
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
    const x = 360 - v * (u - begin);
    if (x < -30) return null;
    return { x, y: KADE, dir: -1 };
  }

  visOp(t) {
    const E = 3.4;
    const k = Math.floor(t / E); const u = t - k * E;
    if (k < 1) return null;
    const p0 = this.pontOp(k * E + 1);
    // Waar de pont ligt springt niks; dan onder de steiger.
    const x0 = p0 ? 130 + toeval(k, 51) * 130 : 130 + toeval(k, 51) * 330;
    const dir = toeval(k, 52) < 0.5 ? -1 : 1;
    if (u < 0.7) return { kring: true, x: x0 };
    const p = (u - 0.7) / 1.1;
    if (p > 1) return null;
    return { x: x0 + dir * 26 * p, y: 206 - (70 + toeval(k, 53) * 30) * 4 * p * (1 - p), dir, hoek: (p - 0.5) * 2 * dir };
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
    // huizenbubbels
    const nu = performance.now() / 1000;
    this.bubbels.forEach((b) => {
      const weg = b.weg > nu;
      const y = b.y + Math.sin(t * 1.6 + b.i * 2) * 3;
      b.beeld.setVisible(!weg).setPosition(b.x, y);
      if (weg) { zetUit(b.vlak); b.op = 0; return; }
      schuif(b.vlak, b.x, y - 12, dt);
      // Staat er iemand op (ik, of bij de scheidsrechter een bot)? Dan knapt hij na even.
      const staan = [s.held, ...(kamer.ikBenBaas ? this.a.bots : [])].some((w) => w && w.body && w.body.enable
        && w.body.blocked.down && Math.abs(w.x - b.x) < 20 && Math.abs(w.body.bottom - (y - 12)) < 6);
      b.op = staan ? b.op + dt : Math.max(0, b.op - dt * 0.5);
      b.beeld.setScale(0.8 + (b.op > 0 ? Math.sin(nu * 40) * 0.03 : 0));
      if (b.op > BUBBEL_OP) { this.knap(b.i); kamer.stuur('ap', { id: kamer.ik.id, l: s.levelNaam, i: b.i }); }
    });
    // vis
    const v = this.visOp(t);
    this.kring.setVisible(!!(v && v.kring));
    if (v && v.kring) this.kring.setPosition(v.x, 210).setScale(1 + ((t * 3) % 1)).setAlpha(1 - ((t * 3) % 1) * 0.7);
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
    b.op = 0;
    zetUit(b.vlak);
    // Plop: even het knap-plaatje.
    const s = this.s;
    if (s.anims.exists('vijand_Huizenbubbel_ko')) {
      const plop = s.add.sprite(b.beeld.x, b.beeld.y, 'vijand_Huizenbubbel_ko').setScale(0.8).setDepth(-1).play('vijand_Huizenbubbel_ko');
      plop.once('animationcomplete', () => plop.destroy());
    }
  }

  knapVanAnder(i) { this.knap(i); }

  raakt(lijf) {
    if (this.visVak && raakt(this.visVak, lijf)) return { x: this.visVak.centerX, k: 2 };
    return this.menigte.duwt(lijf);
  }

  dreigt(lijf) {
    return !!(this.visVak && Math.abs(this.visVak.centerX - lijf.centerX) < 40);
  }
}
