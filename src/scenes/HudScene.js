// Alles wat vast op het scherm staat: levens, munten, dialoog, aanraakknoppen.
import { BREEDTE, HOOGTE, HELD } from '../config.js';
import { Dialoog } from '../ui/Dialoog.js';
import { Aanraakknoppen } from '../ui/Aanraakknoppen.js';
import { Uitleg } from '../ui/Uitleg.js';
import { maakPauzeknop } from '../ui/Pauzeknop.js';
import { maakVolschermKnop } from '../ui/Volschermknop.js';
import { kanVolScherm, wisselVolScherm } from '../systems/App.js';
import { totaal, uitslagTekst } from '../systems/Score.js';
import { KLEUR } from '../systems/TweeSpelers.js';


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
    // Losse eindgevecht (?statusquo, Q 18-12): F = volledig scherm aan of uit.
    if (new URLSearchParams(location.search).has('statusquo')) this.input.keyboard.on('keydown-F', () => { if (kanVolScherm()) wisselVolScherm(); });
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
    (this.harten2 || []).forEach((h) => h.destroy());
    (this.spelerNrs || []).forEach((t) => t.destroy());
    this.harten2 = []; this.spelerNrs = [];
    // Twee spelers (Q 18-12): een geel 1 voor de hartjes van speler 1, daaronder een roze 2 met die van speler 2.
    const p2 = this.level.speler2;
    const x0 = p2 ? 16 : 8;
    this.hartX = x0;
    // Meer dan 8 (in de arena 1,5x zoveel, Q 2-12): twee rijtjes, anders lopen ze onder de namen door.
    const n = this.aantalHarten();
    this.hartRij = n > 8 ? Math.ceil(n / 2) : n;
    this.harten = Array.from({ length: n }, (_, i) => this.add.image(x0 + (i % this.hartRij) * 9, 8 + Math.floor(i / this.hartRij) * 9, 'hart').setOrigin(0));
    if (!p2) return;
    const nr = (t, y, kleur) => this.add.text(6, y, t, { fontFamily: 'monospace', fontSize: '8px', fontStyle: 'bold', color: kleur, stroke: '#1a1423', strokeThickness: 3 }).setOrigin(0, 0);
    const y2 = 8 + Math.ceil(n / this.hartRij) * 9 + 2;
    this.spelerNrs.push(nr('1', 7, KLEUR[1]), nr('2', y2 - 1, KLEUR[2]));
    const n2 = p2.max; const rij2 = n2 > 8 ? Math.ceil(n2 / 2) : n2;
    this.harten2 = Array.from({ length: n2 }, (_, i) => this.add.image(x0 + (i % rij2) * 9, y2 + Math.floor(i / rij2) * 9, 'hart').setOrigin(0));
  }

  // In de PvP-arena geen hartjes linksboven: daar staan de levensbalken bij de namen (Q 2-12).
  aantalHarten() { return this.level.levelData && this.level.levelData.pvp ? 0 : (this.level.maxLevens || HELD.LEVENS); }

  werkBij() {
    if (this.harten.length !== this.aantalHarten()) this.maakHarten();
    // speler1: bij twee spelers staat tijdens de beurt van speler 2 even hij op level.held (TweeSpelers.js).
    const levens = (this.level.speler1 || this.level.held).levens;
    this.harten.forEach((h, i) => h.setTexture(i < levens ? 'hart' : 'hartLeeg'));
    const p2 = this.level.speler2;
    if (p2 && this.harten2) this.harten2.forEach((h, i) => h.setTexture(i < p2.held.levens ? 'hart' : 'hartLeeg'));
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

  update(tijd, deltaMs) {
    // Q 3-12: geen bliksem-icoontje meer bovenin.
    this.knoppen.bijwerken();
    this.dialoog.bijwerken(deltaMs / 1000);
  }
}
