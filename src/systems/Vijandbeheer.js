// Houdt alle vijanden en wat ze gooien bij: neerzetten, bijwerken,
// raken met de slag, botsen met de held, donkerte en asfalt.
import { BREEDTE, HOOGTE } from '../config.js';
import { Vijand } from '../objects/vijanden/Vijand.js';
import { SOORTEN } from '../objects/vijanden/soorten.js';
import { zagVijand } from './Codex.js';

const raakt = Phaser.Geom.Intersects.RectangleToRectangle;

export class Vijandbeheer {
  constructor(scene) {
    this.scene = scene;
    this.lijst = scene.lvl.vijanden;   // gedeeld met de rest van het level
    scene.projectielen = [];
    scene.asfalt = [];
    scene.donkerte = 0;
    this.donker = scene.add.rectangle(0, 0, BREEDTE, HOOGTE, 0x000000)
      .setOrigin(0).setScrollFactor(0).setDepth(50).setAlpha(0);
  }

  // Zet een vijand neer. x is het midden, y de vloer waar hij op staat.
  zetNeer(naam, x, y, extra = null) {
    let soort = SOORTEN[naam];
    if (!soort) return null;
    if (extra) soort = { ...soort, ...extra };
    const s = this.scene;
    // Sommige vijanden komen pas in het spel als hun plaatje er is (bijv. de Technocraat, Q 30-11).
    if (soort.alleenMetArt && !s.textures.exists(`vijand_${soort.naam}`)) return null;
    const v = new Vijand(s, x, y - (soort.hoogte || 0), soort);
    if (soort.botst !== false) {
      s.physics.add.collider(v, s.lvl.laag);
      s.physics.add.collider(v, s.lvl.blokken);
      // Daken en balkons: een makelaar kan ook op een dak staan (Q). Alleen van boven.
      if (s.lvl.dingVlakken) s.physics.add.collider(v, s.lvl.dingVlakken, null, (vv, vlak) => !vlak.alleenHeld && vv.body.velocity.y >= 0 && vv.body.bottom <= vlak.body.top + 10);
    }
    if (soort.blokkeert) {
      // Zit helemaal in de weg (van alle kanten), en erop staan kan ook (bijv. de stijgende energieprijs).
      s.physics.add.collider(s.held, v, null, () => v.body.enable && !s.held.hangt);
    } else if (soort.draagbaar) {
      // Erop staan kan: alleen van boven, als de held naar beneden beweegt.
      s.physics.add.collider(s.held, v, null,
        (h) => h.body.velocity.y >= 0 && h.body.bottom <= v.body.top + 6);
    }
    this.lijst.push(v);
    return v;
  }

  allesWeg() {
    this.lijst.forEach((v) => v.active && v.ruimOp());
    this.lijst.length = 0;
    [...this.scene.projectielen].forEach((p) => p.weg());
  }

  bijwerken(dt) {
    const s = this.scene;
    const held = s.held;
    s.donkerte = 0;

    // Opruimen wat verslagen is.
    for (let i = this.lijst.length - 1; i >= 0; i--) if (!this.lijst[i].active) this.lijst.splice(i, 1);
    this.lijst.forEach((v) => v.bijwerken(dt));
    // Vijandencodex (Q 3-12): wie een keer in beeld was, staat voortaan op de kaart (systems/Codex.js).
    this.codexTijd = (this.codexTijd || 0) - dt;
    if (this.codexTijd <= 0) {
      this.codexTijd = 0.4;
      const beeld = s.cameras.main.worldView;
      this.lijst.forEach((v) => {
        if (v.active && !v.soort.vriendelijk && !v.soort.verborgen && beeld.contains(v.x, v.y)) zagVijand(v.soort.naam);
      });
    }
    [...s.projectielen].forEach((p) => p.active && p.bijwerken(dt));

    // Veilige plek (bijvoorbeeld de buurtkamer): vijanden keren om, wat ze gooien verdwijnt.
    // Achter veiligTotX (buiten, achter de buurtkamer) geldt de grens niet meer.
    const grens = s.lvl.veiligX;
    const totX = s.lvl.veiligTotX;
    if (grens < Infinity) {
      this.lijst.forEach((v) => {
        if (!v.active || v.body.right < grens || v.x >= totX) return;
        v.x -= v.body.right - grens;
        v.richting = -1;
        if (v.body.velocity.x > 0) v.setVelocityX(0);
      });
      [...s.projectielen].forEach((p) => p.active && p.x > grens && p.x < totX && p.weg());
    }

    this.raakHeld(dt);
    this.donker.setAlpha(Phaser.Math.Linear(this.donker.alpha, s.donkerte, 0.1));
  }

  // Wat de held zelf raakt: meerijden, projectielen en asfalt. Apart, zodat speler 2 het ook krijgt (TweeSpelers.js).
  raakHeld(dt) {
    const s = this.scene;
    const held = s.held;
    // Meerijden op iets waar je op staat (bijvoorbeeld een kolenkarretje).
    this.lijst.forEach((v) => {
      if (!v.soort.draagbaar || !v.active) return;
      const opDak = Math.abs(held.body.bottom - v.body.top) < 3
        && held.body.right > v.body.left && held.body.left < v.body.right;
      if (opDak) held.x += v.body.velocity.x * dt;
    });

    // Projectielen die de held raken.
    [...s.projectielen].forEach((p) => {
      // Sommige projectielen doen geen pijn maar iets anders (bijv. de zucht van de Twijfel: traag).
      if (p.active && p.opties.bijHeld && !p.teruggeslagen && raakt(p.getBounds(), held.raakVak)) { p.opties.bijHeld(p, held); return; }
      if (p.active && !p.teruggeslagen && raakt(p.getBounds(), held.raakVak) && held.raak(p.x)) {
        s.hud.werkBij();
        if (!p.opties.blijft) p.weg();
      }
    });

    // Vers asfalt maakt de held trager.
    held.snelheidsFactor = 1;
    if (held.opGrond) {
      s.asfalt.forEach((a) => {
        if (Math.abs(a.x - held.x) < 12 && Math.abs(a.y - held.body.bottom) < 6) {
          held.snelheidsFactor = Math.min(held.snelheidsFactor, a.factor);
        }
      });
    }
  }

  // De slag van de held raakt vijanden en projectielen.
  controleerSlag(vlak, vanX, kracht = 1) {
    this.lijst.forEach((v) => {
      if (v.active && v.body.enable && !v.soort.vriendelijk && raakt(vlak, v.getBounds())) v.raak(vanX, kracht);
    });
    [...this.scene.projectielen].forEach((p) => {
      // raakMarge (px): dit projectiel raak je al als je slag er net naast gaat (Ruigoord, Q 13-12).
      const pb = p.getBounds(); if (p.opties.raakMarge) Phaser.Geom.Rectangle.Inflate(pb, p.opties.raakMarge, p.opties.raakMarge);
      if (!p.active || !p.slaanbaar || p.teruggeslagen || !raakt(vlak, pb)) return;
      // Sommige dingen sla je echt terug naar wie ze gooide (Q: het TE KOOP-bord); de rest sla je kapot.
      if (p.opties.terugslaan) { p.teruggeslagen = true; p.opties.terugslaan(p); return; }
      // Kapotgeslagen: een kleine spat (bijv. melk uit de fles van de huisjesmelker, Q 30-11).
      if (p.opties.spat) this.spat(p.x, p.y, p.opties.spat);
      p.weg();
    });
  }

  spat(x, y, kleur) {
    const s = this.scene;
    for (let i = 0; i < 8; i++) {
      const d = s.add.rectangle(x, y, 2, 2, kleur).setDepth(7);
      const hoek = -Math.PI * (0.1 + 0.8 * Math.random());
      const v = 30 + Math.random() * 45;
      s.tweens.add({ targets: d, x: x + Math.cos(hoek) * v * 0.5, y: y + Math.sin(hoek) * v * 0.3 + 14, alpha: 0,
        duration: 380 + Math.random() * 200, ease: 'Quad.in', onComplete: () => d.destroy() });
    }
  }

  // Een vriendelijk iemand (bewoner) binnen het knuffelvlak, om met omlaag te knuffelen.
  zoekVriend(vlak) {
    return this.lijst.find((v) => v.active && v.body.enable && !v.ko && !v.knuffelBezig
      && (v.soort.vriendelijk || v.soort.knuffel === 'blij') && v.soort.knuffel && raakt(vlak, v.body)) || null;
  }

  // Knuffel: de eerste vijand of bewoner binnen het knuffelvlak. Geeft hem terug (of null).
  zoekKnuffel(vlak) {
    return this.lijst.find((v) => v.active && v.body.enable && !v.ko && !v.knuffelBezig
      && v.soort.knuffel && raakt(vlak, v.body)) || null;
  }

  // Botsingen tussen held en vijanden.
  controleerAanraking() {
    const held = this.scene.held;
    this.lijst.forEach((v) => {
      if (!v.active || !v.body.enable || v.soort.vriendelijk || v.knuffelBezig) return;
      // Stuiteren: het brede vlak onder de voeten mag de vijand raken, ook net naast je.
      if (held.pogo && v.pogoBaar && held.body.velocity.y > -20 && held.body.bottom < v.body.bottom
        && raakt(held.pogoVlak, v.body)) {
        v.raak(held.x);
        held.stuiter(v.soort.stuiterKracht);
        return;
      }
      if (!raakt(held.raakVak, v.body)) return;
      if (held.glijdt || held.schildt) return; // tijdens een slide of schildstoot raak jij hen, niet zij jou
      if (held.slagSchild) return; // De Snelle (Q 3-12): midden in haar stoot kost aanraken je niets
      // Van boven, in stuiterhouding: stuiteren (en raken als dat kan).
      if (held.pogo && v.pogoBaar && held.body.velocity.y > 0 && held.body.bottom < v.body.top + 8) {
        v.raak(held.x);
        held.stuiter(v.soort.stuiterKracht);
      } else {
        v.aanraking(held);
      }
    });
  }
}
