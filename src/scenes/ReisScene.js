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
    this.binnen = p.voertuig !== 'pont';
    if (this.binnen) this.maakBinnen(p);
    else this.maakPont(p);

    this.regels = p.tekst;
    this.nr = 0;
    this.getoond = 0;
    this.wacht = 0;
    this.weg = false;
    luisterNaarToetsen(this, { doorgaan: () => this.verder() });
    this.input.on('pointerdown', () => this.verder());
  }

  // In de metro: buiten schiet de stad voorbij, binnen zitten mensen, jij staat bij de deur.
  maakBinnen(p) {
    this.decor = maakReisDecor(this, { lucht: p.lucht, voertuig: 'metro', viaductY: 92, binnen: true });
    const binnen = this.add.container(0, 0).setDepth(20);
    this.binnenkant = binnen;
    binnen.add(this.add.image(0, 0, 'kaart_metro_binnen').setOrigin(0));
    // Lussen aan de stang die heen en weer zwaaien.
    [40, 80, 120, 280, 320, 360].forEach((x, i) => {
      const lus = this.add.image(x, 16, 'kaart_metro_lus').setOrigin(0.5, 0);
      lus.rotation = -0.15;
      this.tweens.add({ targets: lus, rotation: 0.15, duration: 700 + i * 40, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      binnen.add(lus);
    });
    // Reizigers op de stoelen (niet elke stoel vol).
    const plekken = [[19, 0], [77, 1], [261, 2], [319, 3], [377, 4]];
    plekken.forEach(([x, f]) => {
      const m = this.add.image(x, 166, 'kaart_metro_reizigers', f).setOrigin(0.5, 1);
      if (x > 200) m.setFlipX(true);
      binnen.add(m);
    });
    // Jij staat bij de deur en houdt de paal vast.
    if (this.anims.exists('held_stil')) {
      this.held = this.add.sprite(206, 190, 'held_stil').setOrigin(0.5, 1).setFlipX(true).play('held_stil');
      binnen.add(this.held);
    }
    // Lichtkrant boven het linkerraam met de halte, en boven het rechterraam de lijn met haltes.
    binnen.add(this.add.rectangle(24, 21, 106, 16, 0x1a1423).setOrigin(0).setStrokeStyle(1, 0x4a4458));
    const krant = this.add.text(130, 25, `${p.halte}   ***   ${p.halte}`, {
      fontFamily: 'monospace', fontSize: '8px', color: '#f2b33d', fontStyle: 'bold',
    });
    const masker = this.make.graphics({ add: false }).fillRect(26, 22, 102, 14);
    krant.setMask(masker.createGeometryMask());
    binnen.add(krant);
    this.krant = krant;
    binnen.add(this.add.rectangle(270, 21, 106, 16, 0x1a1423).setOrigin(0).setStrokeStyle(1, 0x4a4458));
    const lijn = this.add.graphics();
    lijn.fillStyle(0xd64045).fillRect(278, 28, 90, 2);
    for (let i = 0; i < 6; i++) lijn.fillStyle(i === 5 ? 0xf2b33d : 0xefeae0).fillRect(278 + i * 18, 27, 3, 4);
    binnen.add(lijn);
    this.stip = this.add.rectangle(278, 29, 3, 3, 0xf2b33d);
    binnen.add(this.stip);
    this.tweens.add({ targets: this.stip, x: 368, duration: 6000, ease: 'Linear' });
    this.tweens.add({ targets: this.stip, alpha: 0.2, duration: 250, yoyo: true, repeat: -1 });
    // De metro schudt een beetje.
    this.time.addEvent({ delay: 650, loop: true, callback: () => {
      binnen.y = 1;
      this.time.delayedCall(70, () => { binnen.y = 0; });
    } });
    this.maakTekstvak(HOOGTE - 34, 30, 1);
  }

  // Op de pont naar Noord: buiten op het dek, het water en de stad.
  maakPont(p) {
    this.decor = maakReisDecor(this, { lucht: p.lucht, voertuig: p.voertuig, viaductY: 112 });
    const bord = this.add.text(BREEDTE / 2, 12, p.halte, {
      fontFamily: 'monospace', fontSize: '9px', color: '#ffffff', fontStyle: 'bold',
      backgroundColor: '#2d4f7c', padding: { x: 6, y: 3 },
    }).setOrigin(0.5, 0).setDepth(30);
    this.tweens.add({ targets: bord, alpha: 0.75, duration: 700, yoyo: true, repeat: -1 });
    this.maakTekstvak(HOOGTE - 60, 54, 3);
  }

  maakTekstvak(y, h, regels) {
    this.maxRegels = regels;
    this.add.rectangle(8, y, BREEDTE - 16, h, 0x1a1423, 0.92).setOrigin(0).setStrokeStyle(1, 0xf2b33d).setDepth(30);
    this.tekst = this.add.text(18, y + 8, '', {
      fontFamily: 'monospace', fontSize: '10px', color: '#ffffff', lineSpacing: 3,
      wordWrap: { width: BREEDTE - 44 },
    }).setDepth(31);
    this.verderTeken = this.add.text(BREEDTE - 18, y + h - 12, 'v', { fontFamily: 'monospace', fontSize: '8px', color: '#f2b33d' })
      .setDepth(31).setVisible(false);
    this.tweens.add({ targets: this.verderTeken, alpha: 0.2, duration: 350, yoyo: true, repeat: -1 });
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
    if (this.krant) { this.krant.x -= 30 * dt; if (this.krant.x < 26 - this.krant.width / 2) this.krant.x += this.krant.width / 2; }

    const regel = this.regels[this.nr];
    // Alle eerdere regels blijven staan, de huidige komt letter voor letter.
    if (this.getoond < regel.length) this.getoond = Math.min(regel.length, this.getoond + LETTERS_PER_SEC * dt);
    const eerder = this.maxRegels > 1 ? this.regels.slice(0, this.nr).join('\n') : '';
    this.tekst.setText((eerder ? `${eerder}\n` : '') + regel.slice(0, Math.floor(this.getoond)));
    this.tekst.setColor(this.maxRegels === 1 && this.nr === 0 ? '#f2b33d' : '#ffffff');
    const regelKlaar = this.getoond >= regel.length;
    this.verderTeken.setVisible(regelKlaar);
    // Vanzelf verder als niemand iets doet.
    if (regelKlaar) {
      this.wacht += dt;
      if (this.wacht > (this.nr === this.regels.length - 1 ? 2.2 : this.maxRegels > 1 ? 1.1 : 1.6)) {
        this.wacht = 0;
        if (this.nr < this.regels.length - 1) { this.nr++; this.getoond = 0; } else this.naarLevel();
      }
    }
  }
}
