// Kaart van Amsterdam als spelwereld: de echte stadsdelen als opgetilde blokken, met per stadsdeel
// een herkenningspunt. Kies waar je heen gaat: het blok komt omhoog, rechts staat wat je daar doet.
// Je begint altijd in Nieuw-West; een volgende plek gaat pas open als je de vorige gehaald hebt
// (met ?alles in de link staat alles open, om te testen).
// Bij instappen rijdt een metrootje (of de pont) over de kaart, dan volgt de reis en het level.
import { BREEDTE, HOOGTE, HELD } from '../config.js';
import { LEVELS } from '../levels/alle.js';
import { PLEKKEN, gehaald, naarKaart, extraHarten } from '../kaart/plekken.js';
import { luisterNaarToetsen } from '../kaart/toetsen.js';
import { maakPauzeknop } from '../ui/Pauzeknop.js';
import { geluid } from '../geluid/Geluid.js';

const TEKST = { fontFamily: 'monospace', fontSize: '8px', color: '#ffffff' };
const KLEUR = { F: '#3fa39b', E: '#e8a87c', B: '#9a96a3', A: '#d64045', N: '#8bbd5a', K: '#7fb4d9', M: '#8a5ab5', T: '#f2b33d' };
const KAART_X = 300;   // rechts daarvan staat het kaartje met uitleg
const OP = 3;          // zo ver komt het gekozen stadsdeel omhoog

export class KaartScene extends Phaser.Scene {
  constructor() { super('kaart'); }

  init(data) { this.vorige = data && data.vorige; this.nieuwHart = !!(data && data.nieuwHart); }

  create() {
    this.cameras.main.fadeIn(350, 0, 0, 0);
    const data = this.cache.json.get('kaart_stadsdelen');
    this.naarKaart = (p) => naarKaart(data.projectie, p);
    const klaar = gehaald();
    const alles = new URLSearchParams(location.search).has('alles');

    this.add.image(0, 0, 'kaart_kaart_basis').setOrigin(0);
    this.maakWater();

    // Welke plekken zijn open? Nieuw-West altijd; daarna steeds de volgende als de vorige gehaald is.
    this.knoppen = PLEKKEN.map((p, i) => {
      const bestaat = !!LEVELS[p.level];
      const beurt = i === 0 || klaar.includes(PLEKKEN[i - 1].level);
      return { p, bestaat, open: bestaat && (beurt || alles), gedaan: klaar.includes(p.level), vorigeNaam: i > 0 ? PLEKKEN[i - 1].naam : null };
    });
    const perDeel = Object.fromEntries(this.knoppen.map((k) => [k.p.stadsdeel, k]));

    // De stadsdelen, van noord naar zuid (zodat de zijkanten goed over elkaar vallen).
    this.delen = {};
    data.volgorde.forEach((c, i) => {
      const k = perDeel[c];
      const blok = this.add.image(0, 0, `stadsdeel_${c}`).setOrigin(0).setDepth(10 + i);
      const rand = this.add.image(0, 0, `stadsdeel_${c}_rand`).setOrigin(0).setDepth(10 + i).setVisible(false);
      const [ix, iy] = data.stadsdelen[c].icoon;
      const icoon = this.add.image(ix - 12, iy - 20, `icoon_${c}`).setOrigin(0).setDepth(40);
      if (!k) { blok.setTint(0xb8b8b8); icoon.setTint(0xb8b8b8); }                      // geen level: stiller
      else if (!k.open) this.grijs([blok, icoon]);                                       // nog dicht: grijs
      if (k) {
        blok.setInteractive({ pixelPerfect: true }).on('pointerdown', () => this.tik(PLEKKEN.indexOf(k.p)));
        // Wiebelend icoon voor wat je nu kunt spelen.
        if (k.open && !k.gedaan) this.tweens.add({ targets: icoon, y: icoon.y - 2, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      }
      this.delen[c] = { blok, rand, icoon, diepte: 10 + i };
    });
    this.add.image(0, 0, 'kaart_kaart_namen').setOrigin(0).setDepth(45);

    // Routes als stippelpad (metro) of golfjes (pont), alleen naar plekken die open zijn.
    const pad = this.add.graphics().setDepth(42);
    this.knoppen.forEach(({ p, open }, i) => {
      if (i === 0 || !open) return;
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
      speld.add(this.add.circle(0, 0, 4, k.gedaan ? 0xcde07a : k.open ? 0xf2b33d : 0x6e6a7c).setStrokeStyle(2, 0x1a1423));
      speld.add(this.add.circle(-1, -1, 1, 0xffffff, k.open ? 0.9 : 0.3));
      if (k.gedaan) speld.add(this.add.image(5, -5, 'kaart_vinkje'));
      else if (!k.open) speld.add(this.add.image(0, 0, 'kaart_slot'));
      this.add.zone(x, y, 28, 28).setInteractive().setDepth(51).on('pointerdown', () => this.tik(i));
    });

    this.maakWolken();

    // Pijltje boven de gekozen plek.
    this.pijl = this.add.triangle(0, 0, 0, 0, 10, 0, 5, 7, 0xffffff).setStrokeStyle(1, 0x1a1423).setDepth(60);
    this.tweens.add({ targets: this.pijl, displayOriginY: -3, duration: 350, yoyo: true, repeat: -1 });

    this.maakKaartje();
    maakPauzeknop(this, 'kaart');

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
    this.kies(Math.max(0, start), true);
    if (this.nieuwHart) this.toonNieuwHart();
  }

  // Net een wereld gehaald: er komt blijvend een hartje bij.
  toonNieuwHart() {
    const totaal = HELD.LEVENS + extraHarten();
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
      if (b.preFX) { const fx = b.preFX.addColorMatrix(); fx.grayscale(0.55); fx.brightness(0.85, true); }
      else b.setTint(0x777777);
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

  // Het kaartje rechts: herkenningspunt, naam van het stadsdeel, de plek, de missie en de knop.
  maakKaartje() {
    const x = KAART_X; const b = BREEDTE - x - 2;
    const k = this.add.container(0, 0).setDepth(70);
    this.kaartje = k;
    k.add(this.add.rectangle(x, 0, b + 2, HOOGTE, 0x1a1423).setOrigin(0));
    k.add(this.add.rectangle(x + 2, 2, b - 2, HOOGTE - 4, 0x2e2639).setOrigin(0).setStrokeStyle(1, 0x6e6a7c));
    k.add(this.add.text(x + 7, 8, 'KIES JE\nBESTEMMING', { ...TEKST, fontStyle: 'bold', color: '#f2b33d' }));
    this.band = this.add.rectangle(x + 6, 32, b - 10, 16, 0xffffff).setOrigin(0).setStrokeStyle(1, 0x1a1423);
    this.naam = this.add.text(x + 1 + b / 2, 40, '', { ...TEKST, fontSize: '9px', fontStyle: 'bold', color: '#1a1423' }).setOrigin(0.5);
    this.plaatje = this.add.image(x + 1 + b / 2, 76, 'icoon_F').setScale(2);
    this.plek = this.add.text(x + 7, 102, '', { ...TEKST, color: '#efeae0', wordWrap: { width: b - 12 }, lineSpacing: 1 });
    this.sector = this.add.text(x + 7, 126, '', { ...TEKST, color: '#c8c4c8', wordWrap: { width: b - 12 }, lineSpacing: 1 });
    this.status = this.add.text(x + 1 + b / 2, 160, '', { ...TEKST, fontStyle: 'bold', align: 'center', wordWrap: { width: b - 10 } }).setOrigin(0.5);
    this.knop = this.add.text(x + 1 + b / 2, 202, '', {
      ...TEKST, fontSize: '10px', fontStyle: 'bold', color: '#1a1423', backgroundColor: '#f2b33d', padding: { x: 7, y: 5 },
    }).setOrigin(0.5).setInteractive();
    this.knop.on('pointerdown', () => this.instappen());
    k.add([this.band, this.naam, this.plaatje, this.plek, this.sector, this.status, this.knop]);
  }

  tik(i) { if (this.keuze === i) this.instappen(); else this.kies(i); }

  kies(i, stil) {
    if (this.onderweg) return;
    if (!stil) geluid.effect('munt', { toon: 1.4, volume: 0.5 });
    const oud = this.knoppen[this.keuze];
    if (oud) this.zak(oud.p.stadsdeel);
    this.keuze = i;
    const { p, open, gedaan, bestaat, vorigeNaam, x, y } = this.knoppen[i];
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
      : !open ? [`Eerst ${vorigeNaam} halen`, '#e8a87c'] : ['', '#ffffff'];
    this.status.setText(st[0]).setColor(st[1]);
    this.knop.setText(open ? 'INSTAPPEN' : 'DICHT').setBackgroundColor(open ? '#f2b33d' : '#4a4458');
  }

  zak(c) {
    const d = this.delen[c];
    this.tweens.killTweensOf([d.blok, d.rand]);
    d.blok.setY(0).setDepth(d.diepte);
    d.rand.setY(0).setDepth(d.diepte).setVisible(false);
  }

  instappen() {
    const k = this.knoppen[this.keuze];
    if (this.onderweg) return;
    if (!k.open) {
      geluid.effect('geraakt', { volume: 0.4 });
      this.tweens.add({ targets: this.knop, x: this.knop.x + 3, duration: 50, yoyo: true, repeat: 2 });
      return;
    }
    geluid.effect('dubbelsprong');
    this.onderweg = true;
    this.pijl.setVisible(false);
    this.tweens.add({ targets: this.kaartje, x: 110, duration: 300, ease: 'Quad.easeIn' });
    this.rijden(k.p);
  }

  // Het metrootje (of het pontje) volgt de route, met een spoor van stipjes erachter.
  rijden(p) {
    const punten = p.route.map((q) => { const { x, y } = this.naarKaart(q); return new Phaser.Math.Vector2(x, y); });
    const pad = new Phaser.Curves.Path(punten[0].x, punten[0].y);
    punten.slice(1).forEach((pt) => pad.lineTo(pt.x, pt.y));
    const lengte = pad.getLength();
    let pontVanaf = 2;
    if (p.pontVanaf !== undefined) {
      let tot = 0;
      for (let i = 1; i <= p.pontVanaf; i++) tot += punten[i - 1].distance(punten[i]);
      pontVanaf = tot / lengte;
    }
    const ding = this.add.image(punten[0].x, punten[0].y, pontVanaf <= 0 ? 'kaart_mini_pont' : 'kaart_mini_metro').setDepth(65);
    const spoor = this.add.graphics().setDepth(64);
    const stand = { t: 0 };
    this.tweens.add({
      targets: stand, t: 1, duration: Phaser.Math.Clamp(lengte * 14, 1200, 2600), ease: 'Sine.easeInOut',
      onUpdate: () => {
        const q = pad.getPoint(stand.t);
        ding.setPosition(Math.round(q.x), Math.round(q.y));
        ding.setTexture(stand.t >= pontVanaf ? 'kaart_mini_pont' : 'kaart_mini_metro');
        spoor.fillStyle(0xffffff).fillRect(Math.round(q.x), Math.round(q.y), 1, 1);
      },
      onComplete: () => {
        const { x, y } = this.naarKaart(p.punt);
        this.cameras.main.zoomTo(2.5, 450, 'Sine.easeIn');
        this.cameras.main.pan(x, y, 450, 'Sine.easeIn');
        this.cameras.main.fadeOut(450, 0, 0, 0);
        this.cameras.main.once('camerafadeoutcomplete', () => this.naarReis(p));
      },
    });
  }

  naarReis(p) {
    // Heeft dit level andere art dan wat nu geladen is? Dan de pagina opnieuw laden met dat level.
    const geladen = (this.registry.get('art') || {}).map || null;
    const nodig = new URLSearchParams(location.search).has('grijs') ? null : (LEVELS[p.level].art || null);
    if (nodig !== geladen) {
      const zoek = new URLSearchParams(location.search);
      ['test', 'kaart', 'art', 'menu', 'spel', 'wereld'].forEach((s) => zoek.delete(s));
      zoek.set('level', p.level); zoek.set('reis', '');
      location.search = zoek.toString().replace('reis=', 'reis');
      return;
    }
    this.scene.start('reis', { level: p.level });
  }
}
