// Status Quo: de nieuwe vormen en het einde (Q 2-12).
//   naarBol     fase 2 -> 3: hij trilt, zakt in elkaar en laat zijn pak achter; uit de kraag stijgt een rokende
//               void-bol met schedels eromheen. Het lege pak blijft op het plein liggen.
//   naarLeegte  fase 3 -> 4: de bol zuigt alle rook en het pak in zich op, het licht valt flikkerend uit, ogen gaan
//               open in het donker en de echte leegte (schaduwwezen met klauwen) rijst uit de vloer.
//   donker      fase 4: alles is zwart behalve een cirkel licht om de held; ogen en schaduwhanden in het donker.
//   ligNeer     na fase 4: de leegte kruipt terug in het pak en hij blijft liggen. Jij maakt hem af zoals je wilt:
//               zwaard (masker eraf), bliksem (hij valt uiteen) of een knuffel (hij lost op in hartjes).
// Art: assets/centraal3/statusquo/sq_bol, sq_void, sq_void_klauw, sq_piek, sq_pak, sq_ligt (maakvormen.py).
import { geluid } from '../../geluid/Geluid.js';

const DIEP = 31;   // boven het donker

export function laadVormen(scene, MAP) {
  const L = scene.load; let nodig = false;
  const strook = (k, b) => { if (!scene.textures.exists(k)) { L.spritesheet(k, `${MAP}${k}.png`, { frameWidth: b, frameHeight: b }); nodig = true; } };
  strook('sq_bol', 128); strook('sq_void', 160); strook('sq_void_klauw', 160); strook('sq_void_roep', 160); strook('sq_void_au', 160); strook('sq_piek', 64);
  ['sq_pak', 'sq_ligt'].forEach((k) => { if (!scene.textures.exists(k)) { L.image(k, `${MAP}${k}.png`); nodig = true; } });
  return nodig;
}

function inzuigen(sq, x, y, n = 18) {
  const s = sq.scene;
  for (let i = 0; i < n; i++) {
    const h = Math.random() * Math.PI * 2; const r = Phaser.Math.Between(50, 110);
    const c = s.add.circle(x + Math.cos(h) * r, y + Math.sin(h) * r, Phaser.Math.Between(3, 7), i % 3 ? 0x2a2238 : 0x6a3a9a, 0.9).setDepth(DIEP);
    s.tweens.add({ targets: c, x, y, scale: 0.2, duration: Phaser.Math.Between(400, 800), delay: i * 30, ease: 'Quad.in', onComplete: () => c.destroy() });
  }
}

// ---------------------------------------------------------------- fase 2 -> 3
export function naarBol(sq, klaar) {
  // Q 3-12: een echte cutscene, alles getekend (geen schalen, geen ronde rookbollen):
  //   1. statusquo_naar3a: de bruut grijpt naar zijn hoofd en loopt leeg, zijn hoofd wordt zwarte rook die
  //      opstijgt en het lege pak valt plat op de grond.
  //   2. statusquo_naar3b: uit het pak krult een rookslierte omhoog, wordt een draaikolk, de bol, en de maskers
  //      springen er een voor een uit.  (Art: art/centraal/sqr3/bouw3.py)
  const s = sq.scene; const oud = sq.beeld; const x = oud.x; const cam = s.cameras.main;
  sq.filmAan();
  if (oud.stop) oud.stop();
  geluid.effect('geraakt', { toon: 0.3 });
  cam.flash(140, 255, 255, 255); cam.shake(300, 0.008);
  const opBeeld = (spr, key, fn) => { const h = (a, fr) => { if (a.key === key) fn(fr.index); }; spr.on('animationupdate', h); spr.once('animationcomplete', () => spr.off('animationupdate', h)); };
  oud.setScale(1); if (oud.clearTint) oud.clearTint();
  oud.play('sq_naar3a');
  opBeeld(oud, 'sq_naar3a', (i) => {
    if (i === 6) { cam.shake(250, 0.006); geluid.effect('dash', { toon: 0.4 }); }                 // hij loopt leeg
    if (i === 13) { cam.flash(120, 60, 40, 80); cam.shake(400, 0.012); geluid.effect('geraakt', { toon: 0.2 }); }   // hoofd wordt rook
    if (i === 18) { cam.shake(200, 0.01); geluid.effect('geraakt', { toon: 0.5 }); }               // pak valt
  });
  oud.once('animationcomplete', () => {
    sq.pak = s.add.image(x, sq.vloer + 1, 'sq_pak').setOrigin(0.5, 1).setDepth(7).setFlipX(oud.flipX);
    oud.destroy();
    const bol = s.add.sprite(x, sq.vloer + 12, 'statusquo_naar3b', 0).setOrigin(0.5, 1).setDepth(9).play('sq_naar3b');
    sq.beeld = bol; sq.nieuweVorm = true;
    geluid.effect('dash', { toon: 0.3 });
    opBeeld(bol, 'sq_naar3b', (i) => {
      if (i === 9) { cam.shake(300, 0.01); geluid.effect('dash', { toon: 0.6 }); }                // de bol is er
      if (i === 12) { cam.flash(160, 255, 255, 255); cam.shake(500, 0.014); geluid.effect('geraakt', { toon: 0.35 }); }   // maskers springen eruit
    });
    bol.once('animationcomplete', () => {
      if (s.anims.exists('sq_bol')) bol.play('sq_bol');
      sq.zweef(true, sq.vloer + 12);
      s.time.delayedCall(350, () => { sq.filmUit(); klaar(); });
    });
  });
}

// ---------------------------------------------------------------- het donker
// Het donker is één groot plaatje (twee keer het scherm) met een zachte lichtcirkel in het midden; dat plaatje
// schuift mee met de held.
function maakLicht(s) {
  if (s.textures.exists('sq_donker')) return;
  const W = s.scale.width * 2, H = s.scale.height * 2;
  const t = s.textures.createCanvas('sq_donker', W, H); const c = t.getContext();
  c.fillStyle = 'rgb(7,4,13)'; c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = 'destination-out';
  const g = c.createRadialGradient(W / 2, H / 2, 22, W / 2, H / 2, 78);
  g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.6, 'rgba(0,0,0,0.8)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.fillRect(0, 0, W, H); t.refresh();
}

function donkerAan(sq) {
  const s = sq.scene; maakLicht(s);
  if (sq.donker) return;
  sq.donker = s.add.image(0, 0, 'sq_donker').setScrollFactor(0).setDepth(30).setAlpha(0);
  sq.donkerA = 0; sq.oogKlok = 0; sq.handKlok = 1.5;
}

// Een oog dat opengaat in het donker, je even aankijkt (en je volgt), soms knippert of boos knijpt, en weer dichtgaat.
// Q 2-12 ronde 2: getekende oog-animatie (sq_oog, art/centraal/sqr2/teken.py) in plaats van ellipsen.
function oog(sq) {
  const s = sq.scene; const cam = s.cameras.main; const W = s.scale.width, H = s.scale.height;
  const heldOpScherm = () => [sq.held.x - cam.worldView.x, sq.held.body.center.y - cam.worldView.y];
  const [hx, hy] = heldOpScherm();
  // niet over de leegte zelf heen (die heeft zijn eigen ogen)
  const b = sq.beeld; const bx = b ? b.x - cam.worldView.x : -999, bt = b ? b.y - cam.worldView.y - 150 : 0;
  const vlakBijBaas = (x, y) => Math.abs(x - bx) < 75 && y > bt;
  let x, y, n = 0;
  do { x = Phaser.Math.Between(16, W - 16); y = Phaser.Math.Between(44, H - 100); n++; }   // hoog in het donker: laag bij de vloer betekent een oog dat een piek aankondigt
  while ((Math.hypot(x - hx, y - hy) < 80 || vlakBijBaas(x, y)) && n < 16);
  if (!s.anims.exists('sq_oog_open')) return;
  const groot = Math.random() < 0.25 ? 2 : 1;
  const paar = Math.random() < 0.6;
  const ogen = (paar ? [-13 * groot, 13 * groot] : [0]).map((dx) => s.add.sprite(x + dx, y + (paar && dx > 0 ? Phaser.Math.Between(-1, 1) : 0), 'sq_oog', 0)
    .setScrollFactor(0).setDepth(DIEP).setScale(groot).play('sq_oog_open'));
  const boos = Math.random() < 0.3;
  let open = false;
  const kijk = () => {
    if (!open) return;
    const [hx2] = heldOpScherm(); const d = hx2 - x;
    ogen.forEach((o) => o.setFrame(boos && Math.abs(d) < 120 ? 7 : d < -40 ? 5 : d > 40 ? 6 : 4));
  };
  ogen[0].once('animationcomplete', () => { open = true; kijk(); });
  const volg = s.time.addEvent({ delay: 120, loop: true, callback: kijk });
  const hold = Phaser.Math.Between(900, 1700);
  // soms één keer knipperen
  if (Math.random() < 0.45) s.time.delayedCall(hold * 0.35, () => {
    open = false; ogen.forEach((o) => o.play('sq_oog_dicht'));
    ogen[0].once('animationcomplete', () => { ogen.forEach((o) => o.play('sq_oog_open')); ogen[0].once('animationcomplete', () => { open = true; kijk(); }); });
  });
  s.time.delayedCall(hold, () => {
    open = false; volg.remove();
    ogen.forEach((o) => o.play('sq_oog_dicht'));
    ogen[0].once('animationcomplete', () => ogen.forEach((o) => o.destroy()));
  });
}

// Een schaduwhand die onderaan het beeld omhoog grijpt en weer wegzakt.
function hand(sq) {
  const s = sq.scene; const W = s.scale.width, H = s.scale.height;
  const x = Math.random() < 0.5 ? Phaser.Math.Between(10, 70) : Phaser.Math.Between(W - 70, W - 10);
  const g = s.add.graphics().setScrollFactor(0).setDepth(DIEP).setPosition(x, H + 40);
  const k = x < W / 2 ? 1 : -1;
  g.lineStyle(6, 0x1a0f26, 1).lineBetween(0, 40, k * 6, 0);
  [-10, -4, 2, 8].forEach((d, i) => { g.lineStyle(3, 0x1a0f26, 1).lineBetween(k * 6, 0, k * (6 + d), -16 - (i % 2) * 6); });
  g.lineStyle(1, 0x6a3a9a, 0.9).lineBetween(0, 40, k * 6, 0);
  s.tweens.add({ targets: g, y: H - 6, duration: 900, ease: 'Sine.out', yoyo: true, hold: 700, onComplete: () => g.destroy() });
}

export function werkDonkerBij(sq, dt) {
  if (!sq.donker) return;
  const s = sq.scene; const cam = s.cameras.main;
  sq.donker.setAlpha(sq.donkerA).setPosition(sq.held.x - cam.worldView.x, sq.held.body.center.y - cam.worldView.y);
  if (sq.donkerA <= 0.01) return;
  if (sq.donkerA < 0.5 || sq.ligt) return;
  sq.oogKlok -= dt; sq.handKlok -= dt;
  if (sq.oogKlok <= 0) { sq.oogKlok = Phaser.Math.FloatBetween(0.25, 0.6); oog(sq); }
  if (sq.handKlok <= 0) { sq.handKlok = Phaser.Math.FloatBetween(2, 3.5); hand(sq); }
}

// ---------------------------------------------------------------- fase 3 -> 4
export function naarLeegte(sq, klaar) {
  const s = sq.scene; const bol = sq.beeld; const x = bol.x; const by = bol.y - 64;
  sq.filmAan(); sq.zweef(true, bol.y);
  geluid.effect('geraakt', { toon: 0.25 });
  // De bol zuigt alles naar zich toe: rook, het lege pak.
  inzuigen(sq, x, by, 26);
  s.cameras.main.shake(1400, 0.006);
  if (sq.pak) { s.tweens.add({ targets: sq.pak, x, y: by + 10, scale: 0.2, alpha: 0, angle: 200, duration: 1000, ease: 'Quad.in', onComplete: () => { sq.pak.destroy(); sq.pak = null; } }); }
  s.tweens.add({ targets: bol, scale: 0.15, angle: 540, duration: 1300, ease: 'Quad.in' });
  // Het licht valt flikkerend uit.
  donkerAan(sq);
  const stappen = [[1300, 0.5], [1420, 0.05], [1520, 0.75], [1600, 0.2], [1700, 0.92]];
  stappen.forEach(([t, a]) => s.time.delayedCall(t, () => { sq.donkerA = a; if (a > 0.6) geluid.effect('geraakt', { toon: 0.2 }); }));
  s.time.delayedCall(1700, () => { bol.destroy(); for (let i = 0; i < 9; i++) s.time.delayedCall(i * 90, () => oog(sq)); });
  // Stilte, ogen... en dan rijst de leegte uit de vloer.
  s.time.delayedCall(2700, () => {
    const v = s.add.sprite(x, sq.vloer, 'sq_void').setOrigin(0.5, 1).setDepth(DIEP).setScale(1, 0.05).setFlipX(sq.held.x > x);
    if (s.anims.exists('sq_void')) v.play('sq_void');
    s.cameras.main.shake(1000, 0.014); s.cameras.main.flash(160, 106, 58, 154);
    geluid.effect('geraakt', { toon: 0.15 });
    inzuigen(sq, x, sq.vloer - 60, 16);
    s.tweens.add({ targets: v, scaleY: 1, duration: 1000, ease: 'Back.out' });
    sq.beeld = v; sq.zweef(false); sq.vy = 0;
    s.time.delayedCall(1200, () => { sq.filmUit(); klaar(); });
  });
}

// ---------------------------------------------------------------- liggen en afmaken
export function ligNeer(sq, klaar) {
  const s = sq.scene; const v = sq.beeld; const x = Phaser.Math.Clamp(v.x, sq.van + 70, sq.tot - 70);
  s.cameras.main.flash(500, 255, 255, 255); s.cameras.main.shake(700, 0.01);
  geluid.effect('geraakt', { toon: 0.3 });
  if (v.stop) v.stop();
  inzuigen(sq, x, sq.vloer - 10, 20);
  s.tweens.add({ targets: v, scaleY: 0, scaleX: 1.4, alpha: 0.3, duration: 900, ease: 'Quad.in', onComplete: () => v.destroy() });
  if (sq.donker) s.tweens.add({ targets: sq, donkerA: 0, duration: 1800, delay: 500 });
  s.time.delayedCall(800, () => {
    const l = s.add.image(x, sq.vloer + 1, 'sq_ligt').setOrigin(0.5, 1).setDepth(8).setAlpha(0).setFlipX(sq.held.x > x);
    s.tweens.add({ targets: l, alpha: 1, duration: 400 });
    sq.beeld = l; sq.ligt = true; sq.afmaakT = 0; sq.afmaakKlaar = klaar;
    s.time.delayedCall(1500, () => { if (sq.ligt && !sq.afgemaakt) s.zegIets && s.zegIets(l, 'Alles... blijft... zoals het... is...'); });
  });
}

function afgelopen(sq, ms = 1600) {
  const s = sq.scene; sq.afgemaakt = true; sq.ligt = false;
  if (sq.donker) { sq.donker.destroy(); sq.donker = null; }
  s.time.delayedCall(ms, () => sq.afmaakKlaar && sq.afmaakKlaar());
}

// Zwaard (of erop springen): het grijze masker vliegt eraf, wat overblijft wordt licht.
export function afmaakSlag(sq) {
  if (sq.afgemaakt) return;
  const s = sq.scene; const l = sq.beeld; const kop = l.x + (l.flipX ? 1 : -1) * 52;
  geluid.effect('raak'); s.hitStop && s.hitStop(120);
  s.cameras.main.flash(300, 255, 244, 176);
  const m = s.textures.exists('sq_masker') ? s.add.image(kop, sq.vloer - 12, 'sq_masker').setDepth(10) : s.add.circle(kop, sq.vloer - 12, 7, 0xf4efe4).setDepth(10);
  s.tweens.add({ targets: m, y: m.y - 90, x: m.x + (l.flipX ? 30 : -30), duration: 900, ease: 'Quad.out' });
  s.tweens.add({ targets: m, alpha: 0, delay: 700, duration: 500, onComplete: () => m.destroy() });
  s.tweens.add({ targets: l, alpha: 0, duration: 1000, delay: 300 });
  sq.munten(l.x, sq.vloer - 10, 16);
  s.hartjes && s.hartjes(l.x, sq.vloer - 20, 8);
  afgelopen(sq);
}

// Bliksem: hij valt uiteen in grijze as die wegwaait.
export function afmaakBliksem(sq) {
  if (sq.afgemaakt) return;
  const s = sq.scene; const l = sq.beeld;
  geluid.effect('raak'); s.cameras.main.flash(250, 200, 230, 255); s.cameras.main.shake(400, 0.01);
  l.setTintFill(0xffffff);
  s.time.delayedCall(150, () => l.clearTint().setTint(0x3a3448));
  for (let i = 0; i < 40; i++) {
    const c = s.add.rectangle(l.x + Phaser.Math.Between(-55, 55), sq.vloer - Phaser.Math.Between(2, 24), 3, 3, i % 4 ? 0x6e6a7c : 0x2a2238).setDepth(9);
    s.tweens.add({ targets: c, x: c.x + Phaser.Math.Between(20, 90), y: c.y - Phaser.Math.Between(20, 80), alpha: 0, duration: Phaser.Math.Between(700, 1400), delay: 200 + i * 15, onComplete: () => c.destroy() });
  }
  s.tweens.add({ targets: l, alpha: 0, scaleY: 0.3, duration: 900, delay: 300 });
  afgelopen(sq);
}

// Knuffel: zelfs hij krijgt liefde. Hij lost op in hartjes.
function afmaakKnuffel(sq) {
  if (sq.afgemaakt) return;
  const s = sq.scene; const l = sq.beeld;
  s.cameras.main.flash(400, 255, 200, 220);
  s.hartjes && s.hartjes(l.x, sq.vloer - 20, 14);
  s.tweens.add({ targets: l, alpha: 0, duration: 1400, delay: 400 });
  s.time.delayedCall(300, () => s.zegIets && s.zegIets(l, 'Oh... dit... wist ik niet.'));
  afgelopen(sq, 2200);
}

export function werkAfmakenBij(sq, dt) {
  if (!sq.ligt || sq.afgemaakt) return;
  const s = sq.scene; const h = sq.held;
  sq.afmaakT += dt;
  const dichtbij = Math.abs(h.x - sq.beeld.x) < 70 && Math.abs(h.body.bottom - sq.vloer) < 10;
  if (dichtbij && s.besturing && s.besturing.net('omlaag') && h.knuffelNu && h.knuffelNu()) { h.kijkt = sq.beeld.x < h.x ? -1 : 1; afmaakKnuffel(sq); return; }
  if (h.pogo && h.body.velocity.y > -20 && Phaser.Geom.Intersects.RectangleToRectangle(sq.vlak, h.raakVak)) { h.stuiter && h.stuiter(); afmaakSlag(sq); return; }
  if (sq.afmaakT > 30) {   // niets gedaan: hij lost vanzelf op in rook
    sq.rook(sq.beeld.x, sq.vloer, 16); s.tweens.add({ targets: sq.beeld, alpha: 0, duration: 900 }); afgelopen(sq);
  }
}
