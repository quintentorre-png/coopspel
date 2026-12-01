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
//   Fase 3 "Het Masker valt"     zweeft; grijnsmaskers vliegen naar je toe (slaan kan), en de vloer wordt grijs en
//                                gevaarlijk: naar de luifels, het middenplatform of de ranken. Vanaf het midden raak je hem.
//
// In het level: systemen: [statusQuo({ vanX, totX, vloer })]  (tegels). Na de overwinning: scene.events.emit('statusQuoVerslagen').
// Art: assets/centraal3/statusquo/ (128x128, voeten onderaan, kijkt naar rechts). Ontbreekt iets: grijze plekhouder.
import { TEGEL } from '../../config.js';
import { geluid } from '../../geluid/Geluid.js';
import { toonBaasNaam } from '../../ui/BaasNaam.js';

const raakt = Phaser.Geom.Intersects.RectangleToRectangle;
const MAP = 'assets/centraal3/statusquo/';
const TREFFERS = [0, 7, 7, 8];
const VOLGORDE = {
  1: ['loop', 'koffer', 'loop', 'koffer', 'oproepen'],
  2: ['loop', 'zweep', 'loop', 'storm', 'loop', 'zweep', 'oproepen'],
  3: ['zweef', 'maskers', 'zweef', 'grijs', 'maskers', 'oproepen'],
};
const NAAM = { 1: 'De Pitch', 2: 'Vijandige Overname', 3: 'Het Masker valt' };
const ZEGT = {
  1: 'Kijk eens wat ik heb laten maken: ik. Maar dan beter.',
  2: 'Genoeg gepraat. Tijd voor een vijandige overname!',
  3: 'Jullie willen weten wat erachter zit? NIETS. Alles blijft zoals het is!',
};

export const statusQuo = (o = {}) => (scene) => {
  const b = new StatusQuo(scene, o);
  scene.baas = b;  // dan komen slagen, bliksem en schildstoot hier vanzelf binnen (LevelScene)
  return { bijwerken: () => {} };
};

// Plaatjes en animaties (laden als ze er nog niet zijn).
function laad(scene, klaar) {
  const L = scene.load; let nodig = false;
  const strook = (k, b = 128) => { if (!scene.textures.exists(k)) { L.spritesheet(k, `${MAP}${k}.png`, { frameWidth: b, frameHeight: b }); nodig = true; } };
  const los = (k, bestand = k) => { if (!scene.textures.exists(k)) { L.image(k, `${MAP}${bestand}.png`); nodig = true; } };
  [1, 2, 3].forEach((f) => { strook(`statusquo_f${f}_stil`); strook(`statusquo_f${f}_lopen`);
    ['telegraph', 'aanval', 'geraakt'].forEach((d) => los(`statusquo_f${f}_${d}`)); });
  los('statusquo_f1_oproepen'); los('statusquo_normaal');
  strook('statusquo_normaal_taunt', 96);
  ['overgang_normaal_f1', 'overgang_f1_f2', 'overgang_f2_f3', 'verslagen'].forEach((k) => strook(`statusquo_${k}`));
  if (!scene.textures.exists('portret_statusquo_gg')) { L.image('portret_statusquo_gg', `${MAP}portret_statusquo.png`); nodig = true; }
  const anims = () => {
    const A = scene.anims; const fr = (k) => A.generateFrameNumbers(k);
    const maak = (key, tex, fps, rep) => { if (!A.exists(key) && scene.textures.exists(tex)) A.create({ key, frames: fr(tex), frameRate: fps, repeat: rep }); };
    [1, 2, 3].forEach((f) => { maak(`sq_f${f}_stil`, `statusquo_f${f}_stil`, 9, -1); maak(`sq_f${f}_lopen`, `statusquo_f${f}_lopen`, 8, -1); });
    maak('sq_taunt', 'statusquo_normaal_taunt', 8, -1);
    maak('sq_naar1', 'statusquo_overgang_normaal_f1', 9, 0);
    maak('sq_naar2', 'statusquo_overgang_f1_f2', 9, 0);
    maak('sq_naar3', 'statusquo_overgang_f2_f3', 9, 0);
    maak('sq_verslagen', 'statusquo_verslagen', 9, 0);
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
    const x = this.tot - 6 * TEGEL;
    this.beeld = scene.add.rectangle(x, this.vloer, 40, 96, 0x6e6a7c).setOrigin(0.5, 1).setStrokeStyle(3, 0x1a1423).setDepth(8).setVisible(false);
    laad(scene, () => {
      if (!scene.textures.exists('statusquo_normaal')) return;
      const oud = this.beeld;
      this.beeld = scene.add.sprite(oud.x, this.vloer + 5, 'statusquo_normaal').setOrigin(0.5, 1).setDepth(8).setFlipX(true);
      if (scene.anims.exists('sq_taunt')) this.beeld.play('sq_taunt');
      oud.destroy();
    });
    // Levensbalk bovenin (pas zichtbaar als het gevecht begint).
    this.balk = scene.add.rectangle(100, 32, 200, 6, 0xd64045).setOrigin(0, 0.5).setScrollFactor(0).setDepth(44).setVisible(false);
    this.balkRand = scene.add.rectangle(99, 32, 202, 8).setStrokeStyle(1, 0xffffff).setOrigin(0, 0.5).setScrollFactor(0).setDepth(44).setVisible(false);
    this.faseTekst = scene.add.text(200, 42, '', { fontFamily: 'monospace', fontSize: '8px', color: '#ffffff', stroke: '#1a1423', strokeThickness: 2 })
      .setOrigin(0.5, 0).setScrollFactor(0).setDepth(44).setVisible(false);
    this.naam = null;
    // Het hek dat achter je dichtgaat (zichtbaar, geen onzichtbare muur).
    this.hek = scene.add.rectangle(this.van, this.vloer, 10, 0, 0x2e2639).setOrigin(0.5, 1).setDepth(9).setStrokeStyle(1, 0x9a96a3);
    scene.physics.add.existing(this.hek, true);
    this.hek.body.enable = false;
    scene.physics.add.collider(scene.held, this.hek);
    this.grijs = scene.add.graphics().setDepth(7);
  }

  get sprite() { return !!this.beeld.anims; }

  // Raakvlak: het figuur zit niet precies midden in het plaatje (kijkt naar rechts, iets naar links geschoven).
  get vlak() {
    const b = this.fase === 2 ? 56 : 46; const h = this.fase === 3 ? 100 : 98;
    const cx = this.beeld.x - (this.sprite ? (this.beeld.flipX ? -8 : 8) : 0);
    const onder = this.beeld.y - (this.sprite ? 5 : 0);
    return new Phaser.Geom.Rectangle(cx - b / 2, onder - h, b, h);
  }

  toon(sleutel, anim) {
    if (!this.sprite) return;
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

  start() {
    const s = this.scene;
    this.gestart = true;
    this.filmAan();
    s.tweens.add({ targets: this.hek, height: 7 * TEGEL, duration: 500, onUpdate: () => { this.hek.setSize(10, this.hek.height); this.hek.setOrigin(0.5, 1); this.hek.body.enable = true; this.hek.body.updateFromGameObject(); } });
    s.cameras.main.setBounds(this.van - 8, -400, this.tot - this.van + 8, s.lvl.hoogte + 400);
    this.beeld.setVisible(true).setAlpha(0);
    this.kijkNaar((this.held.x + this.beeld.x) / 2);   // jullie allebei in beeld
    this.rook(this.beeld.x, this.vloer, 16);
    s.tweens.add({ targets: this.beeld, alpha: 1, duration: 500 });
    const portret = s.textures.exists('portret_statusquo_gg') ? 'portret_statusquo_gg' : 'portret_status_quo';
    const regels = (s.levelData.baasIntro || [
      { tekst: 'Zo. Daar ben je dan. Helemaal van Nieuw-West tot hier, met je zwaard en je buren.' },
      { tekst: 'Coöperaties. Samen delen, samen beslissen. Wat een gedoe. Het ging toch prima zoals het ging?' },
      { tekst: 'Weet je wat het mooie is van de status quo? Hij hoeft niks te doen. Hij hoeft alleen maar te BLIJVEN.' },
      { tekst: 'Maar vooruit. Ik zal je laten zien wat er gebeurt als je aan de status quo komt.' },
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
      this.beeld.play('sq_naar1');
      this.beeld.once('animationcomplete', () => this.begin());
    } else s.time.delayedCall(900, () => this.begin());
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
    this.naam = toonBaasNaam(s, 'status_quo', 'STATUS QUO', 4, 0);
    s.zegIets && s.zegIets(this.beeld, ZEGT[1]);
    this.volgende(1.2);
  }

  // ---------------------------------------------------------------- het gevecht
  bijwerken(dt) {
    const s = this.scene; const held = this.held;
    if (this.over) { this.werkDingenBij(dt); return; }
    if (!this.gestart) { if (held.x > this.van + 3 * TEGEL && held.opGrond && !s.inGesprek) this.start(); return; }
    if (s.inGesprek || !this.vecht) return;
    this.knipper = Math.max(0, this.knipper - dt);
    this.beeld.setAlpha(this.knipper > 0 && Math.floor(this.knipper * 20) % 2 ? 0.45 : 1);
    this.t -= dt;

    // Bewegen.
    if (this.zweeft) {
      this.beeld.x += this.vx * dt;
      this.beeld.y += (this.doelY - this.beeld.y) * Math.min(1, dt * 3) + Math.sin(s.time.now / 300) * 0.3;
    } else {
      this.vy += 900 * dt;
      this.beeld.x += this.vx * dt; this.beeld.y += this.vy * dt;
      if (this.beeld.y >= this.vloer + 5) { this.beeld.y = this.vloer + 5; this.vy = 0; }
    }
    const minX = this.van + 30, maxX = this.tot - 30;
    if (this.beeld.x < minX || this.beeld.x > maxX) {
      this.beeld.x = Phaser.Math.Clamp(this.beeld.x, minX, maxX);
      if (this.actie === 'storm' && this.deel === 'aanval') this.suf();
    }
    if (this.beeld.setFlipX) this.beeld.setFlipX(this.richting < 0);

    this.werkActieBij(dt);
    this.werkDingenBij(dt);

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
      this.vx = ver ? this.richting * (this.fase === 1 ? 46 : 70) : 0;
      this.toon(null, ver ? `sq_f${this.fase}_lopen` : `sq_f${this.fase}_stil`);
      if (this.t <= 0) this.volgende(0.15);
    } else if (a === 'zweef') {
      this.kijk();
      const doelX = Phaser.Math.Clamp(this.held.x - this.richting * 70, this.van + 40, this.tot - 40);
      this.vx = Phaser.Math.Clamp((doelX - this.beeld.x) * 1.2, -60, 60);
      if (this.t <= 0) this.volgende(0.1);
    } else if (this.deel === 'tele' && this.t <= 0) this.aanval();
    else if (this.deel === 'aanval' && this.t <= 0 && a !== 'storm') { this.deel = 'herstel'; this.t = this.herstelTijd(); this.naAanval(); }
    else if (this.deel === 'herstel' && this.t <= 0) this.volgende(0.2);
    if (a === 'storm' && this.deel === 'aanval' && this.t <= -3) this.suf();   // nooit eeuwig doorstormen
  }

  herstelTijd() { return { koffer: 1.4, oproepen: 0.8, zweep: 1.2, maskers: 1.5, grijs: 1.0 }[this.actie] || 1; }

  startActie() {
    const s = this.scene; const a = this.actie;
    this.kijk();
    if (a === 'loop') { this.deel = 'bezig'; this.t = 1.5; return; }
    if (a === 'zweef') { this.zweef(true, this.vloer - 36); this.deel = 'bezig'; this.t = 1.6; this.toon(null, 'sq_f3_stil'); return; }
    if (a === 'oproepen' && this.graaiers.filter((g) => g.active && !g.ko).length >= (this.fase === 3 ? 2 : 3)) { this.volgende(0.1); return; }
    this.deel = 'tele'; this.vx = 0;
    this.roep();
    geluid.effect('dash', { toon: 0.6 });
    if (a === 'koffer') { this.t = 0.8; this.toon(`statusquo_f1_telegraph`); }
    else if (a === 'oproepen') { this.t = 0.5; this.toon(this.fase === 1 ? 'statusquo_f1_oproepen' : `statusquo_f${this.fase}_telegraph`); }
    else if (a === 'zweep') { this.t = 0.65; this.toon('statusquo_f2_telegraph'); }
    else if (a === 'storm') { this.t = 0.7; this.toon('statusquo_f2_telegraph'); }
    else if (a === 'maskers') { this.t = 0.85; this.zweef(true, this.vloer - 36); this.toon('statusquo_f3_telegraph'); }
    else if (a === 'grijs') {
      // Hij zweeft naar het middenplatform; de vloer begint te roken (waarschuwing).
      this.t = 1.1; this.toon('statusquo_f3_telegraph');
      this.zweef(true, this.middenY); this.beeld.x = this.beeld.x; this.doelX = this.midden + (this.held.x < this.midden ? 46 : -46);
      s.tweens.add({ targets: this.beeld, x: this.doelX, duration: 900, ease: 'Sine.inOut' });
      this.grijsT = 0;
    }
  }

  aanval() {
    const s = this.scene; const a = this.actie;
    this.deel = 'aanval';
    if (a === 'koffer') {
      this.t = 0.3; this.toon('statusquo_f1_aanval');
      s.cameras.main.shake(200, 0.009); geluid.effect('geraakt', { toon: 0.4 });
      [-1, 1].forEach((k) => this.dingen.push({ soort: 'golf', x: this.vlak.centerX + k * 24, k, t: 2.2,
        beeld: s.add.rectangle(0, this.vloer, 14, 14, 0xf4efe4).setOrigin(0.5, 1).setDepth(9).setStrokeStyle(2, 0x1a1423) }));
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
      this.t = 0.35; this.toon('statusquo_f2_aanval');
      geluid.effect('dash', { toon: 1.6 });
      // Laag en ver: op borsthoogte van de held. Bukken, springen of hoger staan.
      const x0 = this.vlak.centerX + this.richting * 20;
      const z = { soort: 'zweep', x0, x1: x0 + this.richting * 190, y0: this.vloer - 38, y1: this.vloer - 27, t: 0.3, beeld: s.add.graphics().setDepth(9) };
      z.beeld.fillStyle(0x1a1423).fillRect(Math.min(z.x0, z.x1), z.y0 - 1, 190, z.y1 - z.y0 + 2);
      z.beeld.fillStyle(0xd64045).fillRect(Math.min(z.x0, z.x1), z.y0 + 1, 190, z.y1 - z.y0 - 2);
      z.beeld.fillStyle(0xfff4b0).fillCircle(z.x1, (z.y0 + z.y1) / 2, 6);
      this.dingen.push(z);
    } else if (a === 'storm') {
      this.t = 0; this.toon(null, 'sq_f2_lopen');
      this.vx = this.richting * 300;
    } else if (a === 'maskers') {
      this.t = 0.4; this.toon('statusquo_f3_aanval');
      const bx = this.vlak.centerX + this.richting * 24, by = this.vlak.top + 24;
      [-0.22, 0, 0.22].forEach((d, i) => {
        const hoek = Math.atan2(this.held.body.center.y - by, this.held.x - bx) + d;
        s.time.delayedCall(i * 120, () => {
          if (this.over) return;
          const m = s.add.container(bx, by).setDepth(9);
          m.add(s.add.circle(0, 0, 8, 0xf4efe4).setStrokeStyle(2, 0x1a1423));
          m.add(s.add.rectangle(-3, -2, 2, 3, 0x1a1423)); m.add(s.add.rectangle(3, -2, 2, 3, 0x1a1423));
          m.add(s.add.rectangle(0, 3, 9, 2, 0x1a1423));
          this.dingen.push({ soort: 'masker', beeld: m, vx: Math.cos(hoek) * 135, vy: Math.sin(hoek) * 135, t: 4 });
        });
      });
    } else if (a === 'grijs') {
      this.t = 2.6; this.grijsAan = true;
      s.cameras.main.shake(150, 0.004);
    }
  }

  naAanval() {
    const a = this.actie;
    if (a === 'grijs') { this.grijsAan = false; this.grijsT = 0; this.grijs.clear(); }
    if (a === 'maskers' || a === 'grijs') { this.zweef(false); this.toon('statusquo_f3_geraakt'); }   // hij zakt even uitgeput naar de grond
  }

  zweef(aan, y) {
    this.zweeft = aan; this.vy = 0;
    if (aan) this.doelY = y + 5; else this.doelY = this.vloer + 5;
  }

  suf() {
    const s = this.scene;
    this.vx = 0; this.deel = 'herstel'; this.t = 1.7;
    s.cameras.main.shake(220, 0.01); geluid.effect('geraakt', { toon: 0.5 });
    this.toon('statusquo_f2_geraakt');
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
        d.x += d.k * 230 * dt; d.beeld.setPosition(d.x, this.vloer);
        if (!this.over && opVloer && Math.abs(held.x - d.x) < 12 && held.raak(d.x - d.k * 20)) s.hud.werkBij();
        if (d.t <= 0 || d.x < this.van || d.x > this.tot) { d.beeld.destroy(); return false; }
      } else if (d.soort === 'zweep') {
        const r = new Phaser.Geom.Rectangle(Math.min(d.x0, d.x1), d.y0, Math.abs(d.x1 - d.x0), d.y1 - d.y0);
        if (!this.over && raakt(r, held.raakVak) && held.raak(this.beeld.x)) s.hud.werkBij();
        if (d.t <= 0) { d.beeld.destroy(); return false; }
      } else if (d.soort === 'masker') {
        d.beeld.x += d.vx * dt; d.beeld.y += d.vy * dt; d.beeld.angle += 200 * dt;
        const r = new Phaser.Geom.Rectangle(d.beeld.x - 8, d.beeld.y - 8, 16, 16);
        if (!this.over && raakt(r, held.raakVak) && held.raak(d.beeld.x)) { s.hud.werkBij(); d.t = 0; }
        if (held.slagVlak && held.slaat && raakt(r, held.slagVlak)) { d.t = 0; geluid.effect('raak'); this.munten(d.beeld.x, d.beeld.y, 3); }
        if (d.t <= 0 || this.over) { d.beeld.destroy(); return false; }
      }
      return true;
    });
    // De grijze vloer: eerst rook als waarschuwing, dan gevaarlijk.
    if (this.actie === 'grijs' && !this.over && (this.deel === 'tele' || this.grijsAan)) {
      this.grijsT = (this.grijsT || 0) + dt;
      const g = this.grijs; g.clear();
      const a = this.grijsAan ? 0.85 : Math.min(0.5, this.grijsT * 0.5);
      const hoog = this.grijsAan ? 14 : 6;
      g.fillStyle(0x6e6a7c, a).fillRect(this.van, this.vloer - hoog, this.tot - this.van, hoog);
      for (let x = this.van; x < this.tot; x += 12) g.fillStyle(0x9a96a3, a).fillCircle(x + (s.time.now / 20 + x) % 12, this.vloer - hoog, 5 + (x % 3));
      if (this.grijsAan && opVloer && held.raak(held.x - 1)) s.hud.werkBij();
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
  raakSlag(vlak) { if (this.vecht && !this.over && raakt(vlak, this.vlak)) this.raak(); }
  raakBliksem(vlak) { if (this.vecht && !this.over && raakt(vlak, this.vlak)) { this.raak(); return true; } return false; }

  raak() {
    if (this.knipper > 0 || this.over || !this.vecht) return;
    const s = this.scene;
    this.knipper = 0.5;
    this.treffers += 1;
    geluid.effect('raak');
    s.hitStop && s.hitStop(70);
    const max = TREFFERS[this.fase];
    this.balk.width = 200 * (1 - this.treffers / max);
    if (this.treffers < max) return;
    if (this.fase < 3) this.nieuweFase(); else this.verslagen();
  }

  nieuweFase() {
    const s = this.scene;
    this.vecht = false;
    this.dingen.forEach((d) => d.beeld.destroy()); this.dingen = [];
    this.grijs.clear(); this.grijsAan = false;
    this.fase += 1; this.treffers = 0; this.stap = -1; this.vx = 0;
    this.zweef(this.fase === 3, this.vloer - 36);
    if (this.fase === 3) this.beeld.y = this.vloer + 5;
    s.cameras.main.flash(300, 255, 255, 255);
    s.cameras.main.shake(800, 0.008);
    this.rook(this.beeld.x, this.vloer, 20);
    s.zegIets && s.zegIets(this.beeld, ZEGT[this.fase]);
    const klaar = () => {
      this.balk.width = 200;
      this.faseTekst.setText(`fase ${this.fase}: ${NAAM[this.fase]}`);
      this.stil(); this.knipper = 0.8; this.vecht = true; this.volgende(0.8);
    };
    const anim = `sq_naar${this.fase}`;
    if (this.sprite && s.anims.exists(anim)) { this.beeld.play(anim); this.beeld.once('animationcomplete', klaar); }
    else s.time.delayedCall(1000, klaar);
  }

  verslagen() {
    const s = this.scene;
    this.over = true; this.vecht = false; this.vx = 0;
    [this.balk, this.balkRand, this.naam, this.faseTekst].forEach((d) => d && d.setVisible(false));
    this.dingen.forEach((d) => d.beeld.destroy()); this.dingen = [];
    this.grijs.clear();
    // De geldgraaiers op het plein krijgen hun kleur terug.
    this.graaiers.forEach((g) => { if (g.active && !g.ko) { s.hartjes && s.hartjes(g.x, g.y - 20, 4); g.ruimOp(); } });
    s.cameras.main.flash(500, 255, 244, 176);
    s.tweens.add({ targets: this.beeld, y: this.vloer + 5, duration: 400 });
    const weg = () => s.time.delayedCall(500, () => s.events.emit('statusQuoVerslagen'));
    if (this.sprite && s.anims.exists('sq_verslagen')) { this.beeld.play('sq_verslagen'); this.beeld.once('animationcomplete', weg); }
    else { s.tweens.add({ targets: this.beeld, alpha: 0, scaleX: 0.2, scaleY: 0.2, duration: 1400 }); s.time.delayedCall(1400, weg); }
    s.hartjes && s.hartjes(this.beeld.x, this.beeld.y - 60, 12);
  }
}
