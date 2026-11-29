// Titelscherm: de naam van het spel, een metro die voorbij rijdt, en "druk op een knop".
import { BREEDTE, HOOGTE } from '../config.js';
import { luisterNaarToetsen } from '../kaart/toetsen.js';
import { maakReisDecor } from '../kaart/reisDecor.js';

export class TitelScene extends Phaser.Scene {
  constructor() { super('titel'); }

  create() {
    this.cameras.main.fadeIn(400, 0, 0, 0);
    // Ochtendlucht boven een Amsterdamse skyline, met een viaduct waar de metro overheen rijdt.
    this.decor = maakReisDecor(this, { lucht: '#9ec3e6', viaductY: 150, voertuig: 'metro', stil: true });

    // De held staat al klaar, onderaan in beeld.
    const grondY = HOOGTE - 6;
    if (this.anims.exists('held_stil')) {
      this.add.sprite(64, grondY, 'held_stil').setOrigin(0.5, 1).setDepth(20).play('held_stil');
    }

    // Titel, zachtjes deinend.
    const titel = this.add.image(BREEDTE / 2, 46, 'kaart_titel').setDepth(30);
    this.tweens.add({ targets: titel, y: 50, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.add.text(BREEDTE / 2, 80, 'samen maken we de stad', {
      fontFamily: 'monospace', fontSize: '9px', color: '#ffffff', backgroundColor: 'rgba(26,20,35,0.55)', padding: { x: 4, y: 2 },
    }).setOrigin(0.5).setDepth(30);

    const opTelefoon = this.sys.game.device.input.touch;
    const start = this.add.text(BREEDTE / 2, 116, opTelefoon ? 'tik om te beginnen' : 'druk op spatie om te beginnen', {
      fontFamily: 'monospace', fontSize: '10px', color: '#f2b33d', fontStyle: 'bold',
      backgroundColor: 'rgba(26,20,35,0.75)', padding: { x: 6, y: 3 },
    }).setOrigin(0.5).setDepth(30);
    this.tweens.add({ targets: start, alpha: 0.35, duration: 600, yoyo: true, repeat: -1 });

    luisterNaarToetsen(this, { doorgaan: () => this.verder() });
    this.input.on('pointerdown', () => this.verder());
    this.weg = false;
  }

  verder() {
    if (this.weg) return;
    this.weg = true;
    this.cameras.main.fadeOut(350, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('kaart'));
  }

  update(tijd, deltaMs) {
    this.decor.bijwerken(deltaMs / 1000);
  }
}
