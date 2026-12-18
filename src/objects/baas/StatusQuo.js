// Status Quo, de eindbaas (Q 1-12): "De Grijze Glimlach", gevecht op het plein bij station Zuid.
//
// Opening (cutscene): alles staat stil, hij staat in zijn gewone pak op het plein, trekt zijn das recht en praat
// tegen je. Dan powert hij op tot zijn opgepompte vorm. Pas daarna begint het gevecht.
//
// Drie fases, elk met een eigen vorm en een VASTE volgorde van aanvallen (Q: niet chaotisch). Elke aanval
// kondigt hij aan (pose + "!"), daarna staat hij even stil: dan kun je hem raken.
//   Fase 1 "De Pitch"            lopen, koffertje op de grond (schokgolf over de vloer: spring of ga op een luifel),
//                                vingerknip: geldgraaiers komen het plein op.
//   Fase 2 "Vijandige Overname"  de das als zweep (laag en ver: spring, bukken of ga omhoog), stormen tot hij suf
//                                tegen de muur knalt.
//   Fase 3 "Het Pak gaat uit"   (Q 2-12) rokende void-bol met schedels; maskers vliegen naar je toe, grondaanval met pieken en
//                                waarschuwing (sqLeegte.js). Fase 4 "De Leegte": licht uit, klauwen, handen, schedels. Zie sqVormen.js.
//
// In het level: systemen: [statusQuo({ vanX, totX, vloer })]  (tegels). Na de overwinning: scene.events.emit('statusQuoVerslagen').
// Art: assets/centraal3/statusquo/ (128x128, voeten onderaan, kijkt naar rechts). Ontbreekt iets: grijze plekhouder.
import { TEGEL } from '../../config.js';
import { geluid } from '../../geluid/Geluid.js';
import { toonBaasNaam } from '../../ui/BaasNaam.js';
import { startVoorfase, voorfaseNodig } from '../../systems/StatusQuoVoid.js';
import { laadVormen, naarBol, naarLeegte, werkDonkerBij, ligNeer, werkAfmakenBij, afmaakSlag, afmaakBliksem } from './sqVormen.js';
import { startLeegte, aanvalLeegte, werkLeegteBij, naLeegte, startGrond, aanvalGrond, werkGrondBij, naGrond } from './sqLeegte.js';
const GOLFMATEN = [[28, 22], [35, 28], [42, 33], [49, 38], [56, 44]];

const raakt = Phaser.Geom.Intersects.RectangleToRectangle;
const MAP = 'assets/centraal3/statusquo/';
// Q 2-12: elke fase 1,5x zoveel treffers, en een vierde fase (De Leegte).
const TREFFERS = [0, 11, 11, 12, 14];
// Q 2-12: in fase 1 springt en slaat hij ook; in fase 2 en 3 komen de geldgraaiers vanzelf (geen oproep meer nodig).
const VOLGORDE = {
  1: ['loop', 'koffer', 'loop', 'sprong', 'slaan', 'loop', 'koffer', 'oproepen', 'loop', 'sprong'],
  2: ['loop', 'zweep', 'loop', 'storm', 'zweep', 'loop', 'zweep', 'storm'],
  3: ['zweef', 'maskers', 'zweef', 'grijs', 'maskers', 'zweef', 'maskers'],
  4: ['zweef4', 'klauw', 'handen', 'zweef4', 'schedels', 'klauw', 'handen', 'schedels'],
};
const NAAM = { 1: 'De Pitch', 2: 'Vijandige Overname', 3: 'Het Pak gaat uit', 4: 'De Leegte' };
const ZEGT = {
  1: 'Kijk eens wat ik heb laten maken: ik. Maar dan beter.',
  2: 'Genoeg gepraat. Tijd voor een vijandige overname!',
  3: 'Dit pak? Dat had ik nooit nodig. Ik ben wat overblijft als niemand iets verandert!',
  4: 'Je wilde zien wat erachter zit? KIJK DAN.',
};

// Q 2-12: de stropdas als zweep. Hij schiet golvend uit (de golf loopt naar de punt), blijft even hangen en
// trekt terug. Getekend als een echte das: donkere rand, rood vlak, schuine strepen, glimlijn en de punt erop.
const DAS_LANG = 196;
function tekenDas(s, d) {
  const p = 1 - d.t / d.duur;
  const lang = DAS_LANG * (p < 0.3 ? Phaser.Math.Easing.Back.Out(p / 0.3) : p < 0.55 ? 1 : 1 - Phaser.Math.Easing.Quadratic.In((p - 0.55) / 0.45));
  const g = d.beeld; g.clear(); d.punten = [];
  const n = Math.max(2, Math.floor(lang / 4));
  const golf = 10 * (1 - p * 0.6);
  for (let i = 0; i <= n; i++) {
    const u = i / n; const afst = lang * u;
    const y = d.y + Math.sin(u * 7 - p * 22) * golf * u - u * u * 6 * Math.sin(p * Math.PI);
    d.punten.push([d.x0 + d.k * afst, y]);
  }
  const lijn = (dik, kleur) => { g.lineStyle(dik, kleur, 1).beginPath(); g.moveTo(d.punten[0][0], d.punten[0][1]); d.punten.forEach(([x, y]) => g.lineTo(x, y)); g.strokePath(); };
  lijn(8, 0x1a1423); lijn(6, 0xc8303a);   // Q 3-12: rand 1 px, net als de rest van het spel
  g.lineStyle(1, 0xf2707a, 1).beginPath(); g.moveTo(d.punten[0][0], d.punten[0][1] - 2); d.punten.forEach(([x, y]) => g.lineTo(x, y - 2)); g.strokePath();
  for (let i = 2; i < d.punten.length - 1; i += 3) {           // schuine strepen van het dassenpatroon
    const [x, y] = d.punten[i];
    g.lineStyle(2, 0x7a1a24, 1).lineBetween(x - 2 * d.k, y + 3, x + 2 * d.k, y - 3);
  }
  g.fillStyle(0x1a1423, 1).fillCircle(d.punten[0][0], d.punten[0][1], 4);       // de knoop
  g.fillStyle(0xa8222c, 1).fillCircle(d.punten[0][0], d.punten[0][1], 3);
  if (d.punt) {
    const [xa, ya] = d.punten[d.punten.length - 2]; const [xb, yb] = d.punten[d.punten.length - 1];
    d.punt.setPosition(xb, yb).setRotation(Math.atan2(yb - ya, xb - xa)).setFlipY(d.k < 0).setVisible(lang > 8);
  }
}

export const statusQuo = (o = {}) => (scene) => {
  const b = new StatusQuo(scene, o);
  scene.baas = b;  // dan komen slagen, bliksem en schildstoot hier vanzelf binnen (LevelScene)
  return { bijwerken: () => {} };
};

// Plaatjes en animaties (laden als ze er nog niet zijn).
function laad(scene, klaar) {
  const L = scene.load; let nodig = false;
  // Q 1-12: fase 1 is kleiner (Q 1-12 0,6x; Q 2-12 1,3x daarvan: stroken van 119 px), de rest 152 px (ruimte voor rook, niets afgesneden).
  const maat = (k) => (k.includes('_f1_') || k.endsWith('normaal_f1') ? 119 : 152);
  const strook = (k, b = maat(k)) => { if (!scene.textures.exists(k)) { L.spritesheet(k, `${MAP}${k}.png`, { frameWidth: b, frameHeight: b }); nodig = true; } };
  const los = (k, bestand = k) => { if (!scene.textures.exists(k)) { L.image(k, `${MAP}${bestand}.png`); nodig = true; } };
  [1, 2, 3].forEach((f) => { strook(`statusquo_f${f}_stil`); strook(`statusquo_f${f}_lopen`);
    ['telegraph', 'aanval', 'geraakt'].forEach((d) => los(`statusquo_f${f}_${d}`)); });
  los('statusquo_f1_oproepen'); los('statusquo_normaal');
  ['statusquo_f1_koffer', 'statusquo_f1_knip', 'statusquo_f2_zweep', 'statusquo_f2_storm', 'statusquo_f3_maskers'].forEach((k) => strook(k));
  // Q 2-12: veel meer eigen animaties (PixelLab, art/centraal/sqanim): slaan, springen, geraakt, suf, aanloop.
  ['statusquo_f1_slaan', 'statusquo_f1_sprong', 'statusquo_f1_au', 'statusquo_f2_au', 'statusquo_f2_suf', 'statusquo_f2_aanloop'].forEach((k) => strook(k));
  // Q 2-12 ronde 2: nieuw masker (48x32, wit grijnsmasker met rookstaart, zonder dikke rand), oog en scheur.
  if (!scene.textures.exists('sq_masker_anim')) { L.spritesheet('sq_masker_anim', `${MAP}sq_masker_anim.png`, { frameWidth: 22, frameHeight: 24 }); nodig = true; }
  if (!scene.textures.exists('sq_oog')) { L.spritesheet('sq_oog', `${MAP}sq_oog.png`, { frameWidth: 24, frameHeight: 14 }); nodig = true; }
  if (!scene.textures.exists('sq_scheur')) { L.spritesheet('sq_scheur', `${MAP}sq_scheur.png`, { frameWidth: 64, frameHeight: 28 }); nodig = true; }
  // Projectielen (getekend, met dikke rand, zodat altijd duidelijk is wat je raakt).
  los('sq_masker'); los('sq_das'); los('sq_daspunt'); los('sq_muur');
  if (laadVormen(scene, MAP)) nodig = true;
  if (!scene.textures.exists('sq_golf')) { L.spritesheet('sq_golf', `${MAP}sq_golf.png`, { frameWidth: 28, frameHeight: 22 }); nodig = true; }
  // Q 3-12: de groeiende schokgolf in 5 maten, elk op ware grootte getekend met 1 px rand (nooit opschalen).
  GOLFMATEN.forEach(([w, h], i) => { if (!scene.textures.exists(`sq_golf_${i}`)) { L.spritesheet(`sq_golf_${i}`, `${MAP}sq_golf_${i}.png`, { frameWidth: w, frameHeight: h }); nodig = true; } });
  strook('statusquo_normaal_taunt', 96);
  ['overgang_normaal_f1', 'overgang_f2_f3', 'verslagen'].forEach((k) => strook(`statusquo_${k}`));
  // Q 3-12: overgang fase 1 -> 2 op een breed vak (200x160), zodat het jasje en de koffer nooit tegen de rand komen.
  if (!scene.textures.exists('statusquo_overgang_f1_f2')) { L.spritesheet('statusquo_overgang_f1_f2', `${MAP}statusquo_overgang_f1_f2.png`, { frameWidth: 200, frameHeight: 160 }); nodig = true; }
  strook('statusquo_naar3a', 152); strook('statusquo_naar3b', 128);   // Q 3-12: cutscene fase 2 -> 3
  if (!scene.textures.exists('portret_statusquo_gg')) { L.image('portret_statusquo_gg', `${MAP}portret_statusquo.png`); nodig = true; }
  const anims = () => {
    const A = scene.anims; const fr = (k) => A.generateFrameNumbers(k);
    const maak = (key, tex, fps, rep) => { if (!A.exists(key) && scene.textures.exists(tex)) A.create({ key, frames: fr(tex), frameRate: fps, repeat: rep }); };
    [1, 2, 3].forEach((f) => { maak(`sq_f${f}_stil`, `statusquo_f${f}_stil`, 9, -1); maak(`sq_f${f}_lopen`, `statusquo_f${f}_lopen`, 11, -1); });
    maak('sq_taunt', 'statusquo_normaal_taunt', 8, -1);
    maak('sq_naar1', 'statusquo_overgang_normaal_f1', 9, 0);
    if (!A.exists('sq_naar2') && scene.textures.exists('statusquo_overgang_f1_f2')) A.create({ key: 'sq_naar2', frames: A.generateFrameNumbers('statusquo_overgang_f1_f2', { start: 0, end: 45 }), frameRate: 14, repeat: 0 });   // raster 8x6, 46 beelden
    maak('sq_naar3', 'statusquo_overgang_f2_f3', 9, 0);
    maak('sq_naar3a', 'statusquo_naar3a', 9, 0);
    maak('sq_naar3b', 'statusquo_naar3b', 9, 0);
    maak('sq_verslagen', 'statusquo_verslagen', 9, 0);
    maak('sq_f1_koffer', 'statusquo_f1_koffer', 14, 0);
    maak('sq_f1_knip', 'statusquo_f1_knip', 20, 0);
    // Q 3-12: 0,4 sec langer opladen: de das zwaait langer boven zijn hoofd (beeld 3 t/m 5 blijven elk 0,13 sec langer staan).
    if (!A.exists('sq_f2_zweep') && scene.textures.exists('statusquo_f2_zweep')) A.create({ key: 'sq_f2_zweep', frames: fr('statusquo_f2_zweep').map((f, i) => (i >= 3 && i <= 5 ? { ...f, duration: 133 } : f)), frameRate: 19, repeat: 0 });
    maak('sq_f2_storm', 'statusquo_f2_storm', 16, -1);
    maak('sq_f3_maskers', 'statusquo_f3_maskers', 14, 0);
    const deel = (key, tex, van, tot, fps, rep) => { if (!A.exists(key) && scene.textures.exists(tex)) A.create({ key, frames: A.generateFrameNumbers(tex, { start: van, end: tot }), frameRate: fps, repeat: rep }); };
    maak('sq_f1_slaan', 'statusquo_f1_slaan', 11, 0);
    deel('sq_f1_hurk', 'statusquo_f1_sprong', 0, 3, 11, 0);      // door de knieën en afzetten
    deel('sq_f1_lucht', 'statusquo_f1_sprong', 4, 7, 9, -1);     // in de lucht, koffer boven het hoofd
    deel('sq_f1_land', 'statusquo_f1_sprong', 8, 12, 12, 0);     // hard neerkomen en weer opstaan
    maak('sq_f1_au', 'statusquo_f1_au', 16, 0);
    maak('sq_f2_au', 'statusquo_f2_au', 16, 0);
    maak('sq_f2_suf', 'statusquo_f2_suf', 9, -1);
    maak('sq_f2_aanloop', 'statusquo_f2_aanloop', 16, 0);
    maak('sq_masker', 'sq_masker_anim', 10, -1);
    deel('sq_oog_open', 'sq_oog', 0, 4, 18, 0);
    if (!A.exists('sq_oog_dicht') && scene.textures.exists('sq_oog')) A.create({ key: 'sq_oog_dicht', frames: A.generateFrameNumbers('sq_oog', { frames: [4, 3, 2, 1, 0] }), frameRate: 22, repeat: 0 });
    deel('sq_scheur_groei', 'sq_scheur', 0, 5, 9, 0);
    deel('sq_scheur_gloei', 'sq_scheur', 5, 7, 10, -1);
    maak('sq_golf', 'sq_golf', 12, -1);
    maak('sq_bol', 'sq_bol', 10, -1);
    maak('sq_void', 'sq_void', 12, -1);   // Q 3-12: 16 beelden, ademt, rook kronkelt, ogen gloeien
    deel('sq_void_heffen', 'sq_void_roep', 0, 5, 8, 0);   // armen omhoog (aankondiging handen/schedels)
    deel('sq_void_slaan', 'sq_void_roep', 6, 11, 14, 0);  // klauwen de grond in
    maak('sq_void_au', 'sq_void_au', 16, 0);
    maak('sq_void_klauw', 'sq_void_klauw', 16, 0);
    maak('sq_piek', 'sq_piek', 12, -1);
    klaar();
  };
  if (!nodig) { anims(); return; }
  L.once('complete', anims);
  L.start();
}

class StatusQuo {
  constructor(scene, o) {
    this.scene = scene;
    this.held = scene.held;
    this.van = o.vanX * TEGEL;
    this.tot = (o.totX + 1) * TEGEL;
    this.vloer = o.vloer * TEGEL;
    this.midden = (o.midden ?? (o.vanX + o.totX) / 2) * TEGEL;    // het middenplatform (fase 3: daar zweeft hij naast)
    this.middenY = (o.middenY ?? o.vloer - 7) * TEGEL;
    this.gestart = false; this.vecht = false; this.over = false;
    this.fase = 1; this.treffers = 0; this.knipper = 0;
    this.stap = -1; this.actie = null; this.t = 0; this.deel = '';
    this.vx = 0; this.vy = 0; this.zweeft = false; this.richting = -1;
    this.dingen = [];        // schokgolven, maskers, zweep
    this.graaiers = [];
    this.y0 = 0;             // voeten boven de vloer (zweven)
    const x = this.midden + 6 * TEGEL;   // Q 1-12: zo dichtbij dat jullie bij het gesprek allebei in beeld staan (het plein is breder)
    this.beeld = scene.add.rectangle(x, this.vloer, 40, 96, 0x6e6a7c).setOrigin(0.5, 1).setStrokeStyle(3, 0x1a1423).setDepth(8).setVisible(false);
    laad(scene, () => {
      if (!scene.textures.exists('statusquo_normaal')) return;
      const oud = this.beeld;
      // Q 1-12: de gewone vorm 0,8x zo groot; de stroken hebben hun voeten op de onderste rij (niet zweven).
      this.beeld = scene.add.sprite(oud.x, this.vloer + 2, 'statusquo_normaal').setOrigin(0.5, 1).setDepth(8).setFlipX(true).setScale(0.8);
      if (scene.anims.exists('sq_taunt')) this.beeld.play('sq_taunt');
      oud.destroy();
    });
    // Levensbalk bovenin (pas zichtbaar als het gevecht begint).
    this.balk = scene.add.rectangle(100, 215, 200, 6, 0xd64045).setOrigin(0, 0.5).setScrollFactor(0).setDepth(44).setVisible(false);
    this.balkRand = scene.add.rectangle(99, 215, 202, 8).setStrokeStyle(1, 0xffffff).setOrigin(0, 0.5).setScrollFactor(0).setDepth(44).setVisible(false);
    // Q 1-12: balk en naam onderin (zoals bij de andere bazen), niet over de score heen.
    this.faseTekst = scene.add.text(8, 24, '', { fontFamily: 'monospace', fontSize: '8px', color: '#ffffff', stroke: '#1a1423', strokeThickness: 2 })
      .setOrigin(0, 0).setScrollFactor(0).setDepth(44).setVisible(false);
    this.naam = null;
    // Q 2-12: de muren van de arena gaan helemaal naar boven en zijn getekend (archiefkasten met rood lint).
    // Rechts staat hij er altijd (einde van het plein), links schuift hij omhoog als het gevecht begint.
    // De botsvlakken zijn onzichtbaar; de plaatjes (tileSprites) komen erbovenop zodra ze geladen zijn.
    this.muurB = 34; this.muurH = this.vloer + 420;
    this.hek = scene.add.rectangle(this.van, this.vloer, this.muurB - 4, 0).setOrigin(0.5, 1);
    scene.physics.add.existing(this.hek, true);
    this.hek.body.enable = false;
    scene.physics.add.collider(scene.held, this.hek);
    this.rechts = scene.add.rectangle(this.tot - this.muurB / 2, this.vloer, this.muurB - 4, this.muurH).setOrigin(0.5, 1);
    scene.physics.add.existing(this.rechts, true);
    scene.physics.add.collider(scene.held, this.rechts);
    this.muurL = null; this.muurR = null;
    laad(scene, () => {
      if (!scene.textures.exists('sq_muur')) return;
      this.muurL = scene.add.tileSprite(this.van, this.vloer, 35, Math.max(1, this.hek.height), 'sq_muur').setOrigin(0.5, 1).setDepth(9).setVisible(this.hek.height > 0);
      this.muurR = scene.add.tileSprite(this.tot, this.vloer, 35, this.muurH, 'sq_muur').setOrigin(1, 1).setDepth(9).setFlipX(true);
    });
    this.grijs = scene.add.graphics().setDepth(7);
  }

  // De linkermuur schuift uit de grond omhoog tot boven het beeld; de camera blijft binnen de twee muren.
  sluitHek() {
    const s = this.scene; const h = { v: this.hek.height };
    s.tweens.add({ targets: h, v: this.muurH, duration: 700, ease: 'Cubic.out', onUpdate: () => {
      this.hek.setSize(this.muurB - 4, h.v); this.hek.setOrigin(0.5, 1); this.hek.body.enable = true; this.hek.body.updateFromGameObject();
      if (this.muurL) this.muurL.setVisible(true).setSize(35, Math.max(1, h.v));
    } });
    if (s.cameras.main.shake) s.cameras.main.shake(250, 0.004);
    s.cameras.main.setBounds(this.van - 18, -400, this.tot - this.van + 18, s.lvl.hoogte + 400);
  }

  get sprite() { return !!this.beeld.anims; }

  // Raakvlak: het figuur zit niet precies midden in het plaatje (kijkt naar rechts, iets naar links geschoven).
  get vlak() {
    // Q 1-12: het raakvlak past precies om het lijf (Q 2-12: fase 1 is 1,3x groter dan eerst).
    if (this.ligt) return new Phaser.Geom.Rectangle(this.beeld.x - 56, this.beeld.y - 26, 112, 26);
    const b = [0, 39, 56, 58, 50][this.fase]; const h = [0, 78, 98, 58, 112][this.fase];
    // Fase 3 (de rokende bol) en 4 (de leegte) zijn niet in pak: het raakvlak zit om de bol / het lijf.
    const cx = this.beeld.x - (this.sprite && this.fase < 3 ? (this.beeld.flipX ? -1 : 1) * (this.fase === 1 ? 6 : 8) : 0);
    const onder = this.beeld.y - [0, 0, 0, 36, 14][this.fase] * (this.nieuweVorm ? 1 : 0);
    return new Phaser.Geom.Rectangle(cx - b / 2, onder - h, b, h);
  }

  toon(sleutel, anim) {
    if (!this.sprite) return;
    // Net geraakt: de au-animatie speelt even uit voor hij weer gewoon staat of loopt.
    if (this.auTot > this.scene.time.now && (!anim || /_(stil|lopen)$/.test(anim))) return;
    if (this.fase >= 3 && this.nieuweVorm) {
      const k = this.fase === 3 ? 'sq_bol' : (anim && anim.startsWith('sq_void') && this.scene.anims.exists(anim) ? anim : 'sq_void');
      if (this.scene.anims.exists(k) && (!this.beeld.anims.currentAnim || this.beeld.anims.currentAnim.key !== k || !this.beeld.anims.isPlaying)) this.beeld.play(k);
      return;
    }
    if (anim && this.scene.anims.exists(anim)) { if (!this.beeld.anims.currentAnim || this.beeld.anims.currentAnim.key !== anim || !this.beeld.anims.isPlaying) this.beeld.play(anim); return; }
    if (sleutel && this.scene.textures.exists(sleutel)) { this.beeld.stop(); this.beeld.setTexture(sleutel, 0); }
  }
  stil() { this.toon(`statusquo_f${this.fase}`, `sq_f${this.fase}_stil`); }

  // ---------------------------------------------------------------- de opening (cutscene)
  filmAan() { const s = this.scene; s.inGesprek = true; s.filmBezig = true; this.held.setVelocity(0, 0); if (this.held.naloop) this.held.naloop(); s.physics.pause(); }
  kijkNaar(x, duur = 600) {
    const s = this.scene; const cam = s.cameras.main;
    s.tweens.add({ targets: cam.followOffset, x: x == null ? 0 : this.held.x - x, duration: duur, ease: 'Sine.inOut' });
  }
  filmUit() { const s = this.scene; s.inGesprek = false; s.filmBezig = false; s.physics.resume(); }

  start(opties = {}) {
    const s = this.scene;
    this.gestart = true;
    this.filmAan();
    if (opties.zonderPraten) {
      // Na de voorfase (systems/StatusQuoVoid.js): hij staat er al en het praten is gedaan. Hek dicht en opladen.
      this.sluitHek();
      this.powerUp();
      return;
    }
    this.sluitHek();
    this.beeld.setVisible(true).setAlpha(0);
    this.kijkNaar((this.held.x + this.beeld.x) / 2);   // jullie allebei in beeld
    this.rook(this.beeld.x, this.vloer, 16);
    s.tweens.add({ targets: this.beeld, alpha: 1, duration: 500 });
    const portret = s.textures.exists('portret_statusquo_gg') ? 'portret_statusquo_gg' : 'portret_status_quo';
    const regels = (s.levelData.baasIntro || [
      { tekst: 'Zo. Daar ben je dan. Helemaal van Nieuw-West tot hier, met je wapen en je buren.' },
      { tekst: 'Coöperaties. Samen delen, samen beslissen. Wat een gedoe. Het ging toch prima zoals het ging?' },
      { tekst: 'Weet je wat het mooie is van Status Quo? Hij hoeft niks te doen. Hij hoeft alleen maar te BLIJVEN.' },
      { tekst: 'Maar vooruit. Ik zal je laten zien wat er gebeurt als je aan Status Quo komt.' },
    ]).map((r) => ({ spreker: 'Status Quo', portret, ...r }));
    s.time.delayedCall(1300, () => {
      s.filmBezig = false;
      s.startGesprek(regels, false, () => { this.filmAan(); this.powerUp(); });
    });
  }

  powerUp() {
    const s = this.scene;
    geluid.effect('geraakt', { toon: 0.35 });
    s.cameras.main.shake(900, 0.006);
    this.rook(this.beeld.x, this.vloer, 24);
    if (this.sprite && s.anims.exists('sq_naar1')) {
      this.beeld.setScale(1).setY(this.vloer);
      this.beeld.play('sq_naar1');
      this.beeld.once('animationcomplete', () => this.begin());
    } else s.time.delayedCall(900, () => { this.beeld.setScale && this.beeld.setScale(1); this.begin(); });
  }

  begin() {
    const s = this.scene;
    s.cameras.main.flash(250, 255, 255, 255);
    this.kijkNaar(null);
    this.stil();
    this.filmUit();
    this.vecht = true;
    [this.balk, this.balkRand, this.faseTekst].forEach((d) => d.setVisible(true));
    this.faseTekst.setText(`fase 1: ${NAAM[1]}`);
    if (this.naam) this.naam.destroy();
    this.naam = toonBaasNaam(s, 'status_quo', 'STATUS QUO', 210, 1);
    s.zegIets && s.zegIets(this.beeld, ZEGT[1]);
    this.volgende(1.2);
  }

  // ---------------------------------------------------------------- het gevecht
  bijwerken(dt) {
    const s = this.scene; const held = this.held;
    if (this.over) { this.werkDingenBij(dt); werkDonkerBij(this, dt); werkAfmakenBij(this, dt); return; }
    // Q 1-12: de eerste keer is hij onverslaanbaar en trekt hij je de void in (Westpoort en Ruigoord), de tweede keer
    // (met Radicale Hoop) is hij geschokt dat je hem raakt. Zie systems/StatusQuoVoid.js.
    if (!this.gestart) {
      if (this.voorfase) { this.voorfase.bijwerken(dt); return; }
      if (held.x > this.van + 3 * TEGEL && held.opGrond && !s.inGesprek) { if (voorfaseNodig(this)) startVoorfase(this); else this.start(); }
      return;
    }
    werkDonkerBij(this, dt);
    if (s.inGesprek || !this.vecht) return;
    this.knipper = Math.max(0, this.knipper - dt);
    // Q 2-12: geraakt = korte witte flits (zoals bij alle andere vijanden), niet meer doorzichtig knipperen.
    if (!this.weg) this.beeld.setAlpha(1);
    this.witFlits();
    this.t -= dt;

    // Bewegen.
    if (this.zweeft) {
      this.beeld.x += this.vx * dt;
      this.beeld.y += (this.doelY - this.beeld.y) * Math.min(1, dt * 3) + Math.sin(s.time.now / 300) * 0.3;
    } else {
      this.vy += 900 * dt;
      this.beeld.x += this.vx * dt; this.beeld.y += this.vy * dt;
      if (this.beeld.y >= this.vloer) { this.beeld.y = this.vloer; if (this.inSprong && this.vy > 0) this.landt(); this.vy = 0; }
    }
    const minX = this.van + 30, maxX = this.tot - 30;
    if (this.beeld.x < minX || this.beeld.x > maxX) {
      this.beeld.x = Phaser.Math.Clamp(this.beeld.x, minX, maxX);
      if (this.actie === 'storm' && this.deel === 'aanval') this.suf();
    }
    // Q 3-12: in fase 4 kijkt de leegte je altijd aan (behalve midden in een klauwhaal), met een klein randje zodat hij niet zenuwachtig omklapt.
    if (this.fase === 4 && !this.over && !(this.L && this.L.soort === 'klauw' && this.deel === 'aanval')) {
      const dx = this.held.x - this.beeld.x;
      if (Math.abs(dx) > 10) this.richting = dx < 0 ? -1 : 1;
    }
    // De leegte (fase 4) is getekend met het gezicht naar links, de pakken naar rechts.
    if (this.beeld.setFlipX) this.beeld.setFlipX(this.fase === 4 && this.nieuweVorm ? this.richting > 0 : this.richting < 0);

    // Aankondiging in fase 3 en 4: hij licht rood op (de bol en de leegte hebben geen pose om op te letten).
    if (this.fase >= 3 && this.beeld.setTint && !(this.witTot > s.time.now)) {
      if (this.deel === 'tele') this.beeld.setTint(Math.floor(s.time.now / 70) % 2 ? 0xff5050 : 0xffffff); else this.beeld.clearTint();
    }
    // Q 2-12: in fase 2 en 3 komen er vanzelf geldgraaiers het plein op.
    if (this.fase === 2 || this.fase === 3) {
      this.graaierKlok = (this.graaierKlok ?? 3) - dt;
      if (this.graaierKlok <= 0) { this.graaierKlok = 6.5; this.graaierErbij(); }
    }
    this.werkActieBij(dt);
    this.werkDingenBij(dt);
    if (this.fase === 4) werkLeegteBij(this, dt);
    if (this.actie === 'grijs') werkGrondBij(this, dt);

    // Aanraken kost een hartje; op zijn hoofd springen (pogo) raakt hem.
    const v = this.vlak;
    if (raakt(v, held.raakVak)) {
      if (held.pogo && held.body.velocity.y > -20 && held.body.bottom < v.top + 16) { this.raak(); held.stuiter(); }
      else if (held.raak(this.beeld.x)) s.hud.werkBij();
    }
  }

  kijk() { this.richting = this.held.x < this.beeld.x ? -1 : 1; }
  roep() { this.scene.roep && this.scene.roep({ x: this.vlak.centerX, y: this.vlak.top + 4 }, '!'); }

  volgende(wacht = 0) {
    const lijst = VOLGORDE[this.fase];
    this.stap = (this.stap + 1) % lijst.length;
    this.actie = lijst[this.stap];
    this.deel = 'wacht'; this.t = wacht; this.vx = 0;
    if (!this.zweeft) this.stil();
  }

  // Elke actie: wacht -> (tele) -> aanval -> herstel. Tijden in seconden.
  werkActieBij(dt) {
    const s = this.scene; const a = this.actie;
    if (this.deel === 'wacht') { if (this.t <= 0) this.startActie(); return; }
    if (a === 'loop') {
      this.kijk();
      const ver = Math.abs(this.held.x - this.beeld.x) > 44;
      this.vx = ver ? this.richting * (this.fase === 1 ? 62 : 92) : 0;
      this.toon(null, ver ? `sq_f${this.fase}_lopen` : `sq_f${this.fase}_stil`);
      if (this.t <= 0 || !ver) this.volgende(0.05);
    } else if (a === 'zweef' || a === 'zweef4') {
      this.kijk();
      const doelX = Phaser.Math.Clamp(this.held.x - this.richting * (a === 'zweef4' ? 90 : 70), this.van + 40, this.tot - 40);
      this.vx = Phaser.Math.Clamp((doelX - this.beeld.x) * 1.6, -110, 110);
      if (this.t <= 0) this.volgende(0.05);
    } else if (a === 'slaan' && this.deel === 'tele') {
      // Hij stormt een stukje op je af en haalt uit.
      this.kijk(); this.vx = Math.abs(this.held.x - this.beeld.x) > 40 ? this.richting * 170 : 0;
      if (this.t <= 0) this.aanval();
    } else if (this.deel === 'aanval' && a === 'sprong') {
      // wacht op de landing (landt)
    } else if (this.deel === 'tele' && this.t <= 0) this.aanval();
    else if (this.deel === 'aanval' && this.t <= 0 && a !== 'storm') { this.deel = 'herstel'; this.t = this.herstelTijd(); this.naAanval(); }
    else if (this.deel === 'herstel' && this.t <= 0) this.volgende(0.08);
    if (a === 'storm' && this.deel === 'aanval' && this.t <= -3) this.suf();   // nooit eeuwig doorstormen
  }

  // Q 2-12: minder pauze tussen de aanvallen (de rustmomenten blijven: dan kun je hem raken).
  herstelTijd() { return { koffer: 0.75, oproepen: 0.45, zweep: 0.65, maskers: 0.8, grijs: 1.1, slaan: 0.6, sprong: 0.7, klauw: 0.85, handen: 0.5, schedels: 0.6 }[this.actie] || 0.6; }

  startActie() {
    const s = this.scene; const a = this.actie;
    this.kijk();
    if (a === 'loop') { this.deel = 'bezig'; this.t = 1.0; return; }
    if (a === 'zweef') { this.zweef(true, this.vloer + 12); this.deel = 'bezig'; this.t = 1.0; this.toon(null, 'sq_f3_stil'); return; }
    if (a === 'zweef4') { this.deel = 'bezig'; this.t = 0.8; return; }
    if (this.fase === 4) { this.deel = 'tele'; this.vx = 0; this.roep(); startLeegte(this, a); return; }
    if (a === 'oproepen' && this.graaiers.filter((g) => g.active && !g.ko).length >= (this.fase === 3 ? 2 : 3)) { this.volgende(0.1); return; }
    this.deel = 'tele'; this.vx = 0;
    this.roep();
    geluid.effect('dash', { toon: 0.6 });
    // Q 1-12: elke aanval is een echte animatie (opzwaaien, toeslaan); het laatste frame valt samen met de klap.
    if (a === 'koffer') { this.t = 0.62; this.toon('statusquo_f1_telegraph', 'sq_f1_koffer'); }
    else if (a === 'sprong') { this.t = 0.36; this.toon('statusquo_f1_telegraph', 'sq_f1_hurk'); }
    else if (a === 'slaan') { this.t = 0.36; this.toon('statusquo_f1_telegraph', 'sq_f1_slaan'); }   // frame 4 (de klap) valt op het einde van de aankondiging
    else if (a === 'oproepen') { this.t = 0.45; if (this.fase === 1) this.toon('statusquo_f1_oproepen', 'sq_f1_knip'); else this.toon(`statusquo_f${this.fase}_telegraph`); }
    else if (a === 'zweep') { this.t = 0.9; this.toon('statusquo_f2_telegraph', 'sq_f2_zweep'); }
    else if (a === 'storm') { this.t = 0.56; this.toon('statusquo_f2_telegraph', 'sq_f2_aanloop'); }   // als een stier: kop omlaag, voet schrapen
    else if (a === 'maskers') { this.t = 0.6; this.zweef(true, this.vloer + 12); this.toon('statusquo_f3_telegraph', 'sq_f3_maskers'); }
    else if (a === 'grijs') startGrond(this);   // Q 2-12: de grondaanval van fase 3 met echte waarschuwing (sqLeegte.js)
  }

  aanval() {
    const s = this.scene; const a = this.actie;
    this.deel = 'aanval';
    if (this.fase === 4) { aanvalLeegte(this, a); return; }
    if (a === 'sprong') {
      // Q 2-12: in fase 1 springt hij soms op je af en landt met een klap (schokgolfjes naar twee kanten).
      this.kijk(); this.t = 9; this.inSprong = true;
      this.vy = -430; this.vx = Phaser.Math.Clamp((this.held.x - this.beeld.x) / 0.95, -230, 230);
      this.toon('statusquo_f1_aanval', 'sq_f1_lucht'); geluid.effect('springen', { toon: 0.5 });
      return;
    }
    if (a === 'slaan') {
      // Q 2-12: en hij slaat: een brede uithaal vlak voor hem (spring over hem heen of blijf weg).
      this.vx = 0; this.t = 0.3; if (!s.anims.exists('sq_f1_slaan')) this.toon('statusquo_f1_aanval'); geluid.effect('dash', { toon: 0.8 });
      const x0 = this.vlak.centerX; const k = this.richting;
      const g = s.add.graphics().setDepth(9);
      this.dingen.push({ soort: 'slag', x0, k, t: 0.22, duur: 0.22, beeld: g, y: this.vloer - 34 });
      return;
    }
    if (a === 'koffer') {
      this.t = 0.3; if (!s.anims.exists('sq_f1_koffer')) this.toon('statusquo_f1_aanval');
      s.cameras.main.shake(200, 0.009); geluid.effect('geraakt', { toon: 0.4 });
      // Twee schokgolven van stof en munten over de vloer (spring eroverheen of ga op een luifel).
      [-1, 1].forEach((k) => {
        const beeld = s.textures.exists('sq_golf')
          ? s.add.sprite(0, this.vloer, 'sq_golf').setOrigin(0.5, 1).setDepth(9).setFlipX(k < 0).play('sq_golf')
          : s.add.rectangle(0, this.vloer, 14, 14, 0xf4efe4).setOrigin(0.5, 1).setDepth(9).setStrokeStyle(2, 0x1a1423);
        this.dingen.push({ soort: 'golf', x: this.vlak.centerX + k * 18, x0: this.vlak.centerX + k * 18, k, t: 2.2, beeld });
      });
    } else if (a === 'oproepen') {
      this.t = 0.4;
      const n = this.fase === 3 ? 1 : 2;
      for (let i = 0; i < n; i++) {
        const x = i % 2 ? this.tot - 40 : this.van + 40;
        this.munten(x, this.vloer - 20);
        s.time.delayedCall(250, () => {
          if (this.over) return;
          const g = s.vijanden.zetNeer('Geldgraaier', x, this.vloer);
          if (g) this.graaiers.push(g);
        });
      }
      this.munten(this.vlak.centerX + this.richting * 20, this.vlak.top + 20);
    } else if (a === 'zweep') {
      this.t = 0.35; if (!s.anims.exists('sq_f2_zweep')) this.toon('statusquo_f2_aanval');
      geluid.effect('dash', { toon: 1.6 });
      // Laag en ver: op borsthoogte van de held. Bukken, springen of hoger staan. De das schiet uit en trekt terug.
      // Q 2-12: geen rechte lijn meer: een echte das die als een zweep golvend uitschiet, met strepen en een punt.
      const x0 = this.vlak.centerX + this.richting * 20;
      const z = { soort: 'zweep', x0, k: this.richting, y: this.vloer - 33, t: 0.46, duur: 0.46, punten: [] };
      z.beeld = s.add.graphics().setDepth(9);
      z.punt = s.textures.exists('sq_daspunt') ? s.add.image(x0, z.y, 'sq_daspunt').setDepth(9) : null;
      this.dingen.push(z);
    } else if (a === 'storm') {
      this.t = 0; this.toon(null, s.anims.exists('sq_f2_storm') ? 'sq_f2_storm' : 'sq_f2_lopen');
      this.vx = this.richting * 340;
    } else if (a === 'maskers') {
      this.t = 0.4; if (!s.anims.exists('sq_f3_maskers')) this.toon('statusquo_f3_aanval');
      const bx = this.vlak.centerX + this.richting * 24, by = this.vlak.top + 24;
      [-0.22, 0, 0.22].forEach((d, i) => {
        const hoek = Math.atan2(this.held.body.center.y - by, this.held.x - bx) + d;
        s.time.delayedCall(i * 120, () => {
          if (this.over) return;
          // Een grijnsmasker (uit zijn eigen tekening), met een rookstaart erachter.
          this.maakMasker(bx, by, hoek, 135, 9);
        });
      });
    } else if (a === 'grijs') aanvalGrond(this);
  }

  // Na een sprong: de klap op de grond.
  landt() {
    const s = this.scene;
    this.inSprong = false; this.vx = 0;
    s.cameras.main.shake(260, 0.012); geluid.effect('geraakt', { toon: 0.35 });
    this.rook(this.beeld.x, this.vloer, 8);
    [-1, 1].forEach((k) => {
      const beeld = s.textures.exists('sq_golf')
        ? s.add.sprite(0, this.vloer, 'sq_golf').setOrigin(0.5, 1).setDepth(9).setFlipX(k < 0).play('sq_golf')
        : s.add.rectangle(0, this.vloer, 14, 14, 0xf4efe4).setOrigin(0.5, 1).setDepth(9);
      this.dingen.push({ soort: 'golf', x: this.beeld.x + k * 18, x0: this.beeld.x + k * 18, k, t: 0.9, beeld });
    });
    this.toon('statusquo_f1_geraakt', 'sq_f1_land');
    this.deel = 'herstel'; this.t = this.herstelTijd();
  }

  // Een geldgraaier komt van de rand het plein op (fase 2 en 3).
  graaierErbij() {
    const s = this.scene;
    if (this.over || this.graaiers.filter((g) => g.active && !g.ko).length >= 2) return;
    const x = this.held.x < (this.van + this.tot) / 2 ? this.tot - 50 : this.van + 50;
    this.munten(x, this.vloer - 20);
    const g = s.vijanden && s.vijanden.zetNeer('Geldgraaier', x, this.vloer);
    if (g) this.graaiers.push(g);
  }

  naAanval() {
    const a = this.actie;
    if (this.fase === 4) { naLeegte(this, a); return; }
    if (a === 'grijs') naGrond(this);
    if (a === 'maskers') { this.zweef(true, this.vloer + 24); this.toon('statusquo_f3_geraakt'); }   // hij zakt even uitgeput omlaag
  }

  zweef(aan, y) {
    this.zweeft = aan; this.vy = 0;
    if (aan) this.doelY = y; else this.doelY = this.vloer;
  }

  suf() {
    const s = this.scene;
    this.vx = 0; this.deel = 'herstel'; this.t = 1.7;
    s.cameras.main.shake(220, 0.01); geluid.effect('geraakt', { toon: 0.5 });
    this.toon('statusquo_f2_geraakt', 'sq_f2_suf');
    for (let i = 0; i < 3; i++) {
      const st = s.add.text(this.vlak.centerX, this.vlak.top - 4, '*', { fontFamily: 'monospace', fontSize: '12px', color: '#f2d23d', stroke: '#1a1423', strokeThickness: 2 }).setOrigin(0.5).setDepth(10);
      s.tweens.add({ targets: st, x: st.x + Math.cos(i * 2.1) * 16, y: st.y + Math.sin(i * 2.1) * 6, duration: 400, yoyo: true, repeat: 3, onComplete: () => st.destroy() });
    }
  }

  werkDingenBij(dt) {
    const s = this.scene; const held = this.held;
    const opVloer = held.opGrond && Math.abs(held.body.bottom - this.vloer) < 4;
    this.dingen = this.dingen.filter((d) => {
      d.t -= dt;
      if (d.soort === 'golf') {
        // Q 2-12: hoe verder de schokgolf komt, hoe groter hij wordt (tot 2x).
        d.x += d.k * 230 * dt;
        const groot = Math.min(2, 1 + Math.abs(d.x - (d.x0 ?? d.x)) / 120);
        d.beeld.setPosition(d.x, this.vloer + 1);
        const maat = `sq_golf_${Math.round((groot - 1) * 4)}`;
        if (d.beeld.setTexture && s.textures.exists(maat)) { if (d.beeld.anims) d.beeld.anims.stop(); d.beeld.setTexture(maat, Math.floor(s.time.now / 83) % 4); }
        else if (d.beeld.setScale) d.beeld.setScale(Math.round(groot * 4) / 4);
        const hoog = 22 * groot;   // een grotere golf raakt ook wie er laag boven springt
        if (!this.over && Math.abs(held.x - d.x) < 9 * groot && held.body.bottom > this.vloer - hoog * 0.75 && held.raak(d.x - d.k * 20)) s.hud.werkBij();
        if (d.t <= 0 || d.x < this.van || d.x > this.tot) { d.beeld.destroy(); return false; }
      } else if (d.soort === 'zweep') {
        if (d.t <= 0) { d.beeld.destroy(); if (d.punt) d.punt.destroy(); return false; }
        tekenDas(s, d);
        const hv = held.raakVak;
        if (!this.over && d.punten.some(([x, y]) => hv.contains(x, y)) && held.raak(this.beeld.x)) s.hud.werkBij();
      } else if (d.soort === 'slag') {
        // Een brede uithaal: een witte boog voor hem langs, met raakvlak.
        // Q 2-12: geen losse witte boog in de lucht meer; de uithaal zit in zijn eigen animatie (sq_f1_slaan).
        const g = d.beeld;
        if (d.t <= 0) { g.destroy(); return false; }
        const r = new Phaser.Geom.Rectangle(d.k > 0 ? d.x0 : d.x0 - 56, this.vloer - 66, 56, 66);
        if (!this.over && raakt(r, held.raakVak) && held.raak(this.beeld.x)) s.hud.werkBij();
      } else if (d.soort === 'masker') {
        d.beeld.x += d.vx * dt; d.by += d.vy * dt;
        d.beeld.y = Math.round(d.by + Math.sin(d.t * 12) * 1.5);   // klein dobberen, geen draaien
        d.spoor = (d.spoor || 0) - dt;
        if (d.spoor <= 0) {
          d.spoor = 0.03;
          const v = Math.hypot(d.vx, d.vy) || 1; const ax = -d.vx / v, ay = -d.vy / v;
          const k = [0xb070ff, 0xffd6f4, 0x7a3ab8][Phaser.Math.Between(0, 2)]; const z = Phaser.Math.Between(2, 3);
          const p = s.add.rectangle(Math.round(d.beeld.x + ax * 9 + Phaser.Math.Between(-3, 3)), Math.round(d.beeld.y + ay * 9 + Phaser.Math.Between(-3, 3)), z, z, k).setDepth(d.diep - 0.1);
          s.tweens.add({ targets: p, x: p.x + ax * 10, y: p.y + ay * 10, alpha: 0, duration: 260, onComplete: () => p.destroy() });
        }
        const r = new Phaser.Geom.Rectangle(d.beeld.x - 8, d.beeld.y - 9, 16, 18);
        if (d.vy > 0 && d.beeld.y > this.vloer - 9) { this.scherven(d.beeld.x, this.vloer - 6, d.diep); d.t = 0; }   // valt kapot op de vloer
        if (!this.over && raakt(r, held.raakVak) && held.raak(d.beeld.x)) { s.hud.werkBij(); d.t = 0; }
        if (held.slagVlak && held.slaat && raakt(r, held.slagVlak)) { d.t = 0; geluid.effect('raak'); this.scherven(d.beeld.x, d.beeld.y, d.diep); this.munten(d.beeld.x, d.beeld.y, 3); }
        if (d.t <= 0 || this.over) { d.beeld.destroy(); return false; }
      }
      return true;
    });
  }

  // Een grijnsmasker met rookstaart dat in richting 'hoek' vliegt (fase 3 schieten, fase 4 vallen uit het donker).
  maakMasker(x, y, hoek, snel, diep) {
    // Q 3-12: een grijnsmasker van de bol (sq_masker_anim, art/centraal/sqr3/masker.py). Nooit draaien: dan worden
    // de pixels rafelig. Het paarse spoor erachter zijn losse pixelblokjes (spoor in werkDingenBij).
    const s = this.scene;
    const m = s.anims.exists('sq_masker') ? s.add.sprite(x, y, 'sq_masker_anim').play('sq_masker') : s.add.image(x, y, 'sq_masker');
    m.setDepth(diep).setFlipX(Math.cos(hoek) < -0.01);
    this.dingen.push({ soort: 'masker', beeld: m, vx: Math.cos(hoek) * snel, vy: Math.sin(hoek) * snel, t: 4, diep, by: y });
    return m;
  }

  // Een masker spat uiteen in witte en paarse pixelscherven.
  scherven(x, y, diep = 9) {
    const s = this.scene;
    for (let i = 0; i < 10; i++) {
      const k = i % 3 === 0 ? 0xb070ff : 0xf4f0f8; const z = i % 4 === 0 ? 3 : 2;
      const p = s.add.rectangle(Math.round(x), Math.round(y), z, z, k).setDepth(diep);
      s.tweens.add({ targets: p, x: x + Phaser.Math.Between(-22, 22), y: y - Phaser.Math.Between(4, 22), alpha: 0, duration: 380, ease: 'Quad.out', onComplete: () => p.destroy() });
    }
  }

  munten(x, y, n = 6) {
    const s = this.scene;
    for (let i = 0; i < n; i++) {
      const m = s.add.circle(x, y, 3, 0xf2b33d).setStrokeStyle(1, 0x7a3b33).setDepth(9);
      s.tweens.add({ targets: m, x: x + Phaser.Math.Between(-24, 24), y: y - Phaser.Math.Between(8, 30), alpha: 0, duration: 500, onComplete: () => m.destroy() });
    }
  }

  rook(x, y, n = 14) {
    const s = this.scene;
    for (let i = 0; i < n; i++) {
      const c = s.add.circle(x + Phaser.Math.Between(-24, 24), y - Phaser.Math.Between(0, 90), Phaser.Math.Between(5, 11), 0x4a4458, 0.85).setDepth(9);
      s.tweens.add({ targets: c, y: c.y - Phaser.Math.Between(10, 30), x: c.x + Phaser.Math.Between(-20, 20), alpha: 0, scale: 1.8, duration: Phaser.Math.Between(500, 900), onComplete: () => c.destroy() });
    }
  }

  // ---------------------------------------------------------------- geraakt worden
  raakSlag(vlak) { if (this.voorfase) { this.voorfase.raak(vlak); return; } if (this.ligt) { if (raakt(vlak, this.vlak)) afmaakSlag(this); return; } if (this.vecht && !this.over && !this.weg && raakt(vlak, this.vlak)) this.raak(); }
  raakBliksem(vlak) { if (this.voorfase) return this.voorfase.raak(vlak); if (this.ligt) { if (raakt(vlak, this.vlak)) { afmaakBliksem(this); return true; } return false; } if (this.vecht && !this.over && !this.weg && raakt(vlak, this.vlak)) { this.raak(); return true; } return false; }

  // De witte flits na een treffer (Q 2-12: net als bij de andere vijanden en bazen).
  witFlits() {
    const s = this.scene; if (!this.beeld.setTintFill) return;
    if (this.witTot > s.time.now) this.beeld.setTintFill(0xffffff);
    else if (this.witAan) { this.witAan = false; this.beeld.clearTint(); }
  }

  raak() {
    if (this.knipper > 0 || this.over || !this.vecht) return;
    const s = this.scene;
    this.knipper = 0.35;
    this.treffers += 1;
    geluid.effect('raak');
    s.hitStop && s.hitStop(70);
    // Witte flits, een schokje en hij deinst een paar pixels terug: je voelt dat het raak is.
    this.witTot = s.time.now + 110; this.witAan = true; this.witFlits();
    s.cameras.main.shake(110, 0.005);
    if (!this.zweeft && !(this.actie === 'storm' && this.deel === 'aanval')) {
      const k = this.held.x < this.beeld.x ? 1 : -1;
      this.beeld.x = Phaser.Math.Clamp(this.beeld.x + k * 5, this.van + 30, this.tot - 30);
    }
    // Fase 1 en 2: als hij niet net aanvalt, krijgt hij een echte au-animatie (kop naar achter).
    const au = `sq_f${this.fase}_au`;
    if (this.fase <= 2 && this.sprite && s.anims.exists(au) && !['tele', 'aanval'].includes(this.deel) && !this.inSprong && this.actie !== 'storm') {
      this.auTot = 0; this.toon(null, au); this.auTot = s.time.now + 320;
      this.beeld.once('animationcomplete', (an) => { if (an.key === au && !this.over && this.deel !== 'tele' && this.deel !== 'aanval') { this.auTot = 0; this.stil(); } });
    }
    // Q 3-12: fase 4 deinst de leegte echt terug (rook spat even uiteen).
    if (this.fase === 4 && s.anims.exists('sq_void_au') && !['tele', 'aanval'].includes(this.deel) && this.beeld.play) {
      this.beeld.play('sq_void_au');
      this.beeld.once('animationcomplete', (an) => { if (an.key === 'sq_void_au' && !this.over && this.fase === 4 && this.deel !== 'tele' && this.deel !== 'aanval') this.beeld.play('sq_void'); });
    }
    if (this.beeld.setScale) {
      const sx = this.beeld.scaleX, sy = this.beeld.scaleY;
      s.tweens.add({ targets: this.beeld, scaleX: sx * 1.06, scaleY: sy * 0.94, duration: 60, yoyo: true, onComplete: () => this.beeld.setScale(sx, sy) });
    }
    const max = this.maxTreffers();
    this.balk.width = 200 * (1 - this.treffers / max);
    if (this.treffers < max) return;
    if (this.fase < 4) this.nieuweFase(); else this.verslagen();
  }

  // Treffers in deze fase. Met twee spelers op één scherm 1,5x zoveel (Q 18-12, TweeSpelers.js zet trefferSchaal).
  maxTreffers() { return Math.round(TREFFERS[this.fase] * (this.trefferSchaal || 1)); }

  // Samen spelen (src/samen/SamenBaas.js): alle spelers hebben dezelfde Status Quo met dezelfde levens.
  samenStand() {
    if (this.over) return TREFFERS.reduce((a, b) => a + b, 0);
    let n = this.treffers;
    for (let f = 1; f < this.fase; f++) n += TREFFERS[f];
    return n;
  }
  samenKan() { return this.vecht && !this.over; }
  samenTreffer() {
    if (!this.samenKan()) return;
    this.treffers += 1;
    this.witTot = this.scene.time.now + 110; this.witAan = true; this.witFlits();
    const max = this.maxTreffers();
    this.balk.width = 200 * (1 - this.treffers / max);
    if (this.treffers < max) return;
    if (this.fase < 4) this.nieuweFase(); else this.verslagen();
  }

  ruimDingen() { this.dingen.forEach((d) => { if (d.beeld) d.beeld.destroy(); if (d.punt) d.punt.destroy(); }); this.dingen = []; }

  nieuweFase() {
    const s = this.scene;
    this.vecht = false;
    this.ruimDingen();
    if (this.actie === 'grijs') naGrond(this, true);
    this.inSprong = false; this.beeld.clearTint && this.beeld.clearTint(); this.beeld.setAlpha(1);
    this.fase += 1; this.treffers = 0; this.stap = -1; this.vx = 0; this.vy = 0;
    s.cameras.main.shake(800, 0.008);
    const klaar = () => {
      this.balk.width = 200;
      this.faseTekst.setText(`fase ${this.fase}: ${NAAM[this.fase]}`);
      this.stil(); this.knipper = 0.8; this.vecht = true; this.volgende(0.5);
    };
    // Q 3-12: nooit in de lucht veranderen. Zat hij midden in een sprong, dan valt hij eerst hard op de vloer.
    if (!this.zweeft && this.beeld.y < this.vloer - 1) {
      if (s.anims.exists('sq_f1_land') && this.fase === 2) this.beeld.play('sq_f1_land');
      s.tweens.add({ targets: this.beeld, y: this.vloer, duration: Math.min(320, (this.vloer - this.beeld.y) * 3), ease: 'Quad.in',
        onComplete: () => { s.cameras.main.shake(200, 0.01); geluid.effect('geraakt', { toon: 0.4 }); s.time.delayedCall(250, () => this.overgang(klaar)); } });
      return;
    }
    this.overgang(klaar);
  }

  overgang(klaar) {
    const s = this.scene;
    // Q 2-12: fase 3 laat hij zijn pak achter en wordt een rokende bol met schedels; fase 4 gaat het licht uit
    // en wordt hij de echte leegte. Beide met een eigen overgang (sqVormen.js).
    if (this.fase === 3) { naarBol(this, () => { s.zegIets && s.zegIets(this.beeld, ZEGT[3]); klaar(); }); return; }
    if (this.fase === 4) { naarLeegte(this, () => { s.zegIets && s.zegIets(this.beeld, ZEGT[4]); klaar(); }); return; }
    this.zweef(false);
    s.cameras.main.flash(300, 255, 255, 255);
    if (this.fase !== 2) this.rook(this.beeld.x, this.vloer, 20);   // fase 2: de rook zit in de tekening (jasje scheurt eraf)
    s.zegIets && s.zegIets(this.beeld, ZEGT[this.fase]);
    const anim = `sq_naar${this.fase}`;
    if (this.sprite && s.anims.exists(anim)) {
      // Q 2-12 ronde 2: de overgang naar fase 2 is één doorlopende animatie op ware grootte (hij groeit in de
      // tekening zelf, geen schaaltruc meer). Bij het opzwellen en bij het afscheuren van het jasje: flits en schok.
      this.beeld.setScale(1);
      if (this.fase === 2) {
        // Q 3-12: 46 beelden (art/centraal/sqr3/bouw4.py): koffer weg, opzwellen, jasje scheurt (24), wegsmijten (34).
        const klap = (fr) => {
          const i = fr.index;
          if (i === 6) { s.cameras.main.shake(500, 0.004); geluid.effect('dash', { toon: 0.4 }); }
          if (i !== 24 && i !== 34) return;
          this.beeld.setTintFill(0xffffff); s.time.delayedCall(60, () => this.beeld.clearTint && this.beeld.clearTint());
          s.cameras.main.shake(i === 24 ? 250 : 350, i === 24 ? 0.012 : 0.016);
          geluid.effect('geraakt', { toon: i === 24 ? 0.5 : 0.35 });
        };
        const bijFrame = (a, fr) => { if (a.key === 'sq_naar2') klap(fr); };
        const b = this.beeld; b.on('animationupdate', bijFrame);
        b.once('animationcomplete', () => b.off('animationupdate', bijFrame));
      }
      if (this.fase === 2) { this.filmAan(); this.beeld.play(anim); this.beeld.once('animationcomplete', () => { this.filmUit(); klaar(); }); }
      else { this.beeld.play(anim); this.beeld.once('animationcomplete', klaar); }
    }
    else s.time.delayedCall(1000, klaar);
  }

  verslagen() {
    const s = this.scene;
    this.over = true; this.vecht = false; this.vx = 0;
    [this.balk, this.balkRand, this.naam, this.faseTekst].forEach((d) => d && d.setVisible(false));
    this.ruimDingen();
    naLeegte(this, null, true);
    // De geldgraaiers op het plein krijgen hun kleur terug.
    this.graaiers.forEach((g) => { if (g.active && !g.ko) { s.hartjes && s.hartjes(g.x, g.y - 20, 4); g.ruimOp(); } });
    // Q 2-12: hij blijft liggen (terug in zijn lege pak) en jij maakt hem af zoals je wilt (sqVormen.js).
    ligNeer(this, () => s.events.emit('statusQuoVerslagen'));
  }
}
