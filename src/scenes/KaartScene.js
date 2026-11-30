// Kaart van Amsterdam met de echte vormen van de stadsdelen. Kies waar je heen gaat:
// het stadsdeel licht op, rechts staat wat je daar te doen hebt. Bij instappen rijdt een
// metrootje (of de pont) over de kaart, daarna volgt de reis (ReisScene) en dan het level.
import { BREEDTE, HOOGTE } from '../config.js';
import { LEVELS } from '../levels/alle.js';
import { PLEKKEN, gehaald, naarKaart } from '../kaart/plekken.js';
import { STADSDELEN } from '../kaart/laadKaartArt.js';
import { luisterNaarToetsen } from '../kaart/toetsen.js';

const TEKST = { fontFamily: 'monospace', fontSize: '8px', color: '#ffffff' };
const KLEUR = { F: '#3fa39b', E: '#e8a87c', B: '#6e6a7c', A: '#d64045', N: '#4e8a43', K: '#9a96a3', M: '#8a5ab5', T: '#f2b33d' };
const KAART_X = 300;   // rechts daarvan staat het kaartje met uitleg

export class KaartScene extends Phaser.Scene {
  constructor() { super('kaart'); }

  init(data) { this.vorige = data && data.vorige; }

  create() {
    this.cameras.main.fadeIn(350, 0, 0, 0);
    const projectie = this.cache.json.get('kaart_stadsdelen').projectie;
    this.naarKaart = (p) => naarKaart(projectie, p);
    const klaar = gehaald();

    this.add.image(0, 0, 'kaart_kaart_basis').setOrigin(0);
    const metPlek = new Set(PLEKKEN.map((p) => p.stadsdeel));
    this.delen = {};
    STADSDELEN.forEach((c) => {
      const beeld = this.add.image(0, 0, `stadsdeel_${c}`).setOrigin(0);
      if (!metPlek.has(c)) beeld.setTint(0xb4b4b4);          // stadsdelen zonder level wat stiller
      const rand = this.add.image(0, 0, `stadsdeel_${c}_rand`).setOrigin(0).setVisible(false).setDepth(3);
      this.delen[c] = { beeld, rand };
    });
    this.add.image(0, 0, 'kaart_kaart_boven').setOrigin(0).setDepth(2);

    // Metrolijnen (rood) en de pont (witte stippen).
    const lijn = this.add.graphics().setDepth(4);
    PLEKKEN.forEach((p) => {
      const pt = p.route.map((q) => this.naarKaart(q));
      for (let i = 1; i < pt.length; i++) {
        const a = pt[i - 1]; const b = pt[i];
        if (p.pontVanaf !== undefined && i > p.pontVanaf) {
          const n = Math.ceil(Phaser.Math.Distance.Between(a.x, a.y, b.x, b.y) / 2);
          for (let k = 0; k < n; k += 2) {
            lijn.fillStyle(0xffffff).fillRect(Math.round(a.x + (b.x - a.x) * k / n), Math.round(a.y + (b.y - a.y) * k / n), 1, 1);
          }
        } else {
          lijn.lineStyle(3, 0x1a1423).lineBetween(a.x, a.y, b.x, b.y);
          lijn.lineStyle(1, 0xd64045).lineBetween(a.x, a.y, b.x, b.y);
        }
      }
    });

    // De plekken: een speld per level. Tik op het stadsdeel of de speld.
    this.knoppen = PLEKKEN.map((p, i) => {
      const open = !!LEVELS[p.level];
      const gedaan = klaar.includes(p.level);
      const { x, y } = this.naarKaart(p.punt);
      const speld = this.add.container(x, y).setDepth(6);
      speld.add(this.add.circle(0, 0, 4, open ? 0xf2b33d : 0x6e6a7c).setStrokeStyle(2, 0x1a1423));
      if (gedaan) speld.add(this.add.image(4, -4, 'kaart_vinkje'));
      else if (!open) speld.add(this.add.image(0, 0, 'kaart_slot'));
      const kies = () => (this.keuze === i ? this.instappen() : this.kies(i));
      this.delen[p.stadsdeel].beeld.setInteractive({ pixelPerfect: true }).on('pointerdown', kies);
      this.add.zone(x, y, 30, 30).setInteractive().setDepth(7).on('pointerdown', kies);
      return { p, open, gedaan, speld, x, y };
    });

    // Pijltje boven de gekozen plek.
    this.pijl = this.add.triangle(0, 0, 0, 0, 10, 0, 5, 7, 0xffffff).setStrokeStyle(1, 0x1a1423).setDepth(8);
    this.tweens.add({ targets: this.pijl, displayOriginY: -3, duration: 350, yoyo: true, repeat: -1 });

    this.maakKaartje();

    const n = this.knoppen.length;
    luisterNaarToetsen(this, {
      doorgaan: () => this.instappen(),
      volgende: () => this.kies((this.keuze + 1) % n),
      vorige: () => this.kies((this.keuze + n - 1) % n),
      terug: () => { if (!this.onderweg) this.scene.start('titel'); },
    });
    this.onderweg = false;

    // Begin bij het eerste level dat open staat en nog niet gehaald is (of waar je net was).
    let start = this.knoppen.findIndex((k) => k.open && !k.gedaan);
    if (this.vorige) start = this.knoppen.findIndex((k) => k.p.level === this.vorige);
    this.kies(Math.max(0, start));
  }

  // Het kaartje rechts: naam van het stadsdeel, de plek, de sector en de knop.
  maakKaartje() {
    const x = KAART_X; const b = BREEDTE - x - 4;
    const k = this.add.container(0, 0).setDepth(20);
    this.kaartje = k;
    k.add(this.add.rectangle(x + 2, 6, b, HOOGTE - 10, 0x000000, 0.5).setOrigin(0));
    k.add(this.add.rectangle(x, 4, b, HOOGTE - 10, 0x1a1423, 0.94).setOrigin(0).setStrokeStyle(1, 0x9a96a3));
    k.add(this.add.text(x + b / 2, 10, 'KIES JE\nBESTEMMING', { ...TEKST, fontStyle: 'bold', color: '#f2b33d', align: 'center' }).setOrigin(0.5, 0));
    this.band = this.add.rectangle(x + 4, 36, b - 8, 18, 0xffffff).setOrigin(0).setStrokeStyle(1, 0x1a1423);
    this.naam = this.add.text(x + b / 2, 45, '', { ...TEKST, fontSize: '10px', fontStyle: 'bold', color: '#1a1423' }).setOrigin(0.5);
    this.plek = this.add.text(x + 6, 62, '', { ...TEKST, color: '#efeae0', wordWrap: { width: b - 12 }, lineSpacing: 2 });
    this.sector = this.add.text(x + 6, 96, '', { ...TEKST, color: '#c8c4c8', wordWrap: { width: b - 12 }, lineSpacing: 2 });
    this.status = this.add.text(x + b / 2, 140, '', { ...TEKST, fontStyle: 'bold', align: 'center' }).setOrigin(0.5);
    const tel = this.sys.game.device.input.touch;
    k.add(this.add.text(x + b / 2, 168, tel ? 'tik op de kaart\nom te kiezen' : '← → kiezen', { ...TEKST, color: '#6e6a7c', align: 'center' }).setOrigin(0.5));
    this.knop = this.add.text(x + b / 2, 198, '', {
      ...TEKST, fontSize: '10px', fontStyle: 'bold', color: '#1a1423', backgroundColor: '#f2b33d', padding: { x: 6, y: 5 },
    }).setOrigin(0.5).setInteractive();
    this.knop.on('pointerdown', () => this.instappen());
    k.add([this.band, this.naam, this.plek, this.sector, this.status, this.knop]);
  }

  kies(i) {
    if (this.onderweg) return;
    this.keuze = i;
    const { p, open, gedaan, x, y } = this.knoppen[i];
    Object.entries(this.delen).forEach(([c, d]) => {
      d.rand.setVisible(c === p.stadsdeel);
      this.tweens.killTweensOf(d.rand);
    });
    const rand = this.delen[p.stadsdeel].rand.setAlpha(1);
    this.tweens.add({ targets: rand, alpha: 0.35, duration: 450, yoyo: true, repeat: -1 });
    this.pijl.setPosition(x, y - 11);
    this.band.setFillStyle(Phaser.Display.Color.HexStringToColor(KLEUR[p.stadsdeel]).color);
    this.naam.setText(p.naam.toUpperCase());
    this.plek.setText(p.plek);
    this.sector.setText(`Missie:\n${p.sector}`);
    this.status.setText(gedaan ? 'GEHAALD!' : open ? '' : 'KOMT NOG').setColor(gedaan ? '#cde07a' : '#9a96a3');
    this.knop.setText(open ? 'INSTAPPEN' : 'DICHT').setBackgroundColor(open ? '#f2b33d' : '#4a4458');
  }

  instappen() {
    const k = this.knoppen[this.keuze];
    if (this.onderweg) return;
    if (!k.open) {
      this.tweens.add({ targets: this.knop, x: this.knop.x + 3, duration: 50, yoyo: true, repeat: 2 });
      return;
    }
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
    const ding = this.add.image(punten[0].x, punten[0].y, pontVanaf <= 0 ? 'kaart_mini_pont' : 'kaart_mini_metro').setDepth(15);
    const spoor = this.add.graphics().setDepth(14);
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
