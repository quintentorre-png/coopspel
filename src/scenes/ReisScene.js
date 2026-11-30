// De reis naar een level: je zit in de metro (of op de pont), buiten schuift de stad voorbij,
// en er verschijnt een tekstje als "Vandaag is de dag." Tik of druk op een knop om door te gaan.
import { BREEDTE, HOOGTE } from '../config.js';
import { luisterNaarToetsen } from '../kaart/toetsen.js';
import { plekVanLevel, PLEKKEN } from '../kaart/plekken.js';
import { maakReisDecor } from '../kaart/reisDecor.js';

const LETTERS_PER_SEC = 32;

export class ReisScene extends Phaser.Scene {
  constructor() { super('reis'); }

  init(data) { this.levelNaam = (data && data.level) || 'nieuwwest'; }

  create() {
    const p = plekVanLevel(this.levelNaam) || PLEKKEN[0];
    this.plek = p;
    this.cameras.main.fadeIn(500, 0, 0, 0);
    this.decor = maakReisDecor(this, { lucht: p.lucht, voertuig: p.voertuig, viaductY: 112 });

    // Bordje bovenin, zoals in de metro.
    const bord = this.add.text(BREEDTE / 2, 12, `${p.voertuig === 'pont' ? '' : 'M  '}${p.halte}`, {
      fontFamily: 'monospace', fontSize: '9px', color: '#ffffff', fontStyle: 'bold',
      backgroundColor: '#2d4f7c', padding: { x: 6, y: 3 },
    }).setOrigin(0.5, 0).setDepth(30);
    this.tweens.add({ targets: bord, alpha: 0.75, duration: 700, yoyo: true, repeat: -1 });

    // Tekstvak onderin.
    const y = HOOGTE - 60;
    this.add.rectangle(8, y, BREEDTE - 16, 54, 0x1a1423, 0.9).setOrigin(0).setStrokeStyle(1, 0x9a96a3).setDepth(30);
    this.tekst = this.add.text(18, y + 7, '', {
      fontFamily: 'monospace', fontSize: '10px', color: '#ffffff', lineSpacing: 3,
      wordWrap: { width: BREEDTE - 40 },
    }).setDepth(31);
    this.verderTeken = this.add.text(BREEDTE - 18, y + 43, 'v', { fontFamily: 'monospace', fontSize: '8px', color: '#f2b33d' })
      .setDepth(31).setVisible(false);
    this.tweens.add({ targets: this.verderTeken, alpha: 0.2, duration: 350, yoyo: true, repeat: -1 });

    this.regels = p.tekst;
    this.nr = 0;
    this.getoond = 0;
    this.wacht = 0;
    this.weg = false;
    luisterNaarToetsen(this, { doorgaan: () => this.verder() });
    this.input.on('pointerdown', () => this.verder());
  }

  // Eerst wordt de tekst helemaal getoond, daarna de volgende regel, en na de laatste: het level in.
  verder() {
    const regel = this.regels[this.nr];
    if (this.getoond < regel.length) { this.getoond = regel.length; return; }
    if (this.nr < this.regels.length - 1) { this.nr++; this.getoond = 0; this.wacht = 0; return; }
    this.naarLevel();
  }

  naarLevel() {
    if (this.weg) return;
    this.weg = true;
    this.cameras.main.fadeOut(500, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('level', { level: this.levelNaam, vanKaart: this.levelNaam }));
  }

  update(tijd, deltaMs) {
    const dt = deltaMs / 1000;
    this.decor.bijwerken(dt);

    const regel = this.regels[this.nr];
    // Alle eerdere regels blijven staan, de huidige komt letter voor letter.
    if (this.getoond < regel.length) this.getoond = Math.min(regel.length, this.getoond + LETTERS_PER_SEC * dt);
    const eerder = this.regels.slice(0, this.nr).join('\n');
    this.tekst.setText((eerder ? `${eerder}\n` : '') + regel.slice(0, Math.floor(this.getoond)));
    const regelKlaar = this.getoond >= regel.length;
    this.verderTeken.setVisible(regelKlaar);
    // Vanzelf verder als niemand iets doet.
    if (regelKlaar) {
      this.wacht += dt;
      if (this.wacht > (this.nr === this.regels.length - 1 ? 2.2 : 1.1)) {
        this.wacht = 0;
        if (this.nr < this.regels.length - 1) { this.nr++; this.getoond = 0; } else this.naarLevel();
      }
    }
  }
}
