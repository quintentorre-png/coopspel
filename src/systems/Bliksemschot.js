// De kracht van energiecoöperaties (beloning na het Olie-Monster, Zuidoost deel 4, Q 30-11):
// het bliksemschot. Geen eigen knop meer (Q 30-11): houd de slaanknop (X; telefoon: X) 1 seconde (Q 30-11, eerst 1,5)
// vast, de held laadt zichtbaar op, en bij loslaten schiet hij. Geen wachttijd daarna.
// Een flits schiet recht vooruit en raakt wat hij tegenkomt, ook wat te hoog of te ver is voor je zwaard.
// Bij loslaten de Zeus-worp (heldz_werpen): bliksem slaat in je hand, dan gooi je hem. held.laadtBliksem (0 tot 1) tijdens opladen, scene.events 'bliksem-werp' bij het loslaten van de schicht.
// Aan: vaardigheden.bliksem (bewaard in de registry en in de browser). Testen: ?bliksem in de link.
// Geven na de baas: geefBliksem(scene). Werkt hetzelfde als de schildstoot (Schildstoot.js).

import { geluid } from '../geluid/Geluid.js';

const SLEUTEL = 'coopspel_bliksem';
export const BLIKSEM = { OPLADEN_MS: 1000, SNELHEID: 520, BEREIK: 300, KRACHT: 2 };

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

// Hoe ver is het opladen (0 = niet aan het laden, 1 = vol)? Voor het icoontje in beeld.
export function bliksemKlaar(scene) {
  if (!scene.bliksemLaadT) return 0;
  return Math.min(1, (scene.time.now - scene.bliksemLaadT) / BLIKSEM.OPLADEN_MS);
}

// Elke frame vanuit LevelScene.
export function werkBliksemBij(scene, dt) {
  const held = scene.held;
  const b = scene.besturing;
  const kan = scene.vaardigheden && scene.vaardigheden.bliksem && !held.knuffelt && !held.klimt && !scene.inGesprek;
  if (kan && b.net('sla')) scene.bliksemLaadT = scene.time.now;
  if (!kan || !b.vast('sla')) {
    // Losgelaten: vol geladen? Dan schieten.
    if (kan && scene.bliksemLaadT && bliksemKlaar(scene) >= 1) werp(scene);
    scene.bliksemLaadT = 0;
  }
  const laad = bliksemKlaar(scene);
  held.laadtBliksem = laad;
  tekenLading(scene, laad);
  // Tijdens de worp op de grond even stilstaan (in de lucht mag je doorzweven).
  if (held.werpTijd > 0 && held.opGrond) held.setVelocityX(held.body.velocity.x * 0.6);
  (scene.flitsen || []).forEach((f) => beweeg(scene, f, dt));
  if (scene.flitsen) scene.flitsen = scene.flitsen.filter((f) => f.actief);
}

// Opladen laten zien: vonkjes die naar de held toe trekken, en vol = een knetterende gele gloed.
function tekenLading(scene, laad) {
  if (!scene.ladingBeeld) scene.ladingBeeld = scene.add.graphics().setDepth(13);
  const g = scene.ladingBeeld; g.clear();
  // Pas na een kort tikje laten zien, zodat gewoon slaan er niet onrustig uitziet.
  if (laad < 0.12) { scene.ladingVol = false; return; }
  const held = scene.held; const t = scene.time.now;
  const x = held.x; const y = held.body.top + 14;
  if (laad < 1) {
    const n = 2 + Math.floor(laad * 6);
    for (let i = 0; i < n; i++) {
      const hoek = i * 2.4 + t / 140; const r = 22 - ((t / 6 + i * 37) % 18);
      g.fillStyle(i % 2 ? 0xffffff : 0xf2d23d, 0.9).fillRect(Math.round(x + Math.cos(hoek) * r), Math.round(y + Math.sin(hoek) * r * 0.8), 2, 2);
    }
    g.lineStyle(1, 0xf2d23d, 0.5).strokeCircle(x, y, 6 + laad * 8);
  } else {
    if (!scene.ladingVol) {
      scene.ladingVol = true;
      geluid.effect('munt', { toon: 1.4, volume: 0.25 });
      const ring = scene.add.circle(x, y, 8, 0xfff4b0, 0.7).setDepth(13);
      scene.tweens.add({ targets: ring, scale: 2.5, alpha: 0, duration: 200, onComplete: () => ring.destroy() });
    }
    const flikker = Math.floor(t / 60) % 2;
    g.fillStyle(0xf2d23d, flikker ? 0.35 : 0.2).fillCircle(x, y, 15);
    for (let i = 0; i < 3; i++) {
      const hoek = t / 90 + i * 2.1;
      const ax = x + Math.cos(hoek) * 10; const ay = y + Math.sin(hoek) * 10;
      g.lineStyle(1, 0xffffff, 1).lineBetween(ax, ay, ax + Math.cos(hoek + 1) * 5, ay + Math.sin(hoek + 1) * 5);
    }
  }
}

// Zeus-worp (Q 30-11): arm omhoog, de bliksem slaat uit de lucht in je hand, dan gooi je hem.
// De animatie heldz_werpen duurt 11 beelden op 24 per seconde; bij beeld 9 laat je los.
const WERP_MS = 470, LOS_MS = 370, INSLAG_MS = 130;
function werp(scene) {
  const held = scene.held;
  held.werpTijd = WERP_MS;
  held.herstartWerp = true;
  scene.time.delayedCall(INSLAG_MS, () => inslag(scene));
  scene.time.delayedCall(LOS_MS, () => { if (held.active && !(held.terugslag > 0)) schiet(scene); });
}

// Een bliksem uit de lucht in de opgeheven hand.
function inslag(scene) {
  const held = scene.held;
  if (!held.active) return;
  const kant = held.kijkt;
  const hx = held.x + kant * 6, hy = held.body.bottom - 78;
  const top = scene.cameras.main.worldView.y - 4;
  const g = scene.add.graphics().setDepth(14);
  const punten = [[hx + Phaser.Math.Between(-30, 30), top]];
  const n = 7;
  for (let i = 1; i < n; i++) {
    const t = i / n;
    punten.push([Phaser.Math.Linear(punten[0][0], hx, t) + Phaser.Math.Between(-9, 9), Phaser.Math.Linear(top, hy, t)]);
  }
  punten.push([hx, hy]);
  const lijn = (dik, kleur, a) => { g.lineStyle(dik, kleur, a).beginPath().moveTo(...punten[0]); punten.forEach((p) => g.lineTo(...p)); g.strokePath(); };
  lijn(7, 0xf2b33d, 0.45); lijn(3, 0xfff4b0, 1); lijn(1, 0xffffff, 1);
  const gloed = scene.add.circle(hx, hy, 8, 0xfff4b0, 0.9).setDepth(13);
  scene.tweens.add({ targets: gloed, scale: 2.6, alpha: 0, duration: 240, onComplete: () => gloed.destroy() });
  scene.tweens.add({ targets: g, alpha: 0, duration: 200, delay: 60, onComplete: () => g.destroy() });
  scene.cameras.main.flash(60, 255, 244, 176, false);
}

function schiet(scene) {
  const held = scene.held;
  scene.events.emit('bliksem-werp', held);
  geluid.effect('dash', { toon: 1.3 });
  const kant = held.kijkt;
  const y = held.body.bottom - 39; // de hand bij het loslaten
  const f = { x: held.x + kant * 32, y, kant, weg: 0, actief: true, geraakt: new Set(),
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
  // Een geworpen schicht: lange gekartelde staart, punt vooraan, zijtakjes die flikkeren.
  const punten = [];
  for (let i = 0; i <= 8; i++) punten.push([f.x - f.kant * i * 6, f.y + (i % 2 ? -4 : 4) * (0.5 + 0.5 * Math.sin(t / 25 + i * 1.7))]);
  const lijn = (pp, dik, kleur, a) => { g.lineStyle(dik, kleur, a).beginPath().moveTo(...pp[0]); pp.forEach((p) => g.lineTo(...p)); g.strokePath(); };
  lijn(punten, 8, 0xf2b33d, 0.35); lijn(punten, 4, 0xfff4b0, 0.9); lijn(punten, 2, 0xffffff, 1);
  for (let i = 2; i <= 6; i += 2) {
    const [px, py] = punten[i]; const op = Math.sin(t / 20 + i) > 0 ? -1 : 1;
    lijn([[px, py], [px - f.kant * 4, py + op * 6], [px - f.kant * 2, py + op * 10]], 1, 0xfff4b0, 0.9);
  }
  // De punt: een pijlvormige kop.
  g.fillStyle(0xffffff, 1).fillTriangle(f.x + f.kant * 6, f.y, f.x - f.kant * 2, f.y - 5, f.x - f.kant * 2, f.y + 5);
  g.fillStyle(0xfff4b0, 0.8).fillCircle(f.x, f.y, 4);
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
