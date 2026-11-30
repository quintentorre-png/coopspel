// Alles wat vast op het scherm staat: levens, munten, dialoog, aanraakknoppen.
import { BREEDTE, HOOGTE, HELD } from '../config.js';
import { Dialoog } from '../ui/Dialoog.js';
import { Aanraakknoppen } from '../ui/Aanraakknoppen.js';
import { Uitleg } from '../ui/Uitleg.js';
import { maakPauzeknop } from '../ui/Pauzeknop.js';
import { bliksemKlaar } from '../systems/Bliksemschot.js';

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

  // Bliksemschot: een klein bliksemicoontje naast de hartjes. Tijdens het opladen (X vasthouden) loopt het balkje vol.
  tekenBliksem() {
    const lv = this.level;
    if (!lv.vaardigheden || !lv.vaardigheden.bliksem) return;
    if (!this.bliksemIcoon) this.bliksemIcoon = this.add.graphics().setDepth(95);
    const g = this.bliksemIcoon; const k = bliksemKlaar(lv); const x = 8 + this.harten.length * 9 + 6; const y = 5;
    const vorm = [[x + 5, y], [x + 1, y + 7], [x + 4, y + 7], [x + 2, y + 13], [x + 8, y + 5], [x + 5, y + 5], [x + 7, y]];
    const pts = vorm.map(([a, b]) => ({ x: a, y: b }));
    g.clear();
    g.fillStyle(k >= 1 && Math.floor(this.time.now / 80) % 2 ? 0xffffff : 0xf2d23d, 1).fillPoints(pts, true);
    g.lineStyle(1, 0x1a1423, 1).strokePoints(pts, true);
    if (k > 0 && k < 1) { g.fillStyle(0x1a1423, 1).fillRect(x - 1, y + 15, 11, 3); g.fillStyle(0xf2d23d, 1).fillRect(x, y + 16, Math.round(9 * k), 1); }
  }

  update(tijd, deltaMs) {
    this.tekenBliksem();
    this.knoppen.bijwerken();
    this.dialoog.bijwerken(deltaMs / 1000);
  }
}
