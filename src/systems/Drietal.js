// Met z'n vijven in Ru Paré (Q 1-12): je stapt binnen met je eigen figuur, daarna komen de twee anderen ook
// binnen (zelfde deur). Ze lopen achter je aan. Na het gesprek krijgen jullie alle drie tegelijk je spullen van
// de Community Wealth Building man en de Ru Paré-vrouw: het zwaard, de bokshandschoenen en de twee zonneschijven.
// Jullie houden ze omhoog, een high five ("SAMEN!"), en de twee anderen blijven staan als maatjes (Maatjes.js).
// Gebruik: in een level systemen: [maakDrietal] en drietal: { kamer: 'buurtkamer' }. LevelScene.krijgZwaard roept
// scene.drietal.geefSpullen() en scene.drietal.samen() aan.
import { VOLGORDE, FIGUREN, VUIST, kiesAnim, huidigeFiguur, maakItem } from './Figuren.js';
import { geluid } from '../geluid/Geluid.js';

const LOOP = 95;          // looptempo van de twee anderen (pixels per seconde)
const AFSTAND = [38, 80]; // hoe ver ze achter je blijven staan (Q 1-12: meer ruimte ertussen)

// De voeten staan in elk beeld op dezelfde plek (64 breed: x 25, 96 breed met wapen: x 29). Daar zetten we het
// ankerpunt, zodat iemand niet verspringt als hij iets in de hand krijgt.
export function voeten(a) {
  const b = a.frame.realWidth;
  a.setOrigin((b > 64 ? 29.5 : 25.5) / b, 1);
}

export function maakDrietal(scene, levelData) {
  const d = new Drietal(scene, (levelData.drietal && levelData.drietal.kamer) || 'buurtkamer');
  scene.drietal = d;
  return d;
}

class Drietal {
  constructor(scene, kamer) {
    this.scene = scene;
    this.kamer = kamer;
    this.anderen = [];
    this.binnen = false;
    this.klaar = false;
    this.wacht = 0;
  }

  bijwerken(dt) {
    const s = this.scene; const held = s.held;
    if (this.klaar || !held || held.zwaard) return;
    // Net binnen? Even wachten tot de deur dicht is, dan komen de anderen.
    if (!this.binnen) {
      if (s.kamer && s.kamer.naam === this.kamer && !s.doorDeur && held.opGrond) {
        this.wacht += dt * 1000;
        if (this.wacht > 700) { this.komBinnen(); this.binnenkomstFilm(); }
      }
      return;
    }
    if (this.ceremonie) return;
    // Achter je aan lopen (ze staan altijd aan de kant van de deur, links van je).
    this.anderen.forEach((a, i) => {
      if (!a.binnenGekomen) return;
      const doel = held.x - AFSTAND[i];
      const dx = doel - a.x;
      if (Math.abs(dx) > 3) {
        a.x += Math.sign(dx) * Math.min(Math.abs(dx), LOOP * dt);
        a.setFlipX(dx < 0);
        this.speel(a, 'lopen');
      } else {
        a.setFlipX(held.x < a.x);
        this.speel(a, 'stil');
      }
    });
  }

  speel(a, staat, metWapen = false) {
    const k = kiesAnim(this.scene, a.fig, staat, metWapen);
    if (k && (!a.anims.currentAnim || a.anims.currentAnim.key !== k)) { a.play(k); voeten(a); }
  }

  komBinnen() {
    this.binnen = true;
    const s = this.scene; const held = s.held;
    const eigen = held.fig ? held.fig.id : huidigeFiguur(s);
    const wie = VOLGORDE.filter((id) => id !== eigen);
    // Waar je binnenkwam: daar is de deur.
    const deurX = held.x; const vloer = held.y;
    wie.forEach((id, i) => {
      // Q 3-12: eerst meteen hun eigen beeld (de animatiesleutel als plaatje gaf een groen-zwart vlak), en onzichtbaar
      // tot ze door de deur komen.
      const a = s.add.sprite(deurX, vloer, 'held').setOrigin(0.5, 1).setScale(0.9).setDepth(9).setAlpha(0).setVisible(false);
      a.fig = id;
      this.speel(a, 'stil');
      this.anderen.push(a);
      // Na elkaar binnenkomen: even oplichten bij de deur (zoals jij net).
      s.time.delayedCall(250 + i * 650, () => {
        if (!a.active) return;
        geluid.effect('springen', { toon: 0.8, volume: 0.3 });
        a.setVisible(true);
        s.tweens.add({ targets: a, alpha: 1, duration: 220 });
        a.binnenGekomen = true;
        this.zegHoi(a, i === 0 ? 'Wacht op ons!' : 'Wij doen ook mee!');
      });
    });
  }

  // Q 3-12: zodra je Ru Paré binnenkomt begint een filmpje. Jij staat stil (filmbalken), de twee anderen komen
  // binnen en lopen achter je, en dan beginnen de Ru Paré-vrouw en de Community Wealth Building man al tegen je te
  // praten. Je hoeft niet eerst naar ze toe te lopen. Na het gesprek krijg je het zwaard (zwaardNaGesprek).
  binnenkomstFilm() {
    const s = this.scene; const held = s.held;
    const gastheren = s.lvl.personen.filter((p) => p.eindigtLevel);
    if (!gastheren.length || !s.levelData.missie) return;
    s.inGesprek = true; s.filmBezig = true;
    s.physics.pause(); held.setVelocity(0, 0); if (held.naloop) held.naloop();
    gastheren.forEach((p) => { p.alGesproken = true; p.toonWolkje(false); });
    const hud = s.hud && s.hud.add ? s.hud : s;
    const balken = [0, 1].map((i) => hud.add.rectangle(0, i ? 224 : 0, 400, 20, 0x000000).setOrigin(0, i ? 0 : 1)
      .setScrollFactor(0).setDepth(44));
    hud.tweens.add({ targets: balken[0], y: 20, duration: 400, ease: 'Sine.out' });
    hud.tweens.add({ targets: balken[1], y: 204, duration: 400, ease: 'Sine.out' });
    // De anderen lopen naar hun plek achter je (het gewone meelopen staat stil tijdens een filmpje).
    this.anderen.forEach((a, i) => {
      s.time.delayedCall(250 + i * 650 + 250, () => {
        if (!a.active) return;
        // Niet buiten de kamer (vlak bij de deur is er weinig ruimte): dan wat dichter op elkaar.
        const links = (s.kamer ? s.kamer.links : 0) + 14 + (this.anderen.length - 1 - i) * 22;
        const doel = Math.max(held.x - AFSTAND[i], links);
        this.speel(a, 'lopen'); a.setFlipX(doel < a.x);
        s.tweens.add({ targets: a, x: doel, duration: Math.max(200, Math.abs(doel - a.x) / LOOP * 1000),
          onComplete: () => { a.setFlipX(held.x < a.x); this.speel(a, 'stil'); } });
      });
    });
    // Jij kijkt naar hen.
    held.kijkt = gastheren[0].x < held.x ? -1 : 1; held.setFlipX(held.kijkt < 0);
    s.time.delayedCall(2200, () => {
      s.filmBezig = false; s.inGesprek = false;
      s.startGesprek(s.levelData.missie, true, () => {
        balken.forEach((b, i) => hud.tweens.add({ targets: b, y: i ? 224 : 0, duration: 300, onComplete: () => b.destroy() }));
      });
    });
  }

  zegHoi(a, tekst) {
    const s = this.scene;
    const t = s.add.text(a.x, a.y - 62, tekst, {
      fontFamily: 'monospace', fontSize: '7px', color: '#ffffff', backgroundColor: 'rgba(26,20,35,0.8)', padding: { x: 3, y: 2 },
    }).setOrigin(0.5, 1).setDepth(31);
    s.tweens.add({ targets: t, y: t.y - 4, alpha: 0, delay: 1300, duration: 400, onComplete: () => t.destroy() });
  }

  // De twee anderen krijgen tegelijk met jou hun spullen: die dalen uit de lucht naar hun hand.
  geefSpullen() {
    const s = this.scene;
    if (!this.binnen) this.komMeteen();
    this.ceremonie = true;
    // Netjes op een rij: links van jou en van de Ru Paré-vrouw, zodat jullie er met z'n vijven staan.
    const gastvrouw = Math.min(...s.lvl.personen.filter((p) => p.eindigtLevel).map((p) => p.x), Infinity);
    const links = Math.min(s.held.x, gastvrouw);
    this.anderen.forEach((a, i) => {
      const doel = links - AFSTAND[i] - (gastvrouw <= s.held.x ? 6 : 0);
      if (Math.abs(doel - a.x) > 2) {
        a.setFlipX(doel < a.x);
        this.speel(a, 'lopen');
        s.tweens.add({ targets: a, x: doel, duration: Math.min(900, Math.abs(doel - a.x) * 8), onComplete: () => { a.setFlipX(false); this.speel(a, 'stil'); } });
      } else { a.setFlipX(false); this.speel(a, 'stil'); }
    });
    this.anderen.forEach((a) => {
      const v = VUIST[a.fig];
      const i = this.anderen.indexOf(a);
      const doelX = links - AFSTAND[i] - (gastvrouw <= s.held.x ? 6 : 0) + (v.x - 29.5) * 0.9; const doelY = a.y - (64 - v.y) * 0.9;
      const ding = maakItem(s, a.fig, doelX, s.cameras.main.worldView.top - 20).setDepth(30);   // De Schutter: twee schijven
      s.tweens.add({ targets: ding, angle: 720, duration: 1400, ease: 'Cubic.easeOut' });
      s.tweens.add({
        targets: ding, y: doelY, duration: 1400, ease: 'Cubic.easeOut',
        onComplete: () => {
          ding.destroy();
          // Pakken en omhoog houden (het laatste beeld van de omhoog-animatie met wapen).
          const k = kiesAnim(s, a.fig, 'omhoog', true);
          if (k) { a.play(k); voeten(a); const b = a.anims.currentAnim.frames; a.anims.pause(b[b.length - 1]); }
          const g = s.add.circle(doelX, doelY, 5, 0xfff4b0, 0.8).setDepth(29);
          s.tweens.add({ targets: g, alpha: 0, scale: 6, duration: 500, onComplete: () => g.destroy() });
          const t = s.add.text(a.x, a.y - 74 - i * 11, FIGUREN[a.fig].wapen, {
            fontFamily: 'monospace', fontSize: '7px', color: '#fff4b0', backgroundColor: 'rgba(0,0,0,0.6)', padding: { x: 3, y: 1 },
          }).setOrigin(0.5, 1).setDepth(31);
          s.tweens.add({ targets: t, y: t.y - 6, alpha: 0, delay: 900, duration: 500, onComplete: () => t.destroy() });
        },
      });
    });
  }

  // Als je het gesprek begint voor ze binnen waren (kan bijna niet): dan staan ze er meteen.
  komMeteen() {
    this.komBinnen();
    const held = this.scene.held;
    this.anderen.forEach((a, i) => { a.binnenGekomen = true; a.setAlpha(1); a.x = held.x - AFSTAND[i]; });
  }

  // High five, en daarna blijven de twee anderen hier staan als maatjes (Maatjes.js): omhoog bij hen = inwisselen.
  samen() {
    const s = this.scene; const held = s.held;
    this.klaar = true;
    const t = s.add.text(held.x - 16, held.body.top - 30, 'SAMEN!', {
      fontFamily: 'monospace', fontSize: '12px', fontStyle: 'bold', color: '#ffe14a', stroke: '#1a1423', strokeThickness: 3,
    }).setOrigin(0.5, 1).setDepth(32).setScale(0.3);
    s.tweens.add({ targets: t, scale: 1, duration: 260, ease: 'Back.easeOut' });
    s.tweens.add({ targets: t, alpha: 0, y: t.y - 10, delay: 1400, duration: 400, onComplete: () => t.destroy() });
    geluid.effect('munt', { toon: 1.3 });
    s.hartjes && s.hartjes(held.x - 16, held.body.top - 6, 5);
    s.time.delayedCall(900, () => {
      if (s.maatjes) s.maatjes.neem(this.anderen);
      this.anderen = [];
    });
  }

  zetTerug() { /* niets: na een val blijven ze waar ze zijn */ }
}
