// Bouwstenen voor hoe een vijand aanvalt: gooien, schieten, uit de grond komen.
import { Projectiel } from '../Projectiel.js';

// Gooit iets in een boog naar de held.
// steedsSneller: de pauze tussen worpen wordt elke keer korter (tot minPauze).
export const gooienBoog = ({ pauze = 2500, bereik = 170, kracht = 1, steedsSneller = false, minPauze = 800, kleur = 0xdddddd, plaatje, reserveplaatje, schaal = 1, slaanbaar = true, loslaten = 0, spat = null } = {}) => () => ({
  start(v) { v.gooiWacht = pauze; v.gooiPauze = pauze; },
  bijwerken(v, dt) {
    // Pas gooien als hij goed in beeld is, en dan nog even wachten: nooit iets uit het niets.
    const zicht = v.scene.cameras.main.worldView;
    if (v.x < zicht.x + 16 || v.x > zicht.right - 16 || v.y < zicht.y || v.y - 30 > zicht.bottom) { v.gooiWacht = Math.max(v.gooiWacht, 900); return; }
    v.gooiWacht -= dt * 1000;
    if (v.gooiWacht > 0 || v.afstandTotHeld() > bereik || v.verdoofd > 0) return;
    // Een boog die precies bij de held uitkomt (in 'tijd' seconden).
    // loslaten (ms): het ding vertrekt pas als de arm naar voren zwaait (bijv. de Technocraat, beeld 4-5).
    const gooi = () => {
      if (!v.active || v.ko) return;
      const dx = v.held.x - v.x;
      const dy = (v.held.body.top + 8) - (v.body.top + 4);
      const tijd = 1.0 / kracht;
      const g = v.scene.physics.world.gravity.y;
      new Projectiel(v.scene, v.x, v.body.top + 4, {
        b: 8, h: 8, kleur, schaal, slaanbaar, spat, zwaartekracht: true,
        plaatje: plaatje && !v.scene.textures.exists(plaatje) ? reserveplaatje : plaatje,
        vx: dx / tijd,
        vy: dy / tijd - 0.5 * g * tijd,
      });
    };
    if (loslaten > 0) v.scene.time.delayedCall(loslaten, gooi); else gooi();
    v.richting = Math.sign(v.held.x - v.x) || v.richting;
    v.gooitTot = v.scene.time.now + 650;  // gooi-animatie (als die er is)
    if (v.kreet && Math.random() < 0.5) v.kreet('gooien');
    if (steedsSneller) v.gooiPauze = Math.max(minPauze, v.gooiPauze * 0.8);
    v.gooiWacht = v.gooiPauze;
  },
});

// Gooit een bord als boemerang: vliegt weg en komt terug.
// achtRichtingen: gooit in een van 8 richtingen, ongeveer naar de held. mikken (Q, makelaar): recht op de held.
export const boemerang = ({ pauze = 2600, bereik = 200, afstand = 130, snelheid = 150, achtRichtingen = false, mikken = false, plaatje = null, reserveplaatje = null, schaal = 1, loslaten = 280 } = {}) => () => ({
  start(v) { v.gooiWacht = 1000; },
  bijwerken(v, dt) {
    // Zolang zijn bord weg is heeft hij niets in zijn hand (Q): hij blijft staan in zijn gooihouding tot het terug is.
    if (v.bordWeg) { v.setVelocityX(0); return; }
    // Pas gooien als hij goed in beeld is, en dan nog even wachten: nooit een bord uit het niets.
    const zicht = v.scene.cameras.main.worldView;
    if (v.x < zicht.x + 16 || v.x > zicht.right - 16 || v.y < zicht.y || v.y - 30 > zicht.bottom) { v.gooiWacht = Math.max(v.gooiWacht, 900); return; }
    v.gooiWacht -= dt * 1000;
    if (v.gooiWacht > 0 || v.afstandTotHeld() > bereik || v.verdoofd > 0) return;
    v.gooiWacht = pauze;
    v.richting = v.richtingNaarHeld();
    v.gooitTot = Infinity;  // gooi-animatie, en daarna lege handen tot het bord terug is
    v.bordWeg = true;
    if (v.kreet) v.kreet('gooien');
    const klaar = () => { v.bordWeg = false; v.gooitTot = 0; v.gooiWacht = Math.max(v.gooiWacht, 700); };
    // Het bord vertrekt pas als zijn arm naar voren zwaait (rond beeld 4 van de gooi-animatie).
    v.scene.time.delayedCall(loslaten, () => {
      if (!v.active || v.ko) { klaar(); return; }
      // Het bord is hetzelfde bord als in zijn hand, even groot (Q).
      let sleutel = typeof plaatje === 'function' ? plaatje(v) : plaatje;
      if (sleutel && !v.scene.textures.exists(sleutel)) sleutel = reserveplaatje;
      const start = { x: v.x + v.richting * 8, y: v.body.top + 6 };
      let hoek = v.richting > 0 ? 0 : Math.PI;
      if (mikken) {
        // Mikt gewoon recht op de held (Q).
        hoek = Math.atan2(v.held.body.center.y - start.y, v.held.x - start.x);
      } else if (achtRichtingen) {
        const naar = Math.atan2(v.held.body.center.y - start.y, v.held.x - start.x);
        const stap = Math.PI / 4;
        hoek = (Math.round(naar / stap) + Phaser.Math.Between(-1, 1)) * stap;
        // Niet de grond in gooien: dan vliegt hij schuin omhoog.
        if (Math.sin(hoek) > 0.5) hoek = -hoek;
      }
      const bord = new Projectiel(v.scene, start.x, start.y, {
        b: sleutel ? 18 : 12, h: sleutel ? 16 : 8, kleur: 0xeeeeee, doorMuren: true, leeftijd: 6000, plaatje: sleutel, schaal,
        vx: Math.cos(hoek) * snelheid, vy: Math.sin(hoek) * snelheid,
        // Teruggeslagen (Q): het bord vliegt hard terug naar de makelaar en doet hem 1 schade.
        terugslaan: (p) => { v.scene.cameras.main.shake(60, 0.003); },
        bijwerken: (p) => {
          if (p.teruggeslagen) {
            if (!v.active || v.ko) { p.weg(); return; }
            const naar = new Phaser.Math.Vector2(v.x - p.x, v.body.center.y - p.y);
            if (naar.length() < 14) { v.raak(p.x); p.weg(); return; }
            naar.normalize().scale(300);
            p.body.setVelocity(naar.x, naar.y);
            p.angle += 20;
            return;
          }
          const ver = Phaser.Math.Distance.Between(p.x, p.y, start.x, start.y);
          if (!p.keert && ver > afstand) p.keert = true;
          if (p.keert) {
            if (!v.active || v.ko) { p.weg(); return; }
            const terug = new Phaser.Math.Vector2(v.x - p.x, v.body.top + 6 - p.y);
            if (terug.length() < 8) { p.weg(); return; }
            terug.normalize().scale(snelheid);
            p.body.setVelocity(terug.x, terug.y);
          }
          p.angle += 12;
        },
      });
      // Bord terug (of kapotgeslagen): weer iets in zijn hand.
      bord.once('destroy', klaar);
    });
  },
});

// Laat een wolk recht naar beneden vallen (sproeien).
export const sproeien = ({ pauze = 2000, bereik = 60 } = {}) => () => ({
  start(v) { v.sproeiWacht = pauze; },
  bijwerken(v, dt) {
    v.sproeiWacht -= dt * 1000;
    if (v.sproeiWacht > 0 || Math.abs(v.held.x - v.x) > bereik) return;
    v.sproeiWacht = pauze;
    new Projectiel(v.scene, v.x, v.body.bottom + 4, {
      b: 14, h: 10, kleur: 0xbbbbbb, vy: 70, leeftijd: 2200, doorMuren: false, slaanbaar: false,
      bijwerken: (p) => { p.setAlpha(1 - p.t / 2600); },
    });
  },
});

// Komt uit de grond als de held dichtbij is, bijt, en zakt weer weg.
// Alleen te raken (en gevaarlijk) als hij boven is.
export const uitGrond = ({ bereik = 50, bovenMs = 900, wachtMs = 1400, hoogte = 26 } = {}) => () => ({
  start(v) {
    v.fase = 'onder'; v.faseT = 0;
    v.grondY = v.thuis.y + hoogte;
    v.body.reset(v.thuis.x, v.grondY);
    v.setAlpha(0.25);
  },
  bijwerken(v, dt) {
    v.faseT += dt * 1000;
    if (v.fase === 'onder' && v.faseT > wachtMs && Math.abs(v.held.x - v.x) < bereik) {
      v.fase = 'omhoog'; v.faseT = 0; v.setAlpha(1);
    } else if (v.fase === 'omhoog') {
      const f = Math.min(1, v.faseT / 180);
      v.body.reset(v.thuis.x, v.grondY - hoogte * f);
      if (f >= 1) { v.fase = 'boven'; v.faseT = 0; }
    } else if (v.fase === 'boven' && v.faseT > bovenMs) {
      v.fase = 'omlaag'; v.faseT = 0;
    } else if (v.fase === 'omlaag') {
      const f = Math.min(1, v.faseT / 250);
      v.body.reset(v.thuis.x, v.thuis.y + hoogte * f);
      if (f >= 1) { v.fase = 'onder'; v.faseT = 0; v.setAlpha(0.25); }
    }
  },
  bijRaak(v) { if (v.fase === 'onder') return false; },
  bijAanraking(v) { return v.fase === 'onder'; },
});

// Boort een paal omhoog uit de vloer, precies waar de held staat.
// Eerst een waarschuwing, dan de paal. Tijdens het boren is de robot onkwetsbaar.
export const paalBoren = ({ pauze = 2200, waarschuwMs = 650, paalMs = 600, bereik = 180 } = {}) => () => ({
  start(v) { v.boorWacht = pauze; v.boort = false; },
  bijwerken(v, dt) {
    v.boorWacht -= dt * 1000;
    if (v.boort || v.boorWacht > 0 || v.afstandTotHeld() > bereik) return;
    v.boort = true;
    v.setTint(0x666666);
    const x = v.held.x;
    const vloer = v.held.body.bottom;
    const teken = v.scene.add.rectangle(x, vloer - 1, 16, 2, 0xffffff).setDepth(6);
    v.scene.tweens.add({ targets: teken, alpha: 0.2, yoyo: true, repeat: -1, duration: 90 });
    v.scene.time.delayedCall(waarschuwMs, () => {
      teken.destroy();
      if (!v.active) return;
      const paal = new Projectiel(v.scene, x, vloer - 16, {
        b: 10, h: 32, kleur: 0xcccccc, doorMuren: true, leeftijd: paalMs, slaanbaar: false,
      });
      paal.setAlpha(0.9);
      v.scene.time.delayedCall(paalMs, () => {
        if (!v.active) return;
        v.boort = false; v.clearTint(); v.boorWacht = pauze;
      });
    });
  },
  bijRaak(v) { if (v.boort) return false; },
});
