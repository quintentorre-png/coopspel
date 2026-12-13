// Eindbaas van de energiewereld Zuidoost (deel 4, het groene dak van De Groene Hub): FOSSIEL, van Fossiel & Co.
// Keuze Q (1-12, vervangt het Olie-Monster): een T-rex-skelet van kolenbotten, druipend van de olie, met een CEO-stropdas.
// Ontwerp: thread "Ontwerp vijanden en held opnieuw" (project-map art/vijand-stijl/zuidoost_baas/voorstel1_fossiel.png).
// Art (stijl B): project-map art/vijand-stijl/zuidoost_baas/fossiel/ (LIJSTJE.md), in het spel gezet door
// art/zuidoost4/stijlgids/maak13_dak.py: strips fossiel_stil, _lopen, _brul, _spuwen, _bijten, _stampen, _geraakt, _verslagen.
//
// Het gevecht (Q 1-12: snel, duidelijke fases, niet eindeloos):
// - Begin: filmbalken, het dak trilt, Fossiel stampt van rechts het dak op, brult, de naam knalt in beeld.
// - Na elke aanval staat hij even te hijgen met zijn kop omlaag: dan is zijn schedel te raken (tot drie klappen
//   per keer, ook met een stuiter op zijn kop). 6 klappen per fase, 3 fases.
// - Aanvallen: STAMPEN (schokgolf over het dak, spring eroverheen, en er vallen kolenbrokken: kijk naar de schaduw),
//   OLIE SPUWEN (klodders in een boog, waar ze landen is het glad; sla er een terug in zijn bek voor een klap),
//   BIJTEN (uitval met de kaken: blijf uit de buurt of spring eroverheen), STAARTZWAAI (laag over de vloer: springen),
//   vanaf fase 2 STORMEN (hij rent naar de overkant en knalt tegen het hek; daarna is hij lang versuft),
//   en in fase 3 BRULLEN MET VUUR (gloeiende kolen in een boog; waar ze landen brandt het even).
// - Fase 3: hij is woest en gaat sneller. Jij slaat de hendel van de zonnepanelen om (Q 3-12: geen regenton meer):
//   een felle zonneflits droogt de olie op, hij wordt verblind, valt om en ligt lang versuft.
// - Verslagen: zijn kolengloed dooft en hij zakt knock-out in elkaar. Terug de grond in, waar hij hoort.
// Hulpjes (praten, bewoners, tank, balk, bedankt) erft hij van het Olie-Monster.
import { OlieMonster } from './OlieMonster.js';
import { Projectiel } from '../vijanden/Projectiel.js';
import { toonBaasNaam } from '../../ui/BaasNaam.js';

const raakt = Phaser.Geom.Intersects.RectangleToRectangle;
const Rect = Phaser.Geom.Rectangle;

const S = 1.1;               // schaal van het 128x128-plaatje
const ZAK = 4;               // zo ver staan de poten in het sedum
// Q 7-12: Fossiel 0,8x zo moeilijk: 5 klappen per fase (was 6), trager (was 1, 1.25, 1.5), minder kolen en
// klodders tegelijk, en hij hijgt wat langer (dan kun je hem raken).
const PER_FASE = 5;
const HIJG = 1.2;
const PER_OPENING = 3;
const TEMPO = [0.85, 1.05, 1.25];
// Raakvlakken in plaatje-pixels (kijkend naar rechts): [x0, y0, x1, y1].
const KOP = [84, 8, 127, 52];
const KOP_LAAG = [88, 14, 128, 62];   // tijdens het hijgen helt hij voorover (kop lager en verder naar voren)
const BEK = [112, 38];                // waar de olie en het vuur uit komen
const BIJT = [92, 14, 140, 60];       // de kaken op het verste punt van de uitval
const LIJF = [24, 34, 108, 124];
const HELLING = 8;                    // graden voorover tijdens het hijgen
// De staart (Q 1-12: "je hebt de T-rex zonder staart getekend"): het plaatje houdt bij de heup op, dus de rest van
// de staart is een ketting kolenwervels die in code meezwaait. Dikte per wervel, van de heup naar het puntje.
const WERVELS = [11, 10, 9, 8, 7, 6, 5, 4, 3];
const WERVEL_AFSTAND = 6.5;
const KRETEN = {
  intro: 'Groene stroom? Van de buurt zelf? Ik ben driehonderd miljoen jaar oud. Ik ben hier de baas!',
  fase2: 'Genoeg gespeeld! Fossiel & Co wint ALTIJD!',
  fase3: 'Ik verbrand alles! Kolen, olie, gas! MEER!',
  geraakt: ['Krak!', 'Mijn aandelen!', 'Au, mijn schedel!', 'Dat kost geld!', 'Kwartaalcijfers... au!'],
  spuug: ['Proef maar!', 'Tank maar vol!', 'Hap!'],
  storm: ['Uit de weg!', 'GROEI! GROEI!'],
  hijg: ['Hijg... hijg...', 'Even... bijtanken...'],
  verslagen: 'Nee... mijn botten... ik ben... uitgestorven...',
};

export class Fossiel extends OlieMonster {
  constructor(scene, arena) {
    super(scene, arena);
    this.lijf.setVisible(false);   // het olie-lijf gebruiken we niet
    this.d = scene.add.sprite(this.rechts + 90, this.vloer + ZAK, 'fossiel_stil', 0).setOrigin(0.5, 1).setScale(S).setDepth(8).setVisible(false);
    this.d.onkw = 0;
    this.d.stand = 'stil';
    // Na een eenmalige animatie (stampen, brul, bijten, spuwen) terug naar rustig ademen.
    this.d.on('animationcomplete', (anim) => {
      if (this.over || anim.repeat === -1 || anim.key === 'fossiel_geraakt' || anim.key === 'fossiel_verslagen') return;
      if (this.d.stand !== 'hijg') this.speel('stil');
    });
    this.kolen = [];
    this.golven = [];
    this.staartVlak = null;
    this.bijtVlak = null;
    this.vuurtjes = [];
    this.pufT = 0;
    this.maakStaart();
    // De glanzende schedel (alleen tijdens het hijgen zichtbaar).
    this.glans = scene.add.sprite(0, 0, 'fossiel_schedel', 0).setOrigin(0.5, 1).setScale(S).setDepth(8.1).setVisible(false);
    this.openTreffers = 0;
  }

  get k() { return TEMPO[this.fase]; }

  // Wie er bij het gevecht staan (Q 3-12): de energiepionier en de initiatiefnemer van De Groene Hub.
  get bewonerLijst() { return ['zo_initiatiefnemer', 'zo_pionier']; }

  // ---------- De staart
  maakStaart() {
    const s = this.s;
    this.wervels = WERVELS.map((dik, i) => {
      const sleutel = 'fossiel_wervel_' + dik;
      if (!s.textures.exists(sleutel)) {
        const b = dik + 4; const h = dik + 6;
        const g = s.make.graphics({ x: 0, y: 0, add: false });
        // donker kolenbot met een zwarte rand, een lichtere bovenkant, een stekel en een gloeiend puntje
        g.fillStyle(0x0c0a09, 1).fillRoundedRect(0, 4, b, dik + 1, Math.min(3, dik / 2));
        g.fillStyle(0x2a2420, 1).fillRoundedRect(1, 5, b - 2, dik - 1, Math.min(2, dik / 2 - 1));
        g.fillStyle(0x4a4038, 1).fillRect(2, 5, b - 4, Math.max(1, Math.floor(dik / 4)));
        g.fillStyle(0x0c0a09, 1).fillTriangle(b / 2 - 2, 5, b / 2 + 2, 5, b / 2 + 1, Math.max(0, 4 - dik / 3));
        if (dik >= 6) g.fillStyle(0xf2a03d, 1).fillRect(Math.floor(b / 2), 5 + Math.floor(dik / 2), 1, 1);
        g.fillStyle(0x16130f, 1).fillRect(b / 2 - 1, 4 + dik + 1, 2, 1);   // oliedruppel
        g.generateTexture(sleutel, b, h);
        g.destroy();
      }
      return s.add.image(0, 0, sleutel).setScale(S).setDepth(7.9 - i * 0.001).setVisible(false);
    });
    this.staartKnik = 0;   // extra zwaai (staartzwaai-aanval)
    this.heupen = {};
  }

  // Waar de staart uit het plaatje komt: de linkerrand van het lijf (per beeld één keer opgezocht).
  heup() {
    const d = this.d; const f = d.frame;
    const sleutel = f.texture.key + ':' + f.name;
    if (!this.heupen[sleutel]) {
      const tx = this.s.textures;
      let gevonden = [2, 62];
      for (let x = 0; x < 40 && gevonden[0] === 2; x++) {
        const ys = [];
        for (let y = 30; y < 124; y++) if (tx.getPixelAlpha(x, y, f.texture.key, f.name) > 0) ys.push(y);
        if (ys.length >= 3) { gevonden = [x + 2, Math.round((ys[0] + ys[Math.min(ys.length - 1, 12)]) / 2)]; break; }
      }
      this.heupen[sleutel] = gevonden;
    }
    return this.heupen[sleutel];
  }

  staartBijwerken() {
    const d = this.d;
    const zie = d.visible && d.alpha > 0.02;
    this.wervels.forEach((w) => w.setVisible(zie));
    if (!zie) return;
    const r = d.flipX ? 1 : -1;            // de staart wijst naar achteren
    let p = this.punt(this.heup());
    const ligt = d.stand === 'verslagen';
    const t = this.tijd;
    const tint = d.isTintFill ? null : d.tintTopLeft;
    this.wervels.forEach((w, i) => {
      const deel = i / this.wervels.length;
      // licht omlaag bij de heup, het puntje krult omhoog; zwaait zachtjes, bij de staartzwaai flink
      let hoek = 0.2 - deel * 0.55 + Math.sin(t * 3 - i * 0.55) * 0.12 * (0.4 + deel) + this.staartKnik * (0.4 + deel);
      if (ligt) hoek = 0.35 - deel * 0.25;
      hoek += r < 0 ? d.rotation : -d.rotation;
      const stapX = Math.cos(hoek) * WERVEL_AFSTAND * S * r;
      const stapY = Math.sin(hoek) * WERVEL_AFSTAND * S;
      p = { x: p.x + stapX, y: Math.min(p.y + stapY, this.vloer + ZAK - 3) };
      w.setPosition(p.x, p.y).setRotation(r < 0 ? -hoek : hoek).setAlpha(d.alpha);
      if (d.isTintFill) w.setTintFill(0xffffff); else if (tint !== 0xffffff) w.setTint(tint); else w.clearTint();
    });
  }

  // Een glinster op zijn schedel: hier moet je slaan.
  sterretje(x, y) {
    const st = this.s.add.star(x, y, 4, 1, 5, 0xffffff).setDepth(8.2);
    this.s.tweens.add({ targets: st, scale: 0, angle: 90, duration: 380, onComplete: () => st.destroy() });
  }

  glansBijwerken() {
    const d = this.d; const g = this.glans;
    // Alleen bij het rustige hijgen (Q 3-12: anders staat het geflits naast zijn kop, bijv. als hij net geraakt is).
    const aan = d.visible && this.raakbaar && d.stand === 'hijg' && !this.over && d.texture.key === 'fossiel_stil' && !d.isTintFill;
    g.setVisible(aan);
    if (!aan) return;
    const beeld = d.frame.name;
    g.setFrame(beeld).setPosition(d.x, d.y).setFlipX(d.flipX).setAngle(d.angle);
    g.setAlpha(0.35 + 0.6 * (0.5 + 0.5 * Math.sin(this.tijd * 10)));
    if (this.tijd > (this.blinkT || 0)) { this.blinkT = this.tijd + 0.5; const k = this.punt([102, 18]); this.sterretje(k.x + (Math.random() - 0.5) * 16, k.y + (Math.random() - 0.5) * 10); }
  }

  // 'hijg' is het rustige ademen, langzaam, met de kop voorover (zie hijg()).
  speel(naam, herstart = true) {
    const sleutel = 'fossiel_' + (naam === 'hijg' ? 'stil' : naam);
    this.d.stand = naam;
    if (this.s.anims.exists(sleutel)) this.d.play(sleutel, !herstart);
    this.d.anims.timeScale = naam === 'hijg' ? 0.5 : 1;
  }

  // Een punt in plaatje-pixels naar de wereld.
  punt([px, py]) {
    const d = this.d;
    const x = d.flipX ? 128 - px : px;
    const dx = (x - 64) * S; const dy = (py - 128) * S;
    const c = Math.cos(d.rotation); const sn = Math.sin(d.rotation);
    return { x: d.x + dx * c - dy * sn, y: d.y + dx * sn + dy * c };
  }

  // Hij is zo groot dat een ballon boven zijn kop uit beeld valt: zijn ballon staat voor zijn bek,
  // onder de score en de filmbalk.
  praat(wie, tekst, ms) {
    if (wie !== this.d) { super.praat(wie, tekst, ms); return; }
    const d = this.d; const cam = this.s.cameras.main;
    if (!this.mond) this.mond = { displayHeight: 0, get visible() { return d.visible; },
      get x() { return d.x + (d.flipX ? -1 : 1) * 96; }, get y() { return cam.worldView.y + 76; } };
    super.praat(this.mond, tekst, ms);
  }

  kijkNaarHeld() { this.d.setFlipX(this.held.x < this.d.x); }

  // Een raakvlak in plaatje-pixels naar de wereld.
  vlak([x0, y0, x1, y1]) {
    const d = this.d;
    if (!d.visible) return null;
    if (d.flipX) [x0, x1] = [128 - x1, 128 - x0];
    const links = d.x - 64 * S; const boven = d.y - 128 * S;
    return new Rect(links + x0 * S, boven + y0 * S, (x1 - x0) * S, (y1 - y0) * S);
  }

  kopVlak() { return this.vlak(this.d.stand === 'hijg' ? KOP_LAAG : KOP); }

  // ---------- Begin: de cutscene
  start() {
    this.gestart = true;
    const s = this.s; const a = this.a; const laag = s.lvl.laag;
    for (let x = a.luik[0]; x <= a.luik[1]; x++) { laag.putTileAt(11, x, a.vloer); laag.putTileAt(10, x, a.vloer + 1); }
    for (let y = 0; y < a.vloer; y++) laag.putTileAt(y === 0 ? 6 : 5, a.hek, y);
    s.cameras.main.setBounds(a.camera * 16, 0, 400, 224);
    s.vijanden.allesWeg();
    this.maakBewoners();
    this.maakTank();
    // Stilstaan, filmbalken.
    s.inGesprek = true; s.filmBezig = true;
    s.physics.pause();
    s.held.setVelocity(0, 0);
    this.balken(true);
    // Het dak trilt drie keer: BOEM... BOEM... BOEM. Dan stapt hij van rechts het beeld in.
    [0, 600, 1200].forEach((t, i) => s.time.delayedCall(t, () => s.cameras.main.shake(180, 0.004 + i * 0.002)));
    this.d.setVisible(true).setPosition(this.rechts + 70, this.vloer + ZAK).setFlipX(true);
    this.speel('lopen');
    s.time.delayedCall(1400, () => {
      s.tweens.add({ targets: this.d, x: this.rechts - 80, duration: 1500, ease: 'Sine.out', onComplete: () => {
        this.speel('stampen');
        s.time.delayedCall(340, () => { s.cameras.main.shake(350, 0.012); this.stof(this.d.x, 18); });
        s.time.delayedCall(800, () => this.brul());
        s.time.delayedCall(1000, () => this.praat(this.d, KRETEN.intro, 3200));
        s.time.delayedCall(3400, () => {
          this.balken(false);
          this.maakBalk();
          s.time.delayedCall(1500, () => {
            s.inGesprek = false; s.filmBezig = false;
            s.physics.resume();
            this.tip('Raak zijn schedel als hij staat te hijgen!', 0);
            this.volgende(400);
          });
        });
      } });
    });
  }

  balken(aan) {
    const s = this.s;
    const hud = s.hud && s.hud.add ? s.hud : s;
    if (aan) {
      if (this.balkG) return;
      this.balkG = [0, 1].map((i) => hud.add.rectangle(0, i ? 224 : 0, 400, 22, 0x000000).setOrigin(0, i ? 0 : 1).setScrollFactor(0).setDepth(44));
      hud.tweens.add({ targets: this.balkG[0], y: 22, duration: 400 });
      hud.tweens.add({ targets: this.balkG[1], y: 202, duration: 400 });
    } else if (this.balkG) {
      this.balkG.forEach((b, i) => b.scene.tweens.add({ targets: b, y: i ? 224 : 0, duration: 300, onComplete: () => b.destroy() }));
      this.balkG = null;
    }
  }

  maakBalk() {
    const s = this.s;
    if (this.balkNaam) this.balkNaam.destroy();
    this.balkNaam = toonBaasNaam(s, 'fossiel', 'FOSSIEL', 210, 1);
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
    this.staartBijwerken();
    this.glansBijwerken();
    this.d.onkw = Math.max(0, this.d.onkw - ms);
    // Hijgen: stoomwolkjes uit zijn neus.
    if (this.d.stand === 'hijg' && this.tijd > this.pufT) { this.pufT = this.tijd + 0.4; this.puf(); }
    this.vuurtjes = this.vuurtjes.filter((v) => { v.t -= ms; if (v.t <= 0) { v.beeld.destroy(); return false; } return true; });
    if (this.hendelKlaar) this.hendel.setFillStyle(Math.floor(this.tijd * 6) % 2 ? 0xffe066 : 0xd64045);
    // Glad: daar glij je door.
    this.vlekjes = this.vlekjes.filter((v) => { v.t -= ms; if (v.t <= 0) { this.s.asfalt = this.s.asfalt.filter((a) => a !== v.a); v.beeld.destroy(); return false; } return true; });
    // Schokgolven over het dak.
    this.golven = this.golven.filter((g) => {
      g.x += g.r * 230 * this.k * dt;
      g.beeld.setPosition(g.x, this.vloer);
      g.vlak.setPosition(g.x - 6, this.vloer - 12);
      if (g.x < this.links + 4 || g.x > this.rechts - 4) { g.beeld.destroy(); return false; }
      return true;
    });
    // Kolenbrokken.
    this.kolen = this.kolen.filter((k) => {
      if (!k.valt) return true;
      k.vy += 900 * dt; k.beeld.y += k.vy * dt; k.beeld.angle += 400 * dt;
      k.vlak.setPosition(k.beeld.x - 6, k.beeld.y - 6);
      if (k.beeld.y >= this.vloer - 5) {
        this.spetter(k.beeld.x, this.vloer - 4, 6, 0x2a2420);
        k.beeld.destroy(); k.schaduw.destroy();
        return false;
      }
      return true;
    });
    if (this.over) return;
    this.aanraking();
    if (location.search.includes('vlakken')) this.tekenVlakken();
  }

  tekenVlakken() {
    if (!this.debug) this.debug = this.s.add.graphics().setDepth(60);
    const g = this.debug; g.clear();
    const r = (v, k) => v && g.lineStyle(1, k, 1).strokeRect(v.x, v.y, v.width, v.height);
    r(this.kopVlak(), this.raakbaar ? 0x00ff00 : 0xffff00);
    r(this.vlak(LIJF), this.gevaar ? 0xff0000 : 0x888888);
    r(this.staartVlak, 0xff0000);
    r(this.bijtVlak, 0xff0000);
    this.vuurtjes.forEach((v) => r(v.vlak, 0xff8800));
    this.golven.forEach((w) => r(w.vlak, 0xff0000));
    r(this.hendelVlak, 0xff00ff);
  }

  // ---------- Raken en geraakt worden
  raakSlag(vlak) {
    if (!this.gestart || this.over) return;
    if (this.hendelKlaar && raakt(vlak, this.hendelVlak)) { this.waterAan(); return; }
    const kop = this.kopVlak();
    if (kop && raakt(vlak, kop)) this.raakKop();
    // Golven kun je niet kapotslaan, kolenbrokken wel.
    this.kolen.forEach((k) => { if (k.valt && raakt(vlak, k.vlak)) { k.beeld.y = this.vloer; } });
  }

  aanraking() {
    const held = this.held;
    const kop = this.kopVlak();
    if (held.pogo && held.body.velocity.y > -20 && kop && raakt(held.pogoVlak, kop) && this.raakbaar) { this.raakKop(); held.stuiter(); return; }
    const pijn = (x) => { if (held.raak(x)) this.s.hud.werkBij(); };
    if (this.gevaar) { const v = this.vlak(LIJF); if (v && raakt(v, held.raakVak)) pijn(this.d.x); }
    if (this.staartVlak && raakt(this.staartVlak, held.raakVak)) pijn(this.d.x);
    if (this.bijtVlak && raakt(this.bijtVlak, held.raakVak)) pijn(this.d.x);
    this.vuurtjes.forEach((v) => { if (raakt(v.vlak, held.raakVak)) pijn(v.vlak.centerX); });
    this.golven.forEach((g) => { if (raakt(g.vlak, held.raakVak)) pijn(g.x - g.r * 20); });
    this.kolen.forEach((k) => { if (k.valt && raakt(k.vlak, held.raakVak)) pijn(k.beeld.x); });
  }

  raakKop() {
    if (this.d.onkw > 0) return;
    this.d.onkw = 220;
    if (!this.raakbaar) {
      // Niet aan het hijgen: je zwaard ketst af op de kolenbotten.
      if (this.s.time.now > (this.klonkT || 0)) { this.klonkT = this.s.time.now + 1500; this.praat(this.d, 'Klonk! Haha!', 900); }
      return;
    }
    this.treffer();
  }

  treffer() {
    const s = this.s;
    this.treffers += 1;
    this.tekenBalk();
    s.cameras.main.shake(120, 0.006);
    const kop = this.kopVlak();
    if (kop) this.spetter(kop.centerX, kop.centerY, 10, 0x2a2420);
    this.d.setTintFill(0xffffff);
    s.time.delayedCall(90, () => { this.d.clearTint(); if (this.fase === 2) this.d.setTint(0xffb08a); });
    if (this.d.stand === 'hijg') {
      // Even terugdeinzen, daarna weer hijgen.
      this.d.play('fossiel_geraakt');
      this.d.anims.timeScale = 1;
      this.d.once('animationcomplete', () => { if (this.d.stand === 'hijg' && !this.over) this.speel('hijg'); });
    }
    if (this.treffers >= PER_FASE) {
      if (this.fase === 2) { this.verslagen(); return; }
      this.volgendeFase();
      return;
    }
    this.praat(this.d, Phaser.Utils.Array.GetRandom(KRETEN.geraakt), 900);
    this.openTreffers += 1;
    if (this.openTreffers >= PER_OPENING) {
      // Drie keer raak: hij schudt het van zich af en gaat door.
      this.openTreffers = 0;
      this.token += 1;
      this.raakbaar = false;
      this.later(250, () => this.herstel(300));
    }
  }

  // ---------- Bewegen en aanvallen
  volgende(wacht = 0) {
    if (this.over) return;
    if (wacht) { this.later(wacht, () => this.volgende()); return; }
    const reeks = [
      ['stamp', 'bijt', 'spuug', 'staart'],
      ['storm', 'spuug', 'bijt', 'stamp', 'staart'],
      ['storm', 'kolenvuur', 'stamp', 'water', 'bijt', 'kolenvuur', 'storm', 'water'],
    ][this.fase];
    const aanval = reeks[this.stap % reeks.length];
    this.stap += 1;
    this[aanval]();
  }

  // Na een aanval: hijgen met de kop omlaag. Dan is hij te raken.
  hijg(ms) {
    ms *= HIJG;
    this.raakbaar = true; this.gevaar = false; this.staartVlak = null; this.bijtVlak = null;
    this.openTreffers = 0;
    this.kijkNaarHeld();
    this.speel('hijg');
    this.s.tweens.add({ targets: this.d, angle: this.d.flipX ? -HELLING : HELLING, duration: 250, ease: 'Sine.out' });
    if (Math.random() < 0.5) this.praat(this.d, Phaser.Utils.Array.GetRandom(KRETEN.hijg), 900);
    this.later(ms / this.k, () => this.herstel());
  }

  herstel(wacht = 500) {
    this.raakbaar = false; this.gevaar = true;
    this.speel('stil');
    this.s.tweens.add({ targets: this.d, angle: 0, duration: 200 });
    this.kijkNaarHeld();
    this.volgende(wacht / this.k);
  }

  // Stoomwolkje uit zijn neus (hijgen).
  puf() {
    const b = this.punt([120, 30]);
    const w = this.s.add.circle(b.x, b.y, 2, 0xd8d0c8, 0.8).setDepth(9);
    this.s.tweens.add({ targets: w, y: b.y - 14, x: b.x + (this.d.flipX ? -6 : 6), scale: 3, alpha: 0, duration: 700, onComplete: () => w.destroy() });
  }

  // Een paar stappen naar de held toe (niet te dichtbij).
  stap_naar(daarna, afstand = 90) {
    const doel = Phaser.Math.Clamp(this.held.x + (this.held.x < this.d.x ? afstand : -afstand), this.links + 70, this.rechts - 70);
    if (Math.abs(doel - this.d.x) < 20) { daarna(); return; }
    this.d.setFlipX(doel < this.d.x);
    this.speel('lopen');
    this.gevaar = true;
    this.s.tweens.add({ targets: this.d, x: doel, duration: Math.abs(doel - this.d.x) / (70 * this.k) * 1000, ease: 'Linear',
      onComplete: () => { if (!this.over) { this.speel('stil'); daarna(); } } });
  }

  // STAMPEN: schokgolf naar links en rechts, en kolenbrokken uit de lucht.
  stamp() {
    this.stap_naar(() => {
      this.gevaar = true;
      this.kijkNaarHeld();
      this.speel('stampen');
      this.d.anims.timeScale = this.k;
      this.later(340 / this.k, () => {
        this.s.cameras.main.shake(250, 0.01);
        this.stof(this.d.x, 14);
        [-1, 1].forEach((r) => this.golf(this.d.x + r * 40, r));
        const n = 1 + this.fase * 2;
        for (let i = 0; i < n; i++) this.later(250 + i * 260, () => this.kool(i === 0 ? this.held.x : null));
      });
      this.later(900 / this.k, () => this.hijg(1700));
    });
  }

  golf(x, r) {
    const beeld = this.s.add.graphics().setDepth(9);
    beeld.fillStyle(0x2a2420, 1).fillTriangle(-6, 0, 0, -12, 6, 0);
    beeld.fillStyle(0x8a7a60, 1).fillTriangle(-3, 0, 0, -7, 3, 0);
    this.golven.push({ x, r, beeld, vlak: new Rect(x - 6, this.vloer - 12, 12, 12) });
  }

  // Een kolenbrok valt naar beneden; eerst een schaduw op de vloer (waarschuwing).
  kool(x) {
    const s = this.s;
    x = x == null ? this.links + 20 + Math.random() * (this.rechts - this.links - 40) : Phaser.Math.Clamp(x, this.links + 20, this.rechts - 20);
    const schaduw = s.add.ellipse(x, this.vloer - 1, 6, 3, 0x000000, 0.4).setDepth(4);
    s.tweens.add({ targets: schaduw, scaleX: 2.6, scaleY: 1.6, duration: 650 });
    const beeld = s.add.polygon(x, s.cameras.main.worldView.y - 10, [0, 4, 4, 0, 10, 1, 12, 6, 8, 11, 2, 10], 0x1e1a1c).setStrokeStyle(1, 0x5a5050).setDepth(9);
    const k = { beeld, schaduw, vy: 0, valt: false, vlak: new Rect(x - 6, -100, 12, 12) };
    this.kolen.push(k);
    this.later(650, () => { k.valt = true; });
  }

  stof(x, n) { this.spetter(x - 20, this.vloer - 3, n / 2, 0x8a7a60); this.spetter(x + 20, this.vloer - 3, n / 2, 0x8a7a60); }

  // OLIE SPUWEN: drie klodders in een boog naar de held.
  spuug() {
    this.kijkNaarHeld();
    this.gevaar = true;
    this.praat(this.d, Phaser.Utils.Array.GetRandom(KRETEN.spuug), 1100);
    const n = 2 + this.fase;
    // Elke klodder: kop naar achter, dan eruit (beeld 3 van de spuw-animatie).
    for (let i = 0; i < n; i++) {
      this.later((i * 420) / this.k, () => { this.kijkNaarHeld(); this.speel('spuwen'); this.d.anims.timeScale = 1.4 * this.k; });
      this.later((i * 420 + 180) / this.k, () => { const b = this.punt(BEK); this.klodder(b.x, b.y, this.held.x + (i - 1) * 26, 0.8); });
    }
    this.later((n * 420 + 300) / this.k, () => this.hijg(1700));
  }

  klodder(x, y, doelX, tijd = 0.9, vuur = false) {
    const s = this.s;
    const g = s.physics.world.gravity.y;
    const dy = (this.vloer - 6) - y;
    const p = new Projectiel(s, x, y, {
      b: 8, h: 8, kleur: vuur ? 0xff7a1a : 0x16130f, zwaartekracht: true, leeftijd: 4000,
      vx: (doelX - x) / tijd, vy: dy / tijd - 0.5 * g * tijd,
      terugslaan: (pr) => {
        pr.body.setAllowGravity(false);
        const kop = this.vlak(KOP);
        const doel = new Phaser.Math.Vector2(kop.centerX - pr.x, kop.centerY - pr.y).setLength(330);
        pr.body.setVelocity(doel.x, doel.y);
        pr.setFillStyle(0xf2b33d);
      },
      bijwerken: (pr) => {
        if (pr.teruggeslagen) {
          const kop = this.vlak(KOP);
          if (kop && Phaser.Geom.Rectangle.Contains(kop, pr.x, pr.y)) {
            pr.weg();
            // Teruggeslagen olie in zijn bek: altijd een klap, ook als hij niet hijgt.
            const was = this.raakbaar; this.raakbaar = true; this.d.onkw = 0;
            this.treffer();
            if (!this.over && this.raakbaar) this.raakbaar = was;
          }
          return;
        }
        if (pr.y >= this.vloer - 5 && pr.body.velocity.y > 0) { if (vuur) this.vuurtje(pr.x); else this.glad(pr.x); pr.weg(); }
      },
    });
    p.setStrokeStyle(1, vuur ? 0xffe066 : 0x5a4fcf);
    return p;
  }

  // Een vuurtje waar een gloeiende kool landt: even niet op gaan staan.
  vuurtje(x) {
    const s = this.s;
    const beeld = s.add.graphics().setDepth(9);
    const teken = () => {
      beeld.clear();
      const h = 8 + Math.random() * 4;
      beeld.fillStyle(0xd64045, 1).fillTriangle(-6, 0, 0, -h, 6, 0);
      beeld.fillStyle(0xf2b33d, 1).fillTriangle(-3, 0, 0, -h * 0.6, 3, 0);
    };
    teken();
    beeld.setPosition(x, this.vloer);
    const flak = s.time.addEvent({ delay: 90, loop: true, callback: teken });
    beeld.once('destroy', () => flak.remove());
    this.vuurtjes.push({ beeld, t: 1400, vlak: new Rect(x - 5, this.vloer - 9, 10, 9) });
  }

  // Brullen met vuur uit zijn bek (beeld 4 tot 6 van de brul-animatie).
  brul() {
    this.speel('brul');
    this.s.time.delayedCall(330, () => { if (!this.over) this.s.cameras.main.shake(400, 0.006); });
  }

  // BIJTEN: dichtbij komen en met de kaken uitvallen.
  bijt() {
    this.stap_naar(() => {
      const s = this.s;
      this.kijkNaarHeld();
      this.gevaar = true;
      this.speel('bijten');
      this.d.anims.timeScale = this.k;
      const r = this.d.flipX ? -1 : 1;
      this.later(200 / this.k, () => s.tweens.add({ targets: this.d, x: Phaser.Math.Clamp(this.d.x + r * 28, this.links + 60, this.rechts - 60), duration: 140 / this.k, ease: 'Quad.out' }));
      this.later(300 / this.k, () => { this.bijtVlak = this.vlak(BIJT); s.cameras.main.shake(90, 0.004); });
      this.later(460 / this.k, () => { this.bijtVlak = null; });
      this.later(800 / this.k, () => this.hijg(1500));
    }, 70);
  }

  // VUUR (fase 3): brullen, en gloeiende kolen vliegen in een boog naar je toe.
  kolenvuur() {
    this.kijkNaarHeld();
    this.gevaar = true;
    this.brul();
    this.praat(this.d, 'Kolen erop!', 900);
    for (let i = 0; i < 3; i++) {
      this.later((340 + i * 90) / this.k, () => { const b = this.punt(BEK); this.klodder(b.x, b.y, this.held.x + (i - 1) * 40, 0.7, true); });
    }
    this.later(1300 / this.k, () => this.hijg(1700));
  }

  // STAARTZWAAI: hij draait zich om en zwiept zijn staart laag over de vloer. Springen!
  staart() {
    this.stap_naar(() => {
      const s = this.s;
      this.kijkNaarHeld();
      const kant = this.d.flipX ? -1 : 1;   // de kant waar zijn kop wijst; de staart zwaait naar die kant rond
      this.gevaar = true;
      // Inhalen: even naar achteren leunen.
      s.tweens.add({ targets: this.d, angle: -6 * kant, duration: 300 / this.k, yoyo: true });
      this.later(350 / this.k, () => {
        this.d.setFlipX(!this.d.flipX);   // omdraaien: de staart zwaait naar je toe
        const breed = 170;
        const x0 = kant > 0 ? this.d.x : this.d.x - breed;
        this.staartVlak = new Rect(x0, this.vloer - 16, breed, 16);
        // Een veeg van stof en olie langs de vloer.
        const veeg = s.add.graphics().setDepth(9);
        veeg.fillStyle(0x2a2420, 0.8).fillEllipse(0, 0, breed, 10);
        veeg.fillStyle(0x8a7a60, 0.8).fillEllipse(0, -2, breed * 0.8, 4);
        veeg.setPosition(x0 + breed / 2, this.vloer - 6).setScale(0.1, 1);
        s.tweens.add({ targets: veeg, scaleX: 1, duration: 160 });
        s.tweens.add({ targets: veeg, alpha: 0, delay: 260, duration: 250, onComplete: () => veeg.destroy() });
        s.cameras.main.shake(120, 0.005);
        s.tweens.add({ targets: this, staartKnik: 0.9, duration: 120, yoyo: true, hold: 200 });
        this.later(380, () => { this.staartVlak = null; this.d.setFlipX(!this.d.flipX); });
      });
      this.later(1000 / this.k, () => this.hijg(1600));
    });
  }

  // STORMEN (fase 2 en 3): naar de overkant rennen en tegen het hek knallen. Daarna lang versuft.
  storm() {
    const s = this.s;
    this.kijkNaarHeld();
    this.gevaar = true;
    const naarRechts = this.held.x > this.d.x;
    const doel = naarRechts ? this.rechts - 46 : this.links + 46;
    this.praat(this.d, Phaser.Utils.Array.GetRandom(KRETEN.storm), 900);
    // Aanloop: krabben met de poot.
    this.speel('stil');
    s.tweens.add({ targets: this.d, x: this.d.x + (naarRechts ? -8 : 8), duration: 500 / this.k, ease: 'Sine.out' });
    this.later(550 / this.k, () => {
      this.speel('lopen');
      this.d.anims.timeScale = 2;
      s.tweens.add({ targets: this.d, x: doel, duration: Math.abs(doel - this.d.x) / (260 * this.k) * 1000, ease: 'Quad.in',
        onComplete: () => {
          if (this.over) return;
          this.d.anims.timeScale = 1;
          s.cameras.main.shake(350, 0.014);
          this.stof(this.d.x + (naarRechts ? 40 : -40), 16);
          for (let i = 0; i < 1 + this.fase; i++) this.later(200 + i * 220, () => this.kool());
          s.tweens.add({ targets: this.d, x: this.d.x + (naarRechts ? -14 : 14), duration: 250, ease: 'Quad.out' });
          this.sterren(this.d.x, this.d.y - 120);
          this.hijg(2600);
        } });
    });
  }

  // Q 3-12: geen regenton meer op het dak. Fase 3: een schakelkastje bij de zonnepanelen. Sla de hendel om,
  // dan zetten de bewoners de panelen vol open: een felle zonneflits, de olie droogt op en hij valt verblind om.
  maakTank() {
    const s = this.s; const x = this.links + 40;
    this.tank = { x };
    this.kastje = s.add.rectangle(x + 22, this.vloer, 12, 16, 0x8a9199).setOrigin(0.5, 1).setStrokeStyle(1, 0x1a1423).setDepth(-0.5);
    this.kastLampje = s.add.rectangle(x + 22, this.vloer - 11, 6, 3, 0xf2d23d).setStrokeStyle(1, 0x1a1423).setDepth(-0.45);
    this.hendel = s.add.rectangle(x + 22, this.vloer - 16, 3, 12, 0xd64045).setOrigin(0.5, 1).setStrokeStyle(1, 0x1a1423).setDepth(-0.4);
    this.hendelVlak = new Rect(x + 10, this.vloer - 40, 24, 40);
  }

  water() {
    this.tip('De schakelaar! Zet de zonnepanelen vol open!', 0);
    this.hendelKlaar = true;
    // Ondertussen blijft hij aanvallen; daarna nog een keer de kans.
    this.stamp();
  }

  waterAan() {
    const s = this.s;
    this.hendelKlaar = false;
    this.hendel.setFillStyle(0x4e8a43).setAngle(60);
    this.token += 1;
    this.staartVlak = null;
    s.tweens.killTweensOf(this.d);
    this.d.setAngle(0);
    // Zonneflits: de panelen lichten op en het hele dak wordt even fel wit-geel.
    const flits = s.add.rectangle(0, 0, 400, 224, 0xfff4b0, 0.8).setOrigin(0).setScrollFactor(0).setDepth(44);
    s.tweens.add({ targets: flits, alpha: 0, duration: 900, ease: 'Quad.out', onComplete: () => flits.destroy() });
    for (let i = 0; i < 10; i++) {
      const st = s.add.star(this.links + 30 + Math.random() * (this.rechts - this.links - 60), this.vloer - 20 - Math.random() * 40, 4, 1, 4, 0xffffff).setDepth(10);
      s.tweens.add({ targets: st, scale: 2.5, alpha: 0, angle: 90, duration: 600, delay: i * 40, onComplete: () => st.destroy() });
    }
    this.vlekjes.forEach((v) => { this.s.asfalt = this.s.asfalt.filter((a) => a !== v.a); v.beeld.destroy(); });
    this.vlekjes = [];
    this.later(600, () => {
      // Verblind door de zon wankelt hij en klapt op zijn kop.
      this.praat(this.d, 'AAH! Mijn ogen! Zonlicht!', 1200);
      s.tweens.add({ targets: this.d, x: this.d.x + (this.d.flipX ? 30 : -30), angle: this.d.flipX ? -10 : 10, duration: 400, yoyo: true });
      s.cameras.main.shake(300, 0.01);
      this.tip('Nu! Hij ligt op zijn snufferd!', 1);
      this.sterren(this.d.x, this.d.y - 110);
      this.later(850, () => { this.hijg(3600); this.hendel.setFillStyle(0xd64045).setAngle(0); });
    });
  }

  sterren(x, y) {
    for (let i = 0; i < 4; i++) {
      const st = this.s.add.star(x, y, 5, 2, 4, 0xffe066).setDepth(10);
      this.s.tweens.addCounter({ from: 0, to: 1, duration: 2000, onUpdate: (t) => {
        const h = t.getValue() * Math.PI * 4 + i * Math.PI / 2;
        st.setPosition(x + Math.cos(h) * 22, y + Math.sin(h) * 6);
      }, onComplete: () => st.destroy() });
    }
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
    const b = this.d;
    if (b && b.setTintFill) { b.setTintFill(0xffffff); this.s.time.delayedCall(90, () => { if (!b.active || this.over) return; b.clearTint(); if (this.fase === 2) b.setTint(0xffb08a); }); }
    if (this.treffers >= PER_FASE) { if (this.fase >= 2) this.verslagen(); else this.volgendeFase(); }
  }

  volgendeFase() {
    const s = this.s;
    this.token += 1;
    this.fase += 1;
    this.treffers = 0;
    this.stap = 0;
    this.openTreffers = 0;
    this.raakbaar = false; this.gevaar = false; this.staartVlak = null; this.bijtVlak = null; this.hendelKlaar = false;
    [...s.projectielen].forEach((p) => p.weg());
    s.tweens.killTweensOf(this.d);
    this.d.setAngle(0);
    this.tekenBalk();
    this.kijkNaarHeld();
    this.brul();
    s.cameras.main.shake(500, 0.012);
    this.praat(this.d, this.fase === 1 ? KRETEN.fase2 : KRETEN.fase3, 2400);
    if (this.fase === 2) this.d.setTint(0xffb08a);   // woest: gloeiende kolen
    this.later(900, () => this.speel('stil'));
    this.later(2200, () => this.volgende());
  }

  verslagen() {
    const s = this.s;
    this.over = true;
    this.token += 1;
    this.raakbaar = false; this.gevaar = false; this.staartVlak = null; this.bijtVlak = null; this.hendelKlaar = false;
    [...s.projectielen].forEach((p) => p.weg());
    this.vuurtjes.forEach((v) => v.beeld.destroy()); this.vuurtjes = [];
    this.golven.forEach((g) => g.beeld.destroy()); this.golven = [];
    this.kolen.forEach((k) => { k.beeld.destroy(); k.schaduw.destroy(); }); this.kolen = [];
    s.tweens.killTweensOf(this.d);
    this.d.setAngle(0).clearTint();
    this.tekenBalk();
    s.cameras.main.shake(600, 0.014);
    this.praat(this.d, KRETEN.verslagen, 2600);
    this.later = (ms, fn) => s.time.delayedCall(ms, fn);   // na afloop telt alles door
    s.time.delayedCall(400, () => { this.speel('verslagen'); });
    s.time.delayedCall(1800, () => { this.stof(this.d.x, 20); s.cameras.main.shake(200, 0.008); });
    s.time.delayedCall(1700, () => { if (this.balk) { this.balk.destroy(); this.balkNaam.destroy(); } });
    // De bewoners scheppen de kolen weg en planten een boompje.
    s.time.delayedCall(3000, () => {
      this.tip('Terug de grond in, waar hij hoort!', 0);
      s.tweens.add({ targets: this.d, alpha: 0, y: this.d.y + 20, duration: 1400, delay: 600 });
      const x = this.d.x;
      s.time.delayedCall(1800, () => {
        this.bewoners.forEach((b, i) => s.tweens.add({ targets: b, x: x + (i - 1) * 16, duration: 900 }));
        s.time.delayedCall(1000, () => {
          const stam = s.add.rectangle(x, this.vloer - 1, 3, 1, 0x6b4a2e).setOrigin(0.5, 1).setDepth(4);
          const kruin = s.add.circle(x, this.vloer - 14, 1, 0x4e8a43).setDepth(4);
          s.tweens.add({ targets: stam, scaleY: 14, duration: 700 });
          s.tweens.add({ targets: kruin, scale: 8, duration: 800, ease: 'Back.out' });
          s.time.delayedCall(1300, () => this.bedankt());
        });
      });
    });
  }
}
