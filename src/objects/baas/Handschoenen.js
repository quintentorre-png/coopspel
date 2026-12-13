// Eindbaas van de woonwereld Oost (deel 5, daktuin van De Nieuwe Meent): De Oude Economie (Q 30-11: zo heet hij).
// De Oude Economie heeft geen lijf: twee witte handschoenen en een zwevende hoge hoed met monocle.
// Ontwerp: project-map art/oost5/vijanden/handschoenen/LIJSTJE.md (Q koos dit ontwerp, 30-11).
//
// Regels:
// - Alleen de hoed telt: 9 treffers, 3 per fase. De hoed is onkwetsbaar (je klinkt er vanaf) tot allebei de
//   handschoenen neer zijn (Q 30-11). Een hand die neer is blijft liggen tot de andere ook neer is.
//   Dan zakt de hoed en knippert hij: even (VENSTER ms) kun je hem raken. Daarna staan de handen op
//   en wordt alles iets sneller (elke ronde ~10%).
// - Een hand die je 4 keer raakt (zwaard of erop stuiteren) gaat neer: dan is hij een platform.
// - Een hand die aanvalt kost een hartje als hij je raakt. Elke aanval wordt aangekondigd (trillen, schaduw).
// - Fase 1: vuistplet, vegen, vuistplet, muntknip. Fase 2 (sneller): klap, grijp, aanwijzen (TE KOOP-borden), muntwaaier.
//   Fase 3 (nog sneller, oog rood): dubbele vuistplet met schokgolf, meubelworp, klap, grijp.
//   In fase 3 komen er bewoners die een neergeslagen hand vasthouden. Niemand haalt dit alleen.
// - Verslagen: de handschoenen blijken leeg. De bewoonster bedankt je.
import { bovenkant } from '../../systems/Kopje.js';
import { Projectiel } from '../vijanden/Projectiel.js';
import { geefSchildstoot } from '../../systems/Schildstoot.js';
import { toonBaasNaam } from '../../ui/BaasNaam.js';
import { krijgKracht } from '../../systems/Krachtkrijgen.js';

const raakt = Phaser.Geom.Intersects.RectangleToRectangle;
const Rect = Phaser.Geom.Rectangle;

// Per stand: plaatje, schaal (zodat de handschoen ~50 px breed is) en het raakvlak (alleen het witte deel)
// als deel van het plaatje [x0, y0, x1, y1], kijkend naar rechts.
const STANDEN = {
  links: { sleutel: 'baas_hand_links_bron', schaal: 1, vlak: [0.12, 0.02, 0.88, 0.6] },
  rechts: { sleutel: 'baas_hand_rechts_bron', schaal: 1, vlak: [0.12, 0.02, 0.88, 0.6] },
  vuist: { sleutel: 'baas_hand_vuist', schaal: 0.9, vlak: [0.1, 0.45, 0.9, 1] },
  plat: { sleutel: 'baas_hand_plat', schaal: 0.8, vlak: [0.32, 0.18, 1, 0.62] },
  wijs: { sleutel: 'baas_hand_wijs', schaal: 0.8, vlak: [0.15, 0.08, 1, 0.55] },
  knip: { sleutel: 'baas_hand_knip', schaal: 1, vlak: [0.1, 0.18, 0.9, 0.7] },
  grijp: { sleutel: 'baas_hand_grijp', schaal: 0.75, vlak: [0.08, 0.02, 0.95, 0.65] },
  verdoofd: { sleutel: 'baas_hand_verdoofd', schaal: 0.85, vlak: [0.15, 0.35, 0.8, 0.92] },
};
const WAARSCHUW = [700, 500, 350];   // ms aankondiging per fase
const TEMPO = [1, 1.25, 1.5];
// Klappen per handschoen voor hij neergaat (Q 30-11: 1,6 keer de oude 4).
const HAND_KLAPPEN = Math.round(4 * 1.6);
const VENSTER = 4500;   // ms dat de hoed kwetsbaar is als allebei de handen neer zijn
const SNELLER = 0.1;   // per ronde zoveel sneller
const KRETEN = {
  intro: 'Wat een charmant pandje. Nog niet te koop? Dat regelen wij wel!',
  fase2: 'Genoeg gespeeld. Alles moet weg!',
  fase3: 'Dit huis is van de MARKT!',
  geraakt: ['Au! Mijn monocle!', 'Onbehoorlijk!', 'Dat gaat van je huur af!', 'Hmpf!', 'Mijn rendement!'],
  munten: ['Geld moet rollen!', 'Een fooitje voor jou!', 'Kassa!'],
  wijs: ['Dat. En dat. En dat!', 'Alles te koop!'],
  klap: ['Applaus voor de markt!', 'Klap!'],
  verslagen: '...maar... mijn... rendement...',
};

export class Handschoenen {
  constructor(scene, arena) {
    this.s = scene;
    const T = 16;
    this.a = arena;
    this.vloer = arena.vloer * T;
    this.links = arena.van * T;
    this.rechts = arena.tot * T;
    this.midden = (this.links + this.rechts) / 2;
    this.gestart = false;
    this.over = false;
    this.fase = 0;            // 0, 1, 2 (= fase 1, 2, 3)
    this.treffers = 0;        // in deze fase
    this.stap = 0;            // welke aanval uit de lijst
    this.ronde = 0;           // hoe vaak de handen allebei neer zijn geweest (alles wordt iets sneller)
    this.kwetsbaar = false;   // allebei de handen neer: de hoed kun je raken
    this.wacht = 0;           // ms tot de volgende aanval
    this.tijd = 0;
    this.bewoners = [];
    this.handen = [-1, 1].map((kant) => this.maakHand(kant));
    this.hoed = this.s.add.image(this.midden, -80, 'baas_hoed_bron').setDepth(8).setVisible(false);
    this.hoed.onkw = 0;
    this.balk = null;
  }

  // ---------- Hulpjes
  get held() { return this.s.held; }
  // Tempo en aankondiging: per fase, en elke ronde (handen allebei neer en weer op) nog iets sneller.
  get k() { return TEMPO[this.fase] * (1 + SNELLER * this.ronde); }
  get w() { return WAARSCHUW[this.fase] / (1 + SNELLER * this.ronde); }
  bestaat(sleutel) { return this.s.textures.exists(sleutel); }

  maakHand(kant) {
    const stand = kant < 0 ? 'links' : 'rechts';
    const beeld = this.s.add.image(kant < 0 ? this.links - 80 : this.rechts + 80, 40, STANDEN[stand].sleutel)
      .setDepth(9).setVisible(false);
    return { kant, beeld, stand, rust: stand, gevaar: false, slagen: 0, verdoofd: 0, onkw: 0, token: 0, tw: [], vlak: null, volg: false, jaag: 0, schaduw: null };
  }

  zetStand(h, stand, kijk = h.kant < 0 ? 1 : -1) {
    const st = STANDEN[stand];
    h.stand = stand;
    h.beeld.setTexture(this.bestaat(st.sleutel) ? st.sleutel : STANDEN[h.rust].sleutel).setScale(st.schaal);
    // Alles is naar rechts getekend: kijkt de hand naar links, dan spiegelen. (Bron-handen zijn al links/rechts.)
    h.beeld.setFlipX(stand !== 'links' && stand !== 'rechts' && kijk < 0);
  }

  // Het raakvlak van een hand (in de wereld).
  vlakVan(h) {
    const b = h.beeld;
    const st = STANDEN[h.stand];
    const w = b.displayWidth; const hh = b.displayHeight;
    let [x0, y0, x1, y1] = st.vlak;
    if (b.flipX) [x0, x1] = [1 - x1, 1 - x0];
    const links = b.x - w / 2; const boven = b.y - hh / 2;
    return new Rect(links + x0 * w, boven + y0 * hh, (x1 - x0) * w, (y1 - y0) * hh);
  }

  hoedVlak() {
    const b = this.hoed; const w = b.displayWidth; const hh = b.displayHeight;
    return new Rect(b.x - w * 0.35, b.y - hh * 0.4, w * 0.7, hh * 0.75);
  }

  // Een stap van een aanval, die niet meer doorgaat als de hand intussen verdoofd is.
  later(h, ms, fn) {
    const tok = h ? h.token : 0;
    this.s.time.delayedCall(ms, () => {
      if (this.over || !this.gestart) return;
      if (h && (h.token !== tok || h.verdoofd > 0)) return;
      fn();
    });
  }

  beweeg(h, doel, ms, ease = 'Sine.inOut', klaar = null) {
    const tw = this.s.tweens.add({ targets: h.beeld, ...doel, duration: ms, ease, onComplete: klaar || undefined });
    h.tw.push(tw);
    return tw;
  }

  stopHand(h) {
    h.tw.forEach((t) => t.stop());
    h.tw = [];
    h.token += 1;
    h.gevaar = false; h.volg = false; h.jaag = 0; h.klap = false;
    h.beeld.setAngle(0);
    if (h.schaduw) { h.schaduw.destroy(); h.schaduw = null; }
  }

  thuis(h) {
    return { x: h.kant < 0 ? this.links + 52 : this.rechts - 52, y: this.vloer - 112 };
  }

  naarHuis(h, ms = 450) {
    h.gevaar = false;
    const t = this.thuis(h);
    this.zetStand(h, h.rust);
    this.beweeg(h, { x: t.x, y: t.y, angle: 0 }, ms, 'Sine.inOut', () => { h.bezig = false; });
  }

  tril(h, ms) {
    const x = h.beeld.x;
    this.beweeg(h, { x: x + 2, duration: 40, yoyo: true, repeat: Math.max(1, Math.round(ms / 80)) }, 40, 'Linear');
    h.beeld.setTint(0xffe0a0);
    this.later(h, ms, () => h.beeld.clearTint());
  }

  schaduw(h, x) {
    if (h.schaduw) h.schaduw.destroy();
    h.schaduw = this.s.add.ellipse(x, this.vloer - 1, 44, 8, 0x000000, 0.45).setDepth(7);
    return h.schaduw;
  }

  praat(wie, tekst, ms = 2200) {
    if (!wie || !wie.visible) return;
    if (wie.ballon) wie.ballon.destroy();
    const t = this.s.add.text(wie.x, bovenkant(wie) - 4, tekst, {
      fontFamily: 'monospace', fontSize: '8px', color: '#111111', backgroundColor: '#ffffff',
      padding: { x: 3, y: 2 }, wordWrap: { width: 150 }, align: 'center',
    }).setOrigin(0.5, 1).setDepth(41);
    wie.ballon = t;
    const zicht = this.s.cameras.main.worldView;
    const volg = () => {
      if (!t.active) return;
      t.x = Phaser.Math.Clamp(wie.x, zicht.x + t.width / 2 + 2, zicht.right - t.width / 2 - 2);
      t.y = Math.max(t.height + 2, bovenkant(wie) - 4);
    };
    volg();
    this.s.events.on('update', volg);
    this.s.time.delayedCall(ms, () => { this.s.events.off('update', volg); t.destroy(); });
  }

  // ---------- Begin van het gevecht
  start() {
    this.gestart = true;
    const s = this.s; const a = this.a; const laag = s.lvl.laag;
    // Het luik gaat dicht (dak) en rechts gaat een hoog hek omhoog: zichtbaar, geen onzichtbare muur.
    for (let x = a.luik[0]; x <= a.luik[1]; x++) { laag.putTileAt(11, x, a.vloer); laag.putTileAt(10, x, a.vloer + 1); }
    for (let y = 0; y < a.vloer; y++) laag.putTileAt(y === 0 ? 6 : 5, a.hek, y);
    s.cameras.main.setBounds(a.camera * 16, 0, 400, 224);
    s.cameras.main.shake(200, 0.004);
    // Alleen jij tegen De Oude Economie (Q): geen andere vijanden meer (bijv. een wurgcontract van de verdieping eronder).
    s.vijanden.allesWeg();
    // De hoed verschijnt met een wolk, de handen vliegen erbij.
    this.hoed.setVisible(true).setPosition(this.midden, 54).setAlpha(0);
    s.tweens.add({ targets: this.hoed, alpha: 1, duration: 500 });
    this.wolk(this.midden, 54, 0x8a5ab5);
    this.handen.forEach((h, i) => {
      h.beeld.setVisible(true);
      const t = this.thuis(h);
      h.beeld.setPosition(h.kant < 0 ? this.links - 60 : this.rechts + 60, t.y - 40);
      this.zetStand(h, h.rust);
      h.bezig = true;
      this.beweeg(h, { x: t.x, y: t.y }, 700, 'Back.out', () => { h.bezig = false; });
    });
    this.s.time.delayedCall(300, () => this.praat(this.hoed, KRETEN.intro, 2600));
    this.maakBalk();
    this.wacht = 2600;
    // Een bewoonster steekt haar hoofd door het luik en roept een tip (Q: een bewoner waarschuwt, geen uitlegtekst).
    this.s.time.delayedCall(2700, () => this.tip('Sla allebei de handschoenen neer! Dan kun je de hoed raken!'));
  }

  wolk(x, y, kleur) {
    for (let i = 0; i < 10; i++) {
      const c = this.s.add.circle(x, y, 4 + Math.random() * 5, kleur, 0.7).setDepth(9);
      const hoek = Math.random() * Math.PI * 2;
      this.s.tweens.add({ targets: c, x: x + Math.cos(hoek) * 30, y: y + Math.sin(hoek) * 20, alpha: 0, scale: 1.6,
        duration: 500 + Math.random() * 300, onComplete: () => c.destroy() });
    }
  }

  tip(tekst) {
    if (this.over) return;
    const sleutel = this.s.textures.exists('oost5_bewoonster') ? 'oost5_bewoonster' : null;
    if (!sleutel) return;
    const x = this.links + 24;
    const b = this.s.add.sprite(x, this.vloer + 30, sleutel).setOrigin(0.5, 1).setScale(0.9).setDepth(-1);
    if (this.s.anims.exists('oost5_bewoonster_stil')) b.play('oost5_bewoonster_stil');
    this.s.tweens.add({ targets: b, y: this.vloer + 4, duration: 400, ease: 'Back.out' });
    this.s.time.delayedCall(450, () => this.praat(b, tekst, 2600));
    this.s.time.delayedCall(3200, () => this.s.tweens.add({ targets: b, y: this.vloer + 60, duration: 400, onComplete: () => b.destroy() }));
  }

  maakBalk() {
    const s = this.s;
    if (this.balkNaam) this.balkNaam.destroy();
    this.balkNaam = toonBaasNaam(s, 'oude_economie', 'DE OUDE ECONOMIE', 210, 1);
    this.balk = s.add.graphics().setScrollFactor(0).setDepth(45);
    this.tekenBalk();
  }

  tekenBalk() {
    if (!this.balk) return;
    const g = this.balk; g.clear();
    const over = 9 - (this.fase * 3 + this.treffers);
    const x0 = 200 - 9 * 9 / 2;
    for (let i = 0; i < 9; i++) {
      g.fillStyle(0x1a1423, 1).fillRect(x0 + i * 9, 211, 8, 6);
      if (i < over) g.fillStyle(i < 3 ? 0xd64045 : 0xf2b33d, 1).fillRect(x0 + i * 9 + 1, 212, 6, 4);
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
    this.hoed.onkw = Math.max(0, this.hoed.onkw - ms);
    if (this.over) return;

    this.handen.forEach((h) => {
      h.onkw = Math.max(0, h.onkw - ms);
      if (h.verdoofd > 0) {
        h.verdoofd -= ms;
        if (h.verdoofd <= 0) this.wordWakker(h);
        return;
      }
      // Rusten: zachtjes zweven.
      if (!h.bezig) {
        const t = this.thuis(h);
        h.beeld.x += (t.x - h.beeld.x) * Math.min(1, dt * 3);
        h.beeld.y = t.y + Math.sin(this.tijd * 2 + h.kant) * 4;
      }
      // Vuistplet: boven de held blijven hangen (met schaduw).
      if (h.volg) {
        h.beeld.x += (Phaser.Math.Clamp(held.x, this.links + 20, this.rechts - 20) - h.beeld.x) * Math.min(1, dt * 6);
        h.beeld.y = this.vloer - 120 + Math.sin(this.tijd * 8) * 2;
        if (h.schaduw) h.schaduw.x = h.beeld.x;
      }
      // Grijp: de held achterna.
      if (h.jaag > 0) {
        h.jaag -= ms;
        const doel = new Phaser.Math.Vector2(held.x - h.beeld.x, held.body.center.y - 6 - h.beeld.y);
        const v = 85 * this.k * dt;
        if (doel.length() > v) doel.setLength(v);
        h.beeld.x += doel.x; h.beeld.y += doel.y;
        this.zetStand(h, 'grijp', Math.sign(held.x - h.beeld.x) || 1);
        if (h.jaag <= 0) { h.gevaar = false; this.naarHuis(h); }
      }
      // Hand die de held vasthoudt.
      if (h.houdt > 0) {
        h.houdt -= ms;
        h.beeld.setPosition(held.x, held.body.center.y - 4);
        if (h.houdt <= 0 || !held.gewikkeld) { h.houdt = 0; held.gewikkeld = 0; this.naarHuis(h); }
      }
    });

    // De hoed: hoog, of laag als er genoeg handen verdoofd zijn.
    const laag = this.kwetsbaar;
    const doelY = laag ? this.vloer - 62 : 54 + Math.sin(this.tijd * 1.5) * 5;
    let doelX;
    if (laag) {
      // Boven de verdoofde hand blijven hangen, zodat je erop kunt springen.
      const vh = this.handen.find((h) => h.verdoofd > 0);
      doelX = Phaser.Math.Clamp(vh ? vh.beeld.x + (vh.kant < 0 ? 46 : -46) : this.midden, this.links + 40, this.rechts - 40);
    } else {
      doelX = this.midden + Math.sin(this.tijd * 0.7) * 90;
    }
    this.hoed.x += (doelX - this.hoed.x) * Math.min(1, dt * (laag ? 3 : 1.2));
    this.hoed.y += (doelY - this.hoed.y) * Math.min(1, dt * (laag ? 4 : 2));
    // Kwetsbaar: de hoed knippert goud en klopt (nu raken!). Fase 3: het oog flitst rood.
    if (this.kwetsbaar) {
      if (!this.hoed.onkw) this.hoed.setTint(Math.floor(this.tijd * 8) % 2 ? 0xfff2a0 : 0xffffff);
      this.hoed.setScale(1 + 0.06 * Math.sin(this.tijd * 12));
      if (!this.gloed) this.gloed = this.s.add.ellipse(0, 0, 70, 90, 0xf2b33d, 0.25).setDepth(7);
      this.gloed.setVisible(true).setPosition(this.hoed.x, this.hoed.y).setAlpha(0.15 + 0.15 * Math.sin(this.tijd * 12));
    } else {
      this.hoed.setScale(1);
      if (this.gloed) this.gloed.setVisible(false);
      if (this.fase === 2 && !this.hoed.onkw) this.hoed.setTint(Math.floor(this.tijd * 4) % 2 ? 0xffb0b0 : 0xffffff);
      else if (!this.hoed.onkw) this.hoed.clearTint();
    }

    // Volgende aanval.
    this.wacht -= ms;
    if (this.wacht <= 0) this.volgendeAanval();

    this.aanraking();
    // Testen: met ?vlakken in de link zie je de raakvlakken.
    if (location.search.includes('vlakken')) {
      if (!this.debug) this.debug = this.s.add.graphics().setDepth(60);
      const g = this.debug; g.clear();
      const r = (v, k) => g.lineStyle(1, k, 1).strokeRect(v.x, v.y, v.width, v.height);
      r(this.hoedVlak(), 0x00ff00);
      this.handen.forEach((h) => r(h.klap ? this.klapVlak(h) : this.vlakVan(h), h.gevaar ? 0xff0000 : 0xffff00));
    }
  }

  // ---------- Raken en geraakt worden
  // De slag van de held (zwaard).
  raakSlag(vlak) {
    if (!this.gestart || this.over) return;
    if (raakt(vlak, this.hoedVlak())) this.raakHoed();
    this.handen.forEach((h) => { if (h.verdoofd <= 0 && h.beeld.visible && raakt(vlak, this.vlakVan(h))) this.raakHand(h); });
  }

  aanraking() {
    if (!this.gestart || this.over) return;
    const held = this.held;
    // Stuiteren op de hoed of een hand.
    if (held.pogo && held.body.velocity.y > -20) {
      if (raakt(held.pogoVlak, this.hoedVlak()) && held.body.bottom < this.hoed.y) { this.raakHoed(); held.stuiter(); return; }
      for (const h of this.handen) {
        if (h.verdoofd > 0 || !h.beeld.visible) continue;
        const v = this.vlakVan(h);
        if (raakt(held.pogoVlak, v) && held.body.bottom < v.centerY) { this.raakHand(h); held.stuiter(); return; }
      }
    }
    this.handen.forEach((h) => {
      if (!h.gevaar || h.verdoofd > 0 || h.houdt > 0) return;
      const v = h.klap ? this.klapVlak(h) : this.vlakVan(h);
      if (!raakt(v, held.raakVak)) return;
      if (h.jaag > 0 && held.onkwetsbaar <= 0 && held.raak(h.beeld.x)) {
        // Gegrepen: even vast, snel op springen drukken om los te komen.
        this.s.hud.werkBij();
        held.wikkel(1100);
        h.jaag = 0; h.houdt = 1100; h.gevaar = false;
        return;
      }
      if (held.raak(h.beeld.x)) this.s.hud.werkBij();
    });
  }

  raakHand(h) {
    if (h.onkw > 0) return;
    h.onkw = 260;
    h.slagen += 1;
    h.beeld.setTintFill(0xffffff);
    this.s.time.delayedCall(70, () => h.beeld.active && h.beeld.clearTint());
    if (h.slagen >= HAND_KLAPPEN) this.verdoof(h);
  }

  verdoof(h) {
    this.stopHand(h);
    h.houdt = 0; if (this.held.gewikkeld) this.held.gewikkeld = 0;
    h.bezig = true;
    h.slagen = 0;
    const metHulp = this.fase === 2;
    // Blijft liggen tot de andere hand ook neer is (Q 30-11). Dan kun je even de hoed raken.
    h.verdoofd = Infinity;
    if (this.handen.every((x) => x.verdoofd > 0)) {
      this.kwetsbaar = true;
      this.handen.forEach((x) => { x.verdoofd = VENSTER; });
      this.praat(this.hoed, 'Nee! Mijn handen!', 1200);
      this.s.cameras.main.flash(120, 255, 240, 160);
    }
    this.zetStand(h, 'verdoofd', h.kant < 0 ? 1 : -1);
    const x = Phaser.Math.Clamp(h.beeld.x, this.links + 30, this.rechts - 30);
    const y = this.vloer - h.beeld.displayHeight / 2 + 4;
    this.beweeg(h, { x, y, angle: 0 }, 300, 'Bounce.out', () => {
      // Een verdoofde hand is een platform: op de manchet kun je staan.
      const v = this.vlakVan(h);
      const zone = this.s.add.zone(v.centerX, v.top + 4, v.width + 6, 8);
      this.s.lvl.dingVlakken.add(zone);
      zone.body.checkCollision.down = false; zone.body.checkCollision.left = false; zone.body.checkCollision.right = false;
      h.vlak = zone;
    });
    if (metHulp) this.bewonersHelpen(h);
  }

  wordWakker(h) {
    h.verdoofd = 0;
    // Allebei weer op: de ronde is voorbij en alles gaat iets sneller.
    if (this.kwetsbaar) { this.kwetsbaar = false; this.ronde += 1; this.wacht = Math.max(this.wacht, 900); }
    if (h.vlak) { h.vlak.destroy(); h.vlak = null; }
    (h.helpers || []).forEach((b) => this.s.tweens.add({ targets: b, x: this.links + 24, alpha: 0, duration: 600, onComplete: () => b.destroy() }));
    h.helpers = [];
    this.wolk(h.beeld.x, h.beeld.y, 0xffffff);
    this.naarHuis(h, 500);
  }

  // Fase 3: twee bewoners komen door het luik en houden samen één verdoofde hand vast.
  // Q 1-12: samen houden ze één van de twee handschoenen vast, nooit allebei (anders staan er te veel bewoners).
  bewonersHelpen(h) {
    if (this.handen.some((x) => (x.helpers || []).length)) return;
    h.helpers = [];
    ['oost5_bewoonster'].forEach((sleutel, i) => {
      if (!this.s.textures.exists(sleutel)) return;
      const b = this.s.add.sprite(this.links + 24, this.vloer + 40, sleutel).setOrigin(0.5, 1).setScale(0.9).setDepth(9);
      if (this.s.anims.exists(`${sleutel}_stil`)) b.play(`${sleutel}_stil`);
      const doelX = h.beeld.x + (i === 0 ? -22 : 22);
      this.s.tweens.add({ targets: b, y: this.vloer + 4, duration: 300, delay: i * 250, ease: 'Back.out' });
      this.s.tweens.add({ targets: b, x: doelX, duration: 600, delay: 350 + i * 250 });
      b.setFlipX(doelX < b.x);
      if (i === 0) this.s.time.delayedCall(900, () => this.praat(b, 'Wij houden hem vast!', 1500));
      h.helpers.push(b);
    });
  }

  raakHoed() {
    if (this.hoed.onkw > 0 || this.over) return;
    if (!this.kwetsbaar) { this.klink(); return; }
    this.hoed.onkw = 800;
    this.treffers += 1;
    this.tekenBalk();
    this.s.cameras.main.shake(120, 0.006);
    if (this.bestaat('baas_hoed_geraakt')) {
      this.hoed.setTexture('baas_hoed_geraakt');
      this.s.time.delayedCall(600, () => !this.over && this.hoed.setTexture('baas_hoed_bron'));
    }
    this.hoed.setTintFill(0xffffff);
    this.s.time.delayedCall(80, () => this.hoed.clearTint());
    this.s.tweens.add({ targets: this.hoed, y: this.hoed.y - 18, duration: 160, yoyo: true });
    if (this.treffers >= 3) {
      if (this.fase >= 2) { this.verslagen(); return; }
      this.volgendeFase();
    } else this.praat(this.hoed, Phaser.Utils.Array.GetRandom(KRETEN.geraakt), 1200);
  }

  // ---------- Samen spelen (src/samen/SamenBaas.js): alle spelers hebben dezelfde baas met dezelfde levens.
  // samenStand: hoeveel klappen hij al heeft gehad. samenTreffer: een klap van een vriend (alleen de levensbalk
  // en de fases; wat hij op dat moment doet, bepaalt elk scherm zelf).
  samenStand() { return this.over ? 3 * 3 : this.fase * 3 + this.treffers; }
  samenTreffer() {
    if (!this.gestart || this.over) return;
    this.treffers += 1;
    this.tekenBalk();
    const b = this.hoed;
    if (b && b.setTintFill) { b.setTintFill(0xffffff); this.s.time.delayedCall(90, () => b.active && !this.over && b.clearTint()); }
    if (this.treffers >= 3) { if (this.fase >= 2) this.verslagen(); else this.volgendeFase(); }
  }

  // Onkwetsbaar: je slaat er met een klink vanaf (vonkjes, de hoed schudt even).
  klink() {
    this.hoed.onkw = 300;
    const h = this.hoed;
    for (let i = 0; i < 6; i++) {
      const v = this.s.add.rectangle(h.x, h.y, 2, 2, 0xffffff).setDepth(9);
      const hoek = Math.random() * Math.PI * 2;
      this.s.tweens.add({ targets: v, x: h.x + Math.cos(hoek) * 18, y: h.y + Math.sin(hoek) * 18, alpha: 0, duration: 250, onComplete: () => v.destroy() });
    }
    h.setTint(0x9a96a3);
    this.s.time.delayedCall(120, () => { if (!this.kwetsbaar) h.clearTint(); });
    this.s.tweens.add({ targets: h, x: h.x + 3, duration: 40, yoyo: true, repeat: 2 });
    if (Math.random() < 0.4) this.praat(h, Phaser.Utils.Array.GetRandom(['Hah! Onaantastbaar!', 'Mijn handen beschermen mij!', 'Probeer het maar!']), 1100);
  }

  volgendeFase() {
    this.fase += 1;
    this.treffers = 0;
    this.stap = 0;
    this.tekenBalk();
    // Alles stopt, de handen worden wakker en komen terug.
    this.handen.forEach((h) => { this.stopHand(h); h.verdoofd = 0.001; h.slagen = 0; });
    // (wordWakker zet de ronde verder: alles iets sneller)
    [...this.s.projectielen].forEach((p) => p.weg());
    this.praat(this.hoed, this.fase === 1 ? KRETEN.fase2 : KRETEN.fase3, 2200);
    this.s.tweens.add({ targets: this.hoed, angle: 360, duration: 600, onComplete: () => this.hoed.setAngle(0) });
    this.wacht = 2400;
    const tips = [null,
      'Hij wordt sneller! Bukken voor de klap!',
      'Wij helpen je! Sla ze neer, wij houden ze vast!'];
    this.s.time.delayedCall(2500, () => this.tip(tips[this.fase]));
  }

  // ---------- Aanvallen
  volgendeAanval() {
    const LIJSTEN = [
      ['vuist', 'vegen', 'vuist', 'munten'],
      ['klap', 'grijp', 'wijs', 'waaier'],
      ['dubbelvuist', 'meubel', 'klap', 'grijp'],
    ];
    const lijst = LIJSTEN[this.fase];
    const naam = lijst[this.stap % lijst.length];
    const wakker = this.handen.filter((h) => h.verdoofd <= 0 && !h.bezig && !h.houdt);
    if (!wakker.length) { this.wacht = 300; return; }
    // Om de beurt een hand (de andere als die verdoofd is).
    const h = wakker.find((x) => x.kant === (this.stap % 2 ? 1 : -1)) || wakker[0];
    this.stap += 1;
    const k = this.k;
    const w = this.w;
    let duur;
    switch (naam) {
      case 'vuist': duur = this.vuistplet(h, false); break;
      case 'dubbelvuist': {
        duur = this.vuistplet(h, false);
        const ander = this.handen.find((x) => x !== h && x.verdoofd <= 0 && !x.bezig);
        if (ander) this.s.time.delayedCall(duur * 0.55, () => { if (!ander.bezig && ander.verdoofd <= 0) this.vuistplet(ander, true); });
        duur *= 1.4;
        break;
      }
      case 'vegen': duur = this.vegen(h); break;
      case 'munten': duur = this.muntknip(h, 3); break;
      case 'waaier': duur = this.muntknip(h, 5); break;
      case 'klap': duur = wakker.length === 2 ? this.klap() : this.vegen(h); break;
      case 'grijp': duur = this.grijp(h); break;
      case 'wijs': duur = this.aanwijzen(h); break;
      case 'meubel': duur = this.meubelworp(h); break;
      default: duur = 1000;
    }
    this.wacht = duur + 500 / k + w * 0.3;
  }

  // Vuistplet: hangt boven de held (schaduw volgt), trilt, valt, blijft even in de vloer steken.
  vuistplet(h, schokgolf) {
    const k = this.k; const w = this.w;
    h.bezig = true;
    this.zetStand(h, 'vuist');
    const volgMs = 800 / k;
    this.beweeg(h, { y: this.vloer - 120 }, 300, 'Sine.out');
    h.volg = true;
    this.schaduw(h, h.beeld.x);
    this.later(h, volgMs, () => { h.volg = false; this.tril(h, w); });
    this.later(h, volgMs + w, () => {
      h.gevaar = true;
      const y = this.vloer - h.beeld.displayHeight / 2 + 2;
      this.beweeg(h, { y }, 150, 'Quad.in', () => {
        if (this.over) return;
        this.s.cameras.main.shake(140, 0.007);
        this.wolk(h.beeld.x, this.vloer - 4, 0xc8c4c8);
        if (h.schaduw) { h.schaduw.destroy(); h.schaduw = null; }
        if (schokgolf) [-1, 1].forEach((r) => this.golf(h.beeld.x + r * 20, r));
        this.later(h, 120, () => { h.gevaar = false; });
      });
    });
    const vast = 1200 / k;
    this.later(h, volgMs + w + 150 + vast, () => this.naarHuis(h, 450 / k));
    return volgMs + w + 150 + vast + 450 / k;
  }

  // Schokgolf over de vloer: overheen springen.
  golf(x, r) {
    const p = new Projectiel(this.s, x, this.vloer - 5, {
      b: 14, h: 10, kleur: 0xefeae0, vx: r * 150, leeftijd: 1600, doorMuren: true, slaanbaar: false,
      bijwerken: (q) => { q.setAlpha(0.5 + 0.5 * Math.sin(q.t / 40)); if (q.x < this.links || q.x > this.rechts) q.weg(); },
    });
    return p;
  }

  // Vegen: platte hand schuift over de vloer van de ene naar de andere kant. Overheen springen.
  vegen(h) {
    const k = this.k; const w = this.w;
    h.bezig = true;
    const van = h.kant < 0 ? this.links - 30 : this.rechts + 30;
    const naar = h.kant < 0 ? this.rechts + 40 : this.links - 40;
    this.zetStand(h, 'plat', h.kant < 0 ? 1 : -1);
    const y = this.vloer - h.beeld.displayHeight * 0.12;
    this.beweeg(h, { x: van, y }, 450 / k, 'Sine.inOut');
    this.later(h, 450 / k, () => { this.tril(h, w); this.schaduw(h, h.kant < 0 ? this.links + 10 : this.rechts - 10); });
    const veeg = 1150 / k;
    this.later(h, 450 / k + w, () => {
      if (h.schaduw) { h.schaduw.destroy(); h.schaduw = null; }
      h.gevaar = true;
      this.beweeg(h, { x: naar }, veeg, 'Sine.in', () => { h.gevaar = false; });
    });
    this.later(h, 450 / k + w + veeg + 50, () => {
      // Terug naar huis via boven.
      h.beeld.setPosition(h.kant < 0 ? this.links - 40 : this.rechts + 40, this.vloer - 150);
      this.naarHuis(h, 500 / k);
    });
    return 450 / k + w + veeg + 550 / k;
  }

  // Muntknip: knipt munten in een boog naar de held. Kapot te slaan.
  muntknip(h, aantal) {
    const k = this.k; const w = this.w;
    h.bezig = true;
    this.zetStand(h, 'knip', h.kant < 0 ? 1 : -1);
    const t = this.thuis(h);
    this.beweeg(h, { x: t.x, y: this.vloer - 100 }, 350, 'Sine.out');
    this.later(h, 350, () => { this.tril(h, w); this.praat(this.hoed, Phaser.Utils.Array.GetRandom(KRETEN.munten), 1300); });
    const tussen = 380 / k;
    for (let i = 0; i < aantal; i++) {
      this.later(h, 350 + w + i * tussen, () => {
        h.beeld.setAngle(h.kant * -12);
        this.s.time.delayedCall(90, () => h.beeld.setAngle(0));
        const spreid = aantal > 3 ? (i - (aantal - 1) / 2) * 34 : (i - 1) * 18;
        this.gooi(h.beeld.x, h.beeld.y - 20, this.held.x + spreid, 'baas_munt', 0xf2b33d, 0.95 + 0.1 * k);
      });
    }
    const klaar = 350 + w + aantal * tussen + 200;
    this.later(h, klaar, () => this.naarHuis(h, 400));
    return klaar + 400;
  }

  // Iets in een boog naar een plek gooien. Met het zwaard sla je het kapot.
  gooi(x, y, doelX, plaatje, kleur, kracht = 1) {
    const s = this.s;
    const tijd = 1.0 / kracht;
    const g = s.physics.world.gravity.y;
    const dy = (this.vloer - 20) - y;
    return new Projectiel(s, x, y, {
      b: 8, h: 8, kleur, zwaartekracht: true, plaatje: s.textures.exists(plaatje) ? plaatje : null, spat: kleur,
      vx: (doelX - x) / tijd, vy: dy / tijd - 0.5 * g * tijd, leeftijd: 3500,
    });
  }

  // Klap: beide handen schieten van links en rechts naar de held, laag over de vloer. Bukken of op de moestuinbak.
  klap() {
    const k = this.k; const w = this.w;
    const x = Phaser.Math.Clamp(this.held.x, this.links + 50, this.rechts - 50);
    this.praat(this.hoed, Phaser.Utils.Array.GetRandom(KRETEN.klap), 1200);
    this.handen.forEach((h) => {
      h.bezig = true;
      this.zetStand(h, 'plat', h.kant < 0 ? 1 : -1);
      // De vingertoppen op kniehoogte: staand raakt hij je, gebukt of op de moestuinbak niet.
      const y = this.vloer - 28.5 - (0.40 - 0.5) * h.beeld.displayHeight;
      this.beweeg(h, { x: x + h.kant * 150, y }, 400 / k, 'Sine.out');
      this.later(h, 400 / k, () => this.tril(h, w));
      this.later(h, 400 / k + w, () => {
        h.gevaar = true; h.klap = true;
        this.beweeg(h, { x: x + h.kant * h.beeld.displayWidth * 0.33 }, 260 / k, 'Quad.in', () => {
          if (h.kant < 0) { this.s.cameras.main.shake(100, 0.005); this.wolk(x, this.vloer - 28, 0xf2b33d); }
        });
      });
      this.later(h, 400 / k + w + 260 / k + 250, () => { h.klap = false; this.naarHuis(h, 450 / k); });
    });
    return 400 / k + w + 260 / k + 250 + 450 / k;
  }

  // Alleen de vingertoppen bij de klap (een smalle strook op kniehoogte).
  klapVlak(h) {
    const v = this.vlakVan(h);
    return new Rect(v.x, this.vloer - 32, v.width, 7);
  }

  // Grijp: de hand jaagt de held een tijdje achterna. Gepakt = vast (snel springen) en een hartje kwijt.
  grijp(h) {
    const k = this.k; const w = this.w;
    h.bezig = true;
    this.zetStand(h, 'grijp', Math.sign(this.held.x - h.beeld.x) || 1);
    this.tril(h, w);
    this.later(h, w, () => { h.gevaar = true; h.jaag = 1500 * (0.8 + 0.2 * k); });
    return w + 1500 * (0.8 + 0.2 * k) + 600;
  }

  // Aanwijzen: drie plekken; daar vallen even later TE KOOP-borden uit de lucht.
  aanwijzen(h) {
    const k = this.k;
    h.bezig = true;
    this.praat(this.hoed, Phaser.Utils.Array.GetRandom(KRETEN.wijs), 1400);
    const hx = this.held.x;
    const plekken = [hx, hx + (hx > this.midden ? -70 : 70), hx + (hx > this.midden ? -140 : 140)]
      .map((x) => Phaser.Math.Clamp(x, this.links + 16, this.rechts - 16));
    plekken.forEach((x, i) => {
      this.later(h, i * 380 / k, () => {
        this.zetStand(h, 'wijs', x < h.beeld.x ? -1 : 1);
        this.beweeg(h, { x: x + (x < this.midden ? 70 : -70), y: this.vloer - 120 }, 250, 'Sine.out');
        const teken = this.s.add.ellipse(x, this.vloer - 1, 30, 7, 0xd64045, 0.6).setDepth(7);
        this.s.tweens.add({ targets: teken, alpha: 0.2, yoyo: true, repeat: -1, duration: 110 });
        this.s.time.delayedCall(1000 / k, () => {
          teken.destroy();
          if (this.over) return;
          const bord = this.s.textures.exists('bordje_tekoop') ? 'bordje_tekoop' : null;
          new Projectiel(this.s, x, -10, {
            b: 18, h: 16, kleur: 0xeeeeee, plaatje: bord, vy: 330, leeftijd: 2500, spat: 0xd64045,
            bijwerken: (p) => { if (p.y >= this.vloer - 8) { this.wolk(p.x, this.vloer - 4, 0xc8c4c8); p.weg(); } },
          });
        });
      });
    });
    const klaar = 3 * 380 / k + 300;
    this.later(h, klaar, () => this.naarHuis(h, 400));
    return klaar + 1000 / k + 400;
  }

  // Meubelworp: pakt een stoel en gooit hem naar je toe (twee keer). Kapot te slaan.
  meubelworp(h) {
    const k = this.k; const w = this.w;
    h.bezig = true;
    this.zetStand(h, 'grijp', h.kant < 0 ? 1 : -1);
    const t = this.thuis(h);
    this.beweeg(h, { x: t.x, y: this.vloer - 90 }, 300);
    for (let i = 0; i < 2; i++) {
      this.later(h, 300 + w + i * 700 / k, () => {
        this.tril(h, 120);
        this.gooi(h.beeld.x, h.beeld.y, this.held.x, 'baas_stoel', 0x6b3f2a, 1.05);
      });
    }
    const klaar = 300 + w + 1400 / k;
    this.later(h, klaar, () => this.naarHuis(h, 400));
    return klaar + 400;
  }

  // ---------- Verslagen: de handschoenen blijken leeg
  verslagen() {
    this.over = true;
    const s = this.s;
    this.handen.forEach((h) => {
      this.stopHand(h); h.houdt = 0; h.verdoofd = 0;
      if (h.vlak) { h.vlak.destroy(); h.vlak = null; }
      (h.helpers || []).forEach((b) => s.tweens.add({ targets: b, alpha: 0, duration: 400, onComplete: () => b.destroy() }));
      h.helpers = [];
    });
    this.held.gewikkeld = 0;
    [...s.projectielen].forEach((p) => p.weg());
    this.tekenBalk();
    s.cameras.main.shake(400, 0.01);
    this.praat(this.hoed, KRETEN.verslagen, 2200);
    this.hoed.clearTint();
    if (this.bestaat('baas_hoed_verslagen')) this.hoed.setTexture('baas_hoed_verslagen');
    s.tweens.add({ targets: this.hoed, y: this.vloer - this.hoed.displayHeight / 2 + 4, angle: 0, duration: 900, ease: 'Bounce.out', delay: 500 });
    this.handen.forEach((h, i) => {
      this.zetStand(h, 'verdoofd', h.kant < 0 ? 1 : -1);
      s.tweens.add({ targets: h.beeld, y: this.vloer - h.beeld.displayHeight / 2 + 6, angle: h.kant * 80, alpha: 0.85,
        duration: 700, delay: 200 + i * 200, ease: 'Bounce.out' });
    });
    s.time.delayedCall(1600, () => { this.balk.destroy(); this.balkNaam.destroy(); });
    // De bewoners komen door het luik (het luik gaat weer open) en pakken de handschoenen op.
    s.time.delayedCall(2600, () => {
      const a = this.a;
      for (let x = a.luik[0]; x <= a.luik[1]; x++) { s.lvl.laag.removeTileAt(x, a.vloer); s.lvl.laag.removeTileAt(x, a.vloer + 1); }
      const wie = [];
      ['oost5_bewoonster'].forEach((sleutel, i) => {
        if (!s.textures.exists(sleutel)) return;
        const b = s.add.sprite(this.links + 32, this.vloer + 40, sleutel).setOrigin(0.5, 1).setScale(0.9).setDepth(9);
        if (s.anims.exists(`${sleutel}_stil`)) b.play(`${sleutel}_stil`);
        const h = this.handen[i];
        s.tweens.add({ targets: b, y: this.vloer + 4, duration: 350, delay: i * 300, ease: 'Back.out' });
        s.tweens.add({ targets: b, x: h.beeld.x + (i === 0 ? -16 : 16), duration: 900, delay: 400 + i * 300 });
        // De handschoen oppakken en schudden: hij is leeg.
        s.tweens.add({ targets: h.beeld, angle: 0, y: this.vloer - 40, scale: 0.4, duration: 400, delay: 1500 + i * 300 });
        s.tweens.add({ targets: h.beeld, x: h.beeld.x + 3, duration: 60, yoyo: true, repeat: 5, delay: 1950 + i * 300 });
        wie.push(b);
      });
      s.time.delayedCall(2900, () => this.bedankt());
    });
  }

  bedankt() {
    const s = this.s;
    const B = (tekst) => ({ spreker: 'Bewoonster', portret: 'portret_oost5_bewoonster', tekst });
    const M = B;   // Q 3-12: de keuken-buurvrouw is uit het spel, de bewoonster zegt het zelf
    const gesprek = [
      B('Kijk nou... ze zijn leeg! Er zat helemaal niemand in.'),
      M('Natuurlijk niet. De Oude Economie is een hand die alles grijpt. Er zit geen mens achter.'),
      B('Nou, dan gebruiken wij ze wel. Tuinhandschoenen voor de moestuin. En die hoed wordt een plantenpot.'),
      B('Dankjewel. Zonder jou was dit huis nu te koop geweest.'),
      B('Neem dit mee: de kracht van wooncoöperaties. Samen sta je sterk.'),
    ];
    s.inGesprek = true;
    s.physics.pause();
    s.held.setVelocity(0, 0);
    s.hud.dialoog.open(gesprek, () => {
      s.inGesprek = false;
      s.physics.resume();
      // De beloning: de kracht van wooncoöperaties (de dash wordt een schildstoot, zie Held.js).
      // Q (1-12): de kracht komt aanvliegen, je houdt hem omhoog, de naam groot in beeld. Dan pas klaar.
      krijgKracht(s, 'schild', () => {
        geefSchildstoot(s);
        s.levelKlaar(s.levelData.klaarTekst || 'Gehaald!');
      });
    });
  }
}
