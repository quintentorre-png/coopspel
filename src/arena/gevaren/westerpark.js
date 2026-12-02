// Westerpark (Q 2-12): het gevaar is het wild. Links de oever met de plataan, rechts de treurwilg, in het
// midden de vijver met een houten boogbrug.
// - De reiger staat op de brug (of even in het ondiepe water bij een oever) en pikt naar wie te dichtbij komt.
//   Eerst trekt hij zijn nek in (dan zie je een uitroepteken), dan pikt hij.
// - Karpers springen uit de vijver, net als in het hoofdspel: eerst borrelt het water (gemormel), dan schiet hij
//   recht omhoog en valt terug.
// - Meeuwen duiken vanuit de lucht schuin naar beneden en weer op. Je hoort ze eerst krijsen (uitroepteken boven).
import { toeval, raakt } from '../hulp.js';

const VLOER = 288;
const W = 640;
const WATER = [[194, 262], [418, 494]];        // de twee stukken open vijver (links en rechts van de brug)
// Waar de reiger staat: meestal midden op de brug, soms even in het ondiepe water bij een oever.
const REIGER_PLEK = [[340, 258], [340, 258], [206, 292], [340, 258], [340, 258], [482, 292]];
const REIGER_RONDE = 4.2;   // elke 4,2 s een pik
const KARPER_ELKE = 2.3;
const MEEUW_ELKE = 6.5;

export function westerparkGevaren(s, arena) { return new Westerpark(s, arena); }

const uitroep = (s) => s.add.text(0, 0, '!', {
  fontFamily: 'monospace', fontSize: '12px', fontStyle: 'bold', color: '#fff1a8', stroke: '#1a1423', strokeThickness: 3,
}).setOrigin(0.5, 1).setDepth(46).setVisible(false);

// Het borrelende water vóór een sprong (zelfde plaatje als in het hoofdspel, zie snoekSprong in beweging.js).
export function borrel(s, vis) {
  const key = [`${vis}_gemormel`, 'vijand_Snoek_gemormel'].find((k) => s.textures.exists(k));
  if (!key) return s.add.ellipse(0, 0, 18, 4).setStrokeStyle(1, 0xd8f0ff, 0.9).setDepth(13).setVisible(false);
  const b = s.add.sprite(-999, -999, key).setOrigin(0.5, 1).setScale(0.8).setDepth(13).setVisible(false);
  if (s.anims.exists(`${key}_stil`)) b.play(`${key}_stil`);
  return b;
}

class Westerpark {
  constructor(s, arena) {
    this.s = s; this.a = arena;
    const sp = (tex, schaal) => {
      const o = s.add.sprite(-999, -999, s.textures.exists(tex) ? tex : '__WHITE').setDepth(11).setScale(schaal);
      if (!s.textures.exists(tex)) o.setDisplaySize(24, 24).setTint(0xaaaaaa);
      return o;
    };
    this.reiger = sp('vijand_Reiger', 0.8).setOrigin(0.5, 1);
    this.reigerSein = uitroep(s);
    this.karpers = [0, 1].map(() => ({ beeld: sp('vijand_Karper', 0.7), kring: borrel(s, 'vijand_Karper') }));
    this.meeuwen = [0, 1].map(() => ({ beeld: sp('vijand_Meeuw', 0.8), sein: uitroep(s) }));
    this.pik = null; this.vissen = []; this.duiken = [];
  }

  // ---- reiger
  reigerOp(t) {
    const k = Math.floor(t / REIGER_RONDE);
    const u = t - k * REIGER_RONDE;
    const [x, y] = REIGER_PLEK[Math.floor(k / 2) % REIGER_PLEK.length];
    const dir = toeval(k, 11) < 0.5 ? -1 : 1;
    // 0-2.6 rustig, 2.6-3.3 nek intrekken, 3.3-3.6 pik, daarna terug.
    const fase = u < 2.6 ? 'stil' : u < 3.3 ? 'klaar' : u < 3.65 ? 'pik' : 'stil';
    return { x, y, dir, fase, k };
  }

  // ---- karpers: elke 2,3 s springt er één uit een stuk vijver.
  karperOp(t, j) {
    const k = Math.floor(t / KARPER_ELKE) - j;
    const u = t - k * KARPER_ELKE;     // per sprong: 0-0.9 borrelen, dan recht omhoog en terug
    if (k < 1 || u > 2.3) return null;
    const stuk = WATER[toeval(k, 21) < 0.5 ? 0 : 1];
    const x = stuk[0] + 14 + toeval(k, 22) * (stuk[1] - stuk[0] - 28);
    const dir = toeval(k, 23) < 0.5 ? -1 : 1;
    const hoog = 110 + toeval(k, 24) * 60;
    if (u < 0.9) return { kring: true, x, y: VLOER + 6 };
    const p = (u - 0.9) / 1.3;
    if (p > 1) return null;
    return { x, y: VLOER - 4 - hoog * 4 * p * (1 - p), hoek: p < 0.5 ? -1.4 * dir : 1.4 * dir, dir };
  }

  // ---- meeuwen: duiken schuin van boven naar een plek en weer omhoog.
  meeuwOp(t, j) {
    const k = Math.floor(t / MEEUW_ELKE) - j;
    const u = t - k * MEEUW_ELKE;
    if (k < 1 || u > 3.4) return null;
    const doelX = 40 + toeval(k, 31) * (W - 80);
    const dir = toeval(k, 32) < 0.5 ? -1 : 1;
    const laag = VLOER - 22 - toeval(k, 33) * 150;   // hoe diep hij duikt
    if (u < 0.9) return { sein: true, x: doelX - dir * 150, y: 0 };
    const p = (u - 0.9) / 2.5;
    // Van linksboven naar het doel en weer omhoog naar rechts (of andersom).
    const x = doelX - dir * 150 + dir * 300 * p;
    const y = -20 + (laag + 20) * Math.sin(Math.PI * p);
    return { x, y, dir, duik: p < 0.5 };
  }

  bijwerken(dt, t) {
    const s = this.s;
    // reiger
    const r = this.pik = this.reigerOp(t);
    const dx = r.fase === 'pik' ? r.dir * 10 : r.fase === 'klaar' ? -r.dir * 3 : 0;
    this.reiger.setPosition(r.x + dx, r.y + 2).setFlipX(r.dir < 0);
    const anim = r.fase === 'pik' ? 'vijand_Reiger_duik' : 'vijand_Reiger_stil';
    if (s.anims.exists(anim) && this.reiger.anims.getName() !== anim) this.reiger.play(anim);
    this.reigerSein.setVisible(r.fase === 'klaar').setPosition(r.x, r.y - 52);
    // karpers
    this.vissen = this.karpers.map((c, j) => {
      const p = this.karperOp(t, j);
      c.kring.setVisible(!!(p && p.kring));
      if (p && p.kring) c.kring.setPosition(p.x, p.y);
      const vliegt = p && !p.kring;
      c.beeld.setVisible(!!vliegt);
      if (vliegt) {
        c.beeld.setPosition(p.x, p.y).setRotation(p.hoek).setFlipX(p.dir < 0);
        if (s.anims.exists('vijand_Karper_stil') && !c.beeld.anims.isPlaying) c.beeld.play('vijand_Karper_stil');
      }
      return vliegt ? new Phaser.Geom.Rectangle(p.x - 10, p.y - 8, 20, 16) : null;
    });
    // meeuwen
    this.duiken = this.meeuwen.map((m, j) => {
      const p = this.meeuwOp(t, j);
      m.sein.setVisible(!!(p && p.sein));
      if (p && p.sein) m.sein.setPosition(Phaser.Math.Clamp(p.x, 12, W - 12), 16).setAlpha(Math.floor(t * 8) % 2 ? 1 : 0.5);
      const vliegt = p && !p.sein;
      m.beeld.setVisible(!!vliegt);
      if (vliegt) {
        m.beeld.setPosition(p.x, p.y).setFlipX(p.dir < 0);
        const a = p.duik ? 'vijand_Meeuw_duik' : 'vijand_Meeuw_lopen';
        if (s.anims.exists(a) && m.beeld.anims.getName() !== a) m.beeld.play(a);
      }
      return vliegt ? new Phaser.Geom.Rectangle(p.x - 10, p.y - 8, 20, 14) : null;
    });
  }

  raakt(lijf) {
    const r = this.pik;
    if (r && r.fase === 'pik') {
      const snavel = new Phaser.Geom.Rectangle(r.dir > 0 ? r.x + 4 : r.x - 50, r.y - 40, 46, 34);
      if (raakt(snavel, lijf)) return { x: r.x, k: 2 };
    }
    for (const v of this.vissen) if (v && raakt(v, lijf)) return { x: v.centerX, k: 2 };
    for (const m of this.duiken) if (m && raakt(m, lijf)) return { x: m.centerX, k: 2 };
    return null;
  }

  dreigt(lijf) {
    const r = this.pik;
    if (r && r.fase === 'klaar' && Math.abs(lijf.centerX - r.x) < 56 && lijf.bottom > r.y - 44 && lijf.bottom < r.y + 8) return true;
    return false;
  }
}

