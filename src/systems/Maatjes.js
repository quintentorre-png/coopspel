// Drie buren, samen op pad (Q 1-12, keuze A). De twee figuren die je nu niet speelt, zijn er echt: ze staan
// aan het begin van elk deel op je te wachten, zwaaien en roepen dat ze mee willen (en in Ru Paré, waar jullie je spullen kregen). Loop naar een van
// hen toe en druk omhoog: een high five ("SAMEN!") en jullie ruilen. Wie eruit gaat, blijft daar staan.
// Ze zeggen af en toe iets, en bij een baas komt er één keer iemand aanrennen met een hartje als je bijna op bent.
// Niet bij samen spelen (dan zijn de andere spelers je maatjes). Gemaakt in LevelScene, voor elk level.
import { FIGUREN, VOLGORDE, kiesAnim, zwaaiAnim, bewaarFiguur } from './Figuren.js';
import { haalSchijvenTerug } from './Boemerang.js';
import { voeten } from './Drietal.js';
import { kamer } from '../samen/Kamer.js';
import { geluid } from '../geluid/Geluid.js';

const T = 16;
const PLEK = [44, 88];     // zo ver rechts van de start staan ze, met ruimte ertussen (Q 1-12)
const BIJ = 14;            // zo dichtbij om in te tikken
const PRAAT = 110;         // zo dichtbij gaan ze zwaaien en roepen
const ROEP_MS = 5000;      // zo vaak roepen ze (hoogstens 3 keer per deel)
const WACHT_MS = 1000;     // na een wissel even niet opnieuw
const VRIJ = 56;           // zo ver blijven ze van mensen in het level, zodat ze nooit vóór de buurtbewoner staan die het deel uitlegt (Q 2-12)

export function maakMaatjes(scene) {
  scene.maatjes = new Maatjes(scene);
  return scene.maatjes;
}

class Maatjes {
  constructor(scene) {
    this.scene = scene;
    this.lijst = [];
    this.wacht = 0;
    this.geplaatst = false;
    this.baasHulp = false;
  }

  get uit() {
    const lv = this.scene;
    if (kamer.aan || lv.speler2 || lv.levelData.geenMaatjes || (lv.lvl && lv.lvl.geenWissel)) return true;
    // level.wisselVanaf (tegel): pas vanaf daar kun je wisselen (Nieuw-West: het oefenplein, Q 2-12).
    const vanaf = lv.levelData.wisselVanaf;
    return vanaf !== undefined && (!lv.held || lv.held.x < vanaf * T);
  }

  // Nieuw-West: de twee anderen bleven in Ru Paré staan. Kom je op het oefenplein, dan staan ze daar al klaar
  // (op level.maatjesPlek, in tegels).
  verhuis() {
    this.verhuisd = true;
    const s = this.scene; const plek = s.levelData.maatjesPlek || [];
    this.lijst.forEach((a, i) => {
      if (plek[i] === undefined) return;
      a.x = plek[i] * T + T / 2;
      const v = this.vloer(a.x, s.held.y);
      if (v !== null) a.y = v;
      s.tweens.killTweensOf(a.pijl);
      a.pijl.setPosition(a.x, a.y - 66);
      s.tweens.add({ targets: a.pijl, y: a.pijl.y - 4, yoyo: true, repeat: -1, duration: 400 });
    });
  }

  // De grond onder een plek zoeken (tegels die je raakt), vlak bij de hoogte van de start.
  vloer(x, y) {
    const laag = this.scene.lvl.laag;
    if (!laag) return null;
    for (let dy = -3 * T; dy <= 4 * T; dy += T) {
      const t = laag.getTileAtWorldXY(x, y + dy + 2); const boven = laag.getTileAtWorldXY(x, y + dy - T + 2);
      if (t && t.collides && !(boven && boven.collides)) return t.pixelY;
    }
    return null;
  }

  maak(id, x, y) {
    const s = this.scene;
    const a = s.add.sprite(x, y, kiesAnim(s, id, 'stil', true) || 'held').setScale(0.9).setDepth(8);
    a.fig = id;
    this.speel(a);
    const pijl = s.add.image(x, y - 66, 'pijlOmhoog').setVisible(false).setDepth(20);
    s.tweens.add({ targets: pijl, y: pijl.y - 4, yoyo: true, repeat: -1, duration: 400 });
    a.pijl = pijl;
    this.lijst.push(a);
    return a;
  }

  speel(a, staat = 'stil') {
    const k = staat === 'zwaai' ? (zwaaiAnim(this.scene, a.fig) || kiesAnim(this.scene, a.fig, 'stil', true)) : kiesAnim(this.scene, a.fig, staat, true);
    if (k && (!a.anims.currentAnim || a.anims.currentAnim.key !== k)) { a.play(k); voeten(a); }
  }

  // Aan het begin van een deel: de twee anderen staan net achter de start (of ervoor als daar geen plek is).
  plaats() {
    this.geplaatst = true;
    const s = this.scene; const held = s.held; const st = s.lvl.start;
    // Vlak voor je, met ruimte ertussen. Geen grond daar? Dan een stukje verder, of anders achter je.
    // Niet bovenop iemand anders (zoals de bewoonster bij de metro in Oost).
    // Ook niet vlak naast iemand: dan staan ze ervoor en zie je de buurtbewoner die het deel uitlegt niet (Q 2-12).
    const vrij = (x, y) => !s.lvl.personen.some((p) => Math.abs(p.x - x) < VRIJ && Math.abs(p.y - y) < 40);
    const kan = (x) => { const y = this.vloer(x, st.y); return x >= 8 && y !== null && vrij(x, y); };
    const plekken = [];
    // Een level kan zelf zeggen waar ze staan (tegels), bijv. Ruigoord: bij de kerkdeur, voor de ceremonie (Q 2-12).
    if (s.levelData.maatjesPlek) s.levelData.maatjesPlek.forEach((tx) => plekken.push(tx * T + T / 2));
    else [...PLEK, 132, 176, 220, 264, 308, 352, -40].forEach((d) => {
      const x = st.x + d;
      if (plekken.length < 2 && kan(x) && plekken.every((q) => Math.abs(q - x) >= 40)) plekken.push(x);
    });
    VOLGORDE.filter((id) => id !== held.fig.id).forEach((id, i) => {
      const x = plekken[i];
      if (x === undefined) return;
      this.maak(id, x, this.vloer(x, st.y));
    });
  }

  // Ru Paré (Drietal.js): de twee die net hun spullen kregen blijven daar staan.
  neem(sprites) {
    this.geplaatst = true;
    sprites.forEach((a) => {
      if (!a.active) return;
      const m = this.maak(a.fig, a.x, a.y);
      m.setFlipX(a.flipX);
      a.destroy();
    });
  }

  bijwerken(dt) {
    const s = this.scene; const held = s.held;
    if (!held || this.uit) return;
    if (this.scene.levelData.wisselVanaf !== undefined && !this.verhuisd && this.geplaatst) this.verhuis();
    this.wacht = Math.max(0, this.wacht - dt * 1000);
    if (!this.geplaatst && (held.zwaard || s.levelData.maatjesPlek) && held.fig && (!s.drietal || s.levelData.wisselVanaf !== undefined)) this.plaats();
    const naast = this.naast();
    this.lijst.forEach((a) => {
      a.pijl.setPosition(a.x, a.pijl.y).setVisible(a === naast && !s.inGesprek);
      if (!a.weg) a.setFlipX(held.x < a.x);
      // Kom je eraan, dan zwaaien ze en roepen ze dat ze mee willen (Q 1-12). Wie net is uitgewisseld rust even.
      const dichtbij = Math.abs(held.x - a.x) < PRAAT && Math.abs(held.y - a.y) < 48 && !s.inGesprek;
      a.roepKlok = Math.max(0, (a.roepKlok || 0) - dt * 1000);
      if (dichtbij && !a.rust) {
        this.speel(a, 'zwaai');
        if (a.roepKlok <= 0 && (a.geroepen || 0) < 3 && !this.lijst.some((b) => b !== a && b.wolk)) {   // om de beurt praten
          a.geroepen = (a.geroepen || 0) + 1; a.roepKlok = ROEP_MS;
          this.zeg(a, Phaser.Math.RND.pick(FIGUREN[a.fig].zinnen));
        }
      } else {
        this.speel(a);
        if (!dichtbij) a.rust = false;
      }
    });
    this.baas(dt);
  }

  // Wie staat er vlak naast je (en is niet verder dan iemand met wie je kunt praten)?
  naast() {
    const s = this.scene; const held = s.held;
    if (!(held.zwaard || s.levelData.maatjesPlek) || !held.opGrond || this.wacht > 0) return null;
    const m = this.lijst.find((a) => Math.abs(held.x - a.x) < BIJ && Math.abs(held.y - a.y) < 20);
    if (!m) return null;
    const p = s.lvl.personen.find((q) => q.dichtbij(held));
    if (p && Math.abs(p.x - held.x) < Math.abs(m.x - held.x)) return null;
    return m;
  }

  // Vanuit LevelScene als je omhoog drukt. Geeft true als er gewisseld is.
  tikIn(omhoog) {
    if (!omhoog || this.uit) return false;
    const m = this.naast();
    if (!m) return false;
    return this.wissel(m);
  }

  // film = true: vanuit een filmpje (Wisselfilm.js), dan mag het ook tijdens het stilstaan van een gesprek.
  wissel(m, film = false) {
    const lv = this.scene; const held = lv.held;
    if ((lv.inGesprek && !film) || lv.ko || lv.verdrinkt || lv.doorDeur || lv.klaar) return false;
    if (held.levens <= 0 || held.aanHaak || held.hangt || held.neerTijd > 0 || held.opstaan > 0) return false;
    const oud = held.fig;
    const nieuw = FIGUREN[m.fig];
    // Hartjes naar verhouding: extra hartjes (gehaalde werelden) gaan mee.
    const extra = lv.maxLevens - oud.levens;
    const max = nieuw.levens + extra;
    held.levens = Math.max(1, Math.min(max, Math.round((held.levens / lv.maxLevens) * max)));
    lv.maxLevens = max;
    haalSchijvenTerug(lv);
    lv.bliksemLaadT = 0;
    held.slagTijd = 0; held.slagPauze = 0; held.knuffelTijd = 0;
    // Ruilen van plek: jij staat waar je maatje stond, en die staat waar jij stond.
    const hx = held.x;
    held.setPosition(m.x, held.y);
    m.x = hx;
    m.fig = oud.id;
    m.rust = true; m.geroepen = 3;
    held.zetFiguur(nieuw.id);
    bewaarFiguur(lv, nieuw.id);
    this.speel(m);
    this.highFive(held, m);
    this.wacht = WISSEL_MS_OF(lv);
    lv.hud.maakHarten();
    lv.hud.werkBij();
    return true;
  }

  highFive(held, m) {
    const lv = this.scene;
    const x = (held.x + m.x) / 2; const y = held.body.top - 4;
    const klap = lv.add.circle(x, y, 4, 0xffffff, 0.9).setDepth(31);
    lv.tweens.add({ targets: klap, scale: 4, alpha: 0, duration: 260, onComplete: () => klap.destroy() });
    const t = lv.add.text(x, y - 6, 'SAMEN!', {
      fontFamily: 'monospace', fontSize: '9px', fontStyle: 'bold', color: '#ffe14a', stroke: '#1a1423', strokeThickness: 3,
    }).setOrigin(0.5, 1).setDepth(32).setScale(0.4);
    lv.tweens.add({ targets: t, scale: 1, duration: 180, ease: 'Back.easeOut' });
    lv.tweens.add({ targets: t, y: t.y - 10, alpha: 0, delay: 600, duration: 350, onComplete: () => t.destroy() });
    geluid.effect('munt', { toon: 1.2, volume: 0.4 });
    if (lv.hartjes) lv.hartjes(x, y, 3);
    // Wie eruit gaat zegt nog even wat.
    lv.time.delayedCall(500, () => { if (m.active) this.zeg(m, 'Zet \'m op!'); });
  }

  zeg(a, tekst, kleur = '#ffffff') {
    const s = this.scene;
    if (a.wolk) a.wolk.destroy();
    const t = s.add.text(a.x, a.y - 58, tekst, {
      fontFamily: 'monospace', fontSize: '7px', color: kleur, backgroundColor: 'rgba(26,20,35,0.8)', padding: { x: 3, y: 2 },
    }).setOrigin(0.5, 1).setDepth(31);
    a.wolk = t;
    s.tweens.add({ targets: t, y: t.y - 4, alpha: 0, delay: 1800, duration: 400, onComplete: () => { t.destroy(); if (a.wolk === t) a.wolk = null; } });
  }

  // Bij de baas: ben je bijna op (nog één hartje), dan rent er één keer een maatje binnen met een hartje.
  baas() {
    const s = this.scene; const held = s.held; const b = s.baas;
    if (!b) return;
    if (!b.gestart) { this.baasHulp = false; return; }
    if (this.baasHulp || held.levens !== 1 || !held.zwaard || s.inGesprek) return;
    this.baasHulp = true;
    const id = VOLGORDE.filter((f) => f !== held.fig.id)[Phaser.Math.Between(0, 1)];
    const cam = s.cameras.main.worldView;
    const kant = held.x - cam.left < cam.width / 2 ? 1 : -1;     // van de kant waar het meeste plek is
    const vanX = kant > 0 ? cam.right + 20 : cam.left - 20;
    const doelX = held.x + kant * 34;
    const y = held.opGrond ? held.y : held.y + 8;
    const a = s.add.sprite(vanX, y, kiesAnim(s, id, 'lopen', true) || 'held').setScale(0.9).setDepth(8).setFlipX(kant > 0);
    a.fig = id;
    this.speel(a, 'lopen');
    s.tweens.add({
      targets: a, x: doelX, duration: 650, ease: 'Sine.out',
      onComplete: () => {
        this.speel(a, 'stil');
        this.zeg(a, 'Hou vol! Hier!', '#ff9fc0');
        const hart = s.add.image(a.x, a.y - 40, 'hart').setDepth(30).setScale(1.5);
        s.tweens.add({ targets: hart, x: s.held.x, duration: 500 });
        s.tweens.add({
          targets: hart, y: { from: a.y - 40, to: s.held.body.top - 4 }, duration: 500, ease: 'Back.easeIn',
          onComplete: () => { hart.destroy(); s.krijgLevens(s.held, 1); geluid.effect('munt', { toon: 1.5 }); },
        });
        s.time.delayedCall(1300, () => {
          a.setFlipX(kant < 0); this.speel(a, 'lopen');
          s.tweens.add({ targets: a, x: vanX, alpha: 0, duration: 650, onComplete: () => a.destroy() });
        });
      },
    });
  }
}

// In de testspeeltuin kun je sneller achter elkaar wisselen.
function WISSEL_MS_OF(lv) { return lv.levelNaam === 'speeltuin' ? 400 : WACHT_MS; }
