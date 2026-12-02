// Station Sloterdijk (Q 2-12): drie verdiepingen. Beneden de hal met incheckpalen, in het midden twee perrons met
// roltrappen, bovenin het hoge perron met het spoor.
// - Boven stopt meestal een sprinter: het dak is dan een platform. Daarna rijdt hij weer weg.
// - Soms dendert er een intercity met grote vaart door. Eerst knipperen de rode lampen en hoor je hem: wie dan op
//   het bovenste perron staat (en niet hoog genoeg springt) wordt geraakt.
// - Een zakenman met rolkoffer rent boven naar zijn trein: de koffer raakt je.
// - Af en toe stroomt een mensenmassa door de hal beneden. Die loopt vóór je langs, je ziet even minder, en ze
//   duwen je mee. (Gewone reizigers, geen vijanden.)
import { toeval, raakt, zacht, maakVlak, schuif, zetUit, koppelVlakken, randSein } from '../hulp.js';
import { Menigte } from './menigte.js';

export const BOVEN = 88;         // bovenkant van het hoge perron (rails op dezelfde hoogte)
const W = 480;
const SPR_B = 459; const IC_B = 347; const TREIN_H = 39;   // de plaatjes: sprinter (3 wagons) en intercity (kop + 2)
const RONDE = 34;
const MASSA_ELKE = 30; const MASSA_START = 9; const MENSEN = 11;

export function sloterdijkGevaren(s, arena) { return new Sloterdijk(s, arena); }

class Sloterdijk {
  constructor(s, arena) {
    this.s = s; this.a = arena;
    this.vlakken = [];
    const wagen = (tex, b, kleur) => {
      const im = s.add.image(-999, BOVEN, s.textures.exists(tex) ? tex : '__WHITE').setOrigin(0.5, 1).setDepth(-1);
      if (!s.textures.exists(tex)) im.setDisplaySize(b, TREIN_H).setTint(kleur);
      return im;
    };
    this.sprinter = wagen('sl_sprinter', SPR_B, 0xdfe6f0);
    this.ic = wagen('sl_intercity', IC_B, 0xf2c230);
    this.dak = maakVlak(s, this.vlakken, SPR_B - 16, 6);
    this.seinL = randSein(s, 0xff5544); this.seinR = randSein(s, 0xff5544);
    this.lampen = [24, 456].map((x) => s.add.circle(x, BOVEN - 52, 3, 0xff3322).setDepth(-0.5).setVisible(false));
    this.menigte = new Menigte(s, MENSEN, { diepte: 30, zout: 7 });
    // De zakenman met zijn rolkoffer.
    const zm = s.textures.exists('vijand_Zakenman2') ? 'vijand_Zakenman2' : '__WHITE';
    this.zakenman = s.add.sprite(-999, BOVEN, zm).setOrigin(0.5, 1).setScale(0.9).setDepth(9);
    if (zm === '__WHITE') this.zakenman.setDisplaySize(16, 40).setTint(0x334455);
    this.koffer = s.add.image(-999, BOVEN, s.textures.exists('sl_rolkoffer') ? 'sl_rolkoffer' : '__WHITE').setOrigin(0.5, 1).setDepth(9);
    if (!s.textures.exists('sl_rolkoffer')) this.koffer.setDisplaySize(12, 14).setTint(0x2a2a3a);
    this.zmSein = randSein(s);
    koppelVlakken(s, s.held, this.vlakken);
  }

  koppel(sprite) { koppelVlakken(this.s, sprite, this.vlakken); }

  // Wat doet het spoor op tijd t?
  spoor(t) {
    const k = Math.floor(t / RONDE); const u = t - k * RONDE;
    const uit = { k, u };
    // Sprinter: komt van links, staat stil, rijdt naar rechts weg.
    if (u < 4) uit.sprinter = { x: W / 2 - (1 - zacht(u / 4)) * 760, v: (1 - u / 4) * 300 };
    else if (u < 16) uit.sprinter = { x: W / 2, v: 0 };
    else if (u < 20) { const d = (u - 16) / 4; uit.sprinter = { x: W / 2 + d * d * 760, v: d * 380 }; }
    // Intercity: niet elke ronde (de eerste ronde nooit). Eerst 2 seconden waarschuwen.
    const ic = k > 0 && toeval(k, 61) < 0.7;
    const dir = toeval(k, 62) < 0.5 ? 1 : -1;
    if (ic && u >= 23 && u < 25) uit.waarschuw = { dir, sterk: (u - 23) / 2 };
    if (ic && u >= 25 && u < 27) uit.ic = { x: dir > 0 ? -300 + (u - 25) * 760 : W + 300 - (u - 25) * 760, dir };
    // Zakenman: rent naar de stilstaande sprinter.
    if (u >= 3 && u < 9) {
      const zdir = toeval(k, 63) < 0.5 ? 1 : -1;
      uit.zakenman = { x: zdir > 0 ? -30 + (u - 3) * 105 : W + 30 - (u - 3) * 105, dir: zdir };
    }
    if (u >= 2.2 && u < 3) uit.zmSein = toeval(k, 63) < 0.5 ? -1 : 1;
    return uit;
  }

  mensOp(t, i) {
    const k = Math.floor((t - MASSA_START) / MASSA_ELKE);
    const u = t - MASSA_START - k * MASSA_ELKE;
    if (t < MASSA_START) return null;
    const dir = toeval(k, 71) < 0.5 ? -1 : 1;
    const begin = i * 0.55 + toeval(k * 20 + i, 72) * 0.5;
    const v = 42 + toeval(k * 20 + i, 73) * 20;
    const x0 = dir < 0 ? W + 20 : -20;
    const x = x0 + dir * v * (u - begin);
    if (u < begin || x < -30 || x > W + 30) return null;
    return { x, y: 208 + (i % 3), dir };
  }

  bijwerken(dt, t) {
    const sp = this.nu = this.spoor(t);
    // sprinter (3 wagons, het dak is één lang platform)
    if (sp.sprinter) {
      this.sprinter.setPosition(Math.round(sp.sprinter.x), BOVEN).setVisible(true);
      schuif(this.dak, sp.sprinter.x, BOVEN - TREIN_H + 1, dt);
    } else { this.sprinter.setVisible(false); zetUit(this.dak); }
    // intercity
    if (sp.ic) {
      this.ic.setPosition(Math.round(sp.ic.x), BOVEN).setFlipX(sp.ic.dir < 0).setVisible(true);   // de kop rijdt voorop
    } else this.ic.setVisible(false);
    // waarschuwing: rode lampen en een sein aan de kant waar hij vandaan komt
    const knipper = sp.waarschuw && Math.floor(t * 6) % 2 === 0;
    this.lampen.forEach((l) => l.setVisible(!!knipper));
    const cam = this.s.cameras.main.worldView;
    if (sp.waarschuw && sp.waarschuw.dir > 0) this.seinL.toon(-1, Math.max(cam.x, 0) + 6, BOVEN - 20, sp.waarschuw.sterk); else this.seinL.verberg();
    if (sp.waarschuw && sp.waarschuw.dir < 0) this.seinR.toon(1, Math.min(cam.right, W) - 6, BOVEN - 20, sp.waarschuw.sterk); else this.seinR.verberg();
    // zakenman
    if (sp.zakenman) {
      const z = sp.zakenman;
      this.zakenman.setPosition(Math.round(z.x), BOVEN).setFlipX(z.dir < 0).setVisible(true);
      if (this.s.anims.exists('vijand_Zakenman2_lopen') && !this.zakenman.anims.isPlaying) this.zakenman.play('vijand_Zakenman2_lopen');
      this.koffer.setPosition(Math.round(z.x - z.dir * 16), BOVEN).setFlipX(z.dir < 0).setVisible(true);
    } else { this.zakenman.setVisible(false); this.koffer.setVisible(false); }
    if (sp.zmSein) {
      if (sp.zmSein > 0) this.zmSein.toon(-1, Math.max(cam.x, 0) + 6, BOVEN - 14, 1); else this.zmSein.toon(1, Math.min(cam.right, W) - 6, BOVEN - 14, 1);
    } else this.zmSein.verberg();
    this.menigte.bijwerken(t, (tt, i) => this.mensOp(tt, i));
  }

  raakt(lijf) {
    const sp = this.nu; if (!sp) return null;
    if (sp.ic) {
      const vak = new Phaser.Geom.Rectangle(sp.ic.x - IC_B / 2 + 4, BOVEN - TREIN_H + 4, IC_B - 8, TREIN_H - 4);
      if (raakt(vak, lijf)) return { x: sp.ic.x - sp.ic.dir * 300, k: 3 };
    }
    if (sp.sprinter && sp.sprinter.v > 40) {
      const vak = new Phaser.Geom.Rectangle(sp.sprinter.x - SPR_B / 2 + 4, BOVEN - TREIN_H + 4, SPR_B - 8, TREIN_H - 4);
      if (raakt(vak, lijf) && lijf.bottom > BOVEN - TREIN_H + 8) return { x: sp.sprinter.x - 300, k: 2 };
    }
    if (sp.zakenman) {
      const z = sp.zakenman;
      const vak = new Phaser.Geom.Rectangle(Math.min(z.x, z.x - z.dir * 24) - 2, BOVEN - 40, 30, 40);
      if (raakt(vak, lijf)) return { x: z.x - z.dir * 40, k: 2 };
    }
    return this.menigte.duwt(lijf, 50);
  }

  dreigt(lijf) {
    const sp = this.nu; if (!sp) return false;
    if ((sp.waarschuw || sp.ic) && lijf.bottom <= BOVEN + 2 && lijf.bottom > BOVEN - TREIN_H) return true;
    if (sp.zakenman && Math.abs(sp.zakenman.x - lijf.centerX) < 60 && Math.abs(lijf.bottom - BOVEN) < 6) return true;
    return false;
  }
}
