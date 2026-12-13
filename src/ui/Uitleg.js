// Uitleg van de besturing (Q 30-11): bij de start alleen de simpelste uitleg en alleen op de computer.
// Op de telefoon geen uitleg bij de start. Hij verdwijnt als je een stukje gelopen hebt.
// Met H of het hulpknopje rechtsboven (?) krijg je de hele lijst.

// Elke rij: [toets, wat het doet, alleen als (vaardigheid)]. 'aanval' wordt het wapen van je figuur, of zonder wapen 'aanvallen' (Q 3-12).
import { controllerAan } from '../systems/Controller.js';

const TOETSEN = [
  ['pijltjes', 'lopen'],
  ['spatie', 'springen (langer = hoger)'],
  ['pijl omhoog', 'omhoog kijken (+ X: omhoog slaan)'],
  ['X', 'aanval'],
  ['pijl omlaag', 'bukken'],
  ['omlaag bij bewoner', 'knuffelen'],
  ['omlaag + spatie', 'door een dak naar beneden'],
  ['shift', 'dash (vasthouden = rennen)'],
  ['shift + pijltjes', 'dash in 8 richtingen'],
  ['shift + schuin omlaag', 'glijdash: extra vaart'],
  ['shift + omlaag', 'grondstoot'],
  ['in de lucht pijl omlaag', 'stuiteren op vijand of blok', 'stuiteren'],
  ['pijl omhoog bij een wolkje', 'praten'],
  ['X, spatie of omhoog bij een deur', 'naar binnen'],
  ['X 1 sec vasthouden', 'bliksemschot', 'bliksem'],
  ['D vasthouden', 'rankenhaak', 'haak'],
  ['nog eens springen in de lucht', 'dubbelsprong', 'dubbelsprong'],
  ['3x springen op de landing', 'drie-sprong: hoger, derde = salto'],
  ['tegen muur + springen', 'muursprong'],
  ['H', 'uitleg aan of uit'],
];

// De simpelste uitleg, voor bij de start (alleen op de computer).
const KORT = [
  ['pijltjes', 'lopen'],
  ['spatie', 'springen (3x snel = salto)'],
  ['X', 'aanval'],
  ['shift', 'dash'],
  ['omlaag bij bewoner', 'knuffelen'],
];

// Alleen in het eerste deel van elke wereld komt de uitleg vanzelf in beeld (Q 1-12). Elders alleen met H of '?'.
const EERSTE_DELEN = ['nieuwwest', 'oost1', 'zuidoost1', 'noord1', 'centraal1'];

const AANRAAK = [
  ['< >', 'lopen'],
  ['A', 'springen (langer = hoger)'],
  ['X', 'aanval'],
  ['v', 'bukken'],
  ['v bij bewoner', 'knuffelen'],
  ['v + A', 'door een dak naar beneden'],
  ['D', 'dash'],
  ['D + < > ^ v', 'dash in 8 richtingen'],
  ['D + v', 'grondstoot'],
  ['in de lucht v', 'stuiteren op vijand of blok', 'stuiteren'],
  ['^ bij een wolkje', 'praten'],
  ['X, A of ^ bij een deur', 'naar binnen'],
  ['nog eens A in de lucht', 'dubbelsprong', 'dubbelsprong'],
  ['3x A op de landing', 'drie-sprong (derde = salto)'],
  ['X 1 sec vasthouden', 'bliksemschot', 'bliksem'],
  ['R vasthouden', 'rankenhaak', 'haak'],
  ['?', 'uitleg aan of uit'],
];

// Met een controller (Q 13-12, systems/Controller.js): PS4-namen, Xbox zit op dezelfde plekken.
const CONTROLLER = [
  ['stick/pijltjes', 'lopen'],
  ['kruisje', 'springen (langer = hoger)'],
  ['omhoog', 'omhoog kijken (+ vierkant: omhoog slaan)'],
  ['vierkant', 'aanval'],
  ['omlaag', 'bukken'],
  ['omlaag bij bewoner', 'knuffelen'],
  ['omlaag + kruisje', 'door een dak naar beneden'],
  ['rondje of R1', 'dash (vasthouden = rennen)'],
  ['rondje + richting', 'dash in 8 richtingen'],
  ['rondje + omlaag', 'grondstoot'],
  ['in de lucht omlaag', 'stuiteren op vijand of blok', 'stuiteren'],
  ['omhoog bij wolkje of deur', 'praten of naar binnen'],
  ['vierkant 1 sec vasthouden', 'bliksemschot', 'bliksem'],
  ['driehoek of L1 vasthouden', 'rankenhaak', 'haak'],
  ['nog eens kruisje in de lucht', 'dubbelsprong', 'dubbelsprong'],
  ['3x kruisje op de landing', 'drie-sprong: hoger, derde = salto'],
  ['OPTIONS / SHARE', 'pauze / uitleg aan of uit'],
];
const CONTROLLER_KORT = [
  ['stick/pijltjes', 'lopen'],
  ['kruisje', 'springen (3x snel = salto)'],
  ['vierkant', 'aanval'],
  ['rondje', 'dash'],
  ['omlaag bij bewoner', 'knuffelen'],
];

// Wat slaan is, per figuur (Q 1-12, systems/Figuren.js).
const AANVAL = { sterk: 'slaan met het zwaard', snel: 'stoten', ver: 'schijf gooien' };

export class Uitleg {
  constructor(scene, knoppen) {
    this.scene = scene;
    this.knoppen = knoppen;
    this.zelfDicht = false;   // al eens vanzelf verdwenen
    this.kort = true;         // bij de start: alleen de simpelste uitleg
    this.tekst = scene.add.text(200, 20, '', {
      fontFamily: 'monospace', fontSize: '6px', color: '#ffffff', lineSpacing: 0, // wordt VT323 12px (Lettertype.js)
      backgroundColor: 'rgba(0,0,0,0.8)', padding: { x: 8, y: 5 },
    }).setOrigin(0.5, 0).setDepth(80);

    // Hulpknop (Q 1-12: het grijze vraagteken naast de hartjes was onduidelijk): een eigen rond knopje rechtsboven,
    // naast munten en pauze, met op de laptop een klein H-toetsje erbij. Tikken of H = de besturing aan of uit.
    const kx = scene.volKnop ? 281 : 300, ky = 12;   // schuift op als de knop voor volledig scherm er is (Q 2-12)
    this.knop = scene.add.container(kx, ky).setDepth(80);
    const rond = scene.add.circle(0, 0, 7, 0x2e5a8a).setStrokeStyle(1, 0xefeae0);
    this.vraag = scene.add.text(0, 0, '?', { fontFamily: 'monospace', fontSize: '8px', color: '#ffffff', fontStyle: 'bold' }).setOrigin(0.5, 0.55);
    this.toets = scene.add.text(-11, 0, 'H', {
      fontFamily: 'monospace', fontSize: '6px', color: '#1a1423', backgroundColor: '#efeae0', padding: { x: 2, y: 0 },
    }).setOrigin(1, 0.5);
    this.knop.add([rond, this.vraag, this.toets]);
    scene.add.zone(kx - 4, ky, 30, 22).setInteractive().setDepth(81).on('pointerdown', () => this.wissel());
    scene.input.keyboard.on('keydown-H', () => this.wissel());

    this.vulTekst();
    if (this.aanraak) this.verberg();   // telefoon: geen uitleg bij de start
    const naam = scene.level && scene.level.levelNaam;
    if (naam && !EERSTE_DELEN.includes(naam)) this.verberg();
  }

  verberg() { this.zelfDicht = true; this.kort = false; this.tekst.setVisible(false); }

  vulTekst() {
    this.aanraak = this.knoppen.aan;
    this.pad = !this.aanraak && controllerAan();
    if (this.toets) this.toets.setVisible(!this.aanraak && !this.pad);   // H-toetsje alleen met toetsenbord
    const held = this.scene.level && this.scene.level.held;
    const kan = (held && held.vaardig) || {};
    const zwaard = !held || held.zwaard;
    const rijen = (this.aanraak ? AANRAAK : this.pad ? (this.kort ? CONTROLLER_KORT : CONTROLLER) : this.kort ? KORT : TOETSEN)
      .filter((r) => {
        if (!r[2]) return true;
        if (r[2] === 'bliksem' || r[2] === 'haak') return kan[r[2]] === true;   // krachten: alleen als je ze hebt
        return kan[r[2]] !== false && (r[2] !== 'stuiteren' || zwaard);
      })
      .map(([k, w]) => [k, w === 'aanval' ? (zwaard ? AANVAL[(held && held.fig && held.fig.id) || 'sterk'] : 'aanvallen') : w]);
    const breed = Math.max(...rijen.map((r) => r[0].length));
    this.tekst.setText(['BESTURING', ...rijen.map(([k, w]) => `${k.padEnd(breed)}  ${w}`)].join('\n'));
  }

  wissel() {
    if (this.tekst.visible) { this.tekst.setVisible(false); this.kort = false; return; }
    this.kort = false; this.zelfDicht = true;
    this.vulTekst(); this.tekst.setVisible(true);
  }

  // Elke frame: hoe ver de held al van de start is.
  bijwerken(afstand) {
    if (this.aanraak !== this.knoppen.aan || this.pad !== (!this.knoppen.aan && controllerAan())) {
      this.vulTekst();
      if (this.aanraak && !this.zelfDicht) this.verberg();
    }
    if (!this.zelfDicht && afstand > 220) this.verberg();
  }
}
