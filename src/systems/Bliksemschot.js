// De kracht van energiecoöperaties (beloning na het Olie-Monster, Zuidoost deel 4, Q 30-11):
// het bliksemschot. Eigen knop (C; telefoon: knop B). Een flits schiet recht vooruit en raakt
// wat hij tegenkomt, ook wat te hoog of te ver is voor je zwaard. Daarna 3 seconden opladen.
// Aan: vaardigheden.bliksem (bewaard in de registry en in de browser). Testen: ?bliksem in de link.
// Geven na de baas: geefBliksem(scene). Werkt hetzelfde als de schildstoot (Schildstoot.js).

const SLEUTEL = 'coopspel_bliksem';
export const BLIKSEM = { OPLADEN_MS: 3000, SNELHEID: 520, BEREIK: 300, KRACHT: 2 };

export function heeftBliksem(scene) {
  if (scene.registry.get('bliksem')) return true;
  if (new URLSearchParams(location.search).has('bliksem')) return true;
  try { return localStorage.getItem(SLEUTEL) === '1'; } catch (e) { return false; }
}

export function geefBliksem(scene) {
  scene.registry.set('bliksem', true);
  if (scene.vaardigheden) scene.vaardigheden.bliksem = true;
  if (scene.held && scene.held.vaardig) scene.held.vaardig.bliksem = true;
  try { localStorage.setItem(SLEUTEL, '1'); } catch (e) { /* alleen deze sessie */ }
}

// Hoe ver is het opladen (0 = net geschoten, 1 = klaar)? Voor het knopje in beeld.
export function bliksemKlaar(scene) {
  if (!scene.bliksemT) return 1;
  return Math.min(1, (scene.time.now - scene.bliksemT) / BLIKSEM.OPLADEN_MS);
}

// Elke frame vanuit LevelScene.
export function werkBliksemBij(scene, dt) {
  const held = scene.held;
  const b = scene.besturing;
  if (scene.vaardigheden && scene.vaardigheden.bliksem && b.net('bliksem') && bliksemKlaar(scene) >= 1
    && !held.knuffelt && !held.klimt && !(held.werpTijd > 0)) werp(scene);
  if (held.werpTijd > 0) held.werpTijd -= dt * 1000;
  (scene.flitsen || []).forEach((f) => beweeg(scene, f, dt));
  if (scene.flitsen) scene.flitsen = scene.flitsen.filter((f) => f.actief);
}

// Q 30-11: niet zomaar schieten, maar werpen als Zeus. De arm gaat omhoog, de bliksem verschijnt in je hand,
// en bij de worp (beeld 5 van heldz_werpen) vliegt hij weg.
function werp(scene) {
  const held = scene.held;
  scene.bliksemT = scene.time.now;
  held.werpTijd = 440;
  if (held.anims) held.play('heldz_werpen', true);
  const gloed = scene.add.circle(held.x - held.kijkt * 6, held.body.top - 4, 5, 0xfff4b0, 0.9).setDepth(13);
  scene.tweens.add({ targets: gloed, scale: 1.8, alpha: 0.3, yoyo: true, duration: 110, onComplete: () => gloed.destroy() });
  scene.time.delayedCall(220, () => { if (held.active) schiet(scene); });
}

function schiet(scene) {
  const held = scene.held;
  scene.bliksemT = scene.time.now;
  const kant = held.kijkt;
  const y = held.body.top + 16;
  const f = { x: held.x + kant * 12, y, kant, weg: 0, actief: true, geraakt: new Set(),
    beeld: scene.add.graphics().setDepth(14), vlak: new Phaser.Geom.Rectangle(0, 0, 26, 14) };
  scene.flitsen = scene.flitsen || [];
  scene.flitsen.push(f);
  // Even een witte flits rond de held.
  const gloed = scene.add.circle(held.x + kant * 10, y, 10, 0xfff4b0, 0.8).setDepth(13);
  scene.tweens.add({ targets: gloed, scale: 2.2, alpha: 0, duration: 180, onComplete: () => gloed.destroy() });
  scene.cameras.main.shake(60, 0.002);
}

function teken(f, t) {
  const g = f.beeld; g.clear();
  // Een zigzag van licht: geel met een witte kern, steeds net anders.
  const punten = [];
  for (let i = 0; i <= 6; i++) punten.push([f.x - f.kant * i * 6, f.y + (i % 2 ? -3 : 3) * (0.6 + 0.4 * Math.sin(t / 30 + i))]);
  g.lineStyle(5, 0xf2b33d, 0.5).beginPath().moveTo(...punten[0]);
  punten.forEach((p) => g.lineTo(...p)); g.strokePath();
  g.lineStyle(2, 0xffffff, 1).beginPath().moveTo(...punten[0]);
  punten.forEach((p) => g.lineTo(...p)); g.strokePath();
  g.fillStyle(0xfff4b0, 1).fillCircle(f.x, f.y, 3);
}

function beweeg(scene, f, dt) {
  const stap = BLIKSEM.SNELHEID * dt;
  f.x += f.kant * stap; f.weg += stap;
  teken(f, scene.time.now);
  f.vlak.setPosition(f.x - (f.kant > 0 ? f.vlak.width : 0), f.y - f.vlak.height / 2);
  // Vijanden die hij raakt (elke vijand één keer). Gedrag kan reageren via v.doorBliksem.
  scene.vijanden.lijst.forEach((v) => {
    if (!v.active || !v.body.enable || v.ko || v.soort.vriendelijk || f.geraakt.has(v)) return;
    if (!Phaser.Geom.Intersects.RectangleToRectangle(f.vlak, v.getBounds())) return;
    f.geraakt.add(v);
    v.doorBliksem = scene.time.now;
    const blok = v.gedrag.some((g) => g.bijBliksem && g.bijBliksem(v) === false);
    if (!blok) v.raak(f.x - f.kant * 40, BLIKSEM.KRACHT);
    if (!v.soort.doorBliksemHeen) stop(scene, f);
  });
  if (!f.actief) return;
  scene.vijanden.controleerSlag(f.vlak, f.x - f.kant * 40, BLIKSEM.KRACHT); // projectielen kapot
  if (scene.baas && scene.baas.raakBliksem) { if (scene.baas.raakBliksem(f.vlak)) { stop(scene, f); return; } }
  else if (scene.baas) scene.baas.raakSlag(f.vlak);
  // Tegen een muur, of te ver: weg.
  if (f.weg > BLIKSEM.BEREIK || scene.lvl.laag.getTileAtWorldXY(f.x, f.y)) stop(scene, f);
}

function stop(scene, f) {
  if (!f.actief) return;
  f.actief = false;
  f.beeld.destroy();
  for (let i = 0; i < 6; i++) {
    const v = scene.add.rectangle(f.x, f.y, 2, 2, i % 2 ? 0xffffff : 0xf2b33d).setDepth(14);
    scene.tweens.add({ targets: v, x: f.x + Phaser.Math.Between(-14, 14), y: f.y + Phaser.Math.Between(-12, 12),
      alpha: 0, duration: 220, onComplete: () => v.destroy() });
  }
}
