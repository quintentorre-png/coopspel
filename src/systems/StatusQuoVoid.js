// Status Quo, de eerste keer (Q 1-12): hij is onverslaanbaar.
// Je zwaard doet niks: raak je hem, dan lost hij op in rook en staat hij ergens anders op het plein, en lacht hij je uit.
// Na een paar keer zegt hij "wie denk je wel dat je bent?", zakt hij de grond in (hij is een void) en trekt hij jou mee:
// dan begint de VoidScene (zwart, schudden, zijn ogen), daarna is de wereld zwart-wit en kun je alleen naar Westpoort.
//
// En de tweede keer, met Radicale Hoop: hij spot weer, maar als je hem raakt is hij geschokt. Dan pas begint het
// echte gevecht (StatusQuo.start()).
//
// Wordt aangeroepen vanuit StatusQuo.bijwerken() op de plek waar het gevecht anders zou starten.
import { TEGEL } from '../config.js';
import { geluid } from '../geluid/Geluid.js';
import { muziekVoorLevel } from '../geluid/Muziekregie.js';
import { heeftHoop } from './Hoop.js';

const raakt = Phaser.Geom.Intersects.RectangleToRectangle;
const LACH = ['HAHAHA!', 'Mis!', 'Hihi. Nee.', 'Kietelt!', 'Is dat alles?'];
const PORTRET = (s) => (s.textures.exists('portret_statusquo_gg') ? 'portret_statusquo_gg' : 'portret_status_quo');

// Moet er nog een voorfase komen, of meteen het echte gevecht?
// Zolang de ceremonie in Ruigoord nog niet af is, staat dit hoofdstuk alleen aan met &hoofdstuk in de link
// (Q: nieuwe onderdelen eerst los testbaar). Daarna HOOFDSTUK_AAN = true, dan zit het in het gewone spel.
const HOOFDSTUK_AAN = false;
export function voorfaseNodig(sq) {
  if (!HOOFDSTUK_AAN && !new URLSearchParams(location.search).has('hoofdstuk')) return false;
  return !sq.voorfaseKlaar;
}

export function startVoorfase(sq) {
  sq.voorfaseKlaar = true;
  if (heeftHoop()) new Geschokt(sq); else new Onverslaanbaar(sq);
}

// Gemeenschappelijk: verschijnen, praten, en slagen opvangen.
class Voorfase {
  constructor(sq) {
    this.sq = sq; this.s = sq.scene; this.held = sq.held;
    sq.voorfase = this;
    const s = this.s;
    s.muziek = 'statusquo'; muziekVoorLevel(s);
    sq.beeld.setVisible(true).setAlpha(0);
    sq.rook(sq.beeld.x, sq.vloer, 14);
    s.tweens.add({ targets: sq.beeld, alpha: 1, duration: 450 });
    sq.filmAan();
    sq.kijkNaar((this.held.x + sq.beeld.x) / 2);
    // Het hek gaat achter je dicht, net als bij het echte gevecht.
    s.tweens.add({ targets: sq.hek, height: 7 * TEGEL, duration: 500, onUpdate: () => { sq.hek.setSize(10, sq.hek.height); sq.hek.setOrigin(0.5, 1); sq.hek.body.enable = true; sq.hek.body.updateFromGameObject(); } });
    s.time.delayedCall(900, () => {
      s.filmBezig = false;
      s.startGesprek(this.regels().map((r) => ({ spreker: 'Status Quo', portret: PORTRET(s), ...r })), false, () => {
        sq.kijkNaar(null); sq.filmUit(); this.klaar = true; this.wacht = 0;
      });
    });
  }

  // StatusQuo stuurt slagen en bliksem hierheen zolang de voorfase loopt.
  raak(vlak) {
    if (!this.klaar || this.bezig || !raakt(vlak, this.sq.vlak)) return false;
    this.geraakt();
    return true;
  }

  bijwerken() {}

  lach(tekst) { if (this.s.zegIets) this.s.zegIets(this.sq.beeld, tekst); }
}

// ---------------------------------------------------------------- de eerste keer
class Onverslaanbaar extends Voorfase {
  regels() {
    return [
      { tekst: 'Zo. Daar ben je dan. Helemaal van Nieuw-West tot hier, met je zwaard en je buren.' },
      { tekst: 'Toe maar. Sla maar. Ik sta hier al heel lang. Ik ga nergens heen.' },
    ];
  }

  geraakt() {
    const sq = this.sq; const s = this.s;
    this.raken = (this.raken || 0) + 1;
    geluid.effect('geraakt', { toon: 1.6 });
    // Geen schade: hij lost op in rook en staat ergens anders.
    this.bezig = true;
    sq.rook(sq.beeld.x, sq.vloer, 12);
    sq.beeld.setAlpha(0);
    const plekken = [sq.van + 4 * TEGEL, sq.midden, sq.tot - 4 * TEGEL];
    const ver = plekken.filter((x) => Math.abs(x - this.held.x) > 5 * TEGEL);
    const x = Phaser.Utils.Array.GetRandom(ver.length ? ver : plekken);
    s.time.delayedCall(380, () => {
      sq.beeld.setX(x).setFlipX(this.held.x < x);
      sq.rook(x, sq.vloer, 10);
      s.tweens.add({ targets: sq.beeld, alpha: 1, duration: 200 });
      this.lach(LACH[(this.raken - 1) % LACH.length]);
      this.bezig = false;
      if (this.raken >= 5) this.genoeg();
    });
  }

  bijwerken(dt) {
    // Slaat de speler niet? Dan na een tijdje toch het einde.
    if (!this.klaar || this.bezig || this.over) return;
    this.wacht += dt;
    if (this.wacht > 14) this.genoeg();
  }

  genoeg() {
    if (this.over) return;
    this.over = true; this.bezig = true;
    const sq = this.sq; const s = this.s;
    s.time.delayedCall(700, () => {
      sq.filmAan();
      sq.kijkNaar((this.held.x + sq.beeld.x) / 2);
      const regels = [
        { tekst: 'Klaar? Je zwaard doet niks. Je buren doen niks. Niemand doet iets.' },
        { tekst: 'Denk je nou echt dat je ooit de Status Quo kunt verslaan? Wie denk je wel dat je bent?' },
        { tekst: 'Kom. Ik laat je zien wat ik ben.' },
      ].map((r) => ({ spreker: 'Status Quo', portret: PORTRET(s), ...r }));
      s.time.delayedCall(500, () => {
        s.filmBezig = false;
        s.startGesprek(regels, false, () => { sq.filmAan(); this.zinken(); });
      });
    });
  }

  // Hij zakt de grond in als een zwart gat, en trekt jou mee.
  zinken() {
    const sq = this.sq; const s = this.s; const held = this.held;
    const gat = s.add.ellipse(sq.beeld.x, sq.vloer, 10, 4, 0x000000).setDepth(7);
    s.tweens.add({ targets: gat, width: 90, height: 12, duration: 900, ease: 'Cubic.out' });
    s.cameras.main.shake(1600, 0.008);
    geluid.effect('geraakt', { toon: 0.3 });
    s.tweens.add({ targets: sq.beeld, y: sq.vloer + 110, duration: 1100, ease: 'Cubic.in', delay: 300 });
    // Het gat kruipt naar jou toe en slokt je op.
    s.time.delayedCall(1300, () => {
      s.tweens.add({ targets: gat, x: held.x, width: 70, duration: 700, ease: 'Sine.inOut' });
      s.time.delayedCall(700, () => {
        s.tweens.add({ targets: held, y: held.y + 70, alpha: 0.2, duration: 900, ease: 'Cubic.in' });
        s.cameras.main.fadeOut(1100, 0, 0, 0);
        s.cameras.main.once('camerafadeoutcomplete', () => {
          s.scene.stop('hud');
          s.scene.start('void');
        });
      });
    });
  }
}

// ---------------------------------------------------------------- de tweede keer (met Radicale Hoop)
class Geschokt extends Voorfase {
  regels() {
    return [
      { tekst: 'Jij weer? Uit de void gekropen, helemaal in je eentje?' },
      { tekst: 'Haha. Je bent niks. Toe maar, sla maar weer. Je weet hoe dat afloopt.' },
    ];
  }

  geraakt() {
    const sq = this.sq; const s = this.s;
    this.bezig = true; this.over = true;
    // Deze keer raak je hem wel!
    geluid.effect('geraakt', { toon: 0.8 });
    s.cameras.main.shake(300, 0.01);
    sq.beeld.setTintFill(0xffffff);
    s.time.delayedCall(90, () => sq.beeld.clearTint());
    s.tweens.add({ targets: sq.beeld, x: sq.beeld.x + (this.held.x < sq.beeld.x ? 18 : -18), duration: 260, ease: 'Cubic.out' });
    s.time.delayedCall(700, () => {
      sq.filmAan();
      const regels = [
        { tekst: 'Au?! Wat... Hoe... Dat kan niet. Niemand raakt de Status Quo!' },
        { tekst: 'Dat zwaard. Waar heb je dat vandaan? Wat is dat voor... HOOP?' },
        { tekst: 'Goed dan. Dan maak ik je zelf wel kapot.' },
      ].map((r) => ({ spreker: 'Status Quo', portret: PORTRET(s), ...r }));
      s.time.delayedCall(400, () => {
        s.filmBezig = false;
        s.startGesprek(regels, false, () => {
          sq.voorfase = null;
          s.muziek = null;   // tijdens het gevecht kiest Muziekregie vanzelf 'eindbaas'
          // Nu het echte gevecht, zonder de gewone openingspraat (die hebben we net gehad).
          sq.start({ zonderPraten: true });
        });
      });
    });
  }
}
