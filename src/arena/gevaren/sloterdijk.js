// Station Sloterdijk (Q 2-12, ronde 2): drie verdiepingen. Beneden de hal met incheckpalen, in het midden twee
// perrons met roltrappen, bovenin het hoge perron langs het spoor.
// Op het spoor (Q): je kunt NIET op de trein staan en er staat geen trein stil als platform. Eerst gaat het rode
// waarschuwingslicht knipperen, dan gebeurt een van twee dingen:
// - een intercity raast met grote vaart voorbij: wie dan boven staat (en niet hoog genoeg springt) wordt geraakt;
// - een sprinter komt rustig binnen, stopt, zet een groep reizigers af en rijdt weer weg: geen schade. De
//   reizigers lopen over het hoge perron het station uit en duwen je een eindje mee.
// Verder: een zakenman met rolkoffer rent boven naar de stilstaande sprinter (de koffer raakt je), en af en toe
// stroomt een mensenmassa door de hal beneden. (Gewone reizigers, geen vijanden.)
import { toeval, raakt, zacht, randSein } from '../hulp.js';
import { Menigte } from './menigte.js';

export const BOVEN = 144;        // bovenkant van het hoge perron (rails op dezelfde hoogte)
const W = 560;
const HAL = 288;
const SPR_B = 459; const IC_B = 347; const TREIN_H = 39;   // de plaatjes: sprinter (3 wagons) en intercity (kop + 2)
const RONDE = 24;                // elke 24 seconden iets op het spoor
const SEIN = 2.5;                // zo lang knippert het licht vooraf
const MASSA_ELKE = 30; const MASSA_START = 9; const MENSEN = 11; const UITSTAPPERS = 7;

export function sloterdijkGevaren(s, arena) { return new Sloterdijk(s, arena); }

class Sloterdijk {
  constructor(s, arena) {
    this.s = s; this.a = arena;
    const wagen = (tex, b, kleur) => {
      const im = s.add.image(-999, BOVEN, s.textures.exists(tex) ? tex : '__WHITE').setOrigin(0.5, 1).setDepth(-1);
      if (!s.textures.exists(tex)) im.setDisplaySize(b, TREIN_H).setTint(kleur);
      return im;
    };
    this.sprinter = wagen('sl_sprinter', SPR_B, 0xdfe6f0);
    this.ic = wagen('sl_intercity', IC_B, 0xf2c230);
    this.seinL = randSein(s, 0xff5544); this.seinR = randSein(s, 0xff5544);
    // Het waarschuwingslicht: een paal met twee rode lampen aan elk eind van het hoge perron.
    this.lampen = [18, W - 18].map((x) => {
      const c = s.add.container(x, BOVEN).setDepth(-0.5);
      c.add(s.add.rectangle(0, -26, 3, 52, 0x3a3c4c).setOrigin(0.5, 0.5));
      c.add(s.add.rectangle(0, -52, 16, 9, 0x1a1423).setStrokeStyle(1, 0x6e6a7c));
      const a = s.add.circle(-4, -52, 3, 0x551a1a); const b = s.add.circle(4, -52, 3, 0x551a1a);
      c.add([a, b]); c.lamp = [a, b];
      return c;
    });
    this.menigte = new Menigte(s, MENSEN, { diepte: 30, zout: 7 });
    this.reizigers = new Menigte(s, UITSTAPPERS, { diepte: 9, zout: 13 });
    const zm = s.textures.exists('vijand_Zakenman2') ? 'vijand_Zakenman2' : '__WHITE';
    this.zakenman = s.add.sprite(-999, BOVEN, zm).setOrigin(0.5, 1).setScale(0.9).setDepth(9);
    if (zm === '__WHITE') this.zakenman.setDisplaySize(16, 40).setTint(0x334455);
    this.koffer = s.add.image(-999, BOVEN, s.textures.exists('sl_rolkoffer') ? 'sl_rolkoffer' : '__WHITE').setOrigin(0.5, 1).setDepth(9);
    if (!s.textures.exists('sl_rolkoffer')) this.koffer.setDisplaySize(12, 14).setTint(0x2a2a3a);
    this.zmSein = randSein(s);
  }

  // Wat doet het spoor op tijd t?
  spoor(t) {
    const k = Math.floor(t / RONDE); const u = t - k * RONDE;
    const uit = { k, u };
    // De eerste keer stopt er altijd een sprinter; daarna is het ongeveer half om half.
    const snel = k > 0 && toeval(k, 61) < 0.5;
    const dir = toeval(k, 62) < 0.5 ? 1 : -1;
    uit.snel = snel; uit.dir = dir;
    if (u < SEIN) uit.waarschuw = { dir, sterk: u / SEIN };
    if (snel) {
      // Intercity: in 1,7 seconde van de ene kant naar de andere.
      const d = u - SEIN;
      if (d >= 0 && d < 1.7) uit.ic = { x: dir > 0 ? -IC_B / 2 - 20 + d * 760 : W + IC_B / 2 + 20 - d * 760, dir };
    } else {
      // Sprinter: remt af, staat stil (deuren open, reizigers stappen uit), en trekt weer op.
      const d = u - SEIN; const ver = SPR_B / 2 + W / 2 + 40;
      if (d >= 0 && d < 4) uit.sprinter = { x: W / 2 - dir * (1 - zacht(d / 4)) * ver, stil: false };
      else if (d >= 4 && d < 11) uit.sprinter = { x: W / 2, stil: true, open: d - 4 };
      else if (d >= 11 && d < 15) { const e = (d - 11) / 4; uit.sprinter = { x: W / 2 + dir * e * e * ver, stil: false }; }
      // Zakenman: rent naar de stilstaande sprinter (vanaf de andere kant van waar de reizigers heen gaan).
      if (d >= 3 && d < 9) {
        const zdir = toeval(k, 63) < 0.5 ? 1 : -1;
        uit.zakenman = { x: zdir > 0 ? -30 + (d - 3) * 105 : W + 30 - (d - 3) * 105, dir: zdir };
      }
      if (d >= 2.2 && d < 3) uit.zmSein = toeval(k, 63) < 0.5 ? -1 : 1;
    }
    return uit;
  }

  // Reizigers uit de sprinter: stappen bij de deuren uit en lopen naar links of rechts het perron af.
  uitstapperOp(t, i) {
    const k = Math.floor(t / RONDE); const u = t - k * RONDE;
    const snel = k > 0 && toeval(k, 61) < 0.5;
    if (snel) return null;
    const d = u - SEIN - 4.6 - i * 0.5 - toeval(k * 10 + i, 81) * 0.4;
    if (d < 0) return null;
    const deur = W / 2 + [-150, -60, 30, 120][i % 4];
    const dir = toeval(k * 10 + i, 82) < 0.5 ? -1 : 1;
    const v = 38 + toeval(k * 10 + i, 83) * 18;
    const x = deur + dir * v * d;
    if (x < -30 || x > W + 30) return null;
    return { x, y: BOVEN, dir };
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
    return { x, y: HAL + (i % 3), dir };
  }

  bijwerken(dt, t) {
    const sp = this.nu = this.spoor(t);
    if (sp.sprinter) this.sprinter.setPosition(Math.round(sp.sprinter.x), BOVEN).setFlipX(sp.dir < 0).setVisible(true);
    else this.sprinter.setVisible(false);
    if (sp.ic) this.ic.setPosition(Math.round(sp.ic.x), BOVEN).setFlipX(sp.ic.dir < 0).setVisible(true);   // de kop rijdt voorop
    else this.ic.setVisible(false);
    // Waarschuwingslicht: de twee rode lampen knipperen om en om (ook nog terwijl de trein voorbij raast).
    const aan = sp.waarschuw || sp.ic || (sp.sprinter && !sp.sprinter.stil && sp.u < SEIN + 4);
    const om = Math.floor(t * 5) % 2;
    this.lampen.forEach((c) => c.lamp.forEach((l, j) => l.setFillStyle(aan && om === j ? 0xff3322 : 0x551a1a)));
    const cam = this.s.cameras.main.worldView;
    if (sp.waarschuw && sp.dir > 0) this.seinL.toon(-1, Math.max(cam.x, 0) + 6, BOVEN - 20, sp.waarschuw.sterk); else this.seinL.verberg();
    if (sp.waarschuw && sp.dir < 0) this.seinR.toon(1, Math.min(cam.right, W) - 6, BOVEN - 20, sp.waarschuw.sterk); else this.seinR.verberg();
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
    this.reizigers.bijwerken(t, (tt, i) => this.uitstapperOp(tt, i));
  }

  raakt(lijf) {
    const sp = this.nu; if (!sp) return null;
    if (sp.ic) {
      const vak = new Phaser.Geom.Rectangle(sp.ic.x - IC_B / 2 + 4, BOVEN - TREIN_H + 4, IC_B - 8, TREIN_H - 4);
      if (raakt(vak, lijf)) return { x: sp.ic.x - sp.ic.dir * 300, k: 3 };
    }
    if (sp.zakenman) {
      const z = sp.zakenman;
      const vak = new Phaser.Geom.Rectangle(Math.min(z.x, z.x - z.dir * 24) - 2, BOVEN - 40, 30, 40);
      if (raakt(vak, lijf)) return { x: z.x - z.dir * 40, k: 2 };
    }
    return this.reizigers.duwt(lijf, 45) || this.menigte.duwt(lijf, 50);
  }

  // Voor de bot: weg van het hoge perron als het licht knippert en er een intercity komt (de bot weet het
  // niet beter dan jij: bij elk knipperlicht gaat hij liever naar beneden).
  dreigt(lijf) {
    const sp = this.nu; if (!sp) return false;
    if ((sp.waarschuw || sp.ic) && lijf.bottom <= BOVEN + 2 && lijf.bottom > BOVEN - TREIN_H) return true;
    if (sp.zakenman && Math.abs(sp.zakenman.x - lijf.centerX) < 60 && Math.abs(lijf.bottom - BOVEN) < 6) return true;
    return false;
  }
}
