// Iemand in het level met wie je kunt praten. Staat stil.
// sleutel: eigen plaatje (bijv. 'persoon_1'); bestaat dat niet, dan het grijze 'persoon'.
import { speel } from '../systems/Art.js';

export class Persoon extends Phaser.GameObjects.Sprite {
  constructor(scene, x, y, gesprek, sleutel = 'persoon') {
    super(scene, x, y, scene.textures.exists(sleutel) ? sleutel : 'persoon');
    scene.add.existing(this);
    this.setOrigin(0.5, 1).setDepth(4);
    speel(this, this.texture.key, 'stil');
    this.gesprek = gesprek;
    this.wolkje = scene.add.image(x, y - 38, 'praatwolkje').setVisible(false).setDepth(20);
    scene.tweens.add({ targets: this.wolkje, y: y - 41, yoyo: true, repeat: -1, duration: 400 });
  }

  // Dichtbij genoeg om te praten?
  dichtbij(held) {
    return Math.abs(held.x - this.x) < 20 && Math.abs(held.y - this.y) < 24;
  }

  toonWolkje(aan) { this.wolkje.setVisible(aan); }
}
