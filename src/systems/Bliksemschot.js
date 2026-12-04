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
    } else if (kan && scene.bliksemLaadT && bliksemKlaar(scene) >= 1) werp(scene);
    scene.bliksemLaadT = 0;
  }
  const laad = bliksemKlaar(scene);
  held.laadtBliksem = laad;
  tekenLading(scene, laad);
  maakSpeerAnims(scene);
  // Tijdens het mikken en de worp op de grond stilstaan (in de lucht mag je doorzweven).
  if ((held.werpTijd > 0 || laad >= 0.35) && held.opGrond && figB(scene).soort !== 'oplaadstoot') held.setVelocityX(held.body.velocity.x * 0.5);
  raakMetKrachtStoot(scene);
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

function werp(scene) {
  const held = scene.held;
  held.werpTijd = WERP_MS;
  held.herstartWerp = true;
  scene.time.delayedCall(LOS_MS, () => { if (held.active && !(held.terugslag > 0)) schiet(scene); });
}

// Oplaadstoot van De Snelle (Q 4-12): ze schiet vooruit met een enorme stoot. laad 0,2 tot 1.
function krachtStoot(scene, laad) {
  const held = scene.held;
  const duur = 260 + 160 * laad;
  held.werpTijd = duur;
  held.herstartWerp = true;
  held.krachtStoot = { tijd: duur, duur, kant: held.kijkt, snel: 150 + 280 * laad, laad, geraakt: new Set() };
  geluid.effect('dash', { toon: 1.15 - 0.35 * laad });
  scene.cameras.main.shake(70 + 80 * laad, 0.002 + 0.005 * laad);
  if (laad >= 1) scene.time.delayedCall(90, () => { if (held.active && held.krachtStoot) schiet(scene); });   // vol: ook de bliksemflits
}

function raakMetKrachtStoot(scene) {
  const held = scene.held; const ks = held.krachtStoot;
  if (!ks || ks.tijd <= 0) return;
  const lb = held.body; const breed = 34 + 22 * ks.laad;
  const vlak = new Phaser.Geom.Rectangle(ks.kant > 0 ? lb.right - 6 : lb.left - breed + 6, lb.top + 2, breed, 30);
  const kracht = 1.5 + 2.5 * ks.laad; const schade = 1 + 2.5 * ks.laad;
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
  scene.events.emit('bliksem-werp', held);
  geluid.effect('dash', { toon: 1.3 });
  const kant = held.kijkt;
  const y = held.body.bottom - 39; // de hand bij het loslaten
  const fb = figB(scene);
  const f = { x: held.x + kant * 32, y, kant, weg: 0, actief: true, geraakt: new Set(),
    snel: (held.fig && held.fig.worp) || 1,   // De Schutter: ook de bliksempijl 0,8x zo snel (Q 2-12)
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
  scene.vijanden.lijst.forEach((v) => {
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
  scene.vijanden.controleerSlag(f.vlak, f.x - f.kant * 40, f.kracht); // projectielen kapot
  if (scene.baas && scene.baas.raakBliksem) { if (scene.baas.raakBliksem(f.vlak)) { stop(scene, f); return; } }
  else if (scene.baas) scene.baas.raakSlag(f.vlak);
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
