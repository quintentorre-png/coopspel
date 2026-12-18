// Het allereerste menu van het losse eindgevecht (?statusquo, escape room, Q 18-12): 1 SPELER of 2 SPELERS.
// Daarna kies je je figuur (met z'n tweeën: speler 1 geel, speler 2 roze) en begint het gevecht.
// Rondje op het keuzescherm brengt je hier terug. Je kunt hier niet weg naar de kaart of het titelscherm.
// Alleen in het losse eindgevecht; het gewone spel blijft voor 1 speler (zie systems/TweeSpelers.js).
import { BREEDTE, HOOGTE } from '../config.js';
import { kiesAnim } from '../systems/Figuren.js';
import { voeten } from '../systems/Drietal.js';
import { luisterNaarToetsen } from '../kaart/toetsen.js';
import { geluid } from '../geluid/Geluid.js';
import { maakVolschermKnop } from '../ui/Volschermknop.js';
import { wisselVolScherm, kanVolScherm } from '../systems/App.js';
import { aantalSpelers, zetAantalSpelers, KLEUR, KLEURNR } from '../systems/TweeSpelers.js';

const VAK = { b: 150, h: 140, y: 108 };

export class SpelersScene extends Phaser.Scene {
  constructor() { super('spelers'); }

  init(data) { this.naar = (data && data.naar) || 'eindgevecht'; }

  create() {
    this.cameras.main.fadeIn(250, 0, 0, 0);
    this.add.rectangle(0, 0, BREEDTE, HOOGTE, 0x1a1423).setOrigin(0);
    const gloed = this.add.graphics();
    for (let i = 0; i < 6; i++) gloed.fillStyle(0x3b2a52, 0.18).fillEllipse(BREEDTE / 2, HOOGTE / 2 + 10, 420 - i * 50, 200 - i * 26);
    const kop = this.add.text(BREEDTE / 2 - 30, 6, 'MET HOEVEEL SPELERS?', {
      fontFamily: 'monospace', fontSize: '12px', color: '#ffe14a', stroke: '#1a1423', strokeThickness: 3,
    }).setOrigin(0.5, 0).setScale(1.4).setAlpha(0);
    this.tweens.add({ targets: kop, scale: 1, alpha: 1, duration: 300, ease: 'Back.out' });

    this.spelers = aantalSpelers();
    this.vakken = [1, 2].map((n) => this.maakVak(n));
    this.hint = this.add.text(BREEDTE / 2, HOOGTE - 14, '', {
      fontFamily: 'monospace', fontSize: '7px', color: KLEUR[2], stroke: '#1a1423', strokeThickness: 2,
    }).setOrigin(0.5);
    this.toon();

    luisterNaarToetsen(this, {
      doorgaan: () => this.kies(),
      volgende: () => this.ga(2),
      vorige: () => this.ga(1),
    });
    // Volledig scherm (Q 18-12): knopje rechtsboven, of F.
    if (maakVolschermKnop(this, BREEDTE - 16, 16)) {
      this.add.text(BREEDTE - 30, 16, 'VOLLEDIG SCHERM (F)', { fontFamily: 'monospace', fontSize: '6px', color: '#f2b33d', backgroundColor: 'rgba(26,20,35,0.9)', padding: { x: 2, y: 1 } })
        .setOrigin(1, 0.5).setDepth(94).setInteractive({ useHandCursor: true }).on('pointerdown', () => wisselVolScherm());
    }
    this.input.keyboard.on('keydown-F', () => { if (kanVolScherm()) wisselVolScherm(); });
    this.weg = false;
  }

  maakVak(n) {
    const x = BREEDTE / 2 + (n === 1 ? -1 : 1) * (VAK.b / 2 + 6);
    const rand = this.add.rectangle(x, VAK.y, VAK.b, VAK.h, 0x2a2038, 0.92).setStrokeStyle(1, 0x5a4a6e);
    // Eén figuur, of twee naast elkaar (geel en roze streepje onder hun voeten).
    const ids = n === 1 ? ['ver'] : ['ver', 'snel'];
    const voetY = VAK.y + 34;
    const figuren = ids.map((id, i) => {
      const fx = x + (n === 1 ? 0 : (i ? 24 : -24));
      const sp = this.add.sprite(fx, voetY, 'held').setScale(1.1).setDepth(5);
      const k = kiesAnim(this, id, 'lopen', true);
      if (k) sp.play(k);
      if (i) sp.setFlipX(true);   // de tweede kijkt naar de eerste: samen
      voeten(sp);
      const streep = this.add.rectangle(fx, voetY + 3, 26, 3, KLEURNR[n === 1 ? 1 : i + 1]).setDepth(4);
      return { sp, streep };
    });
    const tekst = this.add.text(x, voetY + 12, n === 1 ? '1 SPELER' : '2 SPELERS', {
      fontFamily: 'monospace', fontSize: '12px', fontStyle: 'bold', color: '#ffe14a', stroke: '#1a1423', strokeThickness: 3,
    }).setOrigin(0.5, 0);
    rand.setInteractive({ useHandCursor: true }).on('pointerdown', () => { if (this.spelers === n) this.kies(); else this.ga(n); });
    return { n, rand, figuren, tekst };
  }

  ga(n) {
    if (this.weg || this.spelers === n) return;
    this.spelers = n;
    geluid.effect('springen', { toon: 1.4, volume: 0.25 });
    this.toon();
  }

  toon() {
    this.vakken.forEach((v) => {
      const aan = v.n === this.spelers;
      v.rand.setStrokeStyle(aan ? 2 : 1, aan ? 0xffe14a : 0x5a4a6e).setFillStyle(aan ? 0x3b2a52 : 0x2a2038, 0.92);
      v.tekst.setColor(aan ? '#ffe14a' : '#8a7f9e');
      v.figuren.forEach(({ sp, streep }) => {
        sp.setAlpha(aan ? 1 : 0.5); streep.setAlpha(aan ? 1 : 0.4);
        if (aan) sp.anims.resume(); else sp.anims.pause();
      });
    });
    this.hint.setText(this.spelers === 2 ? 'Speler 2 speelt met een controller' : '');
  }

  kies() {
    if (this.weg) return;
    this.weg = true;
    zetAantalSpelers(this.spelers);
    geluid.effect('munt', { toon: 1.2 });
    const v = this.vakken[this.spelers - 1];
    v.figuren.forEach(({ sp }) => this.tweens.add({ targets: sp, y: sp.y - 8, duration: 140, yoyo: true }));
    this.cameras.main.flash(160, 255, 244, 176);
    this.time.delayedCall(450, () => {
      this.cameras.main.fadeOut(300, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('kies', { los: true, naar: this.naar }));
    });
  }
}
