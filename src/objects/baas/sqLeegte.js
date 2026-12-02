// Status Quo: de grondaanval van fase 3 en de aanvallen van fase 4 (De Leegte). Q 2-12.
//
// Grondaanval (fase 3, actie 'grijs'): de bol stijgt boven het middenplatform, de schedels draaien razendsnel en
//   langs de hele vloer gloeien rode scheuren op en stijgen vonken (waarschuwing: ga omhoog!). Dan schieten er in
//   een golf vanuit het midden void-pieken uit de vloer. Daarna zakt de bol uitgeput omlaag: raak hem.
// Fase 4, in het donker:
//   klauw     hij verdwijnt en duikt achter je op, ogen flitsen (rood), dan haalt hij met beide klauwen uit.
//   handen    onder je en naast je gaan ogen open in de vloer; daar schieten pieken omhoog.
//   schedels  schaduwen op de vloer worden groter; daar vallen grijnsmaskers uit het donker (slaan kan).
import { geluid } from '../../geluid/Geluid.js';

const DIEP = 31;
const raakt = Phaser.Geom.Intersects.RectangleToRectangle;

function opVloer(sq) { const h = sq.held; return h.opGrond && Math.abs(h.body.bottom - sq.vloer) < 4; }

// ---------------------------------------------------------------- fase 3: grondaanval
export function startGrond(sq) {
  const s = sq.scene;
  sq.t = 1.0;
  sq.zweef(true, sq.vloer - 50);   // boven het middenplatform, maar in beeld
  s.tweens.add({ targets: sq.beeld, x: sq.midden, duration: 700, ease: 'Sine.inOut' });
  if (sq.beeld.anims) sq.beeld.anims.timeScale = 3;
  sq.grond = { g: s.add.graphics().setDepth(8), pieken: [], vonk: 0 };
  geluid.effect('dash', { toon: 0.3 });
}

export function aanvalGrond(sq) {
  const s = sq.scene; const G = sq.grond; if (!G) return;
  sq.t = 2.2;
  s.cameras.main.shake(400, 0.012); geluid.effect('geraakt', { toon: 0.3 });
  G.g.clear();
  for (let x = sq.van + 14; x < sq.tot - 8; x += 24) {
    const p = s.add.sprite(x, sq.vloer + 2, 'sq_piek').setOrigin(0.5, 1).setDepth(8).setScale(0.8, 0);
    if (s.anims.exists('sq_piek')) p.play({ key: 'sq_piek', startFrame: Phaser.Math.Between(0, 4) });
    s.tweens.add({ targets: p, scaleY: 0.8, duration: 160, delay: Math.abs(x - sq.beeld.x) * 1.1, ease: 'Back.out' });
    G.pieken.push(p);
  }
}

export function werkGrondBij(sq, dt) {
  const s = sq.scene; const G = sq.grond; if (!G) return;
  if (sq.deel === 'tele') {
    // Waarschuwing: scheuren die steeds feller rood gloeien, en vonken die opstijgen.
    const p = 1 - Math.max(0, sq.t) / 1.0; const puls = 0.5 + Math.sin(s.time.now / 50) * 0.5;
    G.g.clear();
    for (let x = sq.van + 6; x < sq.tot - 6; x += 18) {
      const k = (x * 7) % 5;
      G.g.lineStyle(2, puls > 0.5 ? 0xff6a50 : 0xd64045, 0.5 + p * 0.5 * puls);
      G.g.beginPath(); G.g.moveTo(x, sq.vloer); G.g.lineTo(x + 4, sq.vloer - 3 - k); G.g.lineTo(x + 9, sq.vloer - 1); G.g.lineTo(x + 13, sq.vloer - 4 - (k % 3)); G.g.strokePath();
    }
    G.g.fillStyle(0xd64045, 0.2 + p * 0.35 * puls).fillRect(sq.van, sq.vloer - 10, sq.tot - sq.van, 10);
    G.vonk -= dt;
    if (G.vonk <= 0) {
      G.vonk = 0.04;
      const v = s.add.rectangle(Phaser.Math.Between(sq.van + 8, sq.tot - 8), sq.vloer - 2, 2, 2, Math.random() < 0.5 ? 0xff7a50 : 0xb070ff).setDepth(8);
      s.tweens.add({ targets: v, y: v.y - Phaser.Math.Between(16, 40), alpha: 0, duration: 600, onComplete: () => v.destroy() });
    }
  } else if (sq.deel === 'aanval' && opVloer(sq)) {
    const h = sq.held;
    const hier = G.pieken.find((p) => p.scaleY > 0.4 && Math.abs(p.x - h.x) < 16);
    if (hier && h.raak(hier.x)) s.hud.werkBij();
  }
}

export function naGrond(sq, direct = false) {
  const s = sq.scene; const G = sq.grond; if (!G) return;
  sq.grond = null;
  if (sq.beeld.anims) sq.beeld.anims.timeScale = 1;
  G.g.destroy();
  G.pieken.forEach((p) => s.tweens.add({ targets: p, scaleY: 0, duration: direct ? 1 : 200, onComplete: () => p.destroy() }));
  if (!direct) sq.zweef(true, sq.vloer + 28);    // uitgeput omlaag: nu kun je hem raken
}

// ---------------------------------------------------------------- fase 4
export function startLeegte(sq, a) {
  const s = sq.scene; const h = sq.held;
  sq.L = { soort: a, g: s.add.graphics().setDepth(DIEP), plekken: [], pieken: [] };
  if (a === 'klauw') {
    sq.t = 0.8; sq.weg = true;
    s.tweens.add({ targets: sq.beeld, alpha: 0, duration: 180, onComplete: () => {
      const kant = h.x < (sq.van + sq.tot) / 2 ? 1 : -1;
      sq.beeld.x = Phaser.Math.Clamp(h.x + kant * 72, sq.van + 40, sq.tot - 40);
      sq.kijk(); sq.beeld.setFlipX(sq.richting < 0);
      s.tweens.add({ targets: sq.beeld, alpha: 1, duration: 160, onComplete: () => { sq.weg = false; } });
    } });
    geluid.effect('dash', { toon: 0.5 });
  } else if (a === 'handen') {
    sq.t = 0.85;
    sq.L.plekken = [h.x, h.x - 78, h.x + 78].map((x) => Phaser.Math.Clamp(x, sq.van + 20, sq.tot - 20));
  } else if (a === 'schedels') {
    sq.t = 0.7;
    sq.L.plekken = [-2, -1, 0, 1, 2].map((i) => Phaser.Math.Clamp(h.x + i * 44 + Phaser.Math.Between(-8, 8), sq.van + 16, sq.tot - 16));
  }
}

export function aanvalLeegte(sq, a) {
  const s = sq.scene; const L = sq.L; if (!L) return;
  L.g.clear();
  if (a === 'klauw') {
    sq.t = 0.5; sq.kijk(); sq.beeld.setFlipX(sq.richting < 0);
    if (s.anims.exists('sq_void_klauw')) sq.toon(null, 'sq_void_klauw');
    sq.vx = sq.richting * 110;
    s.time.delayedCall(260, () => { sq.vx = 0; s.cameras.main.shake(160, 0.008); geluid.effect('dash', { toon: 1.3 }); });
  } else if (a === 'handen') {
    sq.t = 0.6;
    s.cameras.main.shake(200, 0.01); geluid.effect('geraakt', { toon: 0.4 });
    L.plekken.forEach((x) => {
      const p = s.add.sprite(x, sq.vloer + 2, 'sq_piek').setOrigin(0.5, 1).setDepth(DIEP).setScale(1.1, 0);
      if (s.anims.exists('sq_piek')) p.play('sq_piek');
      s.tweens.add({ targets: p, scaleY: 1.1, duration: 90, ease: 'Back.out' });
      L.pieken.push(p);
    });
  } else if (a === 'schedels') {
    sq.t = 1.1;
    const boven = s.cameras.main.worldView.y - 12;
    L.plekken.forEach((x, i) => s.time.delayedCall(i * 70, () => {
      if (sq.over) return;
      const m = s.textures.exists('sq_masker') ? s.add.image(x, boven, 'sq_masker').setDepth(DIEP) : s.add.circle(x, boven, 8, 0xf4efe4).setDepth(DIEP);
      sq.dingen.push({ soort: 'masker', beeld: m, vx: 0, vy: 330, t: 2 });
    }));
  }
}

export function werkLeegteBij(sq, dt) {
  const s = sq.scene; const L = sq.L; if (!L) return;
  const h = sq.held;
  if (sq.deel === 'tele') {
    const puls = 0.5 + Math.sin(s.time.now / 45) * 0.5; L.g.clear();
    if (L.soort === 'handen') L.plekken.forEach((x) => {
      // een oog dat opengaat in de vloer
      const open = Math.min(1, (0.85 - sq.t) / 0.4);
      L.g.fillStyle(0x6a3a9a, 0.5 + puls * 0.4).fillEllipse(x, sq.vloer - 1, 34, 6);
      L.g.fillStyle(0xe8e4f0, 1).fillEllipse(x, sq.vloer - 2, 16, 5 * open);
      L.g.fillStyle(0xd64045, 1).fillCircle(x, sq.vloer - 2, 2 * open);
    });
    if (L.soort === 'schedels') L.plekken.forEach((x) => {
      const groot = 1 - Math.max(0, sq.t) / 0.7;
      L.g.fillStyle(0x000000, 0.5).fillEllipse(x, sq.vloer - 1, 8 + groot * 18, 4 + groot * 2);
      L.g.lineStyle(1, 0xb070ff, 0.4 + puls * 0.5).strokeEllipse(x, sq.vloer - 1, 8 + groot * 18, 4 + groot * 2);
    });
  } else if (sq.deel === 'aanval') {
    if (L.soort === 'handen' && L.pieken.some((p) => p.scaleY > 0.5 && Math.abs(p.x - h.x) < 20) && h.body.bottom > sq.vloer - 56 && h.raak(h.x)) s.hud.werkBij();
    if (L.soort === 'klauw' && sq.t < 0.32 && sq.t > 0.08) {
      const x0 = sq.beeld.x; const r = new Phaser.Geom.Rectangle(sq.richting > 0 ? x0 : x0 - 88, sq.vloer - 100, 88, 100);
      if (raakt(r, h.raakVak) && h.raak(x0)) s.hud.werkBij();
    }
  }
}

export function naLeegte(sq, a, alles = false) {
  const s = sq.scene; const L = sq.L; if (!L) return;
  sq.L = null; sq.weg = false; sq.vx = 0;
  if (sq.beeld && sq.beeld.setAlpha && !alles) sq.beeld.setAlpha(1);
  L.g.destroy();
  L.pieken.forEach((p) => s.tweens.add({ targets: p, scaleY: 0, duration: alles ? 1 : 180, onComplete: () => p.destroy() }));
  if (!alles) sq.toon(null, 'sq_void');
}
