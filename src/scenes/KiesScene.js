// Kies je figuur (Q 1-12): na je naam, vóór de kaart. Drie figuren naast elkaar, met hun wapen, balkjes voor
// schade, levens en beweging, en hoe moeilijk ze zijn. Wie gekozen is loopt; de anderen staan stil.
// Pijltjes links/rechts kiezen, spatie (of X, Enter) = deze. Telefoon: tik op een figuur, en nog een keer om te kiezen.
// Later wisselen kan aan het begin van elk deel, met het knopje linksboven (Wisselknop.js). Los testen: ?kies in de link.
import { BREEDTE, HOOGTE } from '../config.js';
import { FIGUREN, VOLGORDE, huidigeFiguur, bewaarFiguur, kiesAnim, zetFiguurAnims } from '../systems/Figuren.js';
import { voeten } from '../systems/Drietal.js';
import { luisterNaarToetsen } from '../kaart/toetsen.js';
import { geluid } from '../geluid/Geluid.js';

const VAK = { b: 124, top: 26, onder: HOOGTE - 16 };
const BALKEN = [['schade', 'Schade', 0xe8574a], ['levens', 'Levens', 0xff6f9c], ['beweging', 'Beweging', 0x6fd3ff]];

export class KiesScene extends Phaser.Scene {
  constructor() { super('kies'); }

  init(data) { this.los = !!(data && data.los); }

  create() {
    this.cameras.main.fadeIn(250, 0, 0, 0);
    this.add.rectangle(0, 0, BREEDTE, HOOGTE, 0x1a1423).setOrigin(0);
    // Een zachte gloed achter de vakken.
    const gloed = this.add.graphics();
    for (let i = 0; i < 6; i++) gloed.fillStyle(0x3b2a52, 0.18).fillEllipse(BREEDTE / 2, HOOGTE / 2 + 10, 420 - i * 50, 200 - i * 26);
    this.add.text(BREEDTE / 2, 4, 'KIES JE FIGUUR', {
      fontFamily: 'monospace', fontSize: '12px', color: '#ffe14a', stroke: '#1a1423', strokeThickness: 3,
    }).setOrigin(0.5, 0);
    const opTelefoon = this.sys.game.device.input.touch;
    this.add.text(BREEDTE / 2, HOOGTE - 3, opTelefoon ? 'tik op een figuur, nog een keer = kiezen  ·  wisselen: aan het begin van elk deel'
      : '< >  kiezen   ·   SPATIE = deze   ·   wisselen (C): aan het begin van elk deel', {
      fontFamily: 'monospace', fontSize: '6px', color: '#b9b0c8',
    }).setOrigin(0.5, 1);

    this.keuze = VOLGORDE.indexOf(huidigeFiguur(this));
    if (this.keuze < 0) this.keuze = 0;
    this.vakken = VOLGORDE.map((id, i) => this.maakVak(id, i));
    this.toon();

    luisterNaarToetsen(this, {
      doorgaan: () => this.kies(),
      volgende: () => this.ga(1),
      vorige: () => this.ga(-1),
    });
    this.weg = false;
  }

  maakVak(id, i) {
    const f = FIGUREN[id];
    const x = BREEDTE / 2 + (i - 1) * (VAK.b + 6);
    const links = x - VAK.b / 2;
    const h = VAK.onder - VAK.top;
    const rand = this.add.rectangle(x, VAK.top + h / 2, VAK.b, h, 0x2a2038, 0.92).setStrokeStyle(1, 0x5a4a6e);
    // De figuur met wapen, iets groter dan in het spel.
    const sp = this.add.sprite(x, VAK.top + 70, kiesAnim(this, id, 'stil', true) || 'held').setScale(1.15);
    voeten(sp);
    const naam = this.add.text(x, VAK.top + 74, f.naam, { fontFamily: 'monospace', fontSize: '9px', color: f.kleur }).setOrigin(0.5, 0);
    const wapen = this.add.text(x, VAK.top + 88, f.wapen, { fontFamily: 'monospace', fontSize: '6px', color: '#efeae0' }).setOrigin(0.5, 0);
    // Balkjes: 5 blokjes per eigenschap.
    const g = this.add.graphics();
    BALKEN.forEach(([sleutel, label, kleur], r) => {
      const y = VAK.top + 104 + r * 11;
      this.add.text(links + 6, y - 1, label, { fontFamily: 'monospace', fontSize: '5px', color: '#b9b0c8' }).setOrigin(0, 0);
      for (let b = 0; b < 5; b++) {
        g.fillStyle(b < f.balk[sleutel] ? kleur : 0x3e3350, 1).fillRect(links + 50 + b * 13, y + 1, 11, 6);
      }
    });
    // Moeilijkheid: drie sterretjes.
    const ym = VAK.top + 104 + 3 * 11;
    this.add.text(links + 6, ym - 1, 'Moeilijk', { fontFamily: 'monospace', fontSize: '5px', color: '#b9b0c8' }).setOrigin(0, 0);
    const woord = ['', 'makkelijk', 'gemiddeld', 'pittig'][f.moeilijk];
    for (let b = 0; b < 3; b++) ster(g, links + 50 + b * 11, ym + 4, b < f.moeilijk ? 0xffe14a : 0x3e3350);
    this.add.text(links + 80, ym - 1, woord, { fontFamily: 'monospace', fontSize: '5px', color: '#ffe14a' }).setOrigin(0, 0);
    // Hartjes in het echt.
    const yh = ym + 13;
    for (let b = 0; b < f.levens; b++) this.add.image(links + 6 + b * 9, yh, 'hart').setOrigin(0);
    const uitleg = this.add.text(x, yh + 11, f.uitleg, {
      fontFamily: 'monospace', fontSize: '5px', color: '#efeae0', align: 'center', wordWrap: { width: VAK.b - 8 }, lineSpacing: -3,
    }).setOrigin(0.5, 0);
    // Tikken: eerst kiezen, nog een keer = deze.
    rand.setInteractive().on('pointerdown', () => { if (this.keuze === i) this.kies(); else { this.keuze = i; this.toon(); } });
    return { id, rand, sp, naam, wapen, uitleg };
  }

  ga(stap) {
    if (this.weg) return;
    this.keuze = (this.keuze + stap + VOLGORDE.length) % VOLGORDE.length;
    geluid.effect('springen', { toon: 1.4, volume: 0.25 });
    this.toon();
  }

  toon() {
    this.vakken.forEach((v, i) => {
      const aan = i === this.keuze;
      v.rand.setStrokeStyle(aan ? 2 : 1, aan ? 0xffe14a : 0x5a4a6e).setFillStyle(aan ? 0x3b2a52 : 0x2a2038, 0.92);
      const k = kiesAnim(this, v.id, aan ? 'lopen' : 'stil', true);
      if (k && (!v.sp.anims.currentAnim || v.sp.anims.currentAnim.key !== k)) { v.sp.play(k); voeten(v.sp); }
      v.sp.setAlpha(aan ? 1 : 0.6);
    });
  }

  kies() {
    if (this.weg) return;
    this.weg = true;
    const id = VOLGORDE[this.keuze];
    bewaarFiguur(this, id);
    zetFiguurAnims(this, id);
    geluid.effect('munt', { toon: 1.2 });
    const v = this.vakken[this.keuze];
    this.tweens.add({ targets: v.sp, y: v.sp.y - 8, duration: 140, yoyo: true });
    this.cameras.main.flash(160, 255, 244, 176);
    this.time.delayedCall(450, () => {
      this.cameras.main.fadeOut(300, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        if (this.los) this.scene.start('level', { level: 'nieuwwest' });
        else this.scene.start('kaart');
      });
    });
  }
}

function ster(g, x, y, kleur) {
  g.fillStyle(kleur, 1).fillPoints([
    { x, y: y - 5 }, { x: x + 1.5, y: y - 1.5 }, { x: x + 5, y: y - 1 }, { x: x + 2, y: y + 1.5 },
    { x: x + 3, y: y + 5 }, { x, y: y + 3 }, { x: x - 3, y: y + 5 }, { x: x - 2, y: y + 1.5 },
    { x: x - 5, y: y - 1 }, { x: x - 1.5, y: y - 1.5 },
  ], true);
}
