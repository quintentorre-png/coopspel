// Eindbaas van de energiewereld Zuidoost (deel 4, het groene dak van De Groene Hub): het Olie-Monster van Fossiel & Co.
// Keuze Q (30-11): een berg ruwe olie met drie slangenkoppen. Hij duikt als olievlek de grond in, glijdt zo
// achter je aan en is dan niet te raken. Soms staat hij stil en valt hij omhoog aan.
// Ontwerp: project-map art/zuidoost/vijanden/oliemonster/LIJSTJE.md.
//
// Regels:
// - 12 treffers, 4 per fase. Alleen koppen boven de grond kun je raken; de olievlek niet.
// - Opduiken wordt altijd aangekondigd: de vlek stopt, borrelt en de ogen gloeien (fase 1 0,8 s, fase 2 0,6 s, fase 3 0,4 s).
// - Fase 1, Het Lek: glijden + opduiken (daarna staat de kop even stil: slaan!), en boven komen + spugen.
//   Een klodder kun je terugslaan: in zijn bek is dat een treffer. Waar een klodder landt is het glad.
// - Fase 2, Drie Koppen: de vlek splitst in drie. Losse koppen duiken om de beurt op (2 klappen = knock-out).
//   Alle drie knock-out: hij komt versuft boven, vrije treffer. Daarna spuugkoppen en olieregen (schuil onder de zonnepanelen).
// - Fase 3, Brandende Olie: een brandend spoor, dubbel opduiken. Je kunt hem niet raken (te heet), tot de bewoners
//   de regenwatertank openzetten: jij slaat de hendel om, het water dooft het vuur en duwt hem versuft omhoog.
// - Verslagen: hij krimpt tot een druppeltje dat terug de grond in glijdt. De bewoners planten er een boompje op.
//   Beloning: de kracht van energiecoöperaties, het bliksemschot.
import { Projectiel } from '../vijanden/Projectiel.js';
import { toonBaasNaam } from '../../ui/BaasNaam.js';
import { krijgKracht } from '../../systems/Krachtkrijgen.js';

const raakt = Phaser.Geom.Intersects.RectangleToRectangle;
const Rect = Phaser.Geom.Rectangle;

const SCHAAL = 0.85;
// Per stand: plaatje en het raakvlak van de koppen [x0, y0, x1, y1] als deel van het plaatje (kijkend naar links).
const STANDEN = {
  vlek: { sleutel: 'baas_olievlek', vlak: null },
  op: { sleutel: 'baas_opduiken', vlak: [0.25, 0, 0.8, 0.35] },
  bron: { sleutel: 'baas_oliemonster_bron', vlak: [0.03, 0.02, 0.97, 0.5] },
  geraakt: { sleutel: 'baas_oliemonster_geraakt', vlak: null },
  woest: { sleutel: 'baas_oliemonster_woest', vlak: [0.05, 0.05, 0.95, 0.5] },
  kop: { sleutel: 'baas_kop', vlak: [0.2, 0, 0.9, 0.6] },
  spuug: { sleutel: 'baas_kop_spuug', vlak: [0.1, 0, 0.75, 0.6] },
  ko: { sleutel: 'baas_kop_ko', vlak: null },
  verslagen: { sleutel: 'baas_oliemonster_verslagen', vlak: null },
};
const WAARSCHUW = [550, 450, 350];   // Q 1-12: sneller
const PER_OPENING = 3;               // Q 1-12: meerdere klappen per opening, anders duurt het eindeloos
// Hoeveel px het plaatje in de vloer zakt (Q 1-12: niet zweven, laag op het veld). Wat onder de vloer valt wordt weggeknipt.
const ZAK = { vlek: 16, op: 8, bron: 14, geraakt: 14, woest: 16, kop: 8, spuug: 8, ko: 6, verslagen: 6 };
const TEMPO = [1, 1.2, 1.4];
const PER_FASE = 6;
const KRETEN = {
  intro: 'Groene stroom? Van de buurt zelf? Dat pompen wij wel weg!',
  fase2: 'Jullie krijgen mij nooit de grond in!',
  fase3: 'Dan steek ik alles in de fik!',
  geraakt: ['Blub!', 'Mijn winst!', 'Slurp... au!', 'Dat lekt!', 'Kleverig hè?'],
  spuug: ['Proef maar!', 'Tank maar vol!', 'Hap!'],
  heet: ['Te heet!', 'Hahaha, ik brand!'],
  verslagen: 'Blub... blub... ik ga al... ik ga al...',
};
const BLIKSEM = 'coopspel_bliksem';

// De beloning: de kracht van energiecoöperaties, het bliksemschot (zie systems/Bliksemschot.js zodra die er is).
export function geefBliksem(scene) {
  scene.registry.set('bliksem', true);
  if (scene.vaardigheden) scene.vaardigheden.bliksem = true;
  if (scene.held && scene.held.vaardig) scene.held.vaardig.bliksem = true;
  try { localStorage.setItem(BLIKSEM, '1'); } catch (e) { /* geen opslag: alleen deze sessie */ }
}

export class OlieMonster {
  constructor(scene, arena) {
    this.s = scene;
    const T = 16;
    this.a = arena;
    this.vloer = arena.vloer * T;
    this.links = arena.van * T;
    this.rechts = arena.tot * T;
    this.midden = (this.links + this.rechts) / 2;
    this.panelen = (arena.panelen || []).map(([x0, x1, h]) => new Rect(x0 * T, this.vloer - h, (x1 - x0) * T, 6));
    this.gestart = false;
    this.over = false;
    this.fase = 0;
    this.treffers = 0;
    this.stap = 0;
    this.tijd = 0;
    this.token = 0;
    this.stand = 'vlek';
    this.raakbaar = false;   // de koppen van het lijf zijn te raken
    this.gevaar = false;     // de koppen doen pijn bij aanraking
    this.straal = null;      // een opduikende straal (Rect) die pijn doet
    this.glijdt = false;
    this.koppen = [];        // fase 2: losse koppen
    this.vuur = [];          // fase 3: brandend spoor
    this.vlekjes = [];       // gladde plekjes
    this.hendelKlaar = false;
    this.lijf = scene.add.image(this.rechts - 60, this.vloer + 2, STANDEN.vlek.sleutel)
      .setOrigin(0.5, 1).setScale(SCHAAL).setDepth(8).setVisible(false);
    this.lijf.onkw = 0;
    this.bewoners = [];
    this.balk = null;
  }

  // ---------- Hulpjes
  get held() { return this.s.held; }
  get k() { return TEMPO[this.fase]; }
  get w() { return WAARSCHUW[this.fase]; }
  bestaat(sleutel) { return this.s.textures.exists(sleutel); }

  // Een stap later, die vervalt als er intussen iets anders gebeurde (geraakt, nieuwe fase).
  later(ms, fn) {
    const tok = this.token;
    this.s.time.delayedCall(ms, () => { if (!this.over && tok === this.token) fn(); });
  }

  zet(beeld, stand) {
    const st = STANDEN[stand];
    beeld.stand = stand;
    if (this.bestaat(st.sleutel)) beeld.setTexture(st.sleutel);
    // In de vloer zakken: het ankerpunt hoger in het plaatje, en wat eronder valt wegknippen.
    const h = beeld.frame.height; const w = beeld.frame.width;
    const zak = Math.min(h * 0.4, (ZAK[stand] || 0) / SCHAAL);
    beeld.setOrigin(0.5, (h - zak) / h);
    beeld.setCrop(0, 0, w, h - zak);
    beeld.setFlipX(this.held.x > beeld.x);
  }

  vlakVan(beeld) {
    const st = STANDEN[beeld.stand];
    if (!st.vlak || !beeld.visible) return null;
    const w = beeld.displayWidth; const h = beeld.displayHeight;
    let [x0, y0, x1, y1] = st.vlak;
    if (beeld.flipX) [x0, x1] = [1 - x1, 1 - x0];
    const links = beeld.x - w / 2; const boven = beeld.y - h;
    return new Rect(links + x0 * w, boven + y0 * h, (x1 - x0) * w, (y1 - y0) * h);
  }

  praat(wie, tekst, ms = 2200) {
    if (!wie || !wie.visible) return;
    if (wie.ballon) wie.ballon.destroy();
    const t = this.s.add.text(wie.x, 0, tekst, {
      fontFamily: 'monospace', fontSize: '8px', color: '#111111', backgroundColor: '#ffffff',
      padding: { x: 3, y: 2 }, wordWrap: { width: 150 }, align: 'center',
    }).setOrigin(0.5, 1).setDepth(41);
    wie.ballon = t;
    const volg = () => {
      if (!t.active) return;
      const zicht = this.s.cameras.main.worldView;
      const boven = wie === this.lijf ? this.lijf.y - this.lijf.displayHeight * 0.7 : wie.y - wie.displayHeight;
      t.x = Phaser.Math.Clamp(wie.x, zicht.x + t.width / 2 + 2, zicht.right - t.width / 2 - 2);
      t.y = Math.max(zicht.y + t.height + 2, boven - 4);
    };
    volg();
    this.s.events.on('update', volg);
    this.s.time.delayedCall(ms, () => { this.s.events.off('update', volg); t.destroy(); });
  }

  // Een bewoner aan de kant roept een tip (Q: een bewoner waarschuwt, geen uitlegtekst).
  tip(tekst, wie = 0) {
    const b = this.bewoners[wie % Math.max(1, this.bewoners.length)];
    if (b) this.praat(b, tekst, 2800);
  }

  spetter(x, y, n = 8, kleur = 0x16130f) {
    for (let i = 0; i < n; i++) {
      const d = this.s.add.circle(x, y, 1.5 + Math.random() * 2, kleur).setDepth(9);
      const hoek = -Math.PI * (0.1 + 0.8 * Math.random());
      const v = 30 + Math.random() * 50;
      this.s.tweens.add({ targets: d, x: x + Math.cos(hoek) * v, y: y + Math.sin(hoek) * v * 0.8 + 18, alpha: 0,
        duration: 450 + Math.random() * 250, ease: 'Quad.in', onComplete: () => d.destroy() });
    }
  }

  // ---------- Begin van het gevecht
  start() {
    this.gestart = true;
    const s = this.s; const a = this.a; const laag = s.lvl.laag;
    // Het luik gaat dicht (je kwam via de ladder van de bovenste verdieping) en er gaat een hek omhoog.
    for (let x = a.luik[0]; x <= a.luik[1]; x++) { laag.putTileAt(11, x, a.vloer); laag.putTileAt(10, x, a.vloer + 1); }
    for (let y = 0; y < a.vloer; y++) laag.putTileAt(y === 0 ? 6 : 5, a.hek, y);
    s.cameras.main.setBounds(a.camera * 16, 0, 400, 224);
    s.cameras.main.shake(300, 0.006);
    s.vijanden.allesWeg();
    this.maakBewoners();
    this.maakTank();
    // Hij borrelt op uit een put in het dak.
    this.lijf.setVisible(true).setPosition(this.rechts - 70, this.vloer + 2);
    this.zet(this.lijf, 'bron');
    this.lijf.setScale(SCHAAL, 0.1);
    s.tweens.add({ targets: this.lijf, scaleY: SCHAAL, duration: 700, ease: 'Back.out' });
    this.spetter(this.lijf.x, this.vloer - 10, 14);
    this.later(400, () => this.praat(this.lijf, KRETEN.intro, 2800));
    this.maakBalk();
    this.later(3000, () => this.tip('Als vlek kun je hem niet raken! Wacht tot hij opduikt, en sla dan zijn kop!'));
    this.later(3200, () => this.duik(() => this.volgende()));
  }

  maakBewoners() {
    const wie = (this.bewonerLijst || ['zo_bewoonster', 'zo_vrijwilliger', 'zo_buurvrouw']).filter((k) => this.bestaat(k));
    wie.forEach((sleutel, i) => {
      const x = i === 0 ? this.links + 14 : this.rechts - 14 - (i - 1) * 18;
      const b = this.s.add.sprite(x, this.vloer + 30, sleutel).setOrigin(0.5, 1).setScale(0.85).setDepth(-1);
      if (this.s.anims.exists(`${sleutel}_stil`)) b.play(`${sleutel}_stil`);
      b.setFlipX(i !== 0);
      this.s.tweens.add({ targets: b, y: this.vloer + 2, duration: 450, delay: 300 + i * 250, ease: 'Back.out' });
      this.bewoners.push(b);
    });
  }

  // De regenwatertank met een hendel aan de zijkant (fase 3).
  maakTank() {
    const x = this.links + 40;
    this.tank = this.s.add.image(x, this.vloer + 1, this.bestaat('ding_watertank') ? 'ding_watertank' : '__WHITE')
      .setOrigin(0.5, 1).setDepth(-0.5);
    this.hendel = this.s.add.rectangle(x + 22, this.vloer - 22, 4, 16, 0xd64045).setOrigin(0.5, 1).setDepth(-0.4);
    this.hendelVlak = new Rect(x + 12, this.vloer - 44, 22, 40);
  }

  maakBalk() {
    const s = this.s;
    if (this.balkNaam) this.balkNaam.destroy();
    this.balkNaam = toonBaasNaam(s, 'olie_monster', 'HET OLIE-MONSTER', 210, 1);
    this.balk = s.add.graphics().setScrollFactor(0).setDepth(45);
    this.tekenBalk();
  }

  tekenBalk() {
    if (!this.balk) return;
    const g = this.balk; g.clear();
    const n = PER_FASE * 3;
    const over = n - (this.fase * PER_FASE + this.treffers);
    const x0 = 200 - n * 9 / 2;
    for (let i = 0; i < n; i++) {
      g.fillStyle(0x16130f, 1).fillRect(x0 + i * 9, 211, 8, 6);
      if (i < over) g.fillStyle(i < PER_FASE ? 0xd64045 : (i < PER_FASE * 2 ? 0xf2b33d : 0x6b4a8e), 1).fillRect(x0 + i * 9 + 1, 212, 6, 4);
    }
  }

  // ---------- Elke frame
  bijwerken(dt) {
    const held = this.held;
    if (!this.gestart) {
      if (held.body.bottom <= this.vloer + 2 && held.x > this.a.start * 16 && held.x < this.rechts) this.start();
      return;
    }
    const ms = dt * 1000;
    this.tijd += dt;
    this.lijf.onkw = Math.max(0, this.lijf.onkw - ms);
    if (this.over) return;

    // Als vlek glijdt hij achter de held aan (over de vloer, de panelen negeert hij).
    if (this.glijdt) {
      const doel = Phaser.Math.Clamp(held.x, this.links + 40, this.rechts - 40);
      const v = 150 * this.k * dt;   // Q 1-12: als vlek sneller
      this.lijf.x += Phaser.Math.Clamp(doel - this.lijf.x, -v, v);
      this.lijf.setFlipX(held.x > this.lijf.x);
      if (this.brandt && Math.random() < dt * 10) this.maakVuur(this.lijf.x + (Math.random() - 0.5) * 30);
    }
    // Losse koppen in fase 2 glijden naar hun plek.
    this.koppen.forEach((k) => {
      if (k.glijNaar != null) k.beeld.x += Phaser.Math.Clamp(k.glijNaar - k.beeld.x, -90 * dt, 90 * dt);
      k.onkw = Math.max(0, k.onkw - ms);
    });
    // Brandend spoor
    this.vuur = this.vuur.filter((f) => {
      f.t -= ms;
      f.beeld.setScale(1, 0.8 + 0.3 * Math.sin(this.tijd * 20 + f.x));
      if (f.t <= 0) { f.beeld.destroy(); return false; }
      return true;
    });
    // Glad: daar glij je door.
    this.vlekjes = this.vlekjes.filter((v) => { v.t -= ms; if (v.t <= 0) { this.s.asfalt = this.s.asfalt.filter((a) => a !== v.a); v.beeld.destroy(); return false; } return true; });
    if (this.hendelKlaar) this.hendel.setFillStyle(Math.floor(this.tijd * 6) % 2 ? 0xffe066 : 0xd64045);

    this.aanraking();
    if (location.search.includes('vlakken')) this.tekenVlakken();
  }

  tekenVlakken() {
    if (!this.debug) this.debug = this.s.add.graphics().setDepth(60);
    const g = this.debug; g.clear();
    const r = (v, k) => v && g.lineStyle(1, k, 1).strokeRect(v.x, v.y, v.width, v.height);
    r(this.vlakVan(this.lijf), this.raakbaar ? 0x00ff00 : 0xffff00);
    r(this.straal, 0xff0000);
    this.koppen.forEach((k) => r(this.vlakVan(k.beeld), k.raakbaar ? 0x00ff00 : 0xffff00));
    this.panelen.forEach((p) => r(p, 0x00ffff));
    r(this.hendelVlak, 0xff00ff);
  }

  // ---------- Raken en geraakt worden
  raakSlag(vlak) {
    if (!this.gestart || this.over) return;
    if (this.hendelKlaar && raakt(vlak, this.hendelVlak)) { this.waterAan(); return; }
    const v = this.vlakVan(this.lijf);
    if (v && raakt(vlak, v)) this.raakLijf();
    this.koppen.forEach((k) => { const kv = this.vlakVan(k.beeld); if (kv && raakt(vlak, kv)) this.raakKop(k); });
  }

  aanraking() {
    const held = this.held;
    if (held.pogo && held.body.velocity.y > -20) {
      const v = this.vlakVan(this.lijf);
      if (v && raakt(held.pogoVlak, v) && held.body.bottom < v.centerY && (this.raakbaar || this.heet)) { this.raakLijf(); held.stuiter(); return; }
      for (const k of this.koppen) {
        const kv = this.vlakVan(k.beeld);
        if (kv && k.raakbaar && raakt(held.pogoVlak, kv) && held.body.bottom < kv.centerY) { this.raakKop(k); held.stuiter(); return; }
      }
    }
    const pijn = (x) => { if (held.raak(x)) this.s.hud.werkBij(); };
    if (this.straal && raakt(this.straal, held.raakVak)) pijn(this.straal.centerX);
    if (this.gevaar) { const v = this.vlakVan(this.lijf); if (v && raakt(v, held.raakVak)) pijn(this.lijf.x); }
    this.koppen.forEach((k) => {
      if (k.straal && raakt(k.straal, held.raakVak)) pijn(k.beeld.x);
      if (k.gevaar) { const kv = this.vlakVan(k.beeld); if (kv && raakt(kv, held.raakVak)) pijn(k.beeld.x); }
    });
    if (held.body.bottom >= this.vloer - 3) {
      this.vuur.forEach((f) => { if (Math.abs(f.x - held.x) < 9) pijn(f.x); });
    }
  }

  raakLijf() {
    if (this.lijf.onkw > 0) return;
    this.lijf.onkw = 220;
    if (this.heet && !this.raakbaar) {
      // Fase 3: te heet, je zwaard ketst af.
      this.lijf.setTint(0xffb060);
      this.s.time.delayedCall(120, () => this.lijf.clearTint());
      if (this.s.time.now > (this.heetT || 0)) { this.heetT = this.s.time.now + 2500; this.praat(this.lijf, Phaser.Utils.Array.GetRandom(KRETEN.heet), 1400); }
      return;
    }
    if (!this.raakbaar) return;
    this.treffer();
  }

  treffer() {
    const s = this.s;
    this.treffers += 1;
    this.tekenBalk();
    s.cameras.main.shake(120, 0.006);
    this.spetter(this.lijf.x, this.lijf.y - this.lijf.displayHeight * 0.6, 10);
    this.lijf.setTintFill(0xffffff);
    s.time.delayedCall(90, () => this.lijf.clearTint());
    if (this.treffers >= PER_FASE) {
      if (this.fase === 2) { this.verslagen(); return; }
      this.volgendeFase();
      return;
    }
    // In fase 3 mag je tijdens het water een paar keer raken; anders duikt hij na een treffer meteen weg.
    if (this.fase === 2 && this.versuft) {
      // Per keer water hooguit twee treffers: daarna schudt hij het water van zich af.
      this.waterTreffers = (this.waterTreffers || 0) + 1;
      this.praat(this.lijf, Phaser.Utils.Array.GetRandom(KRETEN.geraakt), 900);
      if (this.waterTreffers >= PER_OPENING) { this.raakbaar = false; this.token += 1; this.later(500, () => this.naWater()); }
      return;
    }
    this.praat(this.lijf, Phaser.Utils.Array.GetRandom(KRETEN.geraakt), 1000);
    // Q 1-12: per opening tot drie klappen; pas daarna duikt hij gekwetst weg.
    this.openTreffers = (this.openTreffers || 0) + 1;
    this.lijf.x += (this.held.x < this.lijf.x ? 3 : -3);
    if (this.openTreffers < PER_OPENING) return;
    this.openTreffers = 0;
    this.token += 1;
    this.raakbaar = false; this.gevaar = false; this.straal = null;
    this.zet(this.lijf, 'geraakt');
    this.lijf.setScale(SCHAAL * 0.75);
    this.later(450, () => { this.lijf.setScale(SCHAAL); this.duik(() => this.volgende(700)); });
  }

  raakKop(k) {
    if (!k.raakbaar || k.onkw > 0) return;
    k.onkw = 300;
    k.klappen += 1;
    this.spetter(k.beeld.x, k.beeld.y - 40, 6);
    k.beeld.setTintFill(0xffffff);
    this.s.time.delayedCall(80, () => k.beeld.clearTint());
    if (k.klappen >= 2) {
      k.raakbaar = false; k.gevaar = false; k.ko = true; k.token += 1;
      this.zet(k.beeld, 'ko');
      if (this.koppen.every((x) => x.ko)) this.alleKoppenKo();
    }
  }

  // ---------- Bewegen
  // Onderduiken: wordt een vlek (niet te raken), en glijdt achter je aan.
  duik(daarna) {
    this.raakbaar = false; this.gevaar = false; this.straal = null; this.versuft = false;
    this.openTreffers = 0;
    this.lijf.clearTint();
    this.zet(this.lijf, 'vlek');
    this.lijf.setScale(SCHAAL, SCHAAL * 0.3).setVisible(true);
    this.s.tweens.add({ targets: this.lijf, scaleY: SCHAAL, duration: 250 });
    this.spetter(this.lijf.x, this.vloer - 4, 6);
    if (daarna) this.later(300, daarna);
  }

  // De vlek glijdt ms lang achter de held aan, borrelt (waarschuwing) en schiet dan omhoog.
  opduikAanval(glijMs, naOp, onderHeld = false) {
    this.glijdt = true;
    this.later(glijMs, () => {
      this.glijdt = false;
      if (onderHeld) this.lijf.x = Phaser.Math.Clamp(this.held.x, this.links + 30, this.rechts - 30);
      this.borrel(this.lijf, () => this.opduik(naOp));
    });
  }

  // Waarschuwing: trillen, bubbels, gloeiende ogen.
  borrel(beeld, daarna) {
    const w = this.w;
    const x0 = beeld.x;
    const ogen = this.s.add.ellipse(x0, this.vloer - 8, 40, 10, 0xffe066, 0.0).setDepth(9);
    this.s.tweens.add({ targets: ogen, fillAlpha: 0.7, duration: w / 2, yoyo: true, onComplete: () => ogen.destroy() });
    const tw = this.s.tweens.add({ targets: beeld, x: x0 + 2, duration: 50, yoyo: true, repeat: Math.floor(w / 100) });
    for (let i = 0; i < 5; i++) {
      const b = this.s.add.circle(x0 + (Math.random() - 0.5) * 40, this.vloer - 2, 2 + Math.random() * 2, 0x2a2420).setDepth(9);
      this.s.tweens.add({ targets: b, y: b.y - 12 - Math.random() * 10, alpha: 0, duration: w, delay: i * w / 6, onComplete: () => b.destroy() });
    }
    this.later(w, () => { tw.stop(); beeld.x = x0; daarna(); });
  }

  // Omhoog schieten: de straal doet pijn. Daarna blijft de kop even staan (dan kun je slaan).
  opduik(naOp) {
    const s = this.s;
    this.zet(this.lijf, 'op');
    this.lijf.setScale(SCHAAL, SCHAAL * 0.2);
    s.tweens.add({ targets: this.lijf, scaleY: SCHAAL, duration: 140, ease: 'Back.out' });
    s.cameras.main.shake(140, 0.005);
    this.spetter(this.lijf.x, this.vloer - 6, 12);
    this.straal = new Rect(this.lijf.x - 22, this.vloer - 140, 44, 140);
    this.later(260, () => {
      this.straal = null;
      if (naOp) naOp(); else this.kopStaat();
    });
  }

  // Na het opduiken: de kop zakt iets in en staat stil (1,5 s). Slaan!
  kopStaat(ms = 1500, daarna) {
    this.zet(this.lijf, this.brandt ? 'woest' : 'kop');
    if (this.brandt) this.lijf.setScale(SCHAAL * 0.7); else this.lijf.setScale(SCHAAL);
    this.raakbaar = !this.heet; this.gevaar = true;
    this.later(ms, () => this.duik(daarna || (() => this.volgende(300))));
  }

  // Q 1-12: een paar keer snel achter elkaar opduiken, telkens onder de held. Na de laatste blijft hij langer staan: slaan!
  reeks(n, glijMs = 450) {
    this.opduikAanval(glijMs, () => {
      this.straal = null;
      if (n > 1) this.kopStaat(320, () => this.later(80, () => this.reeks(n - 1, glijMs)));
      else this.kopStaat(1700);
    }, true);
  }

  // Helemaal boven komen (bron of woest).
  boven(x, daarna) {
    this.lijf.x = x;
    this.zet(this.lijf, this.brandt ? 'woest' : 'bron');
    this.lijf.setScale(SCHAAL, SCHAAL * 0.2);
    this.s.tweens.add({ targets: this.lijf, scaleY: SCHAAL, duration: 350, ease: 'Back.out' });
    this.spetter(x, this.vloer - 6, 12);
    this.raakbaar = !this.heet; this.gevaar = true;
    if (daarna) this.later(450, daarna);
  }

  // ---------- Aanvallen
  volgende(wacht = 0) {
    if (this.over) return;
    if (wacht) { this.later(wacht, () => this.volgende()); return; }
    const reeks = [
      ['glij', 'glij', 'spuug'],
      ['splits', 'spuugkoppen', 'regen'],
      ['brand', 'water', 'dubbel', 'water'],   // Q 1-12: vaker water, minder lang wachten
    ][this.fase];
    const aanval = reeks[this.stap % reeks.length];
    this.stap += 1;
    this[aanval]();
  }

  glij() { this.reeks(3); }

  spuug() {
    const x = Phaser.Math.Clamp(this.held.x < this.midden ? this.rechts - 70 : this.links + 70, this.links + 60, this.rechts - 60);
    this.lijf.x = x;
    this.boven(x, () => {
      this.praat(this.lijf, Phaser.Utils.Array.GetRandom(KRETEN.spuug), 1200);
      for (let i = 0; i < 3; i++) this.later(300 + i * 450, () => this.klodder(this.lijf.x, this.lijf.y - this.lijf.displayHeight * 0.75, this.held.x + (i - 1) * 24));
      this.later(300 + 3 * 450 + 1200, () => this.duik(() => this.volgende(200)));
    });
  }

  // Een olieklodder in een boog. Terugslaan kan: in zijn bek is een treffer.
  klodder(x, y, doelX, tijd = 0.9) {
    const s = this.s;
    const g = s.physics.world.gravity.y;
    const dy = (this.vloer - 6) - y;
    const p = new Projectiel(s, x, y, {
      b: 8, h: 8, kleur: 0x16130f, zwaartekracht: true, spat: 0x16130f, leeftijd: 4000,
      vx: (doelX - x) / tijd, vy: dy / tijd - 0.5 * g * tijd,
      terugslaan: (pr) => {
        // Terug naar de bek: recht op het lijf af.
        pr.body.setAllowGravity(false);
        const doel = new Phaser.Math.Vector2(this.lijf.x - pr.x, (this.lijf.y - this.lijf.displayHeight * 0.6) - pr.y).setLength(320);
        pr.body.setVelocity(doel.x, doel.y);
        pr.setFillStyle(0xf2b33d);
      },
      bijwerken: (pr) => {
        if (pr.teruggeslagen) {
          const v = this.vlakVan(this.lijf);
          if (v && Phaser.Geom.Rectangle.Contains(v, pr.x, pr.y)) {
            pr.weg();
            if (this.raakbaar) this.treffer();
          }
          return;
        }
        if (pr.y >= this.vloer - 5 && pr.body.velocity.y > 0) { this.glad(pr.x); pr.weg(); }
      },
    });
    p.setStrokeStyle(1, 0x5a4fcf);
    return p;
  }

  // Waar een klodder landt is het 4 s glad (je glijdt er langzaam doorheen).
  glad(x) {
    const beeld = this.s.add.ellipse(x, this.vloer - 1, 22, 4, 0x16130f).setDepth(3);
    beeld.setStrokeStyle(1, 0x7a6fd0, 0.6);
    const a = { x, y: this.vloer, factor: 0.5 };
    this.s.asfalt.push(a);
    this.vlekjes.push({ beeld, a, t: 4000 });
  }

  // ---------- Fase 2: drie koppen
  maakKoppen() {
    this.lijf.setVisible(false);
    this.raakbaar = false; this.gevaar = false;
    const plekken = [this.links + 70, this.midden, this.rechts - 70];
    this.koppen = plekken.map((doel) => {
      const beeld = this.s.add.image(this.lijf.x, this.vloer + 2, STANDEN.vlek.sleutel).setOrigin(0.5, 1).setScale(SCHAAL * 0.45).setDepth(8);
      beeld.stand = 'vlek';
      return { beeld, glijNaar: doel, klappen: 0, raakbaar: false, gevaar: false, ko: false, straal: null, onkw: 0, token: 0 };
    });
  }

  kopOp(k, ms, spuug) {
    if (k.ko) return;
    const tok = k.token;
    const nog = (fn) => (...a) => { if (!this.over && tok === k.token && !k.ko) fn(...a); };
    this.borrel(k.beeld, nog(() => {
      this.zet(k.beeld, 'kop');
      k.beeld.setScale(SCHAAL * 0.9, SCHAAL * 0.2);
      this.s.tweens.add({ targets: k.beeld, scaleY: SCHAAL * 0.9, duration: 150, ease: 'Back.out' });
      k.straal = new Rect(k.beeld.x - 16, this.vloer - 80, 32, 80);
      this.spetter(k.beeld.x, this.vloer - 4, 6);
      this.later(300, nog(() => {
        k.straal = null; k.raakbaar = true; k.gevaar = true;
        if (spuug) {
          for (let i = 0; i < spuug; i++) {
            this.later(500 + i * 1100, nog(() => {
              this.zet(k.beeld, 'spuug');
              this.klodder(k.beeld.x + (k.beeld.flipX ? 20 : -20), k.beeld.y - 50, this.held.x, 0.75);
              this.later(350, nog(() => this.zet(k.beeld, 'kop')));
            }));
          }
        }
      }));
      this.later(ms, nog(() => this.kopOnder(k)));
    }));
  }

  kopOnder(k) {
    k.raakbaar = false; k.gevaar = false; k.straal = null;
    this.zet(k.beeld, 'vlek');
    k.beeld.setScale(SCHAAL * 0.45);
  }

  splits() {
    this.maakKoppen();
    this.tip('Drie koppen! Sla ze alle drie knock-out voor ze weer onderduiken!', 1);
    // Om de beurt op, als een ritme: 1, 2, 3.
    this.later(1600, () => this.koppen.forEach((k, i) => this.later(i * 650, () => this.kopOp(k, 2900))));
    this.later(1600 + 3 * 650 + 3200, () => this.koppenSamen());
  }

  spuugkoppen() {
    this.maakKoppen();
    this.tip('Ze spugen! Bukken of springen!', 2);
    this.later(1600, () => this.koppen.forEach((k, i) => this.later(i * 400, () => this.kopOp(k, 3600, 2))));
    this.later(1600 + 3 * 400 + 3900, () => this.koppenSamen());
  }

  alleKoppenKo() {
    this.token += 1;
    this.tip('Alle drie! Nu is hij versuft!');
    this.later(500, () => {
      this.koppen.forEach((k) => k.beeld.destroy());
      this.koppen = [];
      this.lijf.setVisible(true);
      this.boven(this.midden);
      this.gevaar = false; this.versuft = true;
      this.lijf.setTint(0xb0a0ff);
      this.sterren(this.lijf.x, this.lijf.y - 110);
      this.later(2600, () => { this.lijf.clearTint(); this.duik(() => this.volgende(400)); });
    });
  }

  koppenSamen() {
    if (!this.koppen.length) return;
    this.koppen.forEach((k) => { k.token += 1; this.kopOnder(k); k.glijNaar = this.midden; });
    this.later(1000, () => {
      this.koppen.forEach((k) => k.beeld.destroy());
      this.koppen = [];
      this.lijf.setPosition(this.midden, this.vloer + 2);
      this.duik(() => this.volgende(300));
    });
  }

  sterren(x, y) {
    for (let i = 0; i < 4; i++) {
      const st = this.s.add.star(x, y, 5, 2, 4, 0xffe066).setDepth(10);
      this.s.tweens.addCounter({ from: 0, to: 1, duration: 2400, onUpdate: (t) => {
        const h = t.getValue() * Math.PI * 4 + i * Math.PI / 2;
        st.setPosition(x + Math.cos(h) * 22, y + Math.sin(h) * 6);
      }, onComplete: () => st.destroy() });
    }
  }

  // Olieregen: hij komt boven en zwaait, er valt olie uit de lucht. Schuil onder de zonnepanelen.
  regen() {
    this.lijf.x = this.midden;
    this.boven(this.midden, () => {
      this.tip('Olieregen! Schuil onder de zonnepanelen!', 0);
      this.s.tweens.add({ targets: this.lijf, angle: 4, duration: 220, yoyo: true, repeat: 9 });
      const zicht = this.s.cameras.main.worldView;
      for (let i = 0; i < 26; i++) {
        this.later(400 + i * 110, () => {
          const x = this.links + 10 + Math.random() * (this.rechts - this.links - 20);
          const p = new Projectiel(this.s, x, zicht.y - 8, {
            b: 5, h: 7, kleur: 0x16130f, zwaartekracht: true, vy: 60, leeftijd: 3000, spat: 0x16130f, slaanbaar: true,
            bijwerken: (pr) => {
              // Een zonnepaneel houdt de olie tegen.
              const paneel = this.panelen.find((r) => pr.x > r.x && pr.x < r.right && pr.y >= r.y && pr.y < r.y + 10);
              if (paneel || pr.y >= this.vloer - 3) { this.spetter(pr.x, paneel ? paneel.y : this.vloer - 2, 3); pr.weg(); }
            },
          });
          p.setStrokeStyle(1, 0x5a4fcf);
        });
      }
      this.later(400 + 26 * 110 + 900, () => { this.lijf.setAngle(0); this.duik(() => this.volgende(300)); });
    });
  }

  // ---------- Fase 3: brandende olie
  maakVuur(x) {
    if (x < this.links + 8 || x > this.rechts - 8) return;
    const beeld = this.s.add.triangle(x, this.vloer - 1, 0, 10, 5, 0, 10, 10, Math.random() < 0.5 ? 0xf28a2e : 0xffd23f).setOrigin(0.5, 1).setDepth(7);
    this.vuur.push({ x, beeld, t: 3000 });
  }

  brand() { this.reeks(3, 380); }

  dubbel() {
    // Twee keer snel na elkaar: de tweede keer precies onder de held (ook als hij op een zonnepaneel staat).
    this.opduikAanval(1200, () => {
      this.straal = null;
      this.duik(() => this.later(200, () => this.opduikAanval(250, null, true)));
    });
  }

  // Het coöperatieve deel: de bewoners zetten de regenwatertank open, jij slaat de hendel om.
  water() {
    this.tip('Sla de hendel van de watertank om! Dan blussen wij hem!', 0);
    this.hendelKlaar = true;
    this.glijdt = true;
    // Zolang je de hendel niet omslaat, blijft hij glijden en af en toe opduiken.
    this.later(4200, () => { if (this.hendelKlaar) { this.glijdt = false; this.borrel(this.lijf, () => this.opduik(() => this.duik(() => { this.stap -= 1; this.volgende(200); }))); } });
  }

  waterAan() {
    const s = this.s;
    this.hendelKlaar = false;
    this.hendel.setFillStyle(0x4e8a43).setAngle(60);
    this.token += 1;
    this.glijdt = false; this.straal = null;
    // Het water stroomt over het dak en dooft het vuur.
    const golf = s.add.rectangle(this.tank.x, this.vloer - 4, 10, 8, 0x5ab0e0, 0.85).setOrigin(0, 0.5).setDepth(9);
    s.tweens.add({ targets: golf, width: this.rechts - this.tank.x, duration: 700, ease: 'Quad.out' });
    s.tweens.add({ targets: golf, alpha: 0, delay: 1400, duration: 700, onComplete: () => golf.destroy() });
    for (let i = 0; i < 14; i++) {
      const d = s.add.circle(this.tank.x + 10, this.vloer - 40, 2, 0x8fd3ff).setDepth(9);
      s.tweens.add({ targets: d, x: d.x + 20 + Math.random() * 60, y: this.vloer - 4, alpha: 0.2, duration: 500, delay: i * 40, onComplete: () => d.destroy() });
    }
    this.later(600, () => {
      this.vuur.forEach((f) => f.beeld.destroy());
      this.vuur = [];
      this.brandt = false;
      this.heet = false;
      // De vlek wordt naar boven geduwd: versuft, en even niet heet.
      this.boven(this.lijf.x);
      this.zet(this.lijf, 'bron');
      this.lijf.setTint(0xa0c8ff);
      this.gevaar = false; this.versuft = true; this.raakbaar = true;
      this.sterren(this.lijf.x, this.lijf.y - 110);
      this.tip('Nu! Hij is versuft!', 1);
      this.waterTreffers = 0;
      this.later(3600, () => this.naWater());
    });
  }

  naWater() {
    this.lijf.clearTint();
    this.brandt = true; this.heet = true; this.versuft = false; this.raakbaar = false;
    this.hendel.setFillStyle(0xd64045).setAngle(0);
    this.duik(() => this.volgende(300));
  }

  // ---------- Fases
  // ---------- Samen spelen (src/samen/SamenBaas.js): alle spelers hebben dezelfde baas met dezelfde levens.
  // samenStand: hoeveel klappen hij al heeft gehad. samenTreffer: een klap van een vriend (alleen de levensbalk
  // en de fases; wat hij op dat moment doet, bepaalt elk scherm zelf).
  samenStand() { return this.over ? 3 * PER_FASE : this.fase * PER_FASE + this.treffers; }
  samenTreffer() {
    if (!this.gestart || this.over) return;
    this.treffers += 1;
    this.tekenBalk();
    const b = this.lijf;
    if (b && b.setTintFill) { b.setTintFill(0xffffff); this.s.time.delayedCall(90, () => b.active && !this.over && b.clearTint()); }
    if (this.treffers >= PER_FASE) { if (this.fase >= 2) this.verslagen(); else this.volgendeFase(); }
  }

  volgendeFase() {
    const s = this.s;
    this.token += 1;
    this.fase += 1;
    this.treffers = 0;
    this.stap = 0;
    this.raakbaar = false; this.gevaar = false; this.straal = null; this.glijdt = false;
    [...s.projectielen].forEach((p) => p.weg());
    this.tekenBalk();
    this.zet(this.lijf, 'geraakt');
    this.lijf.setVisible(true).setScale(SCHAAL);
    s.cameras.main.shake(400, 0.01);
    if (this.fase === 1) {
      this.praat(this.lijf, KRETEN.fase2, 2200);
      this.later(1600, () => this.duik(() => this.volgende(400)));
    } else {
      // Fase 3: de olie vat vlam.
      this.brandt = true; this.heet = true;
      this.later(700, () => {
        this.zet(this.lijf, 'woest');
        for (let i = 0; i < 8; i++) this.maakVuur(this.lijf.x + (i - 4) * 10);
        this.praat(this.lijf, KRETEN.fase3, 2200);
        this.tip('Hij brandt! Blijf van het vuur af, wij zetten de watertank klaar!', 2);
      });
      this.later(2400, () => this.duik(() => this.volgende(400)));
    }
  }

  // ---------- Einde: een druppeltje terug de grond in, en een boompje erop.
  verslagen() {
    const s = this.s;
    this.over = true;
    this.token += 1;
    this.raakbaar = false; this.gevaar = false; this.straal = null; this.glijdt = false; this.hendelKlaar = false;
    [...s.projectielen].forEach((p) => p.weg());
    this.vuur.forEach((f) => f.beeld.destroy()); this.vuur = [];
    this.koppen.forEach((k) => k.beeld.destroy()); this.koppen = [];
    this.tekenBalk();
    s.cameras.main.shake(500, 0.012);
    this.lijf.clearTint().setAngle(0);
    this.praat(this.lijf, KRETEN.verslagen, 2400);
    s.tweens.add({ targets: this.lijf, scale: SCHAAL * 0.3, duration: 900, delay: 400, ease: 'Quad.in', onComplete: () => {
      this.zet(this.lijf, 'verslagen');
      this.lijf.setFlipX(false).setScale(SCHAAL * 0.2);
      s.tweens.add({ targets: this.lijf, scale: SCHAAL, duration: 400, ease: 'Back.out' });
      this.spetter(this.lijf.x, this.vloer - 6, 14);
    } });
    s.time.delayedCall(1700, () => { if (this.balk) { this.balk.destroy(); this.balkNaam.destroy(); } });
    // Het druppeltje glijdt een gaatje in.
    s.time.delayedCall(2600, () => {
      const x = this.lijf.x - 22;
      const gat = s.add.ellipse(x - 34, this.vloer - 1, 12, 4, 0x16130f).setDepth(3);
      const druppel = s.add.circle(x, this.vloer - 5, 4, 0x16130f).setDepth(9);
      druppel.setStrokeStyle(1, 0x7a6fd0);
      s.tweens.add({ targets: druppel, x: gat.x, duration: 900, ease: 'Sine.inOut', onComplete: () => {
        s.tweens.add({ targets: druppel, y: this.vloer + 4, scale: 0.3, duration: 300, onComplete: () => druppel.destroy() });
      } });
      this.tip('Daar hoort hij. In de grond laten zitten.', 0);
      // De bewoners planten samen een boompje op het gat.
      s.time.delayedCall(1700, () => {
        this.bewoners.forEach((b, i) => s.tweens.add({ targets: b, x: gat.x + (i - 1) * 16, duration: 900 }));
        s.time.delayedCall(1000, () => {
          const stam = s.add.rectangle(gat.x, this.vloer - 1, 3, 1, 0x6b4a2e).setOrigin(0.5, 1).setDepth(4);
          const kruin = s.add.circle(gat.x, this.vloer - 14, 1, 0x4e8a43).setDepth(4);
          s.tweens.add({ targets: stam, scaleY: 14, duration: 700 });
          s.tweens.add({ targets: kruin, scale: 8, duration: 800, ease: 'Back.out' });
          gat.destroy();
          s.time.delayedCall(1300, () => this.bedankt());
        });
      });
    });
  }

  bedankt() {
    const s = this.s;
    const portret = (k) => (s.textures.exists(k) ? k : null);
    // De energiepionier (dezelfde als op het perron in deel 1) bedankt je.
    const P = (tekst) => ({ spreker: 'Energiepionier', portret: portret('portret_zo_pionier') || portret('portret_zo_steward'), tekst });
    // Ze komt zelf het dak op en zwaait naar je.
    if (s.textures.exists('zo_pionier_zwaaien')) {
      const kant = s.held.x < this.midden ? 1 : -1;
      const pi = s.add.sprite(s.held.x + kant * 44, s.held.body.bottom, 'zo_pionier_zwaaien', 0).setOrigin(0.5, 1).setDepth(5);
      pi.setScale(0.9).setFlipX(kant > 0);
      if (s.anims.exists('zo_pionier_zwaai')) pi.play('zo_pionier_zwaai');
    }
    const V = (tekst) => ({ spreker: 'Vrijwilliger', portret: portret('portret_zo_vrijwilliger'), tekst });
    const gesprek = [
      P('Je hebt het gedaan! Hij is weg. Terug de grond in, waar hij hoort.'),
      V('En op dat gat staat nu een boompje. Dat laten we mooi groeien.'),
      P('De Groene Hub is weer van ons. Onze zonnepanelen, onze batterijen, onze stroom. Van en voor de buurt.'),
      P('Fossiel & Co wilde dat we alles bij hen kochten. Maar samen wekken we zelf op, en de winst blijft hier.'),
      P('Dankjewel. Neem dit mee: de kracht van energiecoöperaties. Samen zijn we sterker dan olie. Houd je slaanknop even vast tot je knettert, laat los, en BAM: een bliksemschot!'),
    ];
    s.inGesprek = true;
    s.physics.pause();
    s.held.setVelocity(0, 0);
    s.hud.dialoog.open(gesprek, () => {
      s.inGesprek = false;
      s.physics.resume();
      // Q (1-12): de kracht komt aanvliegen, je houdt hem omhoog, de naam groot in beeld. Dan pas klaar.
      krijgKracht(s, 'bliksem', () => {
        geefBliksem(s);
        s.levelKlaar(s.levelData.klaarTekst || 'Gehaald!');
      });
    });
  }
}
