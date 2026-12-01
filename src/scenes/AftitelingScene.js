// De aftiteling (Q 30-11): het spel is uit. Namen rollen langzaam omhoog over een nachtelijk Amsterdam.
// Springen/slaan/tikken = sneller; aan het eind terug naar het titelscherm.
// Echte namen van de opdrachtgevers staan hier niet in (afspraak: geen echte namen in de openbare code).
import { BREEDTE, HOOGTE } from '../config.js';
import { muziekVoorScherm } from '../geluid/Muziekregie.js';
import { gaNaar } from '../systems/Wissel.js';

// Q 1-12: kort en mooi. Eerst dank aan Meentcoop, dan een oproep om mee te doen, en wie het spel maakte.
// Geen lijst met levels en geen "gemaakt met".
const REGELS = [
  ['groot', 'COOP FIGHTER'],
  ['', ''],
  ['', 'Status Quo is verslagen.'],
  ['', 'De stad is van iedereen.'],
  ['', ''],
  ['', ''],
  ['kop', 'Met dank aan'],
  ['groot', 'Meentcoop'],
  ['', ''],
  ['', ''],
  ['', 'De coöperatieve beweging in Amsterdam'],
  ['', 'groeit alleen maar.'],
  ['', 'Buren die samen wonen, samen energie opwekken,'],
  ['', 'samen eten verbouwen en samen beslissen.'],
  ['', ''],
  ['', 'Wil je ook lid worden?'],
  ['link', 'meent.coop'],
  ['', ''],
  ['', ''],
  ['', ''],
  ['kop', 'Een game van'],
  ['groot', 'Quinten Torre'],
  ['', ''],
  ['', ''],
  ['groot', 'Samen sterker.'],
  ['', ''],
  ['', 'Bedankt voor het spelen!'],
];

export class AftitelingScene extends Phaser.Scene {
  constructor() { super('aftiteling'); }

  init(data) { this.muntenTotaal = (data && data.munten) || 0; }

  create() {
    muziekVoorScherm('einde');   // spoor Geluid
    this.cameras.main.setBackgroundColor('#1c2c4c');
    // Sterretjes en grachtenpanden in silhouet.
    for (let i = 0; i < 60; i++) this.add.rectangle(Phaser.Math.Between(0, BREEDTE), Phaser.Math.Between(0, HOOGTE - 60), 1, 1, 0xffffff, Math.random() * 0.8 + 0.2);
    let x = 0;
    while (x < BREEDTE) {
      const b = Phaser.Math.Between(20, 34); const h = Phaser.Math.Between(40, 70);
      this.add.rectangle(x, HOOGTE, b - 2, h, 0x1a1423).setOrigin(0, 1);
      this.add.triangle(x + (b - 2) / 2, HOOGTE - h, 0, 10, (b - 2) / 2, 0, b - 2, 10, 0x1a1423).setOrigin(0.5, 1);
      for (let r = HOOGTE - h + 8; r < HOOGTE - 10; r += 12) if (Math.random() < 0.5) this.add.rectangle(x + 5, r, 4, 6, 0xf2b33d, 0.8).setOrigin(0);
      x += b;
    }
    this.lijst = this.add.container(0, HOOGTE + 10);
    let y = 0;
    REGELS.forEach(([soort, tekst]) => {
      const groot = soort === 'groot';
      const t = this.add.text(BREEDTE / 2, y, tekst, {
        fontFamily: 'monospace', fontSize: groot ? '16px' : soort === 'link' ? '12px' : '9px', fontStyle: soort ? 'bold' : 'normal',
        color: soort === 'kop' ? '#f2b33d' : soort === 'link' ? '#7ad04a' : '#ffffff', stroke: '#1a1423', strokeThickness: groot ? 3 : 2, align: 'center',
      }).setOrigin(0.5, 0);
      this.lijst.add(t);
      // De site van Meentcoop: aantikken opent hem in een nieuw tabblad.
      if (soort === 'link') t.setInteractive({ useHandCursor: true }).on('pointerup', () => window.open('https://meent.coop', '_blank'));
      y += groot ? 26 : 14;
    });
    this.lengte = y;
    this.snel = false;
    this.input.keyboard.on('keydown', () => { this.snel = true; });
    this.input.keyboard.on('keyup', () => { this.snel = false; });
    this.input.on('pointerdown', () => { this.snel = true; });
    this.input.on('pointerup', () => { this.snel = false; });
    this.klaar = false;
  }

  update(t, dms) {
    if (this.klaar) return;
    this.lijst.y -= (this.snel ? 90 : 16) * dms / 1000;
    if (this.lijst.y < -this.lengte + HOOGTE / 2 - 20) {
      this.klaar = true;
      this.time.delayedCall(4000, () => {
        this.cameras.main.fadeOut(1000, 0, 0, 0);
        this.cameras.main.once('camerafadeoutcomplete', () => { gaNaar(this.game, '?spel'); });
      });
    }
  }
}
