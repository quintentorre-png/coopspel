// Dialoogpaneel onderin beeld. Links het hoofd van de spreker (64x64),
// rechts de naam en de tekst, die letter voor letter verschijnt.
import { BREEDTE, HOOGTE, GRIJS } from '../config.js';
import { metNaam, sprekerNaam } from '../systems/Naam.js';
import { praatLetter } from '../geluid/Praatgeluid.js';
import { markeer, KLEUR } from '../systems/Markeer.js';
import { huidigeFiguur } from '../systems/Figuren.js';

const PANEEL_H = 76;
const RAND = 4;
const LETTERS_PER_SEC = 45;
// Niet oneindig snel doorklikken (Q 2-12): anders mis je zo het hele coöperatieverhaal.
// Drukken terwijl de tekst verschijnt maakt het schrijven sneller, maar slaat het niet over: je ziet elk vakje
// helemaal uitgeschreven. Daarna blijft het vol vakje even staan (langer bij meer tekst) voor je verder kunt.
// Het pijltje verschijnt pas als je verder mag.
const SNEL_LETTERS_PER_SEC = 110; // na een druk tijdens het schrijven
const LEZEN_MIN = 0;              // zo lang staat een vol vakje minstens in beeld
const LEZEN_PER_LETTER = 0.01;    // plus een beetje per letter
const LEZEN_MAX = 0.55;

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
    // De tekst breken we zelf af (letters zijn allemaal even breed), zodat namen een eigen kleur kunnen krijgen.
    this.stijl = { fontFamily: 'monospace', fontSize: '8px', color: '#dddddd', lineSpacing: 2 };
    this.tekst = scene.add.text(tekstX, y + 20, '', this.stijl);
    const maat = scene.add.text(0, 0, 'M a'.repeat(20) + '\nM', this.stijl);
    const een = scene.add.text(0, 0, 'M', this.stijl);
    this.letterB = (maat.width - een.width) / 59 ;  // 60 tekens, ook spaties
    this.regelH = maat.height - een.height;
    maat.destroy(); een.destroy();
    this.perRegel = Math.floor((BREEDTE - tekstX - RAND - 8) / this.letterB);
    // Past de zin niet in het vak, dan in stukjes (bladzijden): eerst de eerste regels, met de knop de rest.
    this.perBlad = Math.max(1, Math.floor((PANEEL_H - 20 - 4) / this.regelH));
    this.tekstX = tekstX; this.tekstY = y + 20;
    this.kleurStukjes = [];
    this.pijltje = scene.add.text(BREEDTE - RAND - 12, y + PANEEL_H - 13, 'v', { fontFamily: 'monospace', fontSize: '8px', color: '#ffffff' });
    scene.tweens.add({ targets: this.pijltje, alpha: 0.2, yoyo: true, repeat: -1, duration: 350 });

    this.groep.add([paneel, this.portret, this.naam, this.tekst, this.pijltje]);
    this.regels = [];
    this.nr = 0;
    this.getoond = 0;
    this.klaar = null;
    this.sinds = 0;      // hoe lang dit vakje (bladzijde) al open is
    this.volSinds = 0;   // hoe lang het hele vakje al in beeld staat
  }

  // Hoe lang een vol vakje moet blijven staan voor je verder kunt.
  leesTijd() {
    const [van, tot] = this.bladGrenzen();
    return Math.min(LEZEN_MAX, LEZEN_MIN + (tot - van) * LEZEN_PER_LETTER);
  }

  get magVerder() { return this.getoond >= this.bladGrenzen()[1] && this.volSinds >= this.leesTijd(); }

  nieuwBlad() { this.sinds = 0; this.volSinds = 0; this.snel = false; }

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
    this.spreker = regel.spreker;
    this.naam.setText(sprekerNaam(regel.spreker));
    // Portret: eigen sleutel in de regel, anders 'portret_' + spreker (bijv. portret_cwb-man), anders grijs.
    const t = this.scene.textures;
    const opNaam = `portret_${regel.spreker.toLowerCase().replace(/\s+/g, '-')}`;
    // Jij: het hoofd van de figuur die je nu speelt (De Sterke, De Snelle of De Schutter, ook na wisselen; Q 3-12).
    const jij = regel.spreker === 'Jij' ? `portret_fig_${huidigeFiguur(this.scene)}` : null;
    const sleutel = [jij, regel.portret, opNaam].find((k) => k && t.exists(k)) || 'portret';
    this.portret.setTexture(sleutel);
    const { tekst, stukken } = markeer(metNaam(regel.tekst));
    this.volledig = tekst;
    this.stukken = stukken;
    this.breekAf();
    this.blad = 0;
    this.getoond = 0;
    this.vorigeGetoond = -1;
    this.tekst.setText('');
    this.pijltje.setVisible(false);
    this.nieuwBlad();
  }

  // Knop ingedrukt: eerst de hele zin tonen, daarna naar de volgende.
  // Bladzijde: [eerste letter, na de laatste letter] van de regels die nu in het vak passen.
  bladGrenzen() {
    const r = this.regelsTekst; const van = this.blad * this.perBlad;
    const tot = Math.min(r.length, van + this.perBlad) - 1;
    return [r[van] ? r[van][0] : 0, r[tot] ? (tot === r.length - 1 ? this.volledig.length : r[tot][1]) : this.volledig.length];
  }

  verder() {
    const [, eind] = this.bladGrenzen();
    if (this.getoond < eind) {
      this.snel = true;
      return;
    }
    if (!this.magVerder) return;
    if ((this.blad + 1) * this.perBlad < this.regelsTekst.length) {
      this.blad += 1;
      this.getoond = this.bladGrenzen()[0];
      this.vorigeGetoond = -1;
      this.nieuwBlad();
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
    this.sinds += dt;
    if (this.getoond >= this.bladGrenzen()[1]) this.volSinds += dt;
    if (this.getoond < this.volledig.length) {
      this.getoond = Math.min(this.volledig.length, this.getoond + (this.snel ? SNEL_LETTERS_PER_SEC : LETTERS_PER_SEC) * dt);
    }
    const n = Math.floor(this.getoond);
    if (n !== this.vorigeGetoond) {
      if (n > this.vorigeGetoond && n < this.volledig.length) praatLetter(this.spreker, this.volledig[n - 1]);   // tekstgeluidje
      this.vorigeGetoond = n; this.teken(n); }
    this.pijltje.setVisible(this.magVerder);
  }

  // Woorden over regels verdelen: elke regel = [begin, eind] in de tekst.
  breekAf() {
    const t = this.volledig; const max = this.perRegel;
    this.regelsTekst = [];
    let begin = 0;
    while (begin < t.length) {
      let eind = Math.min(t.length, begin + max);
      const nl = t.indexOf('\n', begin);
      if (nl !== -1 && nl < eind) eind = nl;
      else if (eind < t.length) {
        const spatie = t.lastIndexOf(' ', eind);
        if (spatie > begin) eind = spatie;
      }
      this.regelsTekst.push([begin, eind]);
      begin = eind;
      while (t[begin] === ' ' || t[begin] === '\n') begin += 1;
    }
  }

  // De eerste n letters tonen: gewone tekst in grijs, gemarkeerde namen in hun eigen kleur erover.
  teken(n) {
    const t = this.volledig;
    const gekleurd = new Array(t.length).fill(null);
    this.stukken.forEach((s) => { for (let i = s.van; i < s.tot; i++) gekleurd[i] = s.soort; });
    const regels = [];
    const stukjes = [];
    const eerste = this.blad * this.perBlad;
    this.regelsTekst.slice(eerste, eerste + this.perBlad).forEach(([b, e], r) => {
      let regel = '';
      for (let i = b; i < Math.min(e, n); i++) regel += gekleurd[i] ? ' ' : t[i];
      regels.push(regel);
      // aaneengesloten gekleurde stukjes op deze regel
      let i = b;
      while (i < Math.min(e, n)) {
        if (!gekleurd[i]) { i += 1; continue; }
        const soort = gekleurd[i]; const van = i;
        while (i < Math.min(e, n) && gekleurd[i] === soort) i += 1;
        stukjes.push({ x: van - b, r, tekst: t.slice(van, i), soort });
      }
    });
    this.tekst.setText(regels.join('\n'));
    while (this.kleurStukjes.length < stukjes.length) {
      const k = this.scene.add.text(0, 0, '', this.stijl);
      this.groep.add(k); this.kleurStukjes.push(k);
    }
    this.kleurStukjes.forEach((k, i) => {
      const s = stukjes[i];
      if (!s) { k.setVisible(false); return; }
      k.setVisible(true).setText(s.tekst).setColor(KLEUR[s.soort])
        .setPosition(this.tekstX + s.x * this.letterB, this.tekstY + s.r * this.regelH);
      // Hoop gloeit (Q 3-12): een witte gloed eromheen, die ook in zwart-wit te zien is.
      if (s.soort === 'h') k.setShadow(0, 0, '#ffffff', 4, false, true).setFontStyle('bold');
      else k.setShadow(0, 0, '#000000', 0, false, false).setFontStyle('normal');
    });
  }
}
