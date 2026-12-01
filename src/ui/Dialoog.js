// Dialoogpaneel onderin beeld. Links het hoofd van de spreker (64x64),
// rechts de naam en de tekst, die letter voor letter verschijnt.
import { BREEDTE, HOOGTE, GRIJS } from '../config.js';
import { metNaam, sprekerNaam } from '../systems/Naam.js';

const PANEEL_H = 76;
const RAND = 4;
const LETTERS_PER_SEC = 45;

export class Dialoog {
  constructor(scene) {
    this.scene = scene;
    const y = HOOGTE - PANEEL_H - RAND;
    this.groep = scene.add.container(0, 0).setDepth(100).setVisible(false);

    const paneel = scene.add.rectangle(RAND, y, BREEDTE - RAND * 2, PANEEL_H, GRIJS.paneel)
      .setOrigin(0).setStrokeStyle(1, GRIJS.paneelRand);
    this.portret = scene.add.image(RAND + 6, y + 6, 'portret').setOrigin(0);
    const tekstX = RAND + 6 + 64 + 8;
    this.naam = scene.add.text(tekstX, y + 6, '', { fontFamily: 'monospace', fontSize: '9px', color: '#ffffff', fontStyle: 'bold' });
    this.tekst = scene.add.text(tekstX, y + 20, '', {
      fontFamily: 'monospace', fontSize: '8px', color: '#dddddd', lineSpacing: 2,
      wordWrap: { width: BREEDTE - tekstX - RAND - 8 },
    });
    this.pijltje = scene.add.text(BREEDTE - RAND - 12, y + PANEEL_H - 13, 'v', { fontFamily: 'monospace', fontSize: '8px', color: '#ffffff' });
    scene.tweens.add({ targets: this.pijltje, alpha: 0.2, yoyo: true, repeat: -1, duration: 350 });

    this.groep.add([paneel, this.portret, this.naam, this.tekst, this.pijltje]);
    this.regels = [];
    this.nr = 0;
    this.getoond = 0;
    this.klaar = null;
  }

  get open_() { return this.groep.visible; }

  open(regels, klaar) {
    this.regels = regels;
    this.nr = 0;
    this.klaar = klaar;
    this.groep.setVisible(true);
    this.toonRegel();
  }

  toonRegel() {
    const regel = this.regels[this.nr];
    this.naam.setText(sprekerNaam(regel.spreker));
    // Portret: eigen sleutel in de regel, anders 'portret_' + spreker (bijv. portret_cwb-man), anders grijs.
    const t = this.scene.textures;
    const opNaam = `portret_${regel.spreker.toLowerCase().replace(/\s+/g, '-')}`;
    const sleutel = [regel.portret, opNaam].find((k) => k && t.exists(k)) || 'portret';
    this.portret.setTexture(sleutel);
    this.volledig = metNaam(regel.tekst);
    this.getoond = 0;
    this.tekst.setText('');
    this.pijltje.setVisible(false);
  }

  // Knop ingedrukt: eerst de hele zin tonen, daarna naar de volgende.
  verder() {
    if (this.getoond < this.volledig.length) {
      this.getoond = this.volledig.length;
      return;
    }
    this.nr += 1;
    if (this.nr >= this.regels.length) {
      this.groep.setVisible(false);
      const klaar = this.klaar;
      this.klaar = null;
      if (klaar) klaar();
      return;
    }
    this.toonRegel();
  }

  bijwerken(dt) {
    if (!this.groep.visible) return;
    if (this.getoond < this.volledig.length) {
      this.getoond = Math.min(this.volledig.length, this.getoond + LETTERS_PER_SEC * dt);
    }
    this.tekst.setText(this.volledig.slice(0, Math.floor(this.getoond)));
    this.pijltje.setVisible(this.getoond >= this.volledig.length);
  }
}
