// Status Quo: de grondaanval van fase 3 en de aanvallen van fase 4 (De Leegte). Q 2-12.
//
// Grondaanval (fase 3, actie 'grijs'): de bol stijgt boven het middenplatform, de schedels draaien razendsnel en
//   langs de hele vloer scheurt de grond open (gloeiende paarse scheuren, vonken) en op het laatst steken de
//   punten van de pieken er al trillend uit (waarschuwing: ga omhoog!). Dan schieten er in
//   een golf vanuit het midden void-pieken uit de vloer. Daarna zakt de bol uitgeput omlaag: raak hem.
// Fase 4, in het donker:
//   klauw     hij verdwijnt en duikt achter je op, ogen flitsen (rood), dan haalt hij met beide klauwen uit.
//   handen    onder je en naast je scheurt de vloer open en gaat er een oog open; de punt van een piek steekt
//             er al uit, en dan schiet hij omhoog.
//   schedels  schaduwen op de vloer worden groter; daar vallen grijnsmaskers uit het donker (slaan kan).
import { geluid } from '../../geluid/Geluid.js';

const DIEP = 31;
const raakt = Phaser.Geom.Intersects.RectangleToRectangle;

// Q 2-12 ronde 2: duidelijke waarschuwing voor wat uit de grond komt. Een getekende scheur die openbreekt en
// gloeit (sq_scheur), en vlak voor de aanval steekt de punt van de piek er trillend uit.
function scheur(sq, x, diep) {
  const s = sq.scene;
  const c = s.add.sprite(x, sq.vloer + 8, 'sq_scheur', 0).setOrigin(0.5, 1).setDepth(diep).setFlipX(Math.random() < 0.5);
  if (s.anims.exists('sq_scheur_groei')) { c.play('sq_scheur_groei'); c.once('animationcomplete', () => c.active && c.play('sq_scheur_gloei')); }
  return c;
}
function puntje(sq, x, diep, sx = 0.8) {
  const s = sq.scene;
  const p = s.add.sprite(x, sq.vloer + 3, 'sq_piek', 4).setOrigin(0.5, 1).setDepth(diep).setScale(sx, 0);
  s.tweens.add({ targets: p, scaleY: 0.3, duration: 120, ease: 'Back.out' });
  s.tweens.add({ targets: p, x: x + 1, duration: 40, yoyo: true, repeat: -1 });
  return p;
}

function opVloer(sq) { const h = sq.held; return h.opGrond && Math.abs(h.body.bottom - sq.vloer) < 4; }

// ---------------------------------------------------------------- fase 3: grondaanval
export function startGrond(sq) {
  const s = sq.scene;
  sq.t = 1.0;
  sq.zweef(true, sq.vloer - 50);   // boven het middenplatform, maar in beeld
  s.tweens.add({ targets: sq.beeld, x: sq.midden, duration: 700, ease: 'Sine.inOut' });
  if (sq.beeld.anims) sq.beeld.anims.timeScale = 3;
  sq.grond = { g: s.add.graphics().setDepth(8), pieken: [], vonk: 0, scheuren: [], puntjes: [] };
  // de scheuren breken open vanuit het midden naar buiten
  for (let x = sq.van + 34; x < sq.tot - 20; x += 60) {
    s.time.delayedCall(Math.abs(x - sq.midden) * 0.9, () => { if (sq.grond) sq.grond.scheuren.push(scheur(sq, x, 7)); });
  }
  geluid.effect('dash', { toon: 0.3 });
}

export function aanvalGrond(sq) {
  const s = sq.scene; const G = sq.grond; if (!G) return;
  sq.t = 2.2;
  s.cameras.main.shake(400, 0.012); geluid.effect('geraakt', { toon: 0.3 });
  G.g.clear();
  G.puntjes.forEach((p) => p.destroy()); G.puntjes = [];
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
    // Waarschuwing: de scheuren (zie startGrond) en vonken die opstijgen; op het laatst de punten van de pieken.
    if (sq.t < 0.4 && !G.puntjes.length) {
      for (let x = sq.van + 14; x < sq.tot - 8; x += 24) G.puntjes.push(puntje(sq, x, 8));
      s.cameras.main.shake(400, 0.004);
    }
    G.vonk -= dt;
    if (G.vonk <= 0) {
      G.vonk = 0.04;
      const v = s.add.rectangle(Phaser.Math.Between(sq.van + 8, sq.tot - 8), sq.vloer - 2, 2, 2, Math.random() < 0.5 ? 0xffd6f4 : 0xb070ff).setDepth(8);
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
  G.puntjes.forEach((p) => p.destroy());
  G.scheuren.forEach((c) => s.tweens.add({ targets: c, alpha: 0, duration: direct ? 1 : 500, onComplete: () => c.destroy() }));
  G.pieken.forEach((p) => s.tweens.add({ targets: p, scaleY: 0, duration: direct ? 1 : 200, onComplete: () => p.destroy() }));
  if (!direct) sq.zweef(true, sq.vloer + 28);    // uitgeput omlaag: nu kun je hem raken
}

// ---------------------------------------------------------------- fase 4
export function startLeegte(sq, a) {
  const s = sq.scene; const h = sq.held;
  sq.L = { soort: a, g: s.add.graphics().setDepth(DIEP), plekken: [], pieken: [], vlek: [], puntjes: [] };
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
    sq.t = 0.85; sq.toon(null, 'sq_void_heffen');
    sq.L.plekken = [h.x, h.x - 78, h.x + 78].map((x) => Phaser.Math.Clamp(x, sq.van + 20, sq.tot - 20));
    // op elke plek scheurt de vloer open en gaat er een oog open dat naar je kijkt
    sq.L.plekken.forEach((x) => {
      sq.L.vlek.push(scheur(sq, x, DIEP));
      if (s.anims.exists('sq_oog_open')) {
        const o = s.add.sprite(x, sq.vloer - 9, 'sq_oog', 0).setDepth(DIEP).play('sq_oog_open');
        o.once('animationcomplete', () => o.active && o.setFrame(Math.abs(h.x - x) < 20 ? 7 : h.x < x ? 5 : 6));
        sq.L.vlek.push(o);
      }
    });
  } else if (a === 'schedels') {
    sq.t = 0.7; sq.toon(null, 'sq_void_heffen');
    sq.L.plekken = [-2, -1, 0, 1, 2].map((i) => Phaser.Math.Clamp(h.x + i * 44 + Phaser.Math.Between(-8, 8), sq.van + 16, sq.tot - 16));
  }
}

export function aanvalLeegte(sq, a) {
  const s = sq.scene; const L = sq.L; if (!L) return;
  L.g.clear();
  L.puntjes.forEach((p) => p.destroy()); L.puntjes = [];
  L.vlek = L.vlek.filter((v) => { if (v.texture.key !== 'sq_oog') return true; v.destroy(); return false; });
  if (a === 'klauw') {
    sq.t = 0.5; sq.kijk(); sq.beeld.setFlipX(sq.richting < 0);
    if (s.anims.exists('sq_void_klauw')) sq.toon(null, 'sq_void_klauw');
    sq.vx = sq.richting * 110;
    s.time.delayedCall(260, () => { sq.vx = 0; s.cameras.main.shake(160, 0.008); geluid.effect('dash', { toon: 1.3 }); });
  } else if (a === 'handen') {
    sq.t = 0.6; sq.toon(null, 'sq_void_slaan');
    s.cameras.main.shake(200, 0.01); geluid.effect('geraakt', { toon: 0.4 });
    L.plekken.forEach((x) => {
      const p = s.add.sprite(x, sq.vloer + 2, 'sq_piek').setOrigin(0.5, 1).setDepth(DIEP).setScale(1.1, 0);
      if (s.anims.exists('sq_piek')) p.play('sq_piek');
      s.tweens.add({ targets: p, scaleY: 1.1, duration: 90, ease: 'Back.out' });
      L.pieken.push(p);
    });
  } else if (a === 'schedels') {
    sq.t = 1.1; sq.toon(null, 'sq_void_slaan');
    const boven = s.cameras.main.worldView.y - 12;
    L.plekken.forEach((x, i) => s.time.delayedCall(i * 70, () => {
      if (sq.over) return;
      sq.maakMasker(x, boven, Math.PI / 2, 330, DIEP);   // hetzelfde grijnsmasker als in fase 3, nu recht naar beneden
    }));
  }
}

export function werkLeegteBij(sq, dt) {
  const s = sq.scene; const L = sq.L; if (!L) return;
  const h = sq.held;
  if (sq.deel === 'tele') {
    const puls = 0.5 + Math.sin(s.time.now / 45) * 0.5; L.g.clear();
    // handen: scheur en oog staan er al (startLeegte); op het laatst steekt de punt van de piek eruit
    if (L.soort === 'handen' && sq.t < 0.3 && !L.puntjes.length) L.plekken.forEach((x) => L.puntjes.push(puntje(sq, x, DIEP, 1.1)));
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
  L.puntjes.forEach((p) => p.destroy());
  L.vlek.forEach((v) => s.tweens.add({ targets: v, alpha: 0, duration: alles ? 1 : 300, onComplete: () => v.destroy() }));
  L.pieken.forEach((p) => s.tweens.add({ targets: p, scaleY: 0, duration: alles ? 1 : 180, onComplete: () => p.destroy() }));
  if (!alles) sq.toon(null, 'sq_void');
}
