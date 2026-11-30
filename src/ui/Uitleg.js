// Uitleg van de besturing. Staat bij de start in beeld en verdwijnt als je
// een stukje gelopen hebt. Met H of het vraagteken haal je hem terug.
import { HELD } from '../config.js';

// Elke rij: [toets, wat het doet, alleen als (vaardigheid)]. 'aanval' wordt slaan of knuffelen.
const TOETSEN = [
  ['pijltjes', 'lopen'],
  ['spatie', 'springen (langer = hoger)'],
  ['pijl omhoog', 'omhoog kijken (+ X: omhoog slaan)'],
  ['X', 'aanval'],
  ['pijl omlaag', 'bukken'],
  ['omlaag + spatie', 'door een dak naar beneden'],
  ['shift', 'dash (vasthouden = rennen)'],
  ['in de lucht pijl omlaag', 'stuiteren op vijand of blok', 'stuiteren'],
  ['pijl omhoog bij een wolkje', 'praten'],
  ['X, spatie of omhoog bij een deur', 'naar binnen'],
  ['C', 'bliksemschot', 'bliksem'],
  ['D vasthouden', 'rankenhaak', 'haak'],
  ['nog eens springen in de lucht', 'dubbelsprong', 'dubbelsprong'],
  ['tegen muur + springen', 'muursprong'],
  ['H', 'uitleg aan of uit'],
];

const AANRAAK = [
  ['< >', 'lopen'],
  ['A', 'springen (langer = hoger)'],
  ['X', 'aanval'],
  ['v', 'bukken'],
  ['v + A', 'door een dak naar beneden'],
  ['D', 'dash'],
  ['in de lucht v', 'stuiteren op vijand of blok', 'stuiteren'],
  ['^ bij een wolkje', 'praten'],
  ['X, A of ^ bij een deur', 'naar binnen'],
  ['nog eens A in de lucht', 'dubbelsprong', 'dubbelsprong'],
  ['B', 'bliksemschot', 'bliksem'],
  ['R vasthouden', 'rankenhaak', 'haak'],
  ['?', 'uitleg aan of uit'],
];

export class Uitleg {
  constructor(scene, knoppen) {
    this.scene = scene;
    this.knoppen = knoppen;
    this.zelfDicht = false;   // al eens vanzelf verdwenen
    this.tekst = scene.add.text(200, 22, '', {
      fontFamily: 'monospace', fontSize: '8px', color: '#ffffff', lineSpacing: 3,
      backgroundColor: 'rgba(0,0,0,0.75)', padding: { x: 8, y: 6 },
    }).setOrigin(0.5, 0).setDepth(80);

    this.vraag = scene.add.text(12 + ((scene.level && scene.level.maxLevens) || HELD.LEVENS) * 9, 6, '?', {
      fontFamily: 'monospace', fontSize: '10px', color: '#ffffff',
      backgroundColor: '#444444', padding: { x: 3, y: 0 },
    }).setDepth(80).setInteractive();
    this.vraag.on('pointerdown', () => this.wissel());
    scene.input.keyboard.on('keydown-H', () => this.wissel());

    this.vulTekst();
  }

  vulTekst() {
    this.aanraak = this.knoppen.aan;
    const held = this.scene.level && this.scene.level.held;
    const kan = (held && held.vaardig) || {};
    const zwaard = !held || held.zwaard;
    const rijen = (this.aanraak ? AANRAAK : TOETSEN)
      .filter((r) => {
        if (!r[2]) return true;
        if (r[2] === 'bliksem' || r[2] === 'haak') return kan[r[2]] === true;   // krachten: alleen als je ze hebt
        return kan[r[2]] !== false && (r[2] !== 'stuiteren' || zwaard);
      })
      .map(([k, w]) => [k, w === 'aanval' ? (zwaard ? 'slaan met het zwaard' : 'knuffelen') : w]);
    const breed = Math.max(...rijen.map((r) => r[0].length));
    this.tekst.setText(['BESTURING', ...rijen.map(([k, w]) => `${k.padEnd(breed)}  ${w}`)].join('\n'));
  }

  wissel() { this.tekst.setVisible(!this.tekst.visible); }

  // Elke frame: hoe ver de held al van de start is.
  bijwerken(afstand) {
    if (this.aanraak !== this.knoppen.aan) this.vulTekst();
    if (!this.zelfDicht && afstand > 220) {
      this.zelfDicht = true;
      this.tekst.setVisible(false);
    }
  }
}
