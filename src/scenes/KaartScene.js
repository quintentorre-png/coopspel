// Kaart van Amsterdam: kies waar je heen gaat. Een metrootje rijdt over de lijn naar de plek,
// daarna volgt de reis (ReisScene) en dan het level.
import { BREEDTE, HOOGTE } from '../config.js';
import { LEVELS } from '../levels/alle.js';
import { luisterNaarToetsen } from '../kaart/toetsen.js';
import { PLEKKEN, gehaald } from '../kaart/plekken.js';

const TEKST = { fontFamily: 'monospace', fontSize: '8px', color: '#ffffff' };

export class KaartScene extends Phaser.Scene {
  constructor() { super('kaart'); }

  init(data) { this.vorige = data && data.vorige; }

  create() {
    this.cameras.main.fadeIn(350, 0, 0, 0);
    this.add.image(0, 0, 'kaart_kaart').setOrigin(0);
    const klaar = gehaald();

    // Metrolijnen en de pont tussen de plekken.
    const lijn = this.add.graphics();
    PLEKKEN.forEach((p) => {
      const punten = p.route.map(([x, y]) => new Phaser.Math.Vector2(x, y));
      punten.forEach((pt, i) => {
        if (i === 0) return;
        const pont = p.pontVanaf !== undefined && i > p.pontVanaf;
        const a = punten[i - 1];
        if (pont) {   // pont: stippellijn
          const stukken = Math.ceil(a.distance(pt) / 3);
          for (let k = 0; k < stukken; k += 2) {
            const q = a.clone().lerp(pt, k / stukken);
            lijn.fillStyle(0xffffff).fillRect(Math.round(q.x), Math.round(q.y), 1, 1);
          }
        } else {
          lijn.lineStyle(4, 0x1a1423).lineBetween(a.x, a.y, pt.x, pt.y);
          lijn.lineStyle(2, 0xd64045).lineBetween(a.x, a.y, pt.x, pt.y);
        }
      });
    });

    // De plekken.
    this.knoppen = PLEKKEN.map((p, i) => {
      const open = !!LEVELS[p.level];
      const gedaan = klaar.includes(p.level);
      const bol = this.add.circle(p.x, p.y, 5, open ? 0xf2b33d : 0x6e6a7c).setStrokeStyle(2, 0x1a1423).setDepth(5);
      if (p.id === 'centraal') bol.setFillStyle(open ? 0xd64045 : 0x4a4458);
      const teken = gedaan ? this.add.image(p.x + 5, p.y - 5, 'kaart_vinkje').setDepth(6)
        : !open ? this.add.image(p.x, p.y, 'kaart_slot').setDepth(6) : null;
      const naam = this.add.text(p.x, p.y + 8, p.naam, { ...TEKST, backgroundColor: 'rgba(26,20,35,0.7)', padding: { x: 2, y: 0 } })
        .setOrigin(0.5, 0).setDepth(6);
      if (p.y > 170) naam.setY(p.y - 19);     // onderaan: naam boven de stip
      // Grote tikzone voor de telefoon.
      const zone = this.add.zone(p.x, p.y + 4, 44, 34).setInteractive().setDepth(7);
      zone.on('pointerdown', () => (this.keuze === i ? this.instappen() : this.kies(i)));
      if (open && !gedaan) this.tweens.add({ targets: bol, scale: 1.3, duration: 500, yoyo: true, repeat: -1 });
      return { p, open, bol, teken, naam };
    });

    this.add.text(6, 5, 'Kies waar je heen gaat', { ...TEKST, fontSize: '9px', fontStyle: 'bold', backgroundColor: 'rgba(26,20,35,0.75)', padding: { x: 4, y: 2 } }).setDepth(10);

    // Pijltje boven de gekozen plek.
    this.pijl = this.add.triangle(0, 0, 0, 0, 10, 0, 5, 7, 0xffffff).setStrokeStyle(1, 0x1a1423).setDepth(9);
    this.tweens.add({ targets: this.pijl, displayOriginY: -3, duration: 350, yoyo: true, repeat: -1 });

    // Paneel onderin met uitleg over de gekozen plek.
    const py = HOOGTE - 30;
    this.paneel = this.add.container(0, 0).setDepth(20);
    this.paneel.add(this.add.rectangle(4, py, BREEDTE - 8, 26, 0x1a1423, 0.88).setOrigin(0).setStrokeStyle(1, 0x9a96a3));
    this.titel = this.add.text(10, py + 3, '', { ...TEKST, fontSize: '9px', fontStyle: 'bold', color: '#f2b33d' });
    this.sub = this.add.text(10, py + 15, '', { ...TEKST, color: '#c8c4c8' });
    this.knop = this.add.text(BREEDTE - 10, py + 13, '', {
      ...TEKST, fontSize: '9px', fontStyle: 'bold', color: '#1a1423', backgroundColor: '#f2b33d', padding: { x: 6, y: 4 },
    }).setOrigin(1, 0.5).setInteractive();
    this.knop.on('pointerdown', () => this.instappen());
    this.paneel.add([this.titel, this.sub, this.knop]);

    const n = this.knoppen.length;
    luisterNaarToetsen(this, {
      doorgaan: () => this.instappen(),
      volgende: () => this.kies((this.keuze + 1) % n),
      vorige: () => this.kies((this.keuze + n - 1) % n),
      terug: () => { if (!this.onderweg) this.scene.start('titel'); },
    });
    this.onderweg = false;

    // Begin bij het eerste level dat nog open staat en niet gehaald is.
    let start = this.knoppen.findIndex((k) => k.open && !klaar.includes(k.p.level));
    if (this.vorige) start = Math.max(0, this.knoppen.findIndex((k) => k.p.level === this.vorige));
    this.kies(start < 0 ? 0 : start);
  }

  kies(i) {
    if (this.onderweg) return;
    this.keuze = i;
    const { p, open } = this.knoppen[i];
    this.pijl.setPosition(p.x, p.y - 12);
    this.titel.setText(`${p.naam.toUpperCase()}  ·  ${p.plek}`);
    this.sub.setText(open ? `${p.sector}` : `${p.sector}  ·  dit level komt nog`);
    const tel = this.sys.game.device.input.touch;
    this.knop.setText(open ? (tel ? 'Instappen!' : 'Instappen! (spatie)') : 'Binnenkort')
      .setBackgroundColor(open ? '#f2b33d' : '#6e6a7c');
  }

  instappen() {
    const k = this.knoppen[this.keuze];
    if (this.onderweg || !k.open) {
      if (!k.open) this.tweens.add({ targets: this.knop, x: this.knop.x + 3, duration: 50, yoyo: true, repeat: 2 });
      return;
    }
    this.onderweg = true;
    this.paneel.setVisible(false);
    this.pijl.setVisible(false);
    this.rijden(k.p);
  }

  // Het metrootje (of het pontje) volgt de route, met een spoor van stipjes erachter.
  rijden(p) {
    const punten = p.route.map(([x, y]) => new Phaser.Math.Vector2(x, y));
    const pad = new Phaser.Curves.Path(punten[0].x, punten[0].y);
    punten.slice(1).forEach((pt) => pad.lineTo(pt.x, pt.y));
    const lengte = pad.getLength();
    // Waar op de route begint de pont (als fractie van de lengte)?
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
      targets: stand, t: 1, duration: Phaser.Math.Clamp(lengte * 9, 1200, 2600), ease: 'Sine.easeInOut',
      onUpdate: () => {
        const q = pad.getPoint(stand.t);
        ding.setPosition(Math.round(q.x), Math.round(q.y));
        ding.setTexture(stand.t >= pontVanaf ? 'kaart_mini_pont' : 'kaart_mini_metro');
        spoor.fillStyle(0xffffff).fillRect(Math.round(q.x), Math.round(q.y), 1, 1);
      },
      onComplete: () => {
        this.cameras.main.zoomTo(2.2, 450, 'Sine.easeIn');
        this.cameras.main.pan(p.x, p.y, 450, 'Sine.easeIn');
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
      zoek.delete('test'); zoek.delete('kaart'); zoek.delete('art');
      zoek.set('level', p.level); zoek.set('reis', '');
      location.search = zoek.toString().replace('reis=', 'reis');
      return;
    }
    this.scene.start('reis', { level: p.level });
  }
}
