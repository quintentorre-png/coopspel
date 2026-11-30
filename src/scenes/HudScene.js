// Alles wat vast op het scherm staat: levens, munten, dialoog, aanraakknoppen.
import { BREEDTE, HOOGTE, HELD } from '../config.js';
import { Dialoog } from '../ui/Dialoog.js';
import { Aanraakknoppen } from '../ui/Aanraakknoppen.js';
import { Uitleg } from '../ui/Uitleg.js';
import { maakPauzeknop } from '../ui/Pauzeknop.js';

export class HudScene extends Phaser.Scene {
  constructor() { super('hud'); }

  init(data) { this.level = data.level; }

  create() {
    this.harten = Array.from({ length: this.level.maxLevens || HELD.LEVENS }, (_, i) => this.add.image(8 + i * 9, 8, 'hart').setOrigin(0));
    this.muntTekst = this.add.text(BREEDTE - 26, 6, '', { fontFamily: 'monospace', fontSize: '9px', color: '#ffffff' }).setOrigin(1, 0);
    this.knoppen = new Aanraakknoppen(this);
    this.uitleg = new Uitleg(this, this.knoppen);
    this.dialoog = new Dialoog(this);
    this.klaarTekst = this.add.text(BREEDTE / 2, HOOGTE / 2 - 20, '', {
      fontFamily: 'monospace', fontSize: '10px', color: '#ffffff', align: 'center',
      backgroundColor: '#000000', padding: { x: 8, y: 6 },
    }).setOrigin(0.5).setDepth(120).setVisible(false);
    // Op een telefoon: tik ergens op het scherm om het gesprek verder te lezen.
    this.getikt = false;
    this.input.on('pointerdown', () => { if (this.dialoog.groep.visible) this.getikt = true; });
    maakPauzeknop(this, 'level');
    this.werkBij();
  }

  werkBij() {
    const levens = this.level.held.levens;
    this.harten.forEach((h, i) => h.setTexture(i < levens ? 'hart' : 'hartLeeg'));
    this.muntTekst.setText(`munten ${this.level.munten}`);
  }

  toonKlaar(munten, titel = 'Level gehaald!') {
    this.klaarTekst.setText(`${titel}\n${munten} munten\n\nspringen = ${this.level.vanKaart ? 'naar de kaart' : 'opnieuw'}`).setVisible(true);
  }

  update(tijd, deltaMs) {
    this.knoppen.bijwerken();
    this.dialoog.bijwerken(deltaMs / 1000);
  }
}
