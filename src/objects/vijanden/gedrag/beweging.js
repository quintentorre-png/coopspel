// Bouwstenen voor hoe een vijand beweegt.
// Elke functie geeft een "maker" terug: soorten.js roept hem aan per vijand.
import { TEGEL } from '../../../config.js';

// Staat er grond vóór de vijand (in zijn looprichting)?
export function grondVoor(v) {
  const b = v.body;
  const voorX = v.richting > 0 ? b.right + 1 : b.left - 1;
  if (v.laag.getTileAtWorldXY(voorX, b.bottom + TEGEL / 2)) return true;
  // Of een dak of balkon (dingen) waar hij op staat.
  const vlakken = v.scene.lvl.dingVlakken;
  return !!(vlakken && vlakken.getChildren().some((d) => voorX >= d.body.left && voorX <= d.body.right
    && Math.abs(d.body.top - b.bottom) < 6));
}

// Heen en weer lopen, omdraaien bij muur of rand.
export const lopen = ({ snelheid = 28, randOmdraaien = true, bereik = 0 } = {}) => () => ({
  bijwerken(v) {
    if (v.verdoofd > 0) return;
    const b = v.body;
    // bereik: niet verder dan zoveel pixels van de startplek (heen en weer).
    if (bereik && v.x < v.thuis.x - bereik) v.richting = 1;
    if (bereik && v.x > v.thuis.x + bereik) v.richting = -1;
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
// thuis: hoe ver hij van zijn eigen plek mag gaan (zo lopen makelaars niet naar één plek toe).
export const afstandHouden = ({ dichtbij = 80, ver = 150, snelheid = 40, thuis = 0 } = {}) => () => ({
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
      if ((v.body.blocked.down || v.body.touching.down) && !grondVoor(v)) vx = 0;
      if (thuis && (v.x - v.thuis.x) * Math.sign(vx) > 0 && Math.abs(v.x - v.thuis.x) > thuis) vx = 0;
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

// Huisjeskoe (Q 30-11): een huis op koeienpoten. Ziet hij je op zijn hoogte, dan zet hij zich in beweging
// en wordt steeds sneller. Mist hij je, dan remt hij lang af (staat 'remmen'), draait langzaam om
// ('omdraaien') en komt terug. Veel vaart: je springt er vooral overheen.
export const huisjeskoe = ({ zicht = 220, max = 175, optrekken = 240, remmen = 150, draaiMs = 750 } = {}) => () => ({
  start(v) { v.koe = 'wacht'; v.vx = 0; },
  bijwerken(v, dt) {
    const b = v.body;
    const dx = v.held.x - v.x;
    const zelfde = Math.abs(v.held.body.bottom - b.bottom) < 40;
    const muur = (v.richting < 0 && b.blocked.left) || (v.richting > 0 && b.blocked.right) || (b.blocked.down && !grondVoor(v));
    if (v.koe === 'wacht') {
      v.vx = 0;
      if (zelfde && Math.abs(dx) < zicht) { v.richting = Math.sign(dx) || v.richting; v.koe = 'ren'; }
    } else if (v.koe === 'ren') {
      v.vx = Math.min(max, Math.abs(v.vx) + optrekken * dt) * v.richting;
      if (muur) { v.vx = 0; v.koe = 'draai'; v.draai = draaiMs; v.scene.cameras.main.shake(80, 0.004); }
      else if (Math.sign(dx) !== v.richting && Math.abs(dx) > 20) v.koe = 'rem';   // voorbij de held: afremmen
    } else if (v.koe === 'rem') {
      v.vx = muur ? 0 : Math.max(0, Math.abs(v.vx) - remmen * dt) * v.richting;
      if (v.vx === 0) { v.koe = 'draai'; v.draai = draaiMs; }
    } else if (v.koe === 'draai') {
      v.vx = 0;
      v.draai -= dt * 1000;
      if (v.draai <= 0) {
        v.richting = Math.sign(dx) || -v.richting;
        v.koe = zelfde && Math.abs(dx) < zicht * 1.5 ? 'ren' : 'wacht';
      }
    }
    v.setVelocityX(v.vx);
    v.remt = v.koe === 'rem';
    v.draait = v.koe === 'draai';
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

// Reiger op de Dappermarkt (Q 30-11): zit eerst rustig op een kraam of op straat te lummelen.
// Pas als je dichtbij én in beeld bent vliegt hij op, en dan duikt hij naar je zoals een meeuw.
// paal (Q, deel 3, aalscholver): een los plaatje van de meerpaal waar hij op zat; die blijft staan als hij opvliegt.
// aanval: een andere aanval na het opvliegen (bijv. steekDuik); anders duikt hij als een meeuw.
// alleenHoog (px): de vogel komt pas in actie als de held minstens zo hoog boven de straat is (Q 1-12: de kraaien
// in Zuidoost pakken je alleen hoog in of boven op de flats). Ben je weer laag, dan blijft hij rustig hangen.
export const opvliegen = ({ dichtbij = 110, hoogte = 80, opMs = 650, paal = null, aanval = null, alleenHoog = 0, ...duik } = {}) => () => {
  const d = (aanval || meeuwDuik)(duik)();
  const hoogGenoeg = (v) => !alleenHoog || v.held.body.bottom < v.scene.lvl.hoogte - 2 * 16 - alleenHoog;
  return {
    start(v) { v.zit = true; v.staatExtra = 'zitten'; d.start(v); },
    bijwerken(v, dt) {
      if (v.knuffelBezig) return;
      if (v.zit) {
        v.setVelocity(0, 0);
        v.richting = v.richtingNaarHeld();
        const zicht = v.scene.cameras.main.worldView;
        if (v.x > zicht.x + 30 && v.x < zicht.right - 30 && Math.abs(v.held.x - v.x) < dichtbij && hoogGenoeg(v)) {
          v.zit = false; v.opT = 0; v.opVan = { x: v.x, y: v.y }; v.staatExtra = 'opvliegen';
          if (paal && v.scene.textures.exists(paal)) {
            v.paalBeeld = v.scene.add.image(v.x, v.y, paal).setOrigin(v.originX, v.originY)
              .setScale(v.scaleX, v.scaleY).setFlipX(v.flipX).setDepth(4);
          }
          v.scene.roep(v, '!');
        }
        return;
      }
      if (v.opT != null) {
        v.opT += dt * 1000;
        const f = Math.min(1, v.opT / opMs);
        v.body.reset(v.opVan.x - v.richting * 20 * f, v.opVan.y - hoogte * Math.sin(f * Math.PI / 2));
        if (f >= 1) { v.opT = null; v.staatExtra = null; v.thuis.x = v.x; v.thuis.y = v.y; v.duikWacht = 500; }
        return;
      }
      if (!hoogGenoeg(v)) {
        // Held is laag: terug naar zijn plek in de lucht en daar blijven fladderen.
        const dx = v.thuis.x - v.x; const dy = v.thuis.y - v.y;
        v.setVelocity(Phaser.Math.Clamp(dx * 3, -90, 90), Phaser.Math.Clamp(dy * 3, -90, 90));
        v.richting = v.richtingNaarHeld();
        return;
      }
      d.bijwerken(v, dt);
    },
    bijAanraking(v, held) { return !v.zit && d.bijAanraking ? d.bijAanraking(v, held) : false; },
    bijDood(v) { if (d.bijDood) d.bijDood(v); },
  };
};

// Aalscholver (Q 30-11): zweeft boven je, mikt, en duikt dan in een rechte lijn schuin naar beneden op je af.
// Met zijn snavel blijft hij even in de grond steken: dan kun je hem raken (en doet hij geen pijn).
// Daarna vliegt hij weer omhoog en begint het opnieuw.
export const steekDuik = ({ wachtMs = 1500, mikMs = 520, snelheid = 250, steekMs = 1300, patrouille = 48, zweefSnelheid = 34, bereik = 190 } = {}) => () => {
  // De vloer onder (x, y): een tegel, een dak of balkon, of het water.
  const vloerOnder = (v, x, y) => {
    const s = v.scene; const laag = s.lvl.laag;
    const vlakken = s.lvl.dingVlakken ? s.lvl.dingVlakken.getChildren() : [];
    for (let yy = y; yy < s.lvl.hoogte; yy += 4) {
      if (laag.getTileAtWorldXY(x, yy)) return Math.floor(yy / 16) * 16;
      const vlak = vlakken.find((d) => x >= d.body.left && x <= d.body.right && yy >= d.body.top && yy < d.body.top + 4);
      if (vlak) return vlak.body.top;
      if (s.lvl.water && s.lvl.water.has(Math.floor(x / 16)) && yy >= s.lvl.waterBoven) return s.lvl.waterBoven;
    }
    return y;
  };
  return {
    start(v) { v.fase = 'zweef'; v.duikWacht = 600; v.faseT = 0; },
    bijwerken(v, dt) {
      const ms = dt * 1000;
      v.faseT += ms;
      if (v.fase === 'zweef') {
        v.setVelocityY((v.thuis.y - v.y) * 2);
        if (Math.abs(v.x - v.thuis.x) > patrouille) v.richting = v.x > v.thuis.x ? -1 : 1;
        v.setVelocityX(v.richting * zweefSnelheid);
        v.duikWacht -= ms;
        const dx = v.held.x - v.x;
        if (v.duikWacht <= 0 && Math.abs(dx) < bereik && Math.abs(dx) > 16 && v.held.body.bottom > v.body.bottom + 20) {
          v.fase = 'mik'; v.faseT = 0; v.setVelocity(0, 0);
          v.richting = Math.sign(dx) || 1;
          v.scene.roep(v, '!');
        }
      } else if (v.fase === 'mik') {
        // Even stilhangen en een stukje terugdeinzen: zo zie je hem aankomen.
        v.setVelocity(-v.richting * 14, -10);
        v.richting = v.richtingNaarHeld();
        if (v.faseT >= mikMs) {
          const doelX = v.held.x;
          const doelY = v.held.body.blocked.down ? v.held.body.bottom : vloerOnder(v, doelX, v.held.body.bottom);
          const dir = new Phaser.Math.Vector2(doelX - v.x, doelY - v.body.bottom).normalize();
          v.duikRichting = dir; v.doelY = doelY;
          v.fase = 'duik'; v.faseT = 0; v.duikt = true;
          v.richting = Math.sign(dir.x) || v.richting;
          const graden = Phaser.Math.RadToDeg(Math.atan2(dir.y, Math.abs(dir.x)));
          v.setAngle(v.richting * graden * 0.75);
        }
      } else if (v.fase === 'duik') {
        v.setVelocity(v.duikRichting.x * snelheid, v.duikRichting.y * snelheid);
        const muur = v.scene.lvl.laag.getTileAtWorldXY(v.x + v.richting * 14, v.body.bottom);
        if (v.body.bottom >= v.doelY - 3 || muur || v.faseT > 2200) {
          v.fase = 'steekt'; v.faseT = 0; v.setVelocity(0, 0);
          v.scene.cameras.main.shake(70, 0.002);
          const stof = v.scene.add.circle(v.x + v.richting * 12, v.doelY - 2, 4, 0xc8c4c8, 0.8).setDepth(6);
          v.scene.tweens.add({ targets: stof, radius: 12, alpha: 0, duration: 380, onComplete: () => stof.destroy() });
        }
      } else if (v.fase === 'steekt') {
        // Vast met de snavel: hij wiebelt om los te komen.
        v.setVelocity(0, 0);
        v.x += Math.floor(v.faseT / 70) % 2 ? 0.4 : -0.4;
        if (v.faseT >= steekMs) {
          v.fase = 'terug'; v.faseT = 0; v.duikt = false; v.setAngle(0);
        }
      } else if (v.fase === 'terug') {
        const dy = v.thuis.y - v.y;
        v.setVelocity(-v.richting * 30, Math.max(-150, dy * 3));
        if (Math.abs(dy) < 4 || v.faseT > 2000) {
          v.fase = 'zweef'; v.faseT = 0; v.thuis.x = v.x; v.duikWacht = wachtMs;
        }
      }
    },
    // Vast in de grond doet hij geen pijn: dat is je kans.
    bijAanraking(v) { return v.fase === 'steekt'; },
    bijDood(v) { v.setAngle(0); v.duikt = false; },
  };
};

// Fatbike: gewoon verkeer. Hij is er pas als hij in beeld rijdt: hij komt rustig van rechts het
// scherm in, belt, roept iets nonchalants en rijdt door naar links. Bij water of een gat draait
// hij om (niet erin). Uit beeld verdwijnt hij, en na een poosje komt er weer een van rechts.
export const verkeer = ({ snelheid = 115, gebied = 420, bel = 'Ring ring!', scheldZinnen = ['Opzij!', 'Kijk uit, man!', 'Uit de weg!', 'Fietspad, hallo!', 'Rustig, rustig...'] } = {}) => () => ({
  start(v) {
    v.rijdt = false; v.geroepen = false; v.richting = -1; v.wacht = 600;
    v.setVisible(false); v.body.enable = false;
  },
  bijwerken(v, dt) {
    if (v.verdoofd > 0) return;
    const h = v.held;
    const cam = v.scene.cameras.main.worldView;
    if (!v.rijdt) {
      v.wacht -= dt * 1000;
      // Alleen in zijn eigen stuk straat, en alleen als de held op straathoogte is.
      if (v.wacht > 0 || Math.abs(h.x - v.thuis.x) > gebied) return;
      const x = cam.right + 30;
      // Er moet straat zijn waar hij binnenkomt (geen water, geen gat, geen muur).
      if (!v.laag.getTileAtWorldXY(x, v.thuis.y + 24) || v.laag.getTileAtWorldXY(x, v.thuis.y)) { v.wacht = 500; return; }
      v.body.enable = true;
      v.setPosition(x, v.thuis.y);
      v.body.reset(x, v.thuis.y);
      v.setVisible(true);
      v.rijdt = true; v.geroepen = false; v.richting = -1; v.gebeld = false;
      return;
    }
    v.setVelocityX(v.richting * snelheid);
    const b = v.body;
    // Bij water of een gat: omdraaien, nooit erin.
    if (b.blocked.down && !grondVoor(v)) v.richting *= -1;
    if (b.blocked.left) v.richting = 1;
    if (b.blocked.right) v.richting = -1;
    const inBeeld = v.x > cam.x && v.x < cam.right;
    if (!v.gebeld && inBeeld) { v.gebeld = true; if (bel) v.scene.zegIets(v, bel); }
    const voor = (h.x - v.x) * v.richting;
    if (!v.geroepen && inBeeld && voor > 0 && voor < 90) {
      v.geroepen = true;
      v.scene.zegIets(v, Phaser.Utils.Array.GetRandom(scheldZinnen));
    }
    // Uit beeld: weg, en later komt er weer een.
    if (v.x < cam.x - 50 || v.x > cam.right + 60 || v.y > cam.bottom + 80) {
      v.rijdt = false;
      v.setVelocity(0, 0);
      v.body.enable = false;
      v.setVisible(false);
      if (v.zegt) v.zegt.destroy();
      v.wacht = 3500 + Math.random() * 3500;
    }
  },
  bijHeldGeraakt(v) { v.scene.zegIets(v, 'Kijk dan uit waar je loopt!'); },
});

// Gans uit het Sloterpark: waggelt rond, en als je te dichtbij komt rent hij blazend op je af.
export const gansBlazen = ({ snelheid = 20, aanval = 105, bereik = 70, aanvalMs = 900 } = {}) => () => ({
  start(v) { v.blaasT = 0; v.blaasPauze = 0; },
  bijwerken(v, dt) {
    if (v.verdoofd > 0) return;
    const ms = dt * 1000;
    v.blaasPauze = Math.max(0, v.blaasPauze - ms);
    if (v.blaasT > 0) {
      v.blaasT -= ms;
      v.setVelocityX(v.richting * aanval);
      if (v.blaasT <= 0) { v.duwt = false; v.blaasPauze = 1400; }
      return;
    }
    const d = Math.abs(v.held.x - v.x);
    if (v.blaasPauze <= 0 && d < bereik && Math.abs(v.held.body.bottom - v.body.bottom) < 30) {
      v.richting = v.richtingNaarHeld();
      v.blaasT = aanvalMs;
      v.duwt = true; // speelt de _duwen (blazen) animatie als die er is
      v.scene.zegIets(v, 'SSSSS!');
      return;
    }
    const b = v.body;
    if (b.blocked.left) v.richting = 1;
    if (b.blocked.right) v.richting = -1;
    if (b.blocked.down && !grondVoor(v)) v.richting *= -1;
    v.setVelocityX(v.richting * snelheid);
  },
});

// Winkelwagen met een eigenaar (Q): een bewoner duwt hem rustig voor zich uit. Pas als een
// zakenpersoon die bewoner opzij duwt, schiet de wagen los en rolt hij op hol (dan doet hij pijn).
export const winkelwagen = ({ hol = 125, holMs = 3200, rondje = 80 } = {}) => () => ({
  start(v) { v.opHol = false; v.holT = 0; v.eigenaar = undefined; },
  bijwerken(v, dt) {
    if (v.verdoofd > 0) return;
    const b = v.body;
    if (v.eigenaar === undefined) {
      // Eerste keer: de dichtstbijzijnde bewoner is de eigenaar.
      const lijst = v.scene.vijanden.lijst.filter((a) => a.soort.vriendelijk && Math.abs(a.x - v.x) < 56);
      lijst.sort((a, c) => Math.abs(a.x - v.x) - Math.abs(c.x - v.x));
      v.eigenaar = lijst[0] || null;
      if (v.eigenaar) v.eigenaar.wagen = v;
    }
    if (v.opHol) {
      v.holT -= dt * 1000;
      if (b.blocked.left) v.richting = 1;
      if (b.blocked.right) v.richting = -1;
      if (b.blocked.down && !grondVoor(v)) v.richting *= -1;
      const f = Phaser.Math.Clamp(v.holT / 800, 0, 1); // remt op het eind af
      v.setVelocityX(v.richting * hol * f);
      if (v.holT <= 0) { v.opHol = false; v.setVelocityX(0); }
      return;
    }
    const e = v.eigenaar;
    if (!e || !e.active || e.ko) { v.setVelocityX(0); return; }
    if (e.knuffelBezig) { v.setVelocityX(0); return; }
    // De eigenaar loopt een rondje rond zijn plek, de wagen rijdt voor hem uit.
    if (e.x > e.thuis.x + rondje) e.richting = -1;
    if (e.x < e.thuis.x - rondje) e.richting = 1;
    v.richting = e.richting;
    const doel = e.x + e.richting * 17;
    v.setVelocityX(Phaser.Math.Clamp((doel - v.x) * 6, -60, 60));
  },
  // Zolang hij rustig geduwd wordt (of stilstaat) doet hij niks.
  bijAanraking(v) { return !v.opHol; },
});

// Snoek (Q, Oost): ligt onzichtbaar in het water en springt in een vast ritme recht omhoog.
// Vlak voor de sprong borrelt het water (gemormel). Je kunt hem raken als hij boven is.
export const snoekSprong = ({ pauze = 2400, kracht = 330, zwaarte = 700, waarschuw = 800 } = {}) => () => ({
  start(v) {
    // Met een fase springen twee snoeken om en om; anders een willekeurig begin.
    v.wacht = v.soort.fase != null ? 400 + v.soort.fase * pauze : 400 + Math.random() * pauze;
    v.springt = false;
    v.setVisible(false);
    v.body.enable = false;
    const sc = v.scene;
    const water = sc.lvl.hoogte - 32;  // het water ligt op de onderste twee rijen
    // Eigen gemormel (bijv. de karper) als dat er is, anders dat van de snoek.
    const borrel = [`${v.artSleutel}_gemormel`, 'vijand_Snoek_gemormel'].find((k) => sc.textures.exists(k));
    if (borrel) {
      v.gemormel = sc.add.sprite(v.thuis.x, water + 4, borrel).setOrigin(0.5, 1).setDepth(4)
        .setScale(0.8).setVisible(false);
      if (sc.anims.exists(`${borrel}_stil`)) v.gemormel.play(`${borrel}_stil`);
    }
  },
  bijwerken(v, dt) {
    if (!v.springt) {
      v.wacht -= dt * 1000;
      if (v.gemormel) v.gemormel.setVisible(v.wacht < waarschuw);
      if (v.wacht > 0) return;
      if (v.gemormel) v.gemormel.setVisible(false);
      v.springt = true;
      v.richting = v.held.x < v.x ? -1 : 1;
      v.setVisible(true);
      v.body.enable = true;
      v.body.reset(v.thuis.x, v.thuis.y);
      v.body.setVelocityY(-kracht);
    }
    v.body.velocity.y += zwaarte * dt;
    if (v.body.velocity.y > 0 && v.y >= v.thuis.y) {
      v.springt = false;
      v.wacht = pauze;
      v.body.setVelocity(0, 0);
      v.body.reset(v.thuis.x, v.thuis.y);
      v.setVisible(false);
      v.body.enable = false;
    }
  },
  bijDood(v) { if (v.gemormel) v.gemormel.destroy(); },
});

// Kraanlast (Q, Oost deel 3): een container die aan de ligger van een havenkraan heen en weer slingert,
// dwars over de loopbrug. Niet te verslaan. Van opzij duwt hij je weg (geen schade); bovenop kun je staan en meerijden.
// Eronderdoor kan ook: bukken, glijden, of wachten tot hij uitzwaait (dan hangt hij hoger).
// thuis = het ophangpunt. De haak zit bovenaan het plaatje, de onderkant van de container 'haak' pixels lager.
// Geplet tussen twee containers (Q 1-12): een hartje kwijt en even plat als een dubbeltje, dan schiet je omhoog eruit.
function plet(s, held) {
  if (held.geplet) return;
  const geraakt = held.raak(held.x);
  held.setVelocity(0, -300);
  held.terugslag = 260;
  if (!geraakt) return;
  if (s.hud && s.hud.werkBij) s.hud.werkBij();
  held.geplet = true;
  const sx = held.scaleX; const sy = held.scaleY;
  s.cameras.main.shake(140, 0.006);
  for (let i = 0; i < 6; i++) {   // sterretjes rond je hoofd
    const st = s.add.star(held.x, held.body.top, 4, 2, 4, 0xfff2a0).setDepth(30);
    s.tweens.add({ targets: st, x: st.x + Phaser.Math.Between(-22, 22), y: st.y - Phaser.Math.Between(6, 22), angle: 180, alpha: 0,
      duration: 600, onComplete: () => st.destroy() });
  }
  s.tweens.add({ targets: held, scaleX: sx * 0.3, scaleY: sy * 1.15, duration: 70, onComplete: () => {
    s.tweens.add({ targets: held, scaleX: sx, scaleY: sy, delay: 380, duration: 260, ease: 'Back.out', onComplete: () => {
      held.setScale(sx, sy); held.geplet = false;
    } });
  } });
}

// Zit de held klem tussen deze container en een buurcontainer? marge: zoveel ruimte mag er nog over zijn.
function klem(v, marge) {
  const held = v.scene.held; const hb = held && held.body;
  if (!hb || held.geplet) return false;
  return v.scene.vijanden.lijst.some((w) => {
    if (w === v || !w.active || w.naam !== v.naam || Math.abs(w.y - v.y) > v.body.height) return false;
    const [l, r] = w.x > v.x ? [v, w] : [w, v];
    return held.x > l.body.right - 6 && held.x < r.body.left + 6
      && r.body.left - l.body.right < hb.width + marge
      && hb.bottom > l.body.top + 5 && hb.top < l.body.bottom + 8;
  });
}

export const kraanSlinger = ({ lengte = 58, hoek = 50, tijd = 2.8, haak = 56 } = {}) => () => {
  const plek = (v) => {
    const a = Phaser.Math.DegToRad(Math.sin((v.t / tijd) * Math.PI * 2) * hoek);
    return { x: v.anker.x + Math.sin(a) * lengte, y: v.anker.y + Math.cos(a) * lengte };
  };
  return {
    start(v) {
      v.t = (v.soort.fase || 0) * tijd;
      v.anker = { x: v.thuis.x, y: v.thuis.y };
      v.touw = v.scene.add.graphics().setDepth(4);
      v.body.friction.x = 0;   // meerijden regelt Vijandbeheer (draagbaar), niet de physics: anders dubbel
      // Q 30-11: de containers schudden. Daarom zetten we ze elke frame precies op hun slingerplek (de physics
      // verplaatst ze niet zelf), en bewaren we de snelheid alleen om de held te laten meerijden.
      v.body.moves = false;
      const p = plek(v);
      v.setPosition(p.x, p.y + haak);
    },
    bijwerken(v, dt) {
      if (dt <= 0) return;
      v.t += dt;
      const p = plek(v);
      const nx = p.x; const ny = p.y + haak;
      v.body.velocity.set((nx - v.x) / dt, (ny - v.y) / dt);
      v.setPosition(nx, ny);
      v.richting = 1;
      // Q 1-12: sta je tussen twee containers die tegen elkaar aan zwaaien, dan word je geplet.
      if (klem(v, 0)) plet(v.scene, v.scene.held);
      const hx = v.x; const hy = v.y - haak;
      v.touw.clear();
      v.touw.lineStyle(3, 0x1a1423).lineBetween(v.anker.x, v.anker.y, hx, hy);
      v.touw.lineStyle(1, 0x9a96a3).lineBetween(v.anker.x, v.anker.y, hx, hy);
    },
    bijRaak() { return false; },
    // Geen schade (Q 30-11): bovenop sta je gewoon, van opzij duwt hij je weg.
    bijAanraking(v, held) {
      if (held.body.bottom <= v.body.top + 5) return true;
      const weg = held.x < v.x ? -1 : 1;
      if (held.geplet) return true;
      if (klem(v, 24)) { plet(v.scene, held); return true; }
      held.setVelocity(weg * 190, -110);
      held.terugslag = 220;
      return true;
    },
    bijDood(v) { v.touw.destroy(); },
  };
};

// Huizenbubbel (Q, Oost deel 3): zweeft traag naar je toe en wordt steeds dikker. Eén klap en hij knapt (knock-out).
// Laat je hem te dik worden, dan knalt hij vanzelf: wie te dichtbij is, verliest een hartje.
// Daarna groeit er op zijn plek een nieuwe.
export const bubbel = ({ snelheid = 16, bereik = 260, groeiMs = 7500, max = 1.8, knal = 56, terugMs = 3000 } = {}) => () => ({
  start(v) { v.basisSchaal = v.scaleX; v.groei = 0; v.t = Math.random() * 6; v.wegT = 0; },
  bijwerken(v, dt) {
    const ms = dt * 1000;
    if (v.wegT > 0) {
      v.wegT -= ms;
      if (v.wegT <= 0) {
        // Een nieuwe bubbel op de oude plek.
        v.groei = 0; v.setScale(v.basisSchaal * 0.3); v.body.reset(v.thuis.x, v.thuis.y);
        v.setVisible(true); v.body.enable = true; v.knapt = false; v.staatExtra = null;
        v.scene.tweens.add({ targets: v, scaleX: v.basisSchaal, scaleY: v.basisSchaal, duration: 500, ease: 'Back.out' });
      }
      return;
    }
    if (v.knapt) { v.setVelocity(0, 0); return; }
    v.t += dt;
    const wiebel = Math.sin(v.t * 2.2) * 10;
    if (v.afstandTotHeld() > bereik) { v.setVelocity(0, wiebel); return; }
    v.groei = Math.min(1, v.groei + ms / groeiMs);
    if (!v.scene.tweens.isTweening(v)) v.setScale(v.basisSchaal * (1 + (max - 1) * v.groei));
    const hoek = Phaser.Math.Angle.Between(v.x, v.body.center.y, v.held.x, v.held.body.center.y);
    v.setVelocity(Math.cos(hoek) * snelheid, Math.sin(hoek) * snelheid + wiebel);
    v.richting = v.richtingNaarHeld();
    // Bijna te dik: hij knippert rood.
    if (v.groei > 0.7 && v.verdoofd <= 0) {
      if (Math.floor(v.t * (v.groei > 0.9 ? 10 : 5)) % 2) v.setTint(0xff8080); else v.clearTint();
    }
    if (v.groei >= 1) {
      v.knapt = true;
      v.clearTint();
      v.setVelocity(0, 0);
      const s = v.scene;
      s.cameras.main.shake(120, 0.006);
      const straal = knal * v.scaleX / v.basisSchaal;
      if (Phaser.Math.Distance.Between(v.body.center.x, v.body.center.y, v.held.body.center.x, v.held.body.center.y) < straal
        && v.held.raak(v.x)) s.hud.werkBij();
      // Kring van de knal
      const kring = s.add.circle(v.body.center.x, v.body.center.y, 8, 0xffffff, 0).setStrokeStyle(2, 0xf2c9a0).setDepth(6);
      s.tweens.add({ targets: kring, radius: straal, alpha: 0, duration: 300, onComplete: () => kring.destroy() });
      v.body.enable = false;
      const ko = v.artSleutel && `${v.artSleutel}_ko`;
      const klaar = () => { if (!v.active) return; v.setVisible(false); v.wegT = terugMs; };
      // staatExtra = 'ko': anders zet Vijand.bijwerken hem elke frame terug op zweven.
      if (ko && s.anims.exists(ko)) { v.staatExtra = 'ko'; v.anims.stop(); v.play(ko); v.once('animationcomplete', klaar); } else klaar();
    }
  },
  bijRaak(v) { if (v.knapt || v.wegT > 0) return false; },
  bijAanraking(v) { return v.knapt || v.wegT > 0; },
});

// Stuiterbubbel (Q 30-11): een huizenbubbel die stil boven het water dobbert. Je stuitert erop (omlaag in de lucht)
// om verder en hoger te komen. Hij knapt dan, en na een poosje groeit er een nieuwe. Doet geen pijn.
export const stuiterBubbel = ({ terugMs = 2200, deinen = 5 } = {}) => () => ({
  start(v) { v.basisSchaal = v.scaleX; v.t = Math.random() * 6; v.wegT = 0; },
  bijwerken(v, dt) {
    const ms = dt * 1000;
    if (v.wegT > 0) {
      v.wegT -= ms;
      if (v.wegT <= 0) {
        v.knapt = false; v.staatExtra = null; v.body.reset(v.thuis.x, v.thuis.y);
        v.setScale(v.basisSchaal * 0.3).setVisible(true); v.body.enable = true;
        v.scene.tweens.add({ targets: v, scaleX: v.basisSchaal, scaleY: v.basisSchaal, duration: 450, ease: 'Back.out' });
      }
      return;
    }
    if (v.knapt) { v.setVelocity(0, 0); return; }
    v.t += dt;
    v.setVelocity(0, (v.thuis.y + Math.sin(v.t * 2) * deinen - v.y) * 4);
  },
  bijRaak(v) {
    if (v.knapt || v.wegT > 0) return false;
    v.knapt = true;
    v.setVelocity(0, 0);
    // Pas na deze frame uitzetten: de stuiter van de held moet nog gebeuren.
    v.scene.time.delayedCall(0, () => { if (v.active) v.body.enable = false; });
    const s = v.scene; const ko = v.artSleutel && `${v.artSleutel}_ko`;
    const klaar = () => { if (!v.active) return; v.setVisible(false); v.wegT = terugMs; };
    if (ko && s.anims.exists(ko)) { v.staatExtra = 'ko'; v.anims.stop(); v.play(ko); v.once('animationcomplete', klaar); } else klaar();
    return false;
  },
  bijAanraking() { return true; },
});
