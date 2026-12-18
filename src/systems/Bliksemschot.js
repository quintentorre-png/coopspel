// De kracht van energiecoöperaties (beloning na het Olie-Monster, Zuidoost deel 4, Q 30-11):
// het bliksemschot. Geen eigen knop meer (Q 30-11): houd de slaanknop (X; telefoon: X) een halve seconde (Q 1-12, eerst 1)
// vast, de held laadt zichtbaar op en neemt de speerwerphouding aan, en bij loslaten gooit hij. Geen wachttijd daarna.
// Een flits schiet recht vooruit en raakt wat hij tegenkomt, ook wat te hoog of te ver is voor je zwaard.
// Speerworp (Q 1-12, i.p.v. de Zeus-worp met bliksem uit de lucht): tijdens het vasthouden 'mikken' (arm naar achteren),
// bij loslaten een korte worp recht vooruit. Beelden uit heldz_werpen. held.laadtBliksem (0 tot 1) tijdens opladen, scene.events 'bliksem-werp' bij het loslaten van de schicht.
// Aan: vaardigheden.bliksem (bewaard in de registry en in de browser). Testen: ?bliksem in de link.
// Geven na de baas: geefBliksem(scene). Werkt hetzelfde als de schildstoot (Schildstoot.js).

import { geluid } from '../geluid/Geluid.js';

const SLEUTEL = 'coopspel_bliksem';
export const BLIKSEM = { OPLADEN_MS: 500, SNELHEID: 520, BEREIK: 300, KRACHT: 2 };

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
// Per figuur anders (Q 1-12, zie Figuren.js): De Snelle laadt twee keer zo snel op (bliksemvuist, kort en hard),
// De Schutter gooit een bliksempijl die twee keer zo ver gaat en door alle vijanden heen.
const figB = (scene) => (scene.held && scene.held.fig && scene.held.fig.bliksem) || { laad: 1, bereik: 1, kracht: 1, door: 3 };

export function bliksemKlaar(scene) {
  if (!scene.bliksemLaadT) return 0;
  const fb = figB(scene);
  return Math.min(1, (scene.time.now - scene.bliksemLaadT) / (fb.laadMs || BLIKSEM.OPLADEN_MS * fb.laad));
}

// Elke frame vanuit LevelScene.
export function werkBliksemBij(scene, dt) {
  const held = scene.held;
  const b = scene.besturing;
  const kan = scene.vaardigheden && scene.vaardigheden.bliksem && !held.knuffelt && !held.klimt && !scene.inGesprek;
  if (kan && b.net('sla')) scene.bliksemLaadT = scene.time.now;
  if (!kan || !b.vast('sla')) {
    // Losgelaten: vol geladen? Dan schieten.
    if (kan && scene.bliksemLaadT && figB(scene).soort === 'oplaadstoot') {
      // De Snelle: al na een kort tikje telt het; hoe langer geladen, hoe harder.
      const k = bliksemKlaar(scene);
      if (k >= 0.2) krachtStoot(scene, k);
    } else if (kan && scene.bliksemLaadT && bliksemKlaar(scene) >= 1) werp(scene, figB(scene).soort);
    scene.bliksemLaadT = 0;
  }
  const laad = bliksemKlaar(scene);
  held.laadtBliksem = laad;
  tekenLading(scene, laad);
  maakSpeerAnims(scene);
  // Tijdens het mikken en de worp op de grond stilstaan (in de lucht mag je doorzweven).
  if ((held.werpTijd > 0 || laad >= 0.35) && held.opGrond && figB(scene).soort !== 'oplaadstoot') held.setVelocityX(held.body.velocity.x * 0.5);
  raakMetKrachtStoot(scene);
}

// Golven, kettingschijven en schichten bewegen: één keer per frame voor iedereen (Q 18-12: met twee spelers
// bleven die van speler 2 anders stilhangen zodra hij even niet aan de beurt was).
export function werkBliksemEffecten(scene, dt) {
  (scene.golven || []).forEach((gv) => beweegGolf(scene, gv, dt));
  if (scene.golven) scene.golven = scene.golven.filter((gv) => gv.actief);
  (scene.kettingen || []).forEach((k) => beweegKetting(scene, k, dt));
  if (scene.kettingen) scene.kettingen = scene.kettingen.filter((k) => k.actief);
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

// Speerworp (Q 1-12): beeld 8 van heldz_werpen = arm met de bliksem naar achteren (mikken),
// beelden 8 tot 10 = de worp naar voren. Kort en krachtig: de schicht vertrekt meteen.
const WERP_MS = 200, LOS_MS = 60;
function maakSpeerAnims(scene) {
  if (scene.anims.exists('heldz_speerworp') || !scene.textures.exists('heldz_werpen')) return;
  const fr = (lijst) => scene.anims.generateFrameNumbers('heldz_werpen', { frames: lijst });
  scene.anims.create({ key: 'heldz_mikken', frames: fr([8]), frameRate: 1, repeat: -1 });
  scene.anims.create({ key: 'heldz_speerworp', frames: fr([8, 9, 10]), frameRate: 18, repeat: 0 });
}

// Twee spelers (Q 18-12): een worp die later pas vertrekt, moet van de held komen die hem gooide,
// niet van wie er op dat moment toevallig op de scène staat (systems/TweeSpelers.js zet scene.metSpeler).
function metHeld(scene, held, fn) {
  if (scene.held !== held && scene.metSpeler) return scene.metSpeler(held, fn);
  return fn();
}

function werp(scene, soort) {
  const held = scene.held;
  held.werpTijd = soort === 'grondgolf' ? 420 : WERP_MS;
  held.herstartWerp = true;
  const los = soort === 'grondgolf' ? 170 : LOS_MS;   // De Sterke: de golf start als het zwaard de grond raakt
  scene.time.delayedCall(los, () => {
    if (!held.active || held.terugslag > 0) return;
    metHeld(scene, held, () => {
      if (soort === 'grondgolf') grondgolf(scene);
      else if (soort === 'kettingschijf') kettingschijf(scene);
      else schiet(scene);
    });
  });
}

// --- De Sterke (Q 4-12): zwaard in de grond, twee bliksemgolven over de vloer, naar links en naar rechts. ---
const GOLF = { SNELHEID: 280, BEREIK: 170, HOOG: 26 };
function grondgolf(scene) {
  const held = scene.held; const fb = figB(scene);
  const y = held.body.bottom;
  scene.events.emit('bliksem-werp', held, { soort: 'grondgolf', x: Math.round(held.x + held.kijkt * 18), y: Math.round(y) });
  geluid.effect('knockout', { toon: 0.7 });
  scene.cameras.main.shake(160, 0.007);
  const plof = scene.add.ellipse(held.x + held.kijkt * 18, y - 2, 30, 8, 0xfff4b0, 0.9).setDepth(13);
  scene.tweens.add({ targets: plof, scaleX: 3, scaleY: 1.6, alpha: 0, duration: 260, onComplete: () => plof.destroy() });
  maakGolven(scene, held.x + held.kijkt * 18, y, fb, false);
}

function maakGolven(scene, x0, y, fb, nep) {
  scene.golven = scene.golven || [];
  [-1, 1].forEach((kant) => scene.golven.push({ x: x0, y, kant, weg: 0, actief: true, geraakt: new Set(), nep,
    kracht: BLIKSEM.KRACHT * 1.25, schade: fb.schade || 1, beeld: scene.add.graphics().setDepth(14), vlak: new Phaser.Geom.Rectangle(0, 0, 16, GOLF.HOOG) }));
}

function beweegGolf(scene, gv, dt) {
  const stap = GOLF.SNELHEID * dt;
  gv.x += gv.kant * stap; gv.weg += stap;
  const t = scene.time.now; const g = gv.beeld; g.clear();
  const rest = 1 - gv.weg / GOLF.BEREIK;
  // Een rij flikkerende bliksemtongen die uit de grond schieten, de voorste het hoogst.
  for (let i = 0; i < 5; i++) {
    const x = gv.x - gv.kant * i * 7; const h = (GOLF.HOOG - i * 4) * (0.6 + 0.4 * Math.sin(t / 30 + i * 2)) * (0.5 + 0.5 * rest);
    if (h < 2) continue;
    const pp = [[x, gv.y], [x + 3, gv.y - h * 0.35], [x - 2, gv.y - h * 0.65], [x + 1, gv.y - h]];
    const lijn = (dik, kleur, a) => { g.lineStyle(dik, kleur, a).beginPath().moveTo(...pp[0]); pp.forEach((p) => g.lineTo(...p)); g.strokePath(); };
    lijn(5, 0xf2b33d, 0.35); lijn(3, 0xfff4b0, 0.9); lijn(1, 0xffffff, 1);
  }
  g.fillStyle(0xfff4b0, 0.5).fillEllipse(gv.x, gv.y - 1, 18, 4);
  gv.vlak.setPosition(gv.x - 8, gv.y - GOLF.HOOG);
  if (!gv.nep) scene.vijanden.lijst.forEach((v) => {
    if (!v.active || !v.body.enable || v.ko || v.soort.vriendelijk || gv.geraakt.has(v)) return;
    if (!Phaser.Geom.Intersects.RectangleToRectangle(gv.vlak, v.getBounds())) return;
    gv.geraakt.add(v); v.doorBliksem = scene.time.now; v.raakSlot = 0;
    v.raak(gv.x - gv.kant * 40, gv.kracht, gv.schade);
  });
  if (!gv.nep) scene.vijanden.controleerSlag(gv.vlak, gv.x - gv.kant * 40, gv.kracht);
  if (scene.baas && !gv.nep) scene.baas.raakSlag(gv.vlak);
  // Stopt bij een muur, boven een gat, of als hij ver genoeg is.
  const laag = scene.lvl.laag;
  const muur = laag.getTileAtWorldXY(gv.x + gv.kant * 6, gv.y - 8);
  const vloer = laag.getTileAtWorldXY(gv.x, gv.y + 4);
  if (gv.weg > GOLF.BEREIK || (muur && muur.collides) || !(vloer && vloer.collides)) { gv.actief = false; g.destroy(); }
}

// --- De Schutter (Q 4-12): een geladen zonneschijf die van vijand naar vijand springt. ---
const KETTING = { SNELHEID: 380, BEREIK: 260, SPRONG: 150 };
function kettingschijf(scene) {
  const held = scene.held; const fb = figB(scene);
  geluid.effect('dash', { toon: 1.5 });
  const x = held.x + held.kijkt * 16; const y = held.body.top + 12;
  scene.events.emit('bliksem-werp', held, { soort: 'kettingschijf', x: Math.round(x), y: Math.round(y), kant: held.kijkt, door: fb.door || 5 });
  maakKetting(scene, x, y, held.kijkt, fb, false, held);
}

function maakKetting(scene, x, y, kijkt, fb, nep, held = null) {
  const beeld = scene.add.image(x, y, scene.textures.exists('item_ver') ? 'item_ver' : 'munt').setDepth(15).setScale(1.3);
  scene.kettingen = scene.kettingen || [];
  scene.kettingen.push({ x, y, x0: x, y0: y, held, rx: kijkt, ry: 0, weg: 0, actief: true, doel: null, geraakt: new Set(), treffers: 0, nep,
    door: fb.door || 5, kracht: BLIKSEM.KRACHT * fb.kracht, schade: fb.schade || 1, beeld,
    vonk: scene.add.graphics().setDepth(14), lijnen: [], vlak: new Phaser.Geom.Rectangle(0, 0, 18, 18) });
}

function volgendDoel(scene, k) {
  let best = null; let bestD = KETTING.SPRONG;
  scene.vijanden.lijst.forEach((v) => {
    if (!v.active || !v.body.enable || v.ko || v.soort.vriendelijk || k.geraakt.has(v)) return;
    const d = Phaser.Math.Distance.Between(k.x, k.y, v.x, v.body.center.y);
    if (d < bestD) { bestD = d; best = v; }
  });
  return best;
}

function beweegKetting(scene, k, dt) {
  const eigenaar = k.held && k.held.active ? k.held : scene.held;
  const stap = KETTING.SNELHEID * ((eigenaar && eigenaar.fig && eigenaar.fig.worp) || 1) * dt;
  if (k.doel && (!k.doel.active || k.doel.ko)) k.doel = volgendDoel(scene, k);
  if (k.doel) {
    const dx = k.doel.x - k.x; const dy = k.doel.body.center.y - k.y; const d = Math.hypot(dx, dy) || 1;
    k.rx = dx / d; k.ry = dy / d;
  }
  k.x += k.rx * stap; k.y += k.ry * stap; k.weg += stap;
  const t = scene.time.now;
  k.beeld.setPosition(k.x, k.y).setAngle(t * 1.5);
  // Knetterende vonken om de schijf heen.
  const g = k.vonk; g.clear();
  g.fillStyle(0xfff4b0, 0.35).fillCircle(k.x, k.y, 10 + Math.sin(t / 40) * 2);
  for (let i = 0; i < 3; i++) {
    const h = t / 70 + i * 2.1; const ax = k.x + Math.cos(h) * 9; const ay = k.y + Math.sin(h) * 9;
    g.lineStyle(1, 0xffffff, 1).lineBetween(ax, ay, ax + Math.cos(h + 1.2) * 5, ay + Math.sin(h + 1.2) * 5);
  }
  k.vlak.setPosition(k.x - 9, k.y - 9);
  scene.vijanden.lijst.forEach((v) => {
    if (!k.actief || !v.active || !v.body.enable || v.ko || v.soort.vriendelijk || k.geraakt.has(v)) return;
    if (!Phaser.Geom.Intersects.RectangleToRectangle(k.vlak, v.getBounds())) return;
    k.geraakt.add(v);
    if (!k.nep) { v.doorBliksem = t; v.raakSlot = 0; v.raak(k.x - k.rx * 40, k.kracht, k.schade); }
    k.treffers += 1;
    // Een bliksemlijn van de vorige plek naar deze vijand blijft even zichtbaar.
    const van = k.laatste || { x: k.x0, y: k.y0 };
    flitsLijn(scene, van.x, van.y, k.x, k.y);
    k.laatste = { x: k.x, y: k.y };
    k.weg = 0;
    k.doel = k.treffers < k.door ? volgendDoel(scene, k) : null;
    if (!k.doel) stopKetting(scene, k);
    else geluid.effect('munt', { toon: 1.6 + k.treffers * 0.1, volume: 0.3 });
  });
  if (!k.actief) return;
  // PvP-arena (Q 13-12): de kettingschijf van De Schutter raakte daar geen spelers of bots.
  if (!k.nep && scene.arena) scene.arena.slagRaakt(k.vlak, k.x - k.rx * 40, k.kracht, 'ik');
  if (k.nep) { /* van een vriend: alleen te zien, zijn klappen komen via hem */ }
  else if (scene.baas && scene.baas.raakBliksem) { if (scene.baas.raakBliksem(k.vlak)) { stopKetting(scene, k); return; } }
  else if (scene.baas) scene.baas.raakSlag(k.vlak);
  const tegel = scene.lvl.laag.getTileAtWorldXY(k.x, k.y);
  if (k.weg > KETTING.BEREIK || (tegel && tegel.index > 0 && (tegel.collideLeft || tegel.collideRight) && !k.doel)) stopKetting(scene, k);
}

function flitsLijn(scene, x1, y1, x2, y2) {
  const g = scene.add.graphics().setDepth(14);
  const pp = [[x1, y1]]; const n = 6;
  for (let i = 1; i < n; i++) pp.push([x1 + (x2 - x1) * i / n + Phaser.Math.Between(-4, 4), y1 + (y2 - y1) * i / n + Phaser.Math.Between(-5, 5)]);
  pp.push([x2, y2]);
  const lijn = (dik, kleur, a) => { g.lineStyle(dik, kleur, a).beginPath().moveTo(...pp[0]); pp.forEach((p) => g.lineTo(...p)); g.strokePath(); };
  lijn(5, 0xf2b33d, 0.35); lijn(3, 0xfff4b0, 0.9); lijn(1, 0xffffff, 1);
  scene.tweens.add({ targets: g, alpha: 0, duration: 260, onComplete: () => g.destroy() });
}

function stopKetting(scene, k) {
  if (!k.actief) return;
  k.actief = false;
  k.vonk.destroy();
  scene.tweens.add({ targets: k.beeld, alpha: 0, scale: 2, duration: 200, onComplete: () => k.beeld.destroy() });
}

// Oplaadstoot van De Snelle (Q 4-12): ze schiet vooruit met een enorme stoot. laad 0,2 tot 1.
function krachtStoot(scene, laad) {
  const held = scene.held;
  // Q 13-12: verder (vol ongeveer 170 px i.p.v. 105 px) en harder.
  const duur = 300 + 200 * laad;
  held.werpTijd = duur;
  held.herstartWerp = true;
  held.krachtStoot = { tijd: duur, duur, kant: held.kijkt, snel: 180 + 400 * laad, laad, geraakt: new Set() };
  geluid.effect('dash', { toon: 1.15 - 0.35 * laad });
  scene.cameras.main.shake(80 + 110 * laad, 0.002 + 0.007 * laad);
  if (laad >= 1) scene.time.delayedCall(90, () => { if (held.active && held.krachtStoot) metHeld(scene, held, () => schiet(scene)); });   // vol: ook de bliksemflits
}

function raakMetKrachtStoot(scene) {
  const held = scene.held; const ks = held.krachtStoot;
  if (!ks || ks.tijd <= 0) return;
  const lb = held.body; const breed = 38 + 28 * ks.laad;
  const vlak = new Phaser.Geom.Rectangle(ks.kant > 0 ? lb.right - 6 : lb.left - breed + 6, lb.top + 2, breed, 30);
  const kracht = 2 + 3 * ks.laad; const schade = 1.5 + 4 * ks.laad;   // Q 13-12: vol 5,5 schade (was 3,5)
  scene.vijanden.lijst.forEach((v) => {
    if (!v.active || !v.body.enable || v.ko || v.soort.vriendelijk || ks.geraakt.has(v)) return;
    if (!Phaser.Geom.Intersects.RectangleToRectangle(vlak, v.getBounds())) return;
    ks.geraakt.add(v);
    v.raakSlot = 0;
    v.raak(held.x, kracht, schade);
  });
  scene.vijanden.controleerSlag(vlak, held.x, kracht);   // projectielen kapot
  if (scene.baas) scene.baas.raakSlag(vlak);
}

function schiet(scene) {
  const held = scene.held;
  geluid.effect('dash', { toon: 1.3 });
  const kant = held.kijkt;
  const y = held.body.bottom - 39; // de hand bij het loslaten
  const fb = figB(scene);
  const snel = (held.fig && held.fig.worp) || 1;   // De Schutter: ook de bliksempijl 0,8x zo snel (Q 2-12)
  scene.events.emit('bliksem-werp', held, { soort: 'schicht', x: Math.round(held.x + kant * 32), y: Math.round(y), kant, snel,
    bereik: BLIKSEM.BEREIK * fb.bereik, dik: fb.pijl ? 1.5 : fb.vuist ? 1.3 : 1 });
  const f = { x: held.x + kant * 32, y, kant, weg: 0, actief: true, geraakt: new Set(),
    snel,
    bereik: BLIKSEM.BEREIK * fb.bereik, kracht: BLIKSEM.KRACHT * fb.kracht, schade: fb.schade || 1, door: fb.door, dik: fb.pijl ? 1.5 : fb.vuist ? 1.3 : 1,
    beeld: scene.add.graphics().setDepth(14), vlak: new Phaser.Geom.Rectangle(0, 0, 26, 14) };
  scene.flitsen = scene.flitsen || [];
  scene.flitsen.push(f);
  // Even een witte flits rond de held.
  const gloed = scene.add.circle(held.x + kant * 10, y, fb.vuist ? 16 : 10, 0xfff4b0, 0.8).setDepth(13);
  if (fb.vuist) scene.cameras.main.shake(90, 0.005);
  scene.tweens.add({ targets: gloed, scale: 2.2, alpha: 0, duration: 180, onComplete: () => gloed.destroy() });
  scene.cameras.main.shake(60, 0.002);
}

function teken(f, t) {
  const g = f.beeld; g.clear();
  // Een zigzag van licht: geel met een witte kern, steeds net anders.
  // Een geworpen schicht: lange gekartelde staart, punt vooraan, zijtakjes die flikkeren.
  const punten = [];
  const k = f.dik || 1;
  for (let i = 0; i <= 8; i++) punten.push([f.x - f.kant * i * 6 * k, f.y + (i % 2 ? -4 : 4) * k * (0.5 + 0.5 * Math.sin(t / 25 + i * 1.7))]);
  const lijn = (pp, dik, kleur, a) => { g.lineStyle(dik * k, kleur, a).beginPath().moveTo(...pp[0]); pp.forEach((p) => g.lineTo(...p)); g.strokePath(); };
  lijn(punten, 8, 0xf2b33d, 0.35); lijn(punten, 4, 0xfff4b0, 0.9); lijn(punten, 2, 0xffffff, 1);
  for (let i = 2; i <= 6; i += 2) {
    const [px, py] = punten[i]; const op = Math.sin(t / 20 + i) > 0 ? -1 : 1;
    lijn([[px, py], [px - f.kant * 4, py + op * 6], [px - f.kant * 2, py + op * 10]], 1, 0xfff4b0, 0.9);
  }
  // De punt: een pijlvormige kop.
  g.fillStyle(0xffffff, 1).fillTriangle(f.x + f.kant * 6 * k, f.y, f.x - f.kant * 2 * k, f.y - 5 * k, f.x - f.kant * 2 * k, f.y + 5 * k);
  g.fillStyle(0xfff4b0, 0.8).fillCircle(f.x, f.y, 4 * k);
}

function beweeg(scene, f, dt) {
  const stap = BLIKSEM.SNELHEID * (f.snel || 1) * dt;
  f.x += f.kant * stap; f.weg += stap;
  teken(f, scene.time.now);
  f.vlak.setPosition(f.x - (f.kant > 0 ? f.vlak.width : 0), f.y - f.vlak.height / 2);
  // Vijanden die hij raakt (elke vijand één keer). Gedrag kan reageren via v.doorBliksem.
  // Q 1-12: de schicht gaat door tot 3 vijanden heen (pas bij de derde, of bij iets dat hem tegenhoudt, stopt hij).
  // Een schicht van een vriend (nep): alleen te zien. Zijn klappen tellen al via hem (src/samen).
  if (!f.nep) scene.vijanden.lijst.forEach((v) => {
    if (!f.actief) return;
    if (!v.active || !v.body.enable || v.ko || v.soort.vriendelijk || f.geraakt.has(v)) return;
    if (!Phaser.Geom.Intersects.RectangleToRectangle(f.vlak, v.getBounds())) return;
    f.geraakt.add(v);
    v.doorBliksem = scene.time.now;
    const blok = v.gedrag.some((g) => g.bijBliksem && g.bijBliksem(v) === false);
    if (!blok) v.raak(f.x - f.kant * 40, f.kracht, f.schade);
    if (!v.soort.doorBliksemHeen) f.treffers = (f.treffers || 0) + 1;
    if (blok || f.treffers >= f.door) stop(scene, f);
  });
  if (!f.actief) return;
  if (f.nep) { /* alleen te zien */ }
  else {
    scene.vijanden.controleerSlag(f.vlak, f.x - f.kant * 40, f.kracht); // projectielen kapot
    if (scene.baas && scene.baas.raakBliksem) { if (scene.baas.raakBliksem(f.vlak)) { stop(scene, f); return; } }
    else if (scene.baas) scene.baas.raakSlag(f.vlak);
  }
  // Tegen een muur, of te ver: weg. Platforms waar je van onderen door kunt springen (bijv. het AEX-bord op Zuid)
  // houden de bliksem niet tegen (Q 1-12).
  const t = scene.lvl.laag.getTileAtWorldXY(f.x, f.y);
  if (f.weg > f.bereik || (t && t.index > 0 && (t.collideLeft || t.collideRight))) stop(scene, f);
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

// Samen spelen (Q 13-12): de bliksem van een vriend ook bij jou zien (src/samen/Spoken.js stuurt 'bw').
// Alleen te zien: zijn klappen op de vijanden komen al via hem binnen.
export function bliksemVanVriend(scene, m) {
  if (!scene.held || !m) return;
  if (m.soort === 'grondgolf') { maakGolven(scene, m.x, m.y, { schade: 0 }, true); return; }
  if (m.soort === 'kettingschijf') {
    maakKetting(scene, m.x, m.y, m.kant || 1, { door: m.door || 5, kracht: 0, schade: 0 }, true);
    const k = scene.kettingen[scene.kettingen.length - 1]; k.x0 = m.x; k.y0 = m.y;
    return;
  }
  const f = { x: m.x, y: m.y, kant: m.kant || 1, weg: 0, actief: true, geraakt: new Set(), nep: true, snel: m.snel || 1,
    bereik: m.bereik || BLIKSEM.BEREIK, kracht: 0, schade: 0, door: 99, dik: m.dik || 1,
    beeld: scene.add.graphics().setDepth(14), vlak: new Phaser.Geom.Rectangle(0, 0, 26, 14) };
  scene.flitsen = scene.flitsen || [];
  scene.flitsen.push(f);
  const gloed = scene.add.circle(m.x - f.kant * 22, m.y, 10, 0xfff4b0, 0.8).setDepth(13);
  scene.tweens.add({ targets: gloed, scale: 2.2, alpha: 0, duration: 180, onComplete: () => gloed.destroy() });
}
