// De kracht van energiecoöperaties (beloning na het Olie-Monster, Zuidoost deel 4, Q 30-11):
// het bliksemschot. Geen eigen knop meer (Q 30-11): houd de slaanknop (X; telefoon: X) 1,5 seconde
// vast, de held laadt zichtbaar op, en bij loslaten schiet hij. Geen wachttijd daarna.
// Een flits schiet recht vooruit en raakt wat hij tegenkomt, ook wat te hoog of te ver is voor je zwaard.
// Voor een werpanimatie: held.laadtBliksem (0 tot 1 tijdens opladen) en scene.events 'bliksem-werp' bij het schieten.
// Aan: vaardigheden.bliksem (bewaard in de registry en in de browser). Testen: ?bliksem in de link.
// Geven na de baas: geefBliksem(scene). Werkt hetzelfde als de schildstoot (Schildstoot.js).

import { geluid } from '../geluid/Geluid.js';

const SLEUTEL = 'coopspel_bliksem';
export const BLIKSEM = { OPLADEN_MS: 1500, SNELHEID: 520, BEREIK: 300, KRACHT: 2 };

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
    if (kan && scene.bliksemLaadT && bliksemKlaar(scene) >= 1) schiet(scene);
    scene.bliksemLaadT = 0;
  }
  const laad = bliksemKlaar(scene);
  held.laadtBliksem = laad;
  tekenLading(scene, laad);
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

function schiet(scene) {
  const held = scene.held;
  scene.events.emit('bliksem-werp', held);
  geluid.effect('dash', { toon: 1.3 });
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
