// Bouwstenen voor hoe een vijand beweegt.
// Elke functie geeft een "maker" terug: soorten.js roept hem aan per vijand.
import { TEGEL } from '../../../config.js';

// Staat er grond vóór de vijand (in zijn looprichting)?
function grondVoor(v) {
  const b = v.body;
  const voorX = v.richting > 0 ? b.right + 1 : b.left - 1;
  return !!v.laag.getTileAtWorldXY(voorX, b.bottom + TEGEL / 2);
}

// Heen en weer lopen, omdraaien bij muur of rand.
export const lopen = ({ snelheid = 28, randOmdraaien = true } = {}) => () => ({
  bijwerken(v) {
    if (v.verdoofd > 0) return;
    const b = v.body;
    if (b.blocked.left) v.richting = 1;
    if (b.blocked.right) v.richting = -1;
    if (randOmdraaien && b.blocked.down && !grondVoor(v)) v.richting *= -1;
    v.setVelocityX(v.richting * snelheid);
  },
});

// Op de held af lopen zodra die dichtbij is. Stopt bij een rand.
export const achtervolgen = ({ snelheid = 45, bereik = 160 } = {}) => () => ({
  bijwerken(v) {
    if (v.verdoofd > 0) return;
    if (v.afstandTotHeld() > bereik) { v.setVelocityX(0); return; }
    v.richting = v.richtingNaarHeld();
    const magVerder = !v.body.blocked.down || grondVoor(v);
    v.setVelocityX(magVerder && Math.abs(v.held.x - v.x) > 4 ? v.richting * snelheid : 0);
  },
});

// Afstand houden: wegstappen als de held te dichtbij komt, naderen als hij ver weg is.
export const afstandHouden = ({ dichtbij = 80, ver = 150, snelheid = 40 } = {}) => () => ({
  bijwerken(v) {
    if (v.verdoofd > 0) return;
    const d = Math.abs(v.held.x - v.x);
    const naar = v.richtingNaarHeld();
    let vx = 0;
    if (d < dichtbij) vx = -naar * snelheid;
    else if (d > ver) vx = naar * snelheid;
    v.richting = naar;
    if (vx !== 0) {
      const oud = v.richting;
      v.richting = Math.sign(vx);
      if (v.body.blocked.down && !grondVoor(v)) vx = 0;
      v.richting = oud;
    }
    v.setVelocityX(vx);
  },
});

// Zweven in een golfje, langzaam heen en weer.
export const golven = ({ snelheid = 30, hoogte = 14, golfTijd = 1.6, afstand = 90 } = {}) => () => ({
  start(v) { v.t = 0; },
  bijwerken(v, dt) {
    v.t += dt;
    if (Math.abs(v.x - v.thuis.x) > afstand) v.richting = v.x > v.thuis.x ? -1 : 1;
    v.setVelocityX(v.richting * snelheid);
    v.y = v.thuis.y + Math.sin((v.t / golfTijd) * Math.PI * 2) * hoogte;
  },
});

// Traag naar de held toe zweven (door alles heen).
export const zwevenNaarHeld = ({ snelheid = 22, bereik = 200 } = {}) => () => ({
  bijwerken(v) {
    if (v.afstandTotHeld() > bereik) { v.setVelocity(0, 0); return; }
    const hoek = Phaser.Math.Angle.Between(v.x, v.y, v.held.x, v.held.y - 14);
    v.setVelocity(Math.cos(hoek) * snelheid, Math.sin(hoek) * snelheid);
    v.richting = v.richtingNaarHeld();
  },
});

// Rollen en terugstuiteren tegen muren. Slaan duwt hem de andere kant op.
export const rollen = ({ snelheid = 70 } = {}) => () => ({
  bijwerken(v) {
    const b = v.body;
    if (b.blocked.left) v.richting = 1;
    if (b.blocked.right) v.richting = -1;
    v.setVelocityX(v.richting * snelheid);
    v.angle += v.richting * snelheid * 0.08;
  },
  bijRaak(v, vanX) { v.richting = v.x < vanX ? -1 : 1; },
});

// Kleine sprongetjes richting de held.
export const hoppen = ({ sprong = 160, snelheid = 50, pauze = 700 } = {}) => () => ({
  start(v) { v.wacht = pauze; },
  bijwerken(v, dt) {
    if (!v.body.blocked.down) return;
    v.setVelocityX(0);
    v.wacht -= dt * 1000;
    if (v.wacht <= 0) {
      v.richting = v.richtingNaarHeld();
      v.setVelocity(v.richting * snelheid, -sprong);
      v.wacht = pauze;
    }
  },
});

// Over rails heen en weer: draait om bij muren en randen, niet bij de held.
// Je kunt erop staan om mee te rijden. Slaan zet hem even stil.
export const rails = ({ snelheid = 60, stilMs = 2500 } = {}) => () => ({
  bijwerken(v, dt) {
    v.stil = Math.max(0, (v.stil || 0) - dt * 1000);
    if (v.stil > 0) { v.setVelocityX(0); return; }
    const b = v.body;
    if (b.blocked.left) v.richting = 1;
    if (b.blocked.right) v.richting = -1;
    if (b.blocked.down && !grondVoor(v)) v.richting *= -1;
    v.setVelocityX(v.richting * snelheid);
  },
  bijRaak(v) { v.stil = stilMs; return false; },
  bijAanraking(v, held) {
    // Van boven: meerijden, geen schade.
    return held.body.bottom <= v.body.top + 6;
  },
});

// Zigzaggend over het scherm schieten, zoals een aandelenkoers.
export const zigzag = ({ snelheid = 110, op = 70, wissel = 350, afstand = 260 } = {}) => () => ({
  start(v) { v.t = 0; v.omhoog = 1; },
  bijwerken(v, dt) {
    v.t += dt * 1000;
    if (v.t > wissel) { v.t = 0; v.omhoog *= -1; }
    if (Math.abs(v.x - v.thuis.x) > afstand) v.richting = v.x > v.thuis.x ? -1 : 1;
    if (v.y < v.thuis.y - 70) v.omhoog = 1;
    if (v.y > v.thuis.y) v.omhoog = -1;
    v.setVelocity(v.richting * snelheid, v.omhoog * op);
  },
});

// Slingeren aan een kraan. Niet te verslaan, wel om op te stuiteren.
export const slingeren = ({ lengte = 70, hoek = 60, tijd = 2.2 } = {}) => () => ({
  start(v) {
    v.t = 0;
    v.anker = { x: v.thuis.x, y: v.thuis.y - lengte - v.body.height };
    v.touw = v.scene.add.line(0, 0, 0, 0, 0, 0, 0x888888).setOrigin(0).setDepth(4);
  },
  bijwerken(v, dt) {
    v.t += dt;
    const a = Phaser.Math.DegToRad(Math.sin((v.t / tijd) * Math.PI * 2) * hoek);
    const x = v.anker.x + Math.sin(a) * lengte;
    const y = v.anker.y + Math.cos(a) * lengte + v.body.height / 2;
    v.body.reset(x, y + v.body.height / 2);
    v.touw.setTo(v.anker.x, v.anker.y, x, y);
  },
  bijDood(v) { v.touw.destroy(); },
});

// Een stuk vloer bewaken: springt naar de held als hij dichtbij komt, loopt daarna terug.
export const bewaken = ({ bereik = 70, sprong = 220, snelheid = 110 } = {}) => () => ({
  bijwerken(v) {
    if (!v.body.blocked.down || v.verdoofd > 0) return;
    const naarHuis = v.thuis.x - v.x;
    if (Math.abs(v.held.x - v.x) < bereik && Math.abs(v.held.y - v.y) < 40) {
      v.richting = v.richtingNaarHeld();
      v.setVelocity(v.richting * snelheid, -sprong);
    } else if (Math.abs(naarHuis) > 4) {
      v.richting = Math.sign(naarHuis);
      v.setVelocityX(v.richting * 40);
    } else {
      v.setVelocityX(0);
    }
  },
});

// Hard op de held af rijden als hij recht voor je staat, tot je tegen een muur knalt.
export const stormen = ({ zicht = 160, snelheid = 230, verdoofdMs = 1200 } = {}) => () => ({
  start(v) { v.rijdt = false; },
  bijwerken(v) {
    if (v.verdoofd > 0) { v.setVelocityX(0); return; }
    const b = v.body;
    if (v.rijdt) {
      v.setVelocityX(v.richting * snelheid);
      if ((v.richting < 0 && b.blocked.left) || (v.richting > 0 && b.blocked.right) || (b.blocked.down && !grondVoor(v))) {
        v.rijdt = false;
        v.verdoofd = verdoofdMs;
        v.scene.cameras.main.shake(80, 0.004);
      }
      return;
    }
    v.setVelocityX(0);
    const zelfdeHoogte = Math.abs(v.held.body.bottom - b.bottom) < 20;
    if (zelfdeHoogte && Math.abs(v.held.x - v.x) < zicht) {
      v.richting = v.richtingNaarHeld();
      v.rijdt = true;
    }
  },
});

// Boven de held hangen en hem langzaam volgen (voor drones en meeuwen).
export const hangenBoven = ({ snelheid = 35, bereik = 220 } = {}) => () => ({
  bijwerken(v) {
    if (v.duikt) return;
    const dx = v.held.x - v.x;
    v.setVelocityY((v.thuis.y - v.y) * 2);
    if (Math.abs(dx) > bereik) { v.setVelocityX(0); return; }
    v.richting = Math.sign(dx) || v.richting;
    v.setVelocityX(Math.abs(dx) > 6 ? v.richting * snelheid : 0);
  },
});

// Duiken in een boog naar de held, en weer omhoog.
export const duiken = ({ bereik = 90, wachtMs = 1600, duikMs = 900 } = {}) => () => ({
  start(v) { v.duikWacht = wachtMs; v.duikt = false; },
  bijwerken(v, dt) {
    const ms = dt * 1000;
    if (v.duikt) {
      v.duikT += ms;
      const f = v.duikT / duikMs;
      const x = Phaser.Math.Linear(v.duikVan.x, v.duikNaar.x, f);
      const y = v.duikVan.y + Math.sin(f * Math.PI) * (v.duikNaar.y - v.duikVan.y);
      v.body.reset(x, y);
      if (f >= 1) { v.duikt = false; v.duikWacht = wachtMs; }
      return;
    }
    v.duikWacht -= ms;
    if (v.duikWacht <= 0 && Math.abs(v.held.x - v.x) < bereik) {
      v.duikt = true;
      v.duikT = 0;
      v.duikVan = { x: v.x, y: v.y };
      const voorbij = (v.held.x - v.x) * 2;
      v.duikNaar = { x: v.x + voorbij, y: v.held.y - 6 };
      v.richting = Math.sign(voorbij) || 1;
    }
  },
});

// Meeuw: vliegt heen en weer boven een stukje straat en duikt af en toe in een boog
// op hoofdhoogte naar je toe, en weer omhoog. Bukken = hij scheert over je heen.
export const meeuwDuik = ({
  bereik = 150, wachtMs = 2600, duikMs = 1100, aanloopMs = 520, patrouille = 64, snelheid = 38,
} = {}) => () => ({
  start(v) { v.duikWacht = 600 + Math.random() * wachtMs; v.duikt = false; },
  bijwerken(v, dt) {
    const ms = dt * 1000;
    if (v.knuffelBezig) return;
    if (v.duikt) {
      v.duikT += ms;
      if (v.duikT < 0) {
        // Aanloop: even stilhangen en iets omhoog, zodat je hem ziet aankomen.
        v.body.reset(v.duikVan.x, v.duikVan.y - 6 * (1 + v.duikT / aanloopMs));
        return;
      }
      const f = Math.min(1, v.duikT / duikMs);
      const x = Phaser.Math.Linear(v.duikVan.x, v.duikVan.x + 2 * (v.duikNaar.x - v.duikVan.x), f);
      const y = v.duikVan.y + Math.sin(f * Math.PI) * (v.duikNaar.y - v.duikVan.y);
      v.body.reset(x, y);
      if (f >= 1) { v.duikt = false; v.duikWacht = wachtMs; v.thuis.x = x; }
      return;
    }
    v.setVelocityY((v.thuis.y - v.y) * 2);
    if (Math.abs(v.x - v.thuis.x) > patrouille) v.richting = v.x > v.thuis.x ? -1 : 1;
    v.setVelocityX(v.richting * snelheid);
    v.duikWacht -= ms;
    const dx = v.held.x - v.x;
    if (v.duikWacht <= 0 && Math.abs(dx) < bereik && Math.abs(dx) > 20 && v.held.y > v.y) {
      v.duikt = true;
      v.duikT = -aanloopMs;
      v.setVelocity(0, 0);
      v.duikVan = { x: v.x, y: v.y };
      // Laagste punt: net boven een gebukte held (raakvlak van een staande held wel).
      v.duikNaar = { x: v.held.x + v.held.body.velocity.x * 0.35, y: v.held.body.bottom - 36 };
      v.richting = Math.sign(v.duikNaar.x - v.x) || 1;
      v.scene.roep(v, '!');
    }
  },
});
