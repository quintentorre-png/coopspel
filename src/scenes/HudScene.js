// Alles wat vast op het scherm staat: levens, munten, dialoog, aanraakknoppen.
import { BREEDTE, HOOGTE, HELD } from '../config.js';
import { Dialoog } from '../ui/Dialoog.js';
import { Aanraakknoppen } from '../ui/Aanraakknoppen.js';
import { Uitleg } from '../ui/Uitleg.js';
import { maakPauzeknop } from '../ui/Pauzeknop.js';
import { maakVolschermKnop } from '../ui/Volschermknop.js';
import { bliksemKlaar } from '../systems/Bliksemschot.js';
import { totaal, uitslagTekst } from '../systems/Score.js';


export class HudScene extends Phaser.Scene {
  constructor() { super('hud'); }

  init(data) { this.level = data.level; }

  create() {
    this.harten = [];
    this.maakHarten();
    this.muntTekst = this.add.text(BREEDTE - 26, 6, '', { fontFamily: 'monospace', fontSize: '9px', color: '#ffffff', stroke: '#1a1423', strokeThickness: 3 }).setOrigin(1, 0);
    // Score (Q 1-12): bovenin het midden, met een donker randje zodat je hem overal kunt lezen.
    this.scoreTekst = this.add.text(BREEDTE / 2, 4, '', {
      fontFamily: 'monospace', fontSize: '9px', color: '#ffe14a', stroke: '#1a1423', strokeThickness: 3,
    }).setOrigin(0.5, 0).setDepth(90);
    // Volledig scherm (Q 2-12): naast de pauzeknop, even groot. De munten en het vraagteken schuiven dan een stukje op.
    this.volKnop = !!maakVolschermKnop(this, BREEDTE - 32, 11, true);
    if (this.volKnop) this.muntTekst.setX(BREEDTE - 45);
    this.knoppen = new Aanraakknoppen(this);
    this.uitleg = new Uitleg(this, this.knoppen);
    this.dialoog = new Dialoog(this);
    this.klaarTekst = this.add.text(BREEDTE / 2, HOOGTE / 2, '', {
      fontFamily: 'monospace', fontSize: '7px', color: '#ffffff', align: 'center', lineSpacing: -2,
      backgroundColor: '#000000', padding: { x: 8, y: 6 },
    }).setOrigin(0.5).setDepth(120).setVisible(false);
    // Op een telefoon: tik ergens op het scherm om het gesprek verder te lezen.
    this.getikt = false;
    this.input.on('pointerdown', () => { if (this.dialoog.groep.visible) this.getikt = true; });
    maakPauzeknop(this, 'level');
    this.werkBij();
  }

  // Opnieuw als het aantal verandert (wisselen van figuur: andere hartjes).
  maakHarten() {
    this.harten.forEach((h) => h.destroy());
    const x0 = 8;
    this.hartX = x0;
    // Meer dan 8 (in de arena 1,5x zoveel, Q 2-12): twee rijtjes, anders lopen ze onder de namen door.
    const n = this.aantalHarten();
    this.hartRij = n > 8 ? Math.ceil(n / 2) : n;
    this.harten = Array.from({ length: n }, (_, i) => this.add.image(x0 + (i % this.hartRij) * 9, 8 + Math.floor(i / this.hartRij) * 9, 'hart').setOrigin(0));
  }

  // In de PvP-arena geen hartjes linksboven: daar staan de levensbalken bij de namen (Q 2-12).
  aantalHarten() { return this.level.levelData && this.level.levelData.pvp ? 0 : (this.level.maxLevens || HELD.LEVENS); }

  werkBij() {
    if (this.harten.length !== this.aantalHarten()) this.maakHarten();
    const levens = this.level.held.levens;
    this.harten.forEach((h, i) => h.setTexture(i < levens ? 'hart' : 'hartLeeg'));
    this.muntTekst.setText(`munten ${this.level.munten}`);
    this.scoreTekst.setText(`SCORE ${String(totaal(this.level)).padStart(6, '0')}`);
  }

  toonKlaar(munten, titel = 'Level gehaald!', uitslag = null) {
    const midden = uitslag ? uitslagTekst(uitslag) : `${munten} munten`;
    if (this.uitleg && this.uitleg.tekst) this.uitleg.tekst.setVisible(false);
    this.klaarTekst.setText(`${titel}\n\n${midden}\n\nspringen = ${this.level.vanKaart ? 'naar de kaart' : 'opnieuw'}`).setVisible(true);
  }

  // Uitslag tussen twee delen (Q 1-12): even in beeld, springen of tikken = meteen door.
  toonUitslag(uitslag, verder) {
    if (this.uitleg && this.uitleg.tekst) this.uitleg.tekst.setVisible(false);
    this.klaarTekst.setText(`Deel gehaald!\n\n${uitslagTekst(uitslag)}\n\nspringen = verder`).setVisible(true);
    let weg = false;
    const door = () => { if (weg) return; weg = true; this.klaarTekst.setVisible(false); verder(); };
    this.time.delayedCall(600, () => {
      this.input.keyboard.once('keydown-SPACE', door);
      this.input.once('pointerdown', door);
    });
    this.time.delayedCall(4000, door);
  }

  // Bliksemschot: een klein bliksemicoontje naast de hartjes. Tijdens het opladen (X vasthouden) loopt het balkje vol.
  tekenBliksem() {
    const lv = this.level;
    if (!lv.vaardigheden || !lv.vaardigheden.bliksem) return;
    if (!this.bliksemIcoon) this.bliksemIcoon = this.add.graphics().setDepth(95);
    const g = this.bliksemIcoon; const k = bliksemKlaar(lv); const x = (this.hartX || 8) + (this.hartRij || this.harten.length) * 9 + 6; const y = 5;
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
