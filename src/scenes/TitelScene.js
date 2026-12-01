// Titelscherm van Coop Fighter: zonsondergang boven Amsterdam, De Greep reikt naar Centraal,
// het logo knalt in beeld en de held staat klaar. Tik of druk op een knop.
import { BREEDTE, HOOGTE } from '../config.js';
import { luisterNaarToetsen } from '../kaart/toetsen.js';
import { vraagNaam } from '../systems/Naam.js';
import { muziekVoorScherm } from '../geluid/Muziekregie.js';

export class TitelScene extends Phaser.Scene {
  constructor() { super('titel'); }

  create() {
    muziekVoorScherm('titel');   // spoor Geluid
    const cam = this.cameras.main;
    cam.fadeIn(500, 0, 0, 0);
    this.add.image(0, 0, 'kaart_titel_lucht').setOrigin(0);

    // De Greep schuift dreigend het beeld in en deint daarna langzaam.
    const greep = this.add.container(140, 0);
    greep.add(this.add.image(0, 0, 'kaart_titel_greep').setOrigin(0));
    const ogen = [298, 312].map((x) => this.add.rectangle(x, 97, 5, 4, 0xff3b3b).setOrigin(0.5));
    greep.add(ogen);
    this.tweens.add({ targets: greep, x: 0, duration: 1100, ease: 'Back.easeOut', delay: 150,
      onComplete: () => this.tweens.add({ targets: greep, y: 4, duration: 1800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' }) });
    this.tweens.add({ targets: ogen, alpha: 0.25, duration: 500, yoyo: true, repeat: -1 });

    this.add.image(0, 0, 'kaart_titel_stad').setOrigin(0);

    // Vonken die opstijgen uit de stad.
    for (let i = 0; i < 26; i++) {
      const v = this.add.rectangle(Phaser.Math.Between(0, BREEDTE), HOOGTE + 4, Phaser.Math.Between(1, 2), Phaser.Math.Between(1, 2),
        Phaser.Utils.Array.GetRandom([0xf2b33d, 0xd64045, 0xe8a87c]));
      this.tweens.add({
        targets: v, y: Phaser.Math.Between(60, 150), x: `+=${Phaser.Math.Between(-30, 30)}`, alpha: 0,
        duration: Phaser.Math.Between(2500, 5000), delay: Phaser.Math.Between(0, 4000), repeat: -1,
      });
    }

    // De held komt van onderen het beeld in.
    if (this.anims.exists('held_stil')) {
      const held = this.add.sprite(78, HOOGTE + 90, 'held_stil').setOrigin(0.5, 1).setScale(1.6).play('held_stil');
      this.tweens.add({ targets: held, y: HOOGTE + 4, duration: 700, delay: 900, ease: 'Back.easeOut' });
    }

    // Het logo knalt erin: groot en doorzichtig, dan BAM.
    const logo = this.add.image(12 + 120, 8 + 43, 'kaart_titel_logo').setScale(3).setAlpha(0);
    this.tweens.add({
      targets: logo, scale: 1, alpha: 1, duration: 320, delay: 600, ease: 'Quad.easeIn',
      onComplete: () => {
        cam.shake(260, 0.012);
        cam.flash(220, 255, 255, 255);
        this.tweens.add({ targets: logo, y: logo.y + 3, duration: 1500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
        // Af en toe een glimp over het logo.
        this.time.addEvent({ delay: 2600, loop: true, callback: () => {
          logo.setTintFill(0xffffff);
          this.time.delayedCall(60, () => logo.clearTint());
        } });
      },
    });

    const opTelefoon = this.sys.game.device.input.touch;
    const start = this.add.text(BREEDTE - 80, HOOGTE - 22, opTelefoon ? 'TIK OM TE STARTEN' : 'DRUK OP SPATIE', {
      fontFamily: 'monospace', fontSize: '10px', color: '#f2b33d', fontStyle: 'bold',
      backgroundColor: 'rgba(26,20,35,0.85)', padding: { x: 6, y: 3 },
    }).setOrigin(0.5).setAlpha(0);
    this.add.text(BREEDTE - 80, HOOGTE - 40, 'Vecht voor een nieuwe economie', {
      fontFamily: 'monospace', fontSize: '8px', color: '#efeae0', backgroundColor: 'rgba(26,20,35,0.7)', padding: { x: 4, y: 2 },
    }).setOrigin(0.5);
    this.time.delayedCall(1600, () => this.tweens.add({ targets: start, alpha: { from: 1, to: 0.3 }, duration: 550, yoyo: true, repeat: -1 }));

    luisterNaarToetsen(this, { doorgaan: () => this.verder() });
    this.input.on('pointerdown', () => this.verder());
    this.weg = false;
  }

  verder() {
    if (this.weg) return;
    this.weg = true;
    // Eerst je naam (Q, 1-12), dan naar de kaart.
    vraagNaam(this, () => this.naarKaart());
  }

  naarKaart() {
    this.cameras.main.fadeOut(350, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('kaart'));
  }
}
