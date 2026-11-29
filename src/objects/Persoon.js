// Iemand in het level met wie je kunt praten. Staat stil.
export class Persoon extends Phaser.GameObjects.Image {
  constructor(scene, x, y, gesprek) {
    super(scene, x, y, 'persoon');
    scene.add.existing(this);
    this.setOrigin(0.5, 1).setDepth(4);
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
