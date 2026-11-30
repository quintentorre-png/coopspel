// Het verliesscherm (Q, 30-11): KNOCK-OUT!, en de buurt komt je overeind helpen.
// Twee keuzes: samen weer op (bij het laatste checkpoint) of het hele stuk opnieuw.
import { BREEDTE, HOOGTE } from '../config.js';
import { bewaarKeuze } from '../systems/Knockout.js';

const ZINNEN = [
  'In deze buurt laat niemand je liggen.',
  'Alleen ben je sterk. Samen ben je sterker.',
  'Even op adem komen. De buren staan al klaar.',
  'Zelfs de taaiste coöperant gaat weleens neer.',
  'Wie valt, wordt opgetild. Zo werkt dat hier.',
];

const KEUZES = [
  { tekst: 'Samen weer op!', wat: 'checkpoint', uitleg: 'verder bij het laatste vlaggetje' },
  { tekst: 'Alles opnieuw', wat: 'begin', uitleg: 'terug naar het begin van het level' },
];

export class VerliesScene extends Phaser.Scene {
  constructor() { super('verlies'); }

  init(data) { this.level = data.level; }

  create() {
    this.keuze = 0;
    this.klaar = false;
    this.kanKiezen = false;

    // Donker waas over het spel.
    const waas = this.add.rectangle(0, 0, BREEDTE, HOOGTE, 0x10061a).setOrigin(0).setAlpha(0);
    this.tweens.add({ targets: waas, alpha: 0.62, duration: 400 });

    // KNOCK-OUT! valt van boven en stuitert.
    const titel = this.add.text(BREEDTE / 2, -30, 'KNOCK-OUT!', {
      fontFamily: 'monospace', fontSize: '26px', fontStyle: 'bold', color: '#ffe14a',
      stroke: '#3a0a1a', strokeThickness: 5,
    }).setOrigin(0.5).setAngle(-4);
    this.tweens.add({ targets: titel, y: 28, duration: 650, ease: 'Bounce.easeOut' });
    this.tweens.add({ targets: titel, angle: 4, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', delay: 650 });

    const zin = this.add.text(BREEDTE / 2, 50, Phaser.Utils.Array.GetRandom(ZINNEN), {
      fontFamily: 'monospace', fontSize: '9px', color: '#ffffff', stroke: '#000000', strokeThickness: 3,
    }).setOrigin(0.5).setAlpha(0);
    this.tweens.add({ targets: zin, alpha: 1, duration: 400, delay: 500 });

    this.maakHelpers();

    // De knoppen.
    this.knoppen = KEUZES.map((k, i) => {
      const y = HOOGTE - 46 + i * 22;
      const vak = this.add.rectangle(BREEDTE / 2, y, 150, 18, 0x000000, 0.6).setStrokeStyle(1, 0xffffff, 0.8)
        .setInteractive({ useHandCursor: true }).setAlpha(0);
      const tekst = this.add.text(BREEDTE / 2, y, k.tekst, {
        fontFamily: 'monospace', fontSize: '11px', fontStyle: 'bold', color: '#ffffff',
      }).setOrigin(0.5).setAlpha(0);
      vak.on('pointerdown', () => { this.keuze = i; this.toonKeuze(); this.kies(); });
      this.tweens.add({ targets: [vak, tekst], alpha: 1, duration: 300, delay: 900 + i * 150 });
      return { vak, tekst };
    });
    this.uitleg = this.add.text(BREEDTE / 2, HOOGTE - 46 + KEUZES.length * 22 - 6, '', {
      fontFamily: 'monospace', fontSize: '8px', color: '#ccbbdd',
    }).setOrigin(0.5).setAlpha(0);
    this.tweens.add({ targets: this.uitleg, alpha: 1, duration: 300, delay: 1200 });
    this.time.delayedCall(900, () => { this.kanKiezen = true; });
    this.toonKeuze();

    // Toetsen: omhoog/omlaag kiezen, springen of slaan (of enter) bevestigt.
    const kb = this.input.keyboard;
    kb.on('keydown', (e) => {
      if (!this.kanKiezen || this.klaar) return;
      const k = e.code;
      if (['ArrowUp', 'KeyW', 'ArrowLeft', 'KeyA'].includes(k)) { this.keuze = (this.keuze + KEUZES.length - 1) % KEUZES.length; this.toonKeuze(); }
      else if (['ArrowDown', 'KeyS', 'ArrowRight', 'KeyD'].includes(k)) { this.keuze = (this.keuze + 1) % KEUZES.length; this.toonKeuze(); }
      else if (['Space', 'Enter', 'KeyZ', 'KeyK', 'KeyX', 'KeyJ'].includes(k)) this.kies();
    });
  }

  // Drie buren lopen van de zijkant naar de held toe en steken een hand uit.
  // Met eigen plaatjes (helper_N) als die er zijn, anders de buurtbewoners uit het level.
  maakHelpers() {
    const welke = [1, 2, 3].map((n) => (this.textures.exists(`helper_${n}`) ? `helper_${n}`
      : this.textures.exists(`prater_${n}`) ? `prater_${n}` : null)).filter(Boolean);
    // Waar ligt de held op het scherm? (De camera van het level is ingezoomd.)
    const cam = this.level.cameras.main;
    const held = this.level.held;
    const zoom = cam.zoom;
    const hx = (held.x - cam.worldView.x) * zoom;
    const hy = Math.min(HOOGTE - 30, (held.y - cam.worldView.y) * zoom);
    const kop = held.flipX ? 1 : -1; // het hoofd ligt achter hem
    const plekken = [[-60, hx + kop * 62], [BREEDTE + 60, hx - kop * 66], [-60, hx + kop * 124]];
    this.helpers = welke.map((sleutel, i) => {
      const [van, naar] = plekken[i];
      const kant = naar > hx ? -1 : 1;
      const fig = this.add.sprite(van, hy, sleutel, 0).setOrigin(0.5, 1).setFlipX(kant < 0)
        .setScale(0.9 * zoom);
      const hand = this.anims.exists(`${sleutel}_hand`) ? `${sleutel}_hand`
        : this.anims.exists(`${sleutel}_stil`) ? `${sleutel}_stil` : null;
      this.tweens.add({
        targets: fig, x: naar, duration: 750, delay: 300 + i * 260, ease: 'Sine.easeOut',
        onUpdate: () => { fig.y = hy - Math.abs(Math.sin(fig.x / 7)) * 3; },
        onComplete: () => { fig.y = hy; if (hand) fig.play(hand); },
      });
      return fig;
    });
  }

  toonKeuze() {
    this.knoppen.forEach(({ vak, tekst }, i) => {
      const aan = i === this.keuze;
      vak.setFillStyle(aan ? 0xe8344e : 0x000000, aan ? 0.9 : 0.6);
      tekst.setText(aan ? `> ${KEUZES[i].tekst} <` : KEUZES[i].tekst);
    });
    this.uitleg.setText(KEUZES[this.keuze].uitleg);
  }

  kies() {
    if (!this.kanKiezen || this.klaar) return;
    this.klaar = true;
    const k = this.knoppen[this.keuze];
    this.tweens.add({ targets: [k.vak, k.tekst], scale: 1.15, duration: 90, yoyo: true });
    bewaarKeuze(this.level, KEUZES[this.keuze].wat);
    // Samen weer op: de buren trekken de held overeind.
    const held = this.level.held;
    if (KEUZES[this.keuze].wat === 'checkpoint') {
      (this.helpers || []).forEach((h) => this.tweens.add({ targets: h, y: h.y - 4, duration: 160, yoyo: true, repeat: 1 }));
      if (this.anims.exists('held_opstaan')) { held.setAngle(0); held.play('held_opstaan'); }
    }
    this.cameras.main.fadeOut(KEUZES[this.keuze].wat === 'checkpoint' ? 750 : 350, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      const level = this.level;
      if (level.koOpruimen) level.koOpruimen();
      this.scene.stop();
      level.herstart();
    });
  }
}
