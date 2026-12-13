// Kaart van Amsterdam als spelwereld: de echte stadsdelen als opgetilde blokken, met per stadsdeel
// een herkenningspunt. Kies waar je heen gaat: het blok komt omhoog, rechts staat wat je daar doet.
// Je begint altijd in Nieuw-West; een volgende plek gaat pas open als je de vorige gehaald hebt
// (met ?alles in de link staat alles open, om te testen).
// Bij instappen zoomt de kaart in op de plek en begint het level meteen (geen metrofilmpje).
import { BREEDTE, HOOGTE } from '../config.js';
import { LEVELS } from '../levels/alle.js';
import { FIGUREN, huidigeFiguur } from '../systems/Figuren.js';
import { PLEKKEN, gehaald, naarKaart, extraHarten } from '../kaart/plekken.js';
import { inVoid, heeftHoop, maakZwartWit } from '../systems/Hoop.js';
import { luisterNaarToetsen } from '../kaart/toetsen.js';
import { kamer } from '../samen/Kamer.js';
import { openSamen, toonSamenUitleg } from '../samen/SamenMenu.js';
import { maakPauzeknop } from '../ui/Pauzeknop.js';
import { maakVolschermKnop } from '../ui/Volschermknop.js';
import { maakBekerknop } from './RanglijstScene.js';
import { geluid } from '../geluid/Geluid.js';
import { wereldRecord } from '../systems/Score.js';
import { muziekVoorScherm } from '../geluid/Muziekregie.js';
import { gaNaar } from '../systems/Wissel.js';
import { westOpen, openLobby } from '../kaart/ArenaKeuze.js';
import { maakCodexKnop } from './CodexScene.js';
import { isCheatNaam } from '../systems/Naam.js';
import { maakVolgendeArt, maakWijzer, speelOntgrendeling } from '../kaart/Volgende.js';

const TEKST = { fontFamily: 'monospace', fontSize: '8px', color: '#ffffff' };
const KLEUR = { F: '#3fa39b', E: '#e8a87c', B: '#9a96a3', A: '#d64045', N: '#8bbd5a', K: '#7fb4d9', M: '#8a5ab5', T: '#f2b33d' };
// West (Q 2-12): geen verhaal-plek maar de online ladder met de vijf arena's (src/arena, kaart/ArenaKeuze.js).
const WEST = {
  id: 'west', stadsdeel: 'E', naam: 'West', plek: "Arena's van West", sector: 'Online vechten',
  punt: [4.851, 52.379], route: [], arena: true,
};
const KAART_X = 300;   // rechts daarvan staat het kaartje met uitleg
const OP = 3;          // zo ver komt het gekozen stadsdeel omhoog

export class KaartScene extends Phaser.Scene {
  constructor() { super('kaart'); }

  init(data) {
    this.vorige = data && data.vorige; this.nieuwHart = !!(data && data.nieuwHart);
    // Net voor het eerst een wereld gehaald (LevelScene): dan het filmpje dat de volgende plek opengaat.
    // Testen: ?kaart&net=nieuwwest (doet alsof je Nieuw-West net gehaald hebt).
    const net = new URLSearchParams(location.search).get('net');
    this.eersteKeer = !!(data && data.eersteKeer);
    if (net && !this.netGetest) { this.netGetest = true; this.vorige = net; this.eersteKeer = true; }
  }

  create() {
    muziekVoorScherm('titel');   // spoor Geluid
    // De scène wordt hergebruikt: een lobby of samen-schermpje van de vorige keer is weg (anders blijft het
    // kaartje rechts leeg, Q 2-12).
    this.arenaPaneel = null; this.samenOpen = false; this.keuze = undefined;
    this.cameras.main.fadeIn(350, 0, 0, 0);
    const data = this.cache.json.get('kaart_stadsdelen');
    this.naarKaart = (p) => naarKaart(data.projectie, p);
    const klaar = gehaald();
    const alles = new URLSearchParams(location.search).has('alles');

    this.add.image(0, 0, 'kaart_kaart_basis').setOrigin(0);
    this.maakWater();

    // Welke plekken zijn open? Nieuw-West altijd; daarna steeds de volgende als de vorige gehaald is.
    // Na de void (Q 1-12, systems/Hoop.js): de wereld is zwart-wit en alleen Westpoort is open.
    const void_ = inVoid();
    if (void_) maakZwartWit(this, 0);
    this.knoppen = PLEKKEN.map((p, i) => {
      const bestaat = !!LEVELS[p.level];
      let beurt = i === 0 || klaar.includes(PLEKKEN[i - 1].level);
      if (p.geheim) beurt = void_ || heeftHoop() || klaar.includes(p.level);   // Westpoort: pas na de void
      const open = bestaat && (void_ ? p.geheim : (beurt || alles));
      const vorigeNaam = p.geheim ? 'Zuid' : i > 0 ? PLEKKEN[i - 1].naam : null;
      const dichtTekst = void_ && !p.geheim ? 'Alles is grijs.' : null;
      return { p, bestaat, open, gedaan: klaar.includes(p.level) || (p.geheim && heeftHoop()), vorigeNaam, dichtTekst };
    });
    // West (Q 2-12): gewoon een stadsdeel om te kiezen, na het uitspelen. Daar is de online ladder (de arena's).
    this.knoppen.push({ p: WEST, bestaat: true, open: !void_ && westOpen(klaar, alles), gedaan: false, vorigeNaam: 'Zuid',
      dichtTekst: void_ ? 'Alles is grijs.' : null });
    // Welke plek is nu aan de beurt? Die krijgt de wijzer (lichtbundel, handje). En als je de wereld
    // ervoor net voor het eerst gehaald hebt, gaat hij open in een filmpje.
    this.beurtIndex = this.knoppen.findIndex((k) => k.open && !k.gedaan && !k.p.arena && k.bestaat);
    const vorigeIndex = this.knoppen.findIndex((k) => k.p.level === this.vorige);
    const nieuw = this.knoppen[this.beurtIndex];
    this.intro = !!(this.eersteKeer && nieuw && vorigeIndex >= 0 && this.beurtIndex === vorigeIndex + 1
      && this.knoppen[vorigeIndex].gedaan && nieuw.p.route.length && !alles);
    this.eersteKeer = false;
    const perDeel = Object.fromEntries(this.knoppen.map((k) => [k.p.stadsdeel, k]));

    // De stadsdelen, van noord naar zuid (zodat de zijkanten goed over elkaar vallen).
    this.delen = {};
    // Alle stadsdelen dezelfde 3D (Q 2-12): van zuid naar noord tekenen, zodat elk blok zijn zijkant laat zien
    // (ook West, Westpoort en Centrum, die anders helemaal tussen de buren wegvallen).
    const volgorde = [...data.volgorde].reverse();
    volgorde.forEach((c, i) => {
      const k = perDeel[c];
      const blok = this.add.image(0, 0, `stadsdeel_${c}`).setOrigin(0).setDepth(10 + i);
      const rand = this.add.image(0, 0, `stadsdeel_${c}_rand`).setOrigin(0).setDepth(10 + i).setVisible(false);
      const [ix, iy] = data.stadsdelen[c].icoon;
      const icoon = this.add.image(ix - 12, iy - 20, `icoon_${c}`).setOrigin(0).setDepth(40);
      if (!k) { blok.setTint(0xb8b8b8); icoon.setTint(0xb8b8b8); }                      // geen level: stiller
      else if (!k.open || (this.intro && k === nieuw)) this.grijs([blok, icoon]);        // nog dicht: grijs
      if (k) {
        blok.setInteractive({ pixelPerfect: true }).on('pointerdown', () => this.tik(this.knoppen.indexOf(k)));
        // Geen stuiterende tekeningetjes meer (Q 2-12): het pijltje en de opgetilde rand laten zien wat je kiest.
      }
      this.delen[c] = { blok, rand, icoon, diepte: 10 + i };
    });

    // Routes als stippelpad (metro) of golfjes (pont), alleen naar plekken die open zijn.
    const pad = this.add.graphics().setDepth(42);
    this.knoppen.forEach(({ p, open }, i) => {
      if (i === 0 || !open || !p.route.length || (this.intro && i === this.beurtIndex)) return;
      const pt = p.route.map((q) => this.naarKaart(q));
      let tel = 0;
      for (let s = 1; s < pt.length; s++) {
        const a = pt[s - 1]; const b = pt[s];
        const n = Math.max(1, Math.round(Phaser.Math.Distance.Between(a.x, a.y, b.x, b.y)));
        for (let k = 0; k < n; k++, tel++) {
          if (tel % 5) continue;
          const x = Math.round(a.x + (b.x - a.x) * k / n); const y = Math.round(a.y + (b.y - a.y) * k / n);
          pad.fillStyle(0x1a1423).fillRect(x - 1, y - 1, 3, 3);
          pad.fillStyle(p.pontVanaf !== undefined && s > p.pontVanaf ? 0x7fb4d9 : 0xffffff).fillRect(x, y, 1, 1);
        }
      }
    });

    // Spelden op de plekken.
    this.knoppen.forEach((k, i) => {
      const { x, y } = this.naarKaart(k.p.punt);
      Object.assign(k, { x, y });
      const speld = this.add.container(x, y).setDepth(50);
      const dicht = !k.open || (this.intro && i === this.beurtIndex);   // in het filmpje gaat hij pas open
      k.bol = this.add.circle(0, 0, 4, k.gedaan ? 0xcde07a : !dicht ? 0xf2b33d : 0x6e6a7c).setStrokeStyle(2, 0x1a1423);
      k.glim = this.add.circle(-1, -1, 1, 0xffffff, !dicht ? 0.9 : 0.3);
      speld.add([k.bol, k.glim]);
      k.speld = speld;
      if (k.gedaan) { k.vinkje = this.add.image(5, -5, 'kaart_vinkje'); speld.add(k.vinkje); }
      else if (dicht) { k.slot = this.add.image(0, 0, 'kaart_slot'); speld.add(k.slot); }
      this.add.zone(x, y, 28, 28).setInteractive().setDepth(51).on('pointerdown', () => this.tik(i));
    });

    this.maakNamen(data);
    // West nog dicht: grijs met een slotje op de speld, net als de rest (Q 2-12: geen DLC-bordje meer).
    this.maakWolken();

    // Pijltje boven de gekozen plek.
    this.pijl = this.add.triangle(0, 0, 0, 0, 10, 0, 5, 7, 0xffffff).setStrokeStyle(1, 0x1a1423).setDepth(60);
    this.tweens.add({ targets: this.pijl, displayOriginY: -3, duration: 350, yoyo: true, repeat: -1 });

    this.maakKaartje();
    maakVolgendeArt(this);
    maakPauzeknop(this, 'kaart');
    const beker = maakBekerknop(this, BREEDTE - 32, 11);   // ranglijst (Q 1-12)
    const vol = maakVolschermKnop(this, BREEDTE - (beker ? 52 : 32), 11, true);   // volledig scherm (Q 2-12)
    // Vijandencodex (Q 3-12): links naast de andere knopjes; ook met de toets C (scenes/CodexScene.js).
    // Q 3-12: alleen te zien als je naam de cheatcode unlockall is (systems/Naam.js).
    if (isCheatNaam()) maakCodexKnop(this, BREEDTE - 32 - (beker ? 20 : 0) - (vol ? 20 : 0), 11);

    const n = this.knoppen.length;
    luisterNaarToetsen(this, {
      doorgaan: () => this.instappen(),
      volgende: () => this.kies((this.keuze + 1) % n),
      vorige: () => this.kies((this.keuze + n - 1) % n),
    });
    this.onderweg = false;

    // Begin bij de plek die nu aan de beurt is (of waar je net vandaan komt).
    let start = this.knoppen.findIndex((k) => k.open && !k.gedaan);
    if (this.vorige && (start < 0 || !this.nieuwHart)) start = this.knoppen.findIndex((k) => k.p.level === this.vorige);
    if (this.intro) {
      this.pijl.setVisible(false);
      this.kies(vorigeIndex, true, true);
      this.speelIntro(this.knoppen[vorigeIndex], nieuw);
      return;
    }
    this.kies(Math.max(0, start), true);
    this.zetWijzer();
    if (this.nieuwHart) this.toonNieuwHart();
  }

  // Het filmpje: de volgende plek gaat open (kaart/Volgende.js). Daarna staat de keuze op die plek.
  speelIntro(van, naar) {
    const d = this.delen[naar.p.stadsdeel];
    speelOntgrendeling(this, {
      van, naar, blok: d.blok,
      routePunten: naar.p.route.map((q) => this.naarKaart(q)),
      kleurBlok: () => {
        d.blok.clearTint(); d.icoon.clearTint();
        naar.bol.setFillStyle(0xf2b33d); naar.glim.setAlpha(0.9);
        if (naar.slot) naar.slot.setVisible(false);
      },
      klaar: () => {
        this.intro = false;
        // Het stippelpad blijft staan (zoals bij elke open plek).
        this.tekenRoute(naar.p);
        this.pijl.setVisible(true);
        this.kies(this.beurtIndex);
        this.zetWijzer();
        if (this.samenNaIntro) this.toonSamenVraag();
      },
    });
  }

  tekenRoute(p) {
    const pad = this.add.graphics().setDepth(42);
    const pt = p.route.map((q) => this.naarKaart(q));
    let tel = 0;
    for (let s = 1; s < pt.length; s++) {
      const a = pt[s - 1]; const b = pt[s];
      const n = Math.max(1, Math.round(Phaser.Math.Distance.Between(a.x, a.y, b.x, b.y)));
      for (let k = 0; k < n; k++, tel++) {
        if (tel % 5) continue;
        const x = Math.round(a.x + (b.x - a.x) * k / n); const y = Math.round(a.y + (b.y - a.y) * k / n);
        pad.fillStyle(0x1a1423).fillRect(x - 1, y - 1, 3, 3);
        pad.fillStyle(p.pontVanaf !== undefined && s > p.pontVanaf ? 0x7fb4d9 : 0xffffff).fillRect(x, y, 1, 1);
      }
    }
  }

  // De wijzer op de plek die aan de beurt is (Q 13-12): lichtbundel, ringen, bordje VOLGENDE en een tikkend handje.
  zetWijzer() {
    if (this.wijzer) { this.wijzer.weg(); this.wijzer = null; }
    const k = this.knoppen[this.beurtIndex];
    if (!k) return;
    this.wijzer = maakWijzer(this, k.x, k.y);
    this.events.once('shutdown', () => { if (this.wijzer) { this.wijzer.weg(); this.wijzer = null; } });
    this.werkKnopBij();
  }

  // Staat de keuze op de plek die aan de beurt is? Dan pulseert INSTAPPEN.
  werkKnopBij() {
    if (!this.knop) return;
    this.tweens.killTweensOf(this.knop);
    this.knop.setScale(1);
    if (this.knopGlans) { this.knopGlans.remove(); this.knopGlans = null; }
    if (this.intro || this.keuze !== this.beurtIndex || !this.knoppen[this.keuze].open) return;
    this.tweens.add({ targets: this.knop, scale: 1.1, duration: 380, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    let aan = false;
    this.knopGlans = this.time.addEvent({ delay: 380, loop: true, callback: () => {
      aan = !aan; this.knop.setBackgroundColor(aan ? '#ffe14a' : '#f2b33d');
    } });
  }

  // Net een wereld gehaald: er komt blijvend een hartje bij.
  toonNieuwHart() {
    const totaal = FIGUREN[huidigeFiguur(this)].levens + extraHarten();   // elke figuur eigen hartjes (Q 1-12)
    const vak = this.add.container(KAART_X / 2, HOOGTE / 2).setDepth(80).setScale(0);
    vak.add(this.add.rectangle(0, 0, 200, 52, 0x1a1423, 0.95).setStrokeStyle(2, 0xff5d8f));
    vak.add(this.add.image(-78, 0, 'liefde').setScale(3));
    vak.add(this.add.text(-62, -14, 'EXTRA HARTJE!', { ...TEKST, fontSize: '11px', fontStyle: 'bold', color: '#ff5d8f' }));
    vak.add(this.add.text(-62, 4, `Je hebt nu ${totaal} hartjes.`, { ...TEKST, color: '#efeae0' }));
    geluid.effect('munt', { toon: 1.3 });
    this.tweens.add({ targets: vak, scale: 1, duration: 300, delay: 500, ease: 'Back.easeOut' });
    this.tweens.add({ targets: vak, alpha: 0, duration: 400, delay: 3200, onComplete: () => vak.destroy() });
  }

  grijs(beelden) {
    beelden.forEach((b) => {
      // Geen preFX (kleurfilter): dat tekent via een tussenbuffer en viel weg sinds de scherpe tekst (Scherp.js).
      b.setTint(0x8a8690);
    });
  }

  // Glinsteringen op het water die langzaam bewegen.
  maakWater() {
    const bron = this.textures.get('kaart_kaart_basis').getSourceImage();
    const doek = document.createElement('canvas'); doek.width = bron.width; doek.height = bron.height;
    const ctx = doek.getContext('2d'); ctx.drawImage(bron, 0, 0);
    const px = ctx.getImageData(0, 0, doek.width, doek.height).data;
    const isWater = (x, y) => { const i = (y * doek.width + x) * 4; return px[i + 2] > px[i] + 40 && px[i + 2] > 70; };
    for (let i = 0; i < 40; i++) {
      let x; let y; let tries = 0;
      do { x = Phaser.Math.Between(6, KAART_X - 8); y = Phaser.Math.Between(6, HOOGTE - 8); tries++; } while (!isWater(x, y) && tries < 40);
      if (tries >= 40) continue;
      const g = this.add.rectangle(x, y, 3, 1, 0xbfe0f0).setOrigin(0).setDepth(1).setAlpha(0);
      this.tweens.add({ targets: g, alpha: 0.8, x: x + 2, duration: 900, yoyo: true, repeat: -1, delay: Phaser.Math.Between(0, 2500), hold: 300 });
    }
  }

  // Wolken met een schaduw die over de kaart drijven.
  maakWolken() {
    if (!this.textures.exists('kaart_wolk_groot')) {
      const g = this.add.graphics();
      g.fillStyle(0xffffff).fillCircle(12, 11, 8).fillCircle(24, 8, 9).fillCircle(36, 11, 8).fillRect(8, 11, 32, 8);
      g.generateTexture('kaart_wolk_groot', 48, 20); g.destroy();
    }
    [[40, 30], [170, 150], [250, 60]].forEach(([x, y], i) => {
      const schaduw = this.add.image(x + 10, y + 16, 'kaart_wolk_groot').setTint(0x000000).setAlpha(0.18).setDepth(55);
      const wolk = this.add.image(x, y, 'kaart_wolk_groot').setAlpha(0.7).setDepth(56).setScale(i === 1 ? 0.8 : 1);
      schaduw.setScale(wolk.scale);
      const snel = 3 + i * 1.5;
      this.events.on('update', (t, dt) => {
        [wolk, schaduw].forEach((w) => { w.x += snel * dt / 1000; if (w.x > KAART_X + 30) w.x -= KAART_X + 80; });
      });
    });
  }

  // Namen van de stadsdelen (Q 1-12): als scherpe tekst, en zo geplaatst dat spelden en het pijltje
  // ze niet afdekken. Eerst onder het icoon; botst dat, dan een stukje opzij, omlaag of omhoog.
  maakNamen(data) {
    const stijl = { fontFamily: 'VT323', fontSize: '10px', color: '#ffffff', stroke: '#1a1423', strokeThickness: 3 };
    // Waar de spelden zitten, met ruimte voor het vinkje (rechtsboven) en het pijltje erboven.
    const bezet = this.knoppen.map(({ x, y }) => new Phaser.Geom.Rectangle(x - 7, y - 19, 18, 26));
    bezet.push(new Phaser.Geom.Rectangle(0, 0, 48, 16));   // het knopje 'wie is er online' linksboven (HalMenu.js)
    const geplaatst = [];
    Object.entries(data.stadsdelen).forEach(([c, d]) => {
      const [ix, iy] = d.icoon;
      const t = this.add.text(0, 0, d.naam.toUpperCase(), stijl).setOrigin(0.5, 0).setDepth(54);
      const w = t.width; const h = t.height - 4;
      const pogingen = [[0, 4], [0, 12], [-(w / 2 + 10), 4], [w / 2 + 10, 4], [0, -h - 18], [0, 20]];
      let gekozen = pogingen[0];
      for (const [dx, dy] of pogingen) {
        const vak = new Phaser.Geom.Rectangle(ix + dx - w / 2, iy + dy + 2, w, h);
        const raak = bezet.some((r) => Phaser.Geom.Intersects.RectangleToRectangle(r, vak))
          || geplaatst.some((r) => Phaser.Geom.Intersects.RectangleToRectangle(r, vak));
        if (!raak && vak.right < KAART_X - 4 && vak.x > 4) { gekozen = [dx, dy]; break; }
      }
      t.setPosition(Math.round(ix + gekozen[0]), Math.round(iy + gekozen[1]));
      geplaatst.push(new Phaser.Geom.Rectangle(t.x - w / 2, t.y + 2, w, h));
    });
  }

  // Het kaartje rechts: herkenningspunt, naam van het stadsdeel, de plek, de missie en de knop.
  maakKaartje() {
    const x = KAART_X; const b = BREEDTE - x - 2;
    const k = this.add.container(0, 0).setDepth(70);
    this.kaartje = k;
    k.add(this.add.rectangle(x, 0, b + 2, HOOGTE, 0x1a1423).setOrigin(0));
    k.add(this.add.rectangle(x + 2, 2, b - 2, HOOGTE - 4, 0x2e2639).setOrigin(0).setStrokeStyle(1, 0x6e6a7c));
    // Bovenin staan de knoppen (volledig scherm, ranglijst, pauze): de kop eronder, op één regel (Q 2-12).
    k.add(this.add.text(x + 1 + b / 2, 22, 'KIES JE BESTEMMING', { ...TEKST, fontSize: '6px', color: '#f2b33d' }).setOrigin(0.5));
    this.band = this.add.rectangle(x + 6, 32, b - 10, 16, 0xffffff).setOrigin(0).setStrokeStyle(1, 0x1a1423);
    this.naam = this.add.text(x + 1 + b / 2, 40, '', { ...TEKST, fontSize: '9px', fontStyle: 'bold', color: '#1a1423' }).setOrigin(0.5);
    this.plaatje = this.add.image(x + 1 + b / 2, 76, 'icoon_F').setScale(2);
    this.plek = this.add.text(x + 7, 98, '', { ...TEKST, fontSize: '7px', color: '#efeae0', wordWrap: { width: b - 12 }, lineSpacing: -3 });
    this.sector = this.add.text(x + 7, 126, '', { ...TEKST, fontSize: '7px', color: '#c8c4c8', wordWrap: { width: b - 12 }, lineSpacing: -3 });
    this.status = this.add.text(x + 1 + b / 2, 148, '', { ...TEKST, fontStyle: 'bold', align: 'center', wordWrap: { width: b - 10 } }).setOrigin(0.5);
    // Highscore van deze wereld (Q 1-12), uit het wereldrapport (Score.js).
    this.record = this.add.text(x + 1 + b / 2, 172, '', { ...TEKST, fontSize: '7px', color: '#ffe14a' }).setOrigin(0.5);
    this.knop = this.add.text(x + 1 + b / 2, 188, '', {
      ...TEKST, fontSize: '10px', fontStyle: 'bold', color: '#1a1423', backgroundColor: '#f2b33d', padding: { x: 7, y: 4 },
    }).setOrigin(0.5).setInteractive();
    this.knop.on('pointerdown', () => this.instappen());
    // Samen spelen (Q 1-12): per level, hier op het kaartje. Kamer maken of code invullen, en dan samen dit deel in.
    this.samenKnop = this.add.text(x + 1 + b / 2, 209, '', {
      ...TEKST, fontSize: '7px', fontStyle: 'bold', color: '#1a1423', backgroundColor: '#7fd4ff', padding: { x: 4, y: 2 },
    }).setOrigin(0.5).setInteractive();
    this.samenKnop.on('pointerdown', () => this.samen());
    this.input.keyboard.on('keydown-S', () => this.samen());
    const werkSamenBij = () => this.samenKnop.active && this.samenKnop.setText(kamer.aan ? `SAMEN: ${kamer.code}` : 'SAMEN SPELEN');
    werkSamenBij();
    const uitKamer = kamer.opWijziging(werkSamenBij);
    this.events.once('shutdown', uitKamer);
    k.add([this.band, this.naam, this.plaatje, this.plek, this.sector, this.status, this.record, this.knop, this.samenKnop]);
    // De eerste keer op de kaart (Q 3-12): kort zeggen dat je ook samen kunt spelen.
    if (!kamer.aan) this.time.delayedCall(600, () => this.toonSamenVraag());
  }

  toonSamenVraag() {
    if (this.intro) { this.samenNaIntro = true; return; }
    this.samenNaIntro = false;
    {
      if (kamer.aan || this.onderweg || this.samenOpen || this.arenaPaneel || !this.scene.isActive()
        || inVoid() || (this.knoppen[this.keuze] && this.knoppen[this.keuze].p.arena)) return;
      const terug = () => { this.samenOpen = false; this.input.keyboard.enabled = true; };
      if (toonSamenUitleg(() => { terug(); this.samen(); }, terug)) { this.samenOpen = true; this.input.keyboard.enabled = false; }
    }
  }

  // Samen spelen: nog geen kamer? Eerst kamer maken of code invullen, daarna samen dit deel in.
  samen() {
    const k = this.knoppen[this.keuze];
    if (this.onderweg || this.samenOpen || this.arenaPaneel) return;
    if (!k.open || k.p.arena) { this.instappen(); return; }   // dicht: zelfde schudje als bij instappen
    if (kamer.aan) { this.instappen(); return; }
    this.samenOpen = true;
    this.input.keyboard.enabled = false;
    openSamen({
      opKlaar: () => { this.samenOpen = false; this.input.keyboard.enabled = true; this.instappen(); },
      opTerug: () => { this.samenOpen = false; this.input.keyboard.enabled = true; },
    });
  }

  // Welke wereld de codex als eerste laat zien: die van de plek die je nu gekozen hebt.
  codexWereld() {
    const id = this.knoppen[this.keuze] && this.knoppen[this.keuze].p.id;
    return { nieuwwest: 0, oost: 1, zuidoost: 2, noord: 3, centraal: 4, zuid: 4, westpoort: 5 }[id] || 0;
  }

  tik(i) { if (this.intro) return; if (this.keuze === i) this.instappen(); else this.kies(i); }

  kies(i, stil, filmpje) {
    if (this.onderweg || this.arenaPaneel || (this.intro && !filmpje)) return;
    if (!stil) geluid.effect('munt', { toon: 1.4, volume: 0.5 });
    const oud = this.knoppen[this.keuze];
    if (oud) this.zak(oud.p.stadsdeel);
    this.keuze = i;
    const { p, open, gedaan, bestaat, vorigeNaam, dichtTekst, x, y } = this.knoppen[i];
    // Gekozen stadsdeel komt omhoog, met een witte rand.
    const d = this.delen[p.stadsdeel];
    [d.blok, d.rand].forEach((o) => o.setDepth(30));
    d.rand.setVisible(true).setAlpha(1);
    this.tweens.add({ targets: [d.blok, d.rand], y: -OP, duration: 140, ease: 'Back.easeOut' });
    this.tweens.add({ targets: d.rand, alpha: 0.4, duration: 450, yoyo: true, repeat: -1 });
    this.pijl.setPosition(x, y - 11);

    this.band.setFillStyle(Phaser.Display.Color.HexStringToColor(KLEUR[p.stadsdeel]).color);
    this.naam.setText(p.naam.toUpperCase());
    this.plaatje.setTexture(`icoon_${p.stadsdeel}`);
    this.plek.setText(p.plek);
    this.sector.setText(`Missie: ${p.sector}`);
    const st = gedaan ? ['GEHAALD!', '#cde07a'] : !bestaat ? ['KOMT NOG', '#9a96a3']
      : !open ? [dichtTekst || `Eerst ${vorigeNaam} halen`, '#e8a87c'] : ['', '#ffffff'];
    this.status.setText(st[0]).setColor(st[1]);
    // Alles onder elkaar, zodat lange regels (twee regels plek of missie) niets overlappen.
    this.sector.setY(this.plek.y + this.plek.height + 4);
    let onder = this.sector.y + this.sector.height + 4;
    if (st[0]) { this.status.setY(onder + this.status.height / 2); onder += this.status.height; }
    const record = p.arena ? 0 : wereldRecord(p.id);
    this.record.setVisible(bestaat && !p.arena && !(gedaan && !record))   // gehaald zonder score: geen 'Nog geen score' over GEHAALD! heen
      .setText(record ? `Highscore ${record.toLocaleString('nl-NL')}` : 'Nog geen score')
      .setColor(record ? '#ffe14a' : '#8a8690');
    this.record.setY(Math.min(onder + 2 + this.record.height / 2, 174 - this.record.height / 2));
    this.knop.setText(!open ? 'DICHT' : p.arena ? 'ZOEK SPELERS' : 'INSTAPPEN').setBackgroundColor(open ? '#f2b33d' : '#4a4458');
    // In West speel je altijd online (de ladder), dus geen aparte samen-knop.
    this.samenKnop.setVisible(!p.arena);
    this.werkKnopBij();
  }

  zak(c) {
    const d = this.delen[c];
    this.tweens.killTweensOf([d.blok, d.rand]);
    d.blok.setY(0).setDepth(d.diepte);
    d.rand.setY(0).setDepth(d.diepte).setVisible(false);
  }

  instappen() {
    const k = this.knoppen[this.keuze];
    if (this.onderweg || this.samenOpen || this.arenaPaneel || this.intro) return;
    if (!k.open) {
      geluid.effect('geraakt', { volume: 0.4 });
      this.tweens.add({ targets: this.knop, x: this.knop.x + 3, duration: 50, yoyo: true, repeat: 2 });
      return;
    }
    if (k.p.arena) { openLobby(this); return; }
    geluid.effect('dubbelsprong');
    this.onderweg = true;
    this.pijl.setVisible(false);
    if (this.wijzer) { this.wijzer.weg(); this.wijzer = null; }
    this.tweens.add({ targets: this.kaartje, x: 110, duration: 300, ease: 'Quad.easeIn' });
    // Geen metrofilmpje meer: kort inzoomen op de plek en meteen het level in.
    const { x, y } = this.naarKaart(k.p.punt);
    this.cameras.main.zoomTo(2.5, 450, 'Sine.easeIn');
    this.cameras.main.pan(x, y, 450, 'Sine.easeIn');
    this.cameras.main.fadeOut(450, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => this.naarLevel(k.p));
  }

  naarLevel(p) {
    // Heeft dit level andere art dan wat nu geladen is? Dan de pagina opnieuw laden met dat level.
    const geladen = (this.registry.get('art') || {}).map || null;
    const nodig = new URLSearchParams(location.search).has('grijs') ? null : (LEVELS[p.level].art || null);
    if (nodig !== geladen) {
      const zoek = new URLSearchParams(location.search);
      ['test', 'kaart', 'art', 'menu', 'spel', 'reis'].forEach((s) => zoek.delete(s));
      zoek.set('level', p.level); zoek.set('wereld', p.level);
      gaNaar(this.game, '?' + zoek.toString().replace(/=(&|$)/g, '$1'));
      return;
    }
    this.scene.start('level', { level: p.level, vanKaart: p.level });
  }
}
