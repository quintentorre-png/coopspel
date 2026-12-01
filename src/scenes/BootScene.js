// Laadt de echte art van het level (als die er is) en maakt grijze blokjes
// voor alles wat nog ontbreekt. Met ?grijs in de link is alles grijs.
import { GRIJS, TEGEL, HELD, HOOGTE, BREEDTE } from '../config.js';
import { geluid } from '../geluid/Geluid.js';
import { maakAchtergrondLagen } from '../systems/Parallax.js';
import { laadArt, maakAnimaties } from '../systems/Art.js';
import { kiesLevel } from '../levels/alle.js';
import { laadKaartArt, maakKaartTexturen } from '../kaart/laadKaartArt.js';
import { laadBaasNamen } from '../ui/BaasNaam.js';
import { naLaden } from '../systems/Wissel.js';
import { laadFiguren, zetFiguurAnims, huidigeFiguur } from '../systems/Figuren.js';

export class BootScene extends Phaser.Scene {
  constructor() { super('boot'); }

  preload() {
    this.keuze = kiesLevel();
    laadArt(this, this.keuze.art);
    laadKaartArt(this);
    laadBaasNamen(this);
    if (this.keuze.art) laadFiguren(this);   // De Snelle en De Verre (Q 1-12)
    // Grote munt (10 munten waard), voor alle werelden: tools/algemeen/maak_grote_munt.py
    this.load.spritesheet('munt_groot', 'assets/algemeen/munt_groot.png', { frameWidth: 16, frameHeight: 16 });
    geluid.laadAlles();   // effecten alvast klaarzetten, zodat het eerste geluid niet stil blijft
    this.laadBalk();
  }

  // Tijdens het laden een dun balkje onderin in plaats van een leeg zwart scherm (Q 1-12: "zwarte hapering").
  // Komt alles uit de opslag, dan is het maar een flits; het balkje verschijnt pas na 150 ms.
  laadBalk() {
    const b = 120; const x = (BREEDTE - b) / 2; const y = HOOGTE - 24;
    const rand = this.add.rectangle(x - 1, y - 1, b + 2, 5, 0xffffff, 0.25).setOrigin(0).setVisible(false);
    const vol = this.add.rectangle(x, y, 1, 3, 0xf2d16b).setOrigin(0).setVisible(false);
    const t0 = Date.now();
    this.load.on('progress', (p) => {
      vol.width = Math.max(1, b * p);
      if (Date.now() - t0 > 150) { rand.setVisible(true); vol.setVisible(true); }
    });
    this.load.once('complete', () => { rand.destroy(); vol.destroy(); });
  }

  create() {
    naLaden(this);   // na een wissel zonder herladen: oude plaatjes van het vorige deel weg (systems/Wissel.js)
    const g = this.add.graphics();

    // Alleen een grijs plaatje maken als er geen echte art voor is.
    const maak = (sleutel, b, h, teken) => {
      if (this.textures.exists(sleutel)) return;
      g.clear();
      teken(g);
      g.generateTexture(sleutel, b, h);
    };

    // Tegelset: index 0 leeg, index 1 grond, index 2 grond met bovenrand.
    maak('tegels', TEGEL * 3, TEGEL, (t) => {
      t.fillStyle(GRIJS.grond).fillRect(TEGEL, 0, TEGEL, TEGEL);
      t.lineStyle(1, 0x000000, 0.25).strokeRect(TEGEL + 0.5, 0.5, TEGEL - 1, TEGEL - 1);
      t.fillStyle(GRIJS.grond).fillRect(TEGEL * 2, 0, TEGEL, TEGEL);
      t.fillStyle(GRIJS.grondRand).fillRect(TEGEL * 2, 0, TEGEL, 3);
      t.lineStyle(1, 0x000000, 0.25).strokeRect(TEGEL * 2 + 0.5, 0.5, TEGEL - 1, TEGEL - 1);
    });

    maak('breekbaar', TEGEL, TEGEL, (t) => {
      t.fillStyle(GRIJS.breekbaar).fillRect(0, 0, TEGEL, TEGEL);
      t.lineStyle(1, 0x000000, 0.5).strokeRect(0.5, 0.5, TEGEL - 1, TEGEL - 1);
      t.lineBetween(3, 3, 13, 13).lineBetween(13, 3, 3, 13);
    });

    // Held: dun kader van 48x48 (zo groot wordt de sprite), met het echte raakvlak erin.
    maak('held', HELD.VLAK, HELD.VLAK, (t) => {
      t.lineStyle(1, GRIJS.heldVlak, 0.25).strokeRect(0.5, 0.5, HELD.VLAK - 1, HELD.VLAK - 1);
      const x = (HELD.VLAK - HELD.RAAK_B) / 2;
      const y = HELD.VLAK - HELD.RAAK_H;
      t.fillStyle(GRIJS.held).fillRect(x, y, HELD.RAAK_B, HELD.RAAK_H);
      // Oogje rechts, zodat je ziet welke kant de held op kijkt.
      t.fillStyle(0x000000).fillRect(x + HELD.RAAK_B - 4, y + 5, 2, 3);
    });

    // Grijze slag: een boogje (een zwaai), tot Art een echte slag levert.
    maak('slag', 28, 16, (t) => {
      t.lineStyle(3, 0xffffff, 0.85).beginPath().arc(4, 8, 20, -0.9, 0.9).strokePath();
      t.lineStyle(1, 0xffffff, 0.4).beginPath().arc(4, 8, 15, -0.7, 0.7).strokePath();
    });

    maak('vijand', TEGEL, TEGEL, (t) => {
      t.fillStyle(GRIJS.vijand).fillRect(0, 0, TEGEL, TEGEL);
      t.fillStyle(0x000000).fillRect(3, 4, 3, 3).fillRect(10, 4, 3, 3);
    });

    maak('persoon', HELD.VLAK, HELD.VLAK, (t) => {
      t.lineStyle(1, GRIJS.heldVlak, 0.15).strokeRect(0.5, 0.5, HELD.VLAK - 1, HELD.VLAK - 1);
      t.fillStyle(GRIJS.persoon).fillRect(23, 22, 18, 42);
      t.fillStyle(0x000000).fillRect(27, 28, 2, 3).fillRect(35, 28, 2, 3);
    });

    maak('munt', 8, 8, (t) => {
      t.fillStyle(GRIJS.munt).fillCircle(4, 4, 4);
      t.fillStyle(0x000000, 0.3).fillRect(3, 2, 2, 4);
    });

    maak('vlag', TEGEL, TEGEL * 3, (t) => {
      t.fillStyle(GRIJS.vlag).fillRect(2, 0, 2, TEGEL * 3);
      t.fillRect(4, 1, 11, 9);
    });

    // Deur op ooghoogte (16 breed, 40 hoog) en het pijltje dat zegt: omhoog = naar binnen.
    maak('deur', 16, 40, (t) => {
      t.fillStyle(0x2e2e2e).fillRect(0, 0, 16, 40);
      t.fillStyle(0x4a4a4a).fillRect(2, 2, 12, 38);
      t.fillStyle(0x6a6a6a).fillRect(4, 5, 8, 10);
      t.fillStyle(0xdddddd).fillRect(11, 22, 2, 2);
    });
    // Grote houten binnendeur op de maat van de held (Q 30-11: de oude deurtjes waren te klein en lelijk).
    // Kozijn, twee panelen, een glazen ruitje bovenin en een koperen klink.
    maak('deur_groot', 30, 62, (t) => {
      t.fillStyle(0x2a1a14).fillRect(0, 0, 30, 62);                 // donkere rand
      t.fillStyle(0xe8dcc4).fillRect(1, 1, 28, 61);                 // licht kozijn
      t.fillStyle(0xc9b896).fillRect(1, 1, 28, 2).fillRect(1, 1, 2, 61).fillRect(27, 1, 2, 61);
      t.fillStyle(0x2a1a14).fillRect(4, 4, 22, 58);                 // deurblad: rand
      t.fillStyle(0x8a4a2c).fillRect(5, 5, 20, 57);                 // hout
      t.fillStyle(0x9c5a36).fillRect(5, 5, 20, 2).fillRect(5, 5, 2, 57);   // licht
      // Ruitje bovenin
      t.fillStyle(0x2a1a14).fillRect(8, 8, 14, 16);
      t.fillStyle(0x9fd0e8).fillRect(9, 9, 12, 14);
      t.fillStyle(0xd8f0ff).fillRect(10, 10, 3, 5).fillRect(14, 10, 1, 3);
      t.fillStyle(0x2a1a14).fillRect(15, 9, 1, 14).fillRect(9, 15, 12, 1);
      // Paneel onderin
      t.fillStyle(0x6e3a22).fillRect(8, 30, 14, 26);
      t.fillStyle(0x7a4428).fillRect(9, 31, 12, 24);
      t.fillStyle(0x9c5a36).fillRect(9, 31, 12, 1);
      // Klink
      t.fillStyle(0x2a1a14).fillRect(20, 28, 5, 3);
      t.fillStyle(0xf2b33d).fillRect(20, 28, 4, 2);
      // Drempel
      t.fillStyle(0x5a4a3a).fillRect(2, 60, 26, 2);
    });
    maak('pijlOmhoog', 11, 11, (t) => {
      t.fillStyle(0xffffff).fillRect(0, 0, 11, 11);
      t.fillStyle(0x000000).fillTriangle(5.5, 2, 1.5, 7, 9.5, 7).fillRect(4, 7, 3, 3);
    });

    maak('praatwolkje', 9, 11, (t) => {
      t.fillStyle(0xffffff).fillRect(0, 0, 9, 8).fillRect(3, 8, 3, 3);
      t.fillStyle(0x000000).fillRect(4, 1, 1, 4).fillRect(4, 6, 1, 1);
    });

    // Leeg portret van 64x64: hier komt later het hoofd van de spreker.
    maak('portret', 64, 64, (t) => {
      t.fillStyle(0x444444).fillRect(0, 0, 64, 64);
      t.fillStyle(0x777777).fillCircle(32, 28, 16).fillRect(14, 46, 36, 18);
      t.lineStyle(1, 0xcccccc).strokeRect(0.5, 0.5, 63, 63);
    });

    // Roze hartje dat opstijgt bij een knuffel.
    maak('liefde', 7, 6, (t) => {
      t.fillStyle(0xff5d8f).fillRect(1, 0, 2, 1).fillRect(4, 0, 2, 1).fillRect(0, 1, 7, 2).fillRect(1, 3, 5, 1)
        .fillRect(2, 4, 3, 1).fillRect(3, 5, 1, 1);
      t.fillStyle(0xffffff).fillRect(1, 1, 1, 1);
    });
    // Het coöperatiezwaard, tot de ontwerpers een echt plaatje leveren (punt naar rechts).
    maak('zwaard', 30, 10, (t) => {
      t.fillStyle(0x222222).fillRect(0, 3, 30, 4);
      t.fillStyle(0xdfe8f0).fillRect(9, 4, 19, 2);
      t.fillStyle(0xffffff).fillRect(10, 4, 16, 1).fillRect(28, 4, 1, 1);
      t.fillStyle(0xe8b33a).fillRect(7, 0, 2, 10);
      t.fillStyle(0x8a5a2b).fillRect(1, 4, 6, 2);
      t.fillStyle(0xff5d8f).fillRect(0, 4, 1, 2);
    });
    // Ladder (herhaalt naar beneden): twee stijlen en elke 6 pixels een sport.
    maak('ladder', 14, 6, (t) => {
      t.fillStyle(0x3b2a1e).fillRect(0, 0, 3, 6).fillRect(11, 0, 3, 6);
      t.fillStyle(0x8a6a44).fillRect(1, 0, 1, 6).fillRect(12, 0, 1, 6);
      t.fillStyle(0x3b2a1e).fillRect(3, 2, 8, 2);
      t.fillStyle(0xb08a5a).fillRect(3, 2, 8, 1);
    });
    // Levens: rood hartje met donkere rand en een glimpje; leeg hartje is donker.
    const HART = [
      '.XX.XX.',
      'XooXooX',
      'XowoooX',
      'XoooooX',
      '.XoooX.',
      '..XoX..',
      '...X...',
    ];
    const tekenHart = (t, kleuren) => HART.forEach((rij, y) => [...rij].forEach((c, x) => {
      if (kleuren[c] === undefined) return;
      t.fillStyle(kleuren[c]).fillRect(x, y, 1, 1);
    }));
    maak('hart', 7, 7, (t) => tekenHart(t, { X: 0x2a0a12, o: 0xe8344e, w: 0xffd0d8 }));
    maak('hartLeeg', 7, 7, (t) => tekenHart(t, { X: 0x2a0a12, o: 0x5a4a50, w: 0x5a4a50 }));

    maak('knop', 30, 30, (t) => {
      // Donker met witte rand: ook goed te zien op een drukke achtergrond.
      t.fillStyle(0x000000, 0.35).fillCircle(15, 15, 15);
      t.lineStyle(1, 0xffffff, 0.8).strokeCircle(15, 15, 14);
    });

    maakAchtergrondLagen(g, HOOGTE);

    g.destroy();
    this.maakTegelset();
    maakAnimaties(this);
    zetFiguurAnims(this, huidigeFiguur(this));   // de held_-animaties met de beelden van de gekozen figuur
    maakKaartTexturen(this);
    // Gewone speellink: meteen Nieuw-West, zoals altijd. Met ?test de speeltuin, met ?level=naam dat level.
    // Titelscherm en kaart staan (nog) los om te testen: ?menu = titelscherm, ?kaart = meteen de kaart.
    // ?level=naam&wereld=naam komt van de kaart (als een level andere art nodig had). Oude ?reis-links ook.
    const zoek = new URLSearchParams(location.search);
    if (zoek.has('reis')) this.scene.start('level', { level: this.keuze.naam, vanKaart: this.keuze.naam });
    else if (zoek.get('wereld')) this.scene.start('level', { level: this.keuze.naam, vanKaart: zoek.get('wereld') });
    else if (zoek.has('menu') || zoek.has('spel') || zoek.has('ranglijst')) this.scene.start('titel');
    else if (zoek.has('kaart')) this.scene.start('kaart');
    else if (zoek.has('void-film')) this.scene.start('void');   // de void los bekijken (Q 1-12, systems/Hoop.js)
    else if (zoek.has('kies')) this.scene.start('kies', { los: true });   // het keuzescherm los testen
    else this.scene.start('level', { level: this.keuze.naam });
  }

  // Alle tegelsoorten in één rij, zodat de tilemap ze kan gebruiken (zie TEGELSETS in Levelbouwer).
  // Zonder art voor een soort: de gewone (grijze) straattegels.
  maakTegelset() {
    const doek = this.textures.createCanvas('tegels_alle', TEGEL * 12, TEGEL);
    const ctx = doek.getContext();
    const teken = (sleutel, bronX, plek) => {
      const bron = this.textures.exists(sleutel) ? sleutel : 'tegels';
      const img = this.textures.get(bron).getSourceImage();
      ctx.drawImage(img, bron === 'tegels' && sleutel === 'vloer' ? TEGEL * 2 : bronX, 0, TEGEL, TEGEL, plek * TEGEL, 0, TEGEL, TEGEL);
    };
    // 1-2 straat, 3-4 losse blokken (platform), 5-6 school, 7 vloer binnen, 8-9 markt, 10-11 park.
    teken('tegels', TEGEL, 1); teken('tegels', TEGEL * 2, 2);
    teken('tegels_platform', TEGEL, 3); teken('tegels_platform', TEGEL * 2, 4);
    teken('tegels_school', TEGEL, 5); teken('tegels_school', TEGEL * 2, 6);
    teken('vloer', 0, 7);
    // 8-9 klinkers (markt), 10-11 gras (park). Zonder eigen plaatje: straattegels.
    teken('tegels_markt', TEGEL, 8); teken('tegels_markt', TEGEL * 2, 9);
    teken('tegels_park', TEGEL, 10); teken('tegels_park', TEGEL * 2, 11);
    doek.refresh();
  }
}
