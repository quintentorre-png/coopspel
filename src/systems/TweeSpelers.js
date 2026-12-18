// Twee spelers op één scherm (Q 18-12). ALLEEN op de losse link van het eindgevecht (?statusquo, escape room):
// daar kies je eerst 1 SPELER of 2 SPELERS (SpelersScene). Het gewone spel blijft voor 1 speler.
// Met 2 spelers kiezen jullie allebei een figuur (nooit dezelfde): speler 1 geel, speler 2 roze.
//
// Besturing: speler 1 speelt zoals altijd (toetsenbord of de eerste controller). Speler 2 speelt met een
// controller: zijn er twee, dan de tweede; is er één, dan die (speler 1 speelt dan op het toetsenbord).
// Zie speler2 in Controller.js.
//
// In het level: de camera volgt speler 1, speler 2 blijft altijd in beeld (kan niet van het scherm af lopen,
// en wie te ver weg raakt of in een put valt, komt bij speler 1 terug). Raakt een van jullie al zijn hartjes
// kwijt, dan ligt hij even uit; na 6 tellen staat hij weer op met de helft van zijn hartjes, of meteen als de
// ander hem knuffelt (omlaag). Liggen jullie allebei, dan is het game over.
//
// Hoe: speler 2 is een tweede Held met zijn eigen animaties (op de sprite zelf, zelfde namen als de held).
// Elke frame zet TweeSpelers even speler 2 op de plek van de held (scene.held, scene.besturing en de
// toestand van bliksem, schild en haak), laat dezelfde code draaien als voor speler 1, en zet alles terug.
// Testen: ?statusquo, of ?level=oost1&twee (&figuur2=snel). Speler 2 zonder controller kan niet; in de test zet je een nep-controller.
import { Held } from '../objects/Held.js';
import { FIGUREN, VOLGORDE, zetFiguurAnims } from './Figuren.js';
import { speler2, speler2Pad } from './Controller.js';
import { kamer } from '../samen/Kamer.js';
import { HELD } from '../config.js';
import { valtInWater } from './Verdrinken.js';
import { werkSchildstootBij } from './Schildstoot.js';
import { werkBliksemBij } from './Bliksemschot.js';
import { werkHaakBij } from './Rankenhaak.js';
import { geluid } from '../geluid/Geluid.js';
import { werkLeegteBij, werkGrondBij } from '../objects/baas/sqLeegte.js';

export const KLEUR = { 1: '#ffe14a', 2: '#ff6f9c' };
export const KLEURNR = { 1: 0xffe14a, 2: 0xff6f9c };
const MODUS = 'coopspel_spelers';
const FIG2 = 'coopspel_figuur2';
const UIT_MS = 6000;

const zoek = () => new URLSearchParams(location.search);

export function aantalSpelers() {
  if (zoek().has('twee')) return 2;
  if (!zoek().has('statusquo')) return 1;
  try { return sessionStorage.getItem(MODUS) === '2' ? 2 : 1; } catch (e) { return 1; }
}
export function zetAantalSpelers(n) {
  try { sessionStorage.setItem(MODUS, String(n)); } catch (e) { /* alleen nu */ }
}

// De figuur van speler 2: uit de link, of wat hij koos, maar nooit dezelfde als speler 1.
export function figuur2(p1) {
  let id = zoek().get('figuur2');
  if (!FIGUREN[id]) { try { id = sessionStorage.getItem(FIG2); } catch (e) { id = null; } }
  if (!FIGUREN[id] || id === p1) id = VOLGORDE.find((f) => f !== p1);
  return id;
}
export function bewaarFiguur2(id) {
  try { sessionStorage.setItem(FIG2, id); } catch (e) { /* alleen nu */ }
}

// Knoppen van speler 2, net als Besturing.js (links, spring, sla, ...), maar dan van zijn controller.
const NAAR = { links: 'links', rechts: 'rechts', omhoog: 'omhoog', omlaag: 'omlaag', spring: 'spatie', sla: 'x', dash: 'shift', haak: 'd' };
export class Besturing2 {
  constructor() { this.nu = {}; this.vorige = {}; Object.keys(NAAR).forEach((k) => { this.nu[k] = false; this.vorige[k] = false; }); }
  bijwerken() {
    Object.entries(NAAR).forEach(([k, n]) => { this.vorige[k] = this.nu[k]; this.nu[k] = !!speler2.wil[n]; });
  }
  vast(k) { return this.nu[k]; }
  net(k) { return this.nu[k] && !this.vorige[k]; }
  los(k) { return !this.nu[k] && this.vorige[k]; }
}

// Wat per speler apart is. Tijdens de beurt van speler 2 staan zijn waarden op de scène.
// Golven, kettingschijven, schichten en zonneschijven zijn van iedereen samen: die bewegen één keer per frame.
const EIGEN = ['held', 'besturing', 'bliksemLaadT', 'ladingBeeld', 'ladingVol',
  'schildAan', 'schildSchaduw', 'schildVlak', 'schildBeeld', 'haakRank', 'haakDoel', 'haakVorige', 'haakVorigeTot'];
function wissel(scene) {
  const st = scene.speler2.staat;
  EIGEN.forEach((k) => { const t = scene[k]; scene[k] = st[k]; st[k] = t; });
}

// In LevelScene.create, nadat de held er staat (en eventueel naar &cp of &baas is gezet).
export function maakSpeler2(scene) {
  scene.speler2 = null;
  scene.metSpeler = null;
  const l = scene.levelData;
  if (aantalSpelers() < 2 || kamer.aan || l.pvp || scene.arena) return;
  const h1 = scene.held;
  const id = figuur2(h1.fig.id);
  const x = Math.max(12, h1.x - 22);
  const h = new Held(scene, x, h1.y - 2, id);
  zetFiguurAnims(scene, id, h);   // eigen beelden, alleen op deze sprite
  if (scene.anims.exists('held_stil')) h.play('held_stil');
  // Zelfde hartjes-regel als speler 1: de eigen hartjes van de figuur, plus wat er per wereld bij kwam.
  const max = FIGUREN[id].levens + Math.max(0, (scene.maxLevens || 0) - FIGUREN[h1.fig.id].levens);
  h.levens = max;
  h.setCollideWorldBounds(true);
  const { laag, blokken, munten } = scene.lvl;
  scene.physics.add.collider(h, laag);
  scene.physics.add.collider(h, blokken, (hh, blok) => { if (hh.pogo && hh.body.touching.down) { scene.breekBlok(blok); hh.stuiter(); } });
  scene.physics.add.collider(h, scene.lvl.dingVlakken, null,
    (hh, vlak) => hh.doorvallen <= 0 && hh.body.velocity.y >= 0 && hh.body.bottom <= vlak.body.top + (vlak.trede ? 20 : 10));
  scene.physics.add.overlap(h, munten, (hh, m) => scene.pakMunt(m));

  const staat = { held: h, besturing: new Besturing2() };
  if (scene.haakRank) { staat.haakRank = scene.add.graphics().setDepth(9); staat.haakDoel = scene.add.graphics().setDepth(9); }
  scene.speler1 = h1;
  scene.speler2 = { held: h, besturing: staat.besturing, staat, max, klok: 0, vorige: max, uit: 0, uit1: 0, weg: 0 };
  // Iets dat later pas gebeurt (een geladen worp) toch als speler 2 doen: zijn waarden even op de scène.
  scene.metSpeler = (held, fn) => {
    if (!scene.speler2 || held !== h || scene.held === h) return fn();
    wissel(scene);
    try { return fn(); } finally { wissel(scene); }
  };

  // Bordjes boven de hoofden: 1 geel en 2 roze.
  const bordje = (nr) => scene.add.text(0, 0, `${nr}`, {
    fontFamily: 'monospace', fontSize: '8px', fontStyle: 'bold', color: KLEUR[nr], stroke: '#1a1423', strokeThickness: 3,
  }).setOrigin(0.5, 1).setDepth(40);
  const pijl = (nr) => scene.add.triangle(0, 0, 0, 0, 6, 0, 3, 4, KLEURNR[nr]).setOrigin(0.5, 0).setDepth(40).setStrokeStyle(1, 0x1a1423);
  const bord = { 1: [bordje(1), pijl(1)], 2: [bordje(2), pijl(2)] };
  let beelden = 0;
  const zet = () => {
    if (beelden++ < 150 && h.active && h1.active && Math.abs(h.x - h1.x) > 60) { h.setPosition(Math.max(12, h1.x - 22), h1.y - 2); h.setVelocity(0, 0); }
    [[1, h1], [2, h]].forEach(([nr, wie]) => {
      if (!wie.active || !wie.body) return;
      const [t, p] = bord[nr];
      const y = Math.round(wie.body.top - 8 + Math.sin(scene.time.now / 220 + nr) * 1.5);
      t.setPosition(Math.round(wie.x), y - 3).setVisible(wie.visible);
      p.setPosition(Math.round(wie.x), y - 2).setVisible(wie.visible);
    });
  };
  scene.events.on('postupdate', zet);
  // Door een deur: speler 2 komt meteen mee.
  const deur = () => terug(scene, false);
  scene.events.on('doorDeur', deur);
  // Zet een systeem van het level speler 1 nog ergens anders neer (het losse eindgevecht: meteen in de arena),
  // dan komt speler 2 daar ook naast te staan (anders kon hij buiten de muur van de arena beginnen).
  koppelStatusQuo(scene);
  speler2Pad(true);
  scene.events.once('shutdown', () => {
    scene.events.off('postupdate', zet);
    scene.events.off('doorDeur', deur);
    speler2Pad(false);
    scene.speler2 = null;
    scene.speler1 = null;
  });
}

// Elke frame, vóór de rest: de knoppen van speler 2 uitlezen.
export function leesSpeler2(scene) {
  if (scene.speler2) scene.speler2.besturing.bijwerken();
}

// Speler 2 drukt op springen, slaan of omhoog (om een gesprek verder te lezen).
export function speler2Drukt(scene) {
  const b = scene.speler2 && scene.speler2.besturing;
  return !!b && (b.net('spring') || b.net('sla') || b.net('omhoog'));
}

// Tijdens gesprekken en filmpjes: speler 2 staat stil, net als speler 1.
export function houdSpeler2Stil(scene) {
  const p = scene.speler2;
  if (!p || p.uit > 0) return;
  const h = p.held;
  h.setVelocityX(0);
  const k = h.anims.currentAnim && h.anims.currentAnim.key;
  if (k && /_(lopen|rennen|dash|slide|bukken|bukklopen)$/.test(k)) {
    const zw = h.zwaard && scene.anims.exists('heldz_stil');
    h.play(zw ? 'heldz_stil' : 'held_stil', true);
  }
}

// Veilig: gaat er bij speler 2 iets mis, dan mag dat nooit het hele spel laten bevriezen (Q 18-12: met z'n
// tweeën liep het een keer vast). Een fout wordt gemeld in de console en het spel gaat gewoon door.
export function veiligSpeler2(scene, dt) {
  try { werkSpeler2Bij(scene, dt); } catch (e) { meldFout(scene, e); }
  try { werkUitBeeld(scene); } catch (e) { meldFout(scene, e); }
}
function meldFout(scene, e) {
  const nu = scene.time.now;
  if (nu - (scene.speler2Fout || -9999) > 2000) { scene.speler2Fout = nu; console.error('Twee spelers:', e); }
}

// De beurt van speler 2, elke frame vanuit LevelScene.update (na speler 1).
export function werkSpeler2Bij(scene, dt) {
  const p = scene.speler2;
  if (!p) return;
  const h = p.held; const b = p.besturing; const h1 = scene.speler1;
  if (!h.active || !h.body) return;
  Object.assign(h.vaardig, h1.vaardig);   // zwaard en krachten krijg je samen

  if (p.uit > 0) {
    p.uit -= dt * 1000;
    if (h.opGrond) h.setVelocityX(0);
    if (p.uit <= 0) staOp(scene, h, p, 'uit');
  } else {
    wissel(scene);
    try { beurt(scene, h, b, dt); } finally { wissel(scene); }
    herstel(scene, h, p, dt);
  }

  // In beeld houden: speler 2 kan niet van het scherm af lopen.
  const v = scene.cameras.main.worldView;
  const half = h.body.width / 2 + 2;
  if (h.x < v.x + half) { h.x = v.x + half; if (h.body.velocity.x < 0) h.setVelocityX(0); }
  if (h.x > v.right - half) { h.x = v.right - half; if (h.body.velocity.x > 0) h.setVelocityX(0); }
  // In een put gevallen: terug bij speler 1, een hartje kwijt. Te ver boven of onder beeld: gewoon terug.
  if (h.y > scene.lvl.hoogte + 40) terug(scene, true);
  else if (h.y < v.y - 90 || h.body.top > v.bottom + 12) { p.weg += dt; if (p.weg > 0.7) terug(scene, false); } else p.weg = 0;

  if (h.levens <= 0 && p.uit <= 0) valUit(scene, h, p, 'uit');
}

// Dezelfde stappen als speler 1 in LevelScene.update (slaan, knuffelen, krachten, geraakt worden).
function beurt(scene, h, b, dt) {
  const p = scene.speler2;
  h.bijwerken(b, dt);
  if (b.net('sla') && h.probeerSlag() && !h.gooitNu) scene.controleerSlag();
  else if (h.slaat && !h.gooitNu) scene.controleerSlag();
  if (b.net('omlaag') && h.opGrond && !h.knuffelt && !h.slaat && !h.glijdt && h.dashSlagTijd <= 0) {
    if (p.uit1 > 0 && Math.abs(scene.speler1.x - h.x) < 34 && Math.abs(scene.speler1.y - h.y) < 30) {
      h.knuffelNu && h.knuffelNu();
      staOp(scene, scene.speler1, p, 'uit1');
    } else {
      const vriend = scene.vijanden.zoekVriend(h.knuffelVlak) || scene.zoekPersoon(h.knuffelVlak);
      if (vriend && h.knuffelNu()) { h.kijkt = vriend.x < h.x ? -1 : 1; vriend.geknuffeld(h); }
    }
  }
  if (h.glijdt) scene.vijanden.controleerSlag(h.slideVlak, h.x);
  werkSchildstootBij(scene);
  werkBliksemBij(scene, dt);
  werkHaakBij(scene, dt);
  scene.vijanden.raakHeld(dt);
  scene.vijanden.controleerAanraking();
  if (h.pogo && h.body.velocity.y > -20) {
    const blok = scene.lvl.blokken.getChildren().find((k) => k.active && k.body.top >= h.body.bottom - 8
      && Phaser.Geom.Intersects.RectangleToRectangle(h.pogoVlak, k.getBounds()));
    if (blok) { scene.breekBlok(blok); h.stuiter(); }
  }
  if (valtInWater(scene)) { h.levens -= 1; geluid.effect('geraakt'); terug(scene, false); }
}

// Hartjes komen vanzelf terug, net als bij speler 1 (elke 10 s, De Snelle elke 5 s).
function herstel(scene, h, p, dt) {
  if (scene.levelData.geenHerstel) return;
  if (h.levens < p.vorige) p.klok = 0;
  if (h.levens > 0 && h.levens < p.max) {
    p.klok += dt;
    if (p.klok >= ((h.fig && h.fig.herstel) || 10)) { p.klok = 0; h.levens += 1; scene.hartjes(h.x, h.body.top - 4, 3); }
  } else p.klok = 0;
  if (h.levens !== p.vorige && scene.hud) scene.hud.werkBij();
  p.vorige = h.levens;
}

// Speler 2 terug naast speler 1 (door een deur, uit een put, te ver weg).
function terug(scene, schade) {
  const p = scene.speler2;
  if (!p) return;
  const h = p.held; const h1 = scene.speler1;
  if (schade && p.uit <= 0) { h.levens -= 1; geluid.effect('geraakt'); }
  h.setPosition(h1.x - 18 * (h1.kijkt || 1), h1.y - 2);
  h.setVelocity(0, 0);
  if (h.aanHaak) { h.aanHaak = null; h.body.setAllowGravity(true); }
  if (p.uit <= 0) h.onkwetsbaar = HELD.ONKWETSBAAR_MS;
  p.weg = 0;
  if (scene.hud) scene.hud.werkBij();
}

// Speler 1 heeft geen hartjes meer. Staat speler 2 nog? Dan ligt speler 1 even uit (geeft true).
// Ligt speler 2 ook al, dan false: dan het gewone game over.
export function speler1Uit(scene) {
  const p = scene.speler2;
  if (!p || p.uit > 0 || scene.allebeiUit) return false;
  if (p.uit1 <= 0) valUit(scene, scene.speler1, p, 'uit1');
  return true;
}

// Ligt speler 1 uit? Dan telt dit de tijd af en geeft true (speler 1 doet dan niets).
export function speler1LigtUit(scene, dt) {
  const p = scene.speler2;
  if (!p || p.uit1 <= 0) return false;
  const h = scene.speler1;
  p.uit1 -= dt * 1000;
  if (h.opGrond) h.setVelocityX(0);
  if (p.uit1 <= 0) staOp(scene, h, p, 'uit1');
  return p.uit1 > 0;
}

// Speler 1 knuffelt speler 2 overeind (omlaag, vlakbij). Geeft true als dat gebeurde.
export function knuffelSpeler2(scene) {
  const p = scene.speler2;
  if (!p || p.uit <= 0) return false;
  const h = p.held; const h1 = scene.speler1;
  if (Math.abs(h1.x - h.x) > 34 || Math.abs(h1.y - h.y) > 30) return false;
  h1.knuffelNu && h1.knuffelNu();
  staOp(scene, h, p, 'uit');
  return true;
}

// Wie uit ligt krijgt een ring die leegloopt (in zijn eigen kleur) met een kloppend hartje erin: zo zie je
// dat hij zo weer opstaat, of eerder als de ander hem knuffelt. Anders lijkt het alsof het spel vastzit.
function werkUitBeeld(scene) {
  const p = scene.speler2;
  if (!p) return;
  [[1, scene.speler1, p.uit1], [2, p.held, p.uit]].forEach(([nr, h, ms]) => {
    const k = `uitRing${nr}`;
    if (!(ms > 0) || !h.active) { if (p[k]) { p[k].g.destroy(); p[k].hart.destroy(); p[k] = null; } return; }
    if (!p[k]) {
      p[k] = { g: scene.add.graphics().setDepth(41), hart: scene.add.image(0, 0, 'hart').setDepth(42) };
    }
    const { g, hart } = p[k];
    const x = Math.round(h.x); const y = Math.round(h.body.bottom - 34);
    const deel = Math.max(0, Math.min(1, ms / UIT_MS));
    g.clear();
    g.fillStyle(0x1a1423, 0.7).fillCircle(x, y, 9);
    g.lineStyle(3, 0x3e3350, 1).strokeCircle(x, y, 8);
    g.lineStyle(3, KLEURNR[nr], 1).beginPath()
      .arc(x, y, 8, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * deel, false).strokePath();
    const klop = 1 + Math.max(0, Math.sin(scene.time.now / 120)) * 0.25;
    hart.setPosition(x, y).setScale(klop);
  });
}

function valUit(scene, h, p, sleutel) {
  // Allebei uit: het gewone game over (Knockout.js), met speler 1 in beeld.
  const ander = sleutel === 'uit' ? p.uit1 : p.uit;
  if (ander > 0) { p.uit = 0; p.uit1 = 0; scene.speler1.levens = 0; scene.allebeiUit = true; return; }
  p[sleutel] = UIT_MS;
  h.levens = 0;
  h.onkwetsbaar = 1e9;
  h.aanHaak = null; h.body.setAllowGravity(true);
  h.setVelocityX(0);
  h.slagBeeld && h.slagBeeld.setVisible(false);
  // Was hij aan het opladen? Dan gaat de gloed uit (anders bleef die stilhangen).
  const plek = h === scene.speler1 ? scene : p.staat;
  plek.bliksemLaadT = 0; plek.ladingVol = false;
  if (plek.ladingBeeld) plek.ladingBeeld.clear();
  h.laadtBliksem = 0; h.krachtStoot = null; h.werpTijd = 0;
  geluid.effect('geraakt');
  if (h.anims.exists('held_verlies') || scene.anims.exists('held_verlies')) {
    h.play('held_verlies');
    h.once('animationcomplete', () => { if (p[sleutel] > 0 && (h.anims.exists('held_verlies_lus') || scene.anims.exists('held_verlies_lus'))) h.play('held_verlies_lus'); });
  } else h.setAngle(-90 * (h.kijkt || 1));
  h.setAlpha(0.75);
  if (scene.hud) scene.hud.werkBij();
}

function staOp(scene, h, p, sleutel) {
  p[sleutel] = 0;
  const max = h === p.held ? p.max : (scene.maxLevens || HELD.LEVENS);
  h.levens = Math.max(1, Math.ceil(max / 2));
  h.setAngle(0).setAlpha(1);
  h.onkwetsbaar = HELD.ONKWETSBAAR_MS * 2;
  h.anims.stop();
  const zw = h.zwaard && scene.anims.exists('heldz_stil');
  h.play(zw ? 'heldz_stil' : 'held_stil', true);
  scene.hartjes(h.x, h.body.top - 4, 5);
  geluid.effect('munt', { toon: 1.3 });
  if (scene.hud) scene.hud.werkBij();
}

// Status Quo (het losse eindgevecht) vecht tegen jullie allebei. Bij elke nieuwe aanval kiest hij om de beurt
// speler 1 of speler 2 als doelwit (wie er nog staat). Wat hij doet (golf, zweep, maskers, pieken, aanraken)
// raakt jullie allebei: na zijn gewone beurt kijkt hij nog een keer, zonder te bewegen, of hij de ander raakt.
function koppelStatusQuo(scene) {
  const sq = scene.baas;
  if (!sq || typeof sq.werkDingenBij !== 'function' || typeof sq.startActie !== 'function') return;
  const p = scene.speler2; const h1 = scene.speler1; const h2 = p.held;
  sq.trefferSchaal = 1.5;   // Q 18-12: met z'n tweeën heeft hij 1,5x zoveel levens
  // De fase-tekst linksboven een rijtje lager: daar staan nu de hartjes van speler 2.
  if (sq.faseTekst) sq.faseTekst.setY(sq.faseTekst.y + 10);
  // De muren van de arena houden speler 2 ook tegen.
  if (sq.hek) scene.physics.add.collider(h2, sq.hek);
  if (sq.rechts) scene.physics.add.collider(h2, sq.rechts);
  const staat = (h) => h.active && h.levens > 0 && !(h === h1 ? p.uit1 > 0 : p.uit > 0);
  let doel = h1; let beurt = 0;
  const kies = () => {
    const wie = [h1, h2].filter(staat);
    doel = wie.length ? wie[beurt++ % wie.length] : h1;
  };
  const start = sq.startActie.bind(sq);
  sq.startActie = (...a) => { kies(); sq.held = doel; return start(...a); };
  const werk = sq.bijwerken.bind(sq);
  sq.bijwerken = (dt) => {
    if (!scene.speler2) { sq.held = h1; werk(dt); return; }
    if (!staat(doel)) kies();
    // Ligt hij op het eind (afmaken), dan gaat het om speler 1 (die heeft de knuffelknop); anders om het doelwit.
    sq.held = sq.ligt || sq.over ? h1 : doel;
    try {
      werk(dt);
      // Fase 4 (De Leegte): het lichte plekje in het donker blijft altijd bij speler 1 (de camera volgt hem).
      if (sq.donker && h1.body) { const cam = scene.cameras.main; sq.donker.setPosition(h1.x - cam.worldView.x, h1.body.center.y - cam.worldView.y); }
      const ander = doel === h1 ? h2 : h1;
      if (sq.gestart && sq.vecht && !sq.over && !scene.inGesprek && staat(ander)) {
        sq.held = ander;
        sq.werkDingenBij(0);
        if (sq.fase === 4) werkLeegteBij(sq, 0);
        if (sq.actie === 'grijs') werkGrondBij(sq, 0);
        const v = sq.vlak;
        if (v && Phaser.Geom.Intersects.RectangleToRectangle(v, ander.raakVak)) {
          if (ander.pogo && ander.body.velocity.y > -20 && ander.body.bottom < v.top + 16) { sq.raak(); ander.stuiter(); }
          else if (ander.raak(sq.beeld.x)) scene.hud.werkBij();
        }
      }
    } catch (e) { meldFout(scene, e); } finally { sq.held = h1; }
  };
}
