// Voedselwereld Noord (Q 30-11): bouwstenen voor de vijanden en bewegende dingen van Noord.
// Vijandendoc ronde 2: elke vijand doet iets met platformen (je staat erop, stuitert erop of rijdt mee).
// Plekken en afstanden komen uit het level: { naam: 'Fuut', x, vloer, plekken: [-3, 0, 3] } (zie Levelbouwer).
import { TEGEL } from '../../../config.js';

function verberg(v) { v.body.enable = false; v.setVisible(false); }
function toon(v, x, y) { v.body.enable = true; v.setPosition(x, y); v.body.reset(x, y); v.setVisible(true); }
function heldStaatOp(v) {
  const h = v.held;
  return v.body.enable && Math.abs(h.body.bottom - v.body.top) < 4 && h.body.right > v.body.left && h.body.left < v.body.right;
}

// De pont over het IJ (deel 1). Vaart heen en weer tussen thuis en thuis + afstand (tegels), wacht aan elke kant.
// Je staat op het dek en vaart mee (draagbaar). Niet te raken.
export const pontVaart = ({ snelheid = 60, wachtMs = 2600 } = {}) => () => ({
  start(v) {
    v.van = v.thuis.x; v.tot = v.thuis.x + (v.soort.afstand || 40) * TEGEL;
    v.richting = 1; v.wacht = wachtMs; v.setDepth(4);
  },
  bijwerken(v, dt) {
    if (v.wacht > 0) {
      v.wacht -= dt * 1000; v.setVelocityX(0);
      if (v.wacht <= 0 && v.held.x > v.van - 200 && v.held.x < v.tot + 200) v.scene.zegIets(v, Phaser.Utils.Array.GetRandom(['Toet toet!', 'De pont vertrekt!', 'Gratis overvaren!']));
      return;
    }
    // Zacht optrekken en afremmen.
    const doel = v.richting > 0 ? v.tot : v.van;
    const rest = Math.abs(doel - v.x);
    const vaart = snelheid * Math.min(1, 0.25 + rest / 90) * Math.min(1, 0.3 + Math.abs(v.x - (v.richting > 0 ? v.van : v.tot)) / 60);
    v.setVelocityX(v.richting * vaart);
    if (rest < 2) { v.x = doel; v.setVelocityX(0); v.richting *= -1; v.wacht = wachtMs; }
    v.y = v.thuis.y + Math.sin(v.scene.time.now / 500) * 1; // deinen
  },
  bijRaak() { return false; },
  bijAanraking() { return true; },
});

// Fuut (deel 1): duikt onder en komt op een andere plek boven. Op zijn rug kun je even staan,
// dan duikt hij weer. Vlak voordat hij boven komt zie je een kringetje in het water.
// Slaan of erop stuiteren: hij schrikt en duikt meteen (stuiteren geeft je wel een zetje omhoog).
export const fuutDuik = ({ bovenMs = 2300, onderMs = 1100, rimpelMs = 750 } = {}) => () => ({
  start(v) {
    v.plekken = (v.soort.plekken || [0]).map((p) => v.thuis.x + p * TEGEL);
    v.stap = 0; v.staat = 'onder'; v.t = 300 + (v.soort.fase || 0) * 900;
    v.setDepth(11); verberg(v);
  },
  bijwerken(v, dt) {
    v.t -= dt * 1000;
    const y = v.thuis.y;
    if (v.staat === 'onder' && v.t <= 0) {
      v.plek = v.plekken[v.stap % v.plekken.length]; v.stap += 1;
      v.staat = 'rimpel'; v.t = rimpelMs;
      const r = v.scene.add.ellipse(v.plek, y - 1, 8, 3).setStrokeStyle(1, 0xdff4ff, 0.9).setDepth(13);
      v.scene.tweens.add({ targets: r, scaleX: 3.4, scaleY: 2.2, alpha: 0, duration: rimpelMs, repeat: 0, onComplete: () => r.destroy() });
    } else if (v.staat === 'rimpel' && v.t <= 0) {
      v.staat = 'boven'; v.t = bovenMs; v.richting = v.held.x < v.plek ? -1 : 1;
      toon(v, v.plek, y + 10);
      v.scene.tweens.add({ targets: v, y, duration: 160, ease: 'Back.out' });
      v.scene.lvl.water && plonsje(v);
    } else if (v.staat === 'boven') {
      if (v.t < 600) v.y = y + Math.sin(v.scene.time.now / 50) * 1.5; // wiebelt: hij gaat zo weer onder
      if (v.t <= 0) duik(v, onderMs);
    }
    v.setVelocity(0, 0);
  },
  bijRaak(v) { if (v.staat === 'boven') { v.scene.zegIets(v, 'Kwek!'); v.t = Math.min(v.t, 150); } return false; },
  bijAanraking() { return true; },
});
function duik(v, onderMs) {
  v.staat = 'duikt'; v.body.enable = false;
  v.scene.tweens.add({ targets: v, y: v.thuis.y + 14, alpha: 0.2, duration: 220, onComplete: () => {
    v.setAlpha(1); verberg(v); v.staat = 'onder'; v.t = onderMs; plonsje(v);
  } });
}
function plonsje(v) {
  for (let i = 0; i < 6; i++) {
    const d = v.scene.add.rectangle(v.x + Phaser.Math.Between(-8, 8), v.thuis.y, 2, 2, 0xdff4ff).setDepth(13);
    v.scene.tweens.add({ targets: d, y: d.y - Phaser.Math.Between(6, 14), alpha: 0, duration: 300, yoyo: false, onComplete: () => d.destroy() });
  }
}

// Paling (deel 1): glipt uit een gat in de kademuur, schiet over de kade en verdwijnt in het volgende gat.
// Altijd hetzelfde ritme, dus je leert wanneer je moet springen. Raak je hem, dan schiet hij terug zijn gat in.
export const palingGlip = ({ snelheid = 150, pauzeMs = 1700 } = {}) => () => ({
  start(v) {
    v.gatA = v.thuis.x; v.gatB = v.thuis.x + (v.soort.afstand || 6) * TEGEL;
    v.van = v.gatA; v.naar = v.gatB; v.t = pauzeMs * (0.3 + (v.soort.fase || 0)); v.zwemt = false;
    [v.gatA, v.gatB].forEach((gx) => v.scene.add.ellipse(gx, v.thuis.y - 5, 14, 9, 0x1a1423).setDepth(-1));
    verberg(v);
  },
  bijwerken(v, dt) {
    v.body.setAllowGravity(false);
    if (!v.zwemt) {
      v.t -= dt * 1000;
      if (v.t <= 0) { v.zwemt = true; v.richting = Math.sign(v.naar - v.van); toon(v, v.van, v.thuis.y); }
      return;
    }
    v.setVelocity(v.richting * snelheid, 0);
    v.y = v.thuis.y - Math.abs(Math.sin(v.scene.time.now / 70)) * 2;
    if ((v.x - v.naar) * v.richting >= 0) terug(v, pauzeMs);
  },
  bijRaak(v) {
    if (!v.zwemt) return false;
    v.scene.zegIets(v, 'Sssslurp!');
    [v.van, v.naar] = [v.naar, v.van]; v.richting *= -1; // terug waar hij vandaan kwam
    return false;
  },
});
function terug(v, pauzeMs) {
  v.zwemt = false; v.setVelocity(0, 0); verberg(v);
  [v.van, v.naar] = [v.naar, v.van]; v.t = pauzeMs;
}

// Weggelopen deelscooter (deel 1): tuft zonder berijder heen en weer en piept dat hij het servicegebied
// verlaat. Raakt hij je, dan kost dat een hartje. Sla hem en hij valt om: dan is hij een platformpje.
export const deelscooter = ({ snelheid = 62, bereik = 110 } = {}) => () => ({
  start(v) { v.richting = -1; v.piepT = 0; },
  bijwerken(v, dt) {
    if (v.verdoofd > 0) return;
    const b = v.body;
    if (b.blocked.left || v.x < v.thuis.x - bereik) v.richting = 1;
    if (b.blocked.right || v.x > v.thuis.x + bereik) v.richting = -1;
    v.setVelocityX(v.richting * snelheid);
    v.piepT -= dt * 1000;
    const cam = v.scene.cameras.main.worldView;
    if (v.piepT <= 0 && v.x > cam.x && v.x < cam.right) {
      v.piepT = 3200 + Math.random() * 1500;
      v.scene.zegIets(v, Phaser.Utils.Array.GetRandom(['Piep! U verlaat het servicegebied!', 'Bliep bliep!', 'Accu 3%...', 'Parkeer mij correct!']));
    }
  },
  bijDood(v) {
    // Omgevallen: een laag platformpje om op te staan.
    const s = v.scene;
    s.time.delayedCall(300, () => {
      if (!s.lvl.dingVlakken) return;
      const z = s.add.zone(v.x, v.zoekVloer() - 9, 30, 8);
      s.lvl.dingVlakken.add(z);
      z.body.checkCollision.down = false; z.body.checkCollision.left = false; z.body.checkCollision.right = false;
    });
  },
});

// Glazenwassersbak (deel 1, A'DAM Toren): gaat langzaam op en neer langs de gevel (soort.lift = zoveel pixels).
// Je staat erin en gaat mee. Bovenin en onderin wacht hij even. Niet te raken.
export const gondelLift = ({ snelheid = 46, wachtMs = 1400 } = {}) => () => ({
  start(v) {
    v.onder = v.thuis.y; v.boven = v.thuis.y - (v.soort.lift || 160);
    v.richting = -1; v.wacht = wachtMs; v.setDepth(6);
    v.kabels = v.scene.add.graphics().setDepth(5);
  },
  bijwerken(v, dt) {
    v.body.setAllowGravity(false);
    const g = v.kabels; g.clear().lineStyle(1, 0x4a4458, 1);
    [-20, 20].forEach((dx) => g.lineBetween(v.x + dx, v.boven - 40, v.x + dx, v.y - 14));
    if (v.wacht > 0) { v.wacht -= dt * 1000; v.setVelocity(0, 0); return; }
    const doel = v.richting < 0 ? v.boven : v.onder;
    v.setVelocity(0, v.richting * snelheid);
    if ((v.y - doel) * v.richting >= 0) { v.y = doel; v.body.reset(v.x, doel); v.setVelocity(0, 0); v.richting *= -1; v.wacht = wachtMs; }
  },
  bijRaak() { return false; },
  bijAanraking() { return true; },
});
