// Uitleg van de besturing. Staat bij de start in beeld en verdwijnt als je
// een stukje gelopen hebt. Met H of het vraagteken haal je hem terug.

const TOETSEN = [
  ['pijltjes', 'lopen'],
  ['spatie of pijl omhoog', 'springen (langer = hoger)'],
  ['X', 'slaan'],
  ['C of shift', 'dash'],
  ['in de lucht pijl omlaag', 'stuiteren op vijand of blok'],
  ['X, spatie of omhoog bij een wolkje', 'praten'],
  ['X, spatie of omhoog bij een deur', 'naar binnen'],
  ['nog eens springen in de lucht', 'dubbelsprong'],
  ['tegen muur + springen', 'muursprong'],
  ['H', 'uitleg aan of uit'],
];

const AANRAAK = [
  ['< >', 'lopen'],
  ['A', 'springen (langer = hoger)'],
  ['X', 'slaan'],
  ['D', 'dash'],
  ['in de lucht v', 'stuiteren op vijand of blok'],
  ['X, A of ^ bij een wolkje', 'praten'],
  ['X, A of ^ bij een deur', 'naar binnen'],
  ['nog eens A in de lucht', 'dubbelsprong'],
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

    this.vraag = scene.add.text(44, 6, '?', {
      fontFamily: 'monospace', fontSize: '10px', color: '#ffffff',
      backgroundColor: '#444444', padding: { x: 3, y: 0 },
    }).setDepth(80).setInteractive();
    this.vraag.on('pointerdown', () => this.wissel());
    scene.input.keyboard.on('keydown-H', () => this.wissel());

    this.vulTekst();
  }

  vulTekst() {
    this.aanraak = this.knoppen.aan;
    const rijen = this.aanraak ? AANRAAK : TOETSEN;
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
