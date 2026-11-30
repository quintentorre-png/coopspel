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
    v.body.friction.x = 0; // meerijden regelt Vijandbeheer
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

// Winkelwagentje (deel 2, Van der Pekstraat): rolt je achterna en ramt je (een hartje). Sla hem, dan staat hij
// even stil te trillen. Spring erin (erop staan): dan scheurt hij naar het Amsterdammertje (soort.afstand tegels verderop),
// knalt ertegen en lanceert je hoog de lucht in, tot op de daken. Daarna rolt hij terug naar huis.
export const winkelwagentje = ({ volg = 46, bereik = 150, rij = 150, lancering = 610 } = {}) => () => ({
  start(v) {
    v.paal = v.thuis.x + (v.soort.afstand || 10) * TEGEL; v.rijRichting = Math.sign(v.paal - v.thuis.x) || 1;
    v.staat = 'volg'; v.t = 0; v.setDepth(6);
    v.body.friction.x = 0; // meerijden regelt Vijandbeheer (draagbaar), niet de physics: anders dubbel
    const p = v.scene.add.graphics().setDepth(5); // het Amsterdammertje
    p.fillStyle(0x1a1423).fillRect(v.paal - 3, v.thuis.y - 22, 6, 22).fillStyle(0x7a2430).fillRect(v.paal - 2, v.thuis.y - 21, 4, 20)
      .fillStyle(0xe8e0d0).fillRect(v.paal - 2, v.thuis.y - 15, 4, 2).fillRect(v.paal - 2, v.thuis.y - 10, 4, 2).fillRect(v.paal - 2, v.thuis.y - 5, 4, 2);
  },
  bijwerken(v, dt) {
    const h = v.held; const ms = dt * 1000;
    const erin = Math.abs(h.body.bottom - v.body.top) < 4 && h.body.right > v.body.left + 2 && h.body.left < v.body.right - 2;
    if (v.staat === 'rijden') {
      v.setVelocityX(v.rijRichting * rij); v.richting = v.rijRichting;
      if ((v.x - (v.paal - v.rijRichting * 16)) * v.rijRichting >= 0) {
        // KLANG: tegen het paaltje. De held vliegt eruit, omhoog.
        v.setVelocityX(-v.rijRichting * 60); v.staat = 'klaar'; v.t = 2600;
        v.scene.cameras.main.shake(120, 0.006); v.scene.zegIets(v, 'KLANG!');
        if (erin || Math.abs(h.x - v.x) < 30 && Math.abs(h.body.bottom - v.body.top) < 10) lanceer(h, lancering);
      }
      return;
    }
    if (v.staat === 'klaar') {
      v.t -= ms; v.setVelocityX(v.body.velocity.x * 0.9);
      if (v.t <= 0) v.staat = 'terug';
      return;
    }
    if (v.staat === 'terug') {
      const d = v.thuis.x - v.x;
      v.setVelocityX(Math.sign(d) * 55); v.richting = Math.sign(d) || 1;
      if (Math.abs(d) < 4) v.staat = 'volg';
      return;
    }
    // volgen
    if (erin) {
      v.staat = 'rijden'; v.scene.zegIets(v, Phaser.Utils.Array.GetRandom(['Wieee!', 'Rammelrammel!', 'Hou je vast!'])); return;
    }
    if (v.verdoofd > 0) { v.setVelocityX(0); v.x += Math.sin(v.scene.time.now / 20) * 0.4; return; }
    const d = h.x - v.x;
    const binnen = Math.abs(d) < bereik && Math.abs(v.x - v.thuis.x) < 9 * TEGEL;
    v.setVelocityX(binnen && Math.abs(d) > 10 ? Math.sign(d) * volg : 0);
    if (binnen) v.richting = Math.sign(d) || v.richting;
    if (Math.abs(v.x - v.thuis.x) >= 9 * TEGEL) v.x = v.thuis.x + Math.sign(v.x - v.thuis.x) * (9 * TEGEL - 1);
  },
  bijRaak(v, vanX) {
    if (v.staat !== 'volg') return false;
    v.verdoofd = 2200; v.setVelocityX(v.x < vanX ? -90 : 90);
    v.scene.zegIets(v, 'Rammel!');
    return false;
  },
  // Erin staan of hem stil zien staan doet geen pijn. Alleen als hij je van opzij ramt.
  bijAanraking(v, h) { return v.staat !== 'volg' || v.verdoofd > 0 || h.body.bottom <= v.body.top + 6; },
});

// Hoger dan een gewone sprong: even een hogere snelheidsgrens (normaal WERELD.MAX_VAL, zie Held.lanceerMax).
function lanceer(h, kracht) {
  h.lanceerMax = kracht; h.body.setMaxVelocityY(kracht); h.stuiter(kracht); // Held zet het terug zodra hij valt
}

// Reuzenfles frisdrank (deel 2, Mosplein): staat stil en blaast prikbubbels. Niet te raken (wel: 'Boer!').
export const prikfles = () => () => ({
  start(v) { v.setDepth(4); v.t = 0; v.richting = 1; }, // kijkt recht vooruit (niet spiegelen: de tekst)
  bijwerken(v, dt) {
    v.setVelocity(0, 0); v.t -= dt * 1000;
    if (v.t <= 0) {
      v.t = 600;
      const b = v.scene.add.circle(v.x + Phaser.Math.Between(-4, 4), v.body.top - 2, 2, 0xd8ffb0).setDepth(5);
      v.scene.tweens.add({ targets: b, y: b.y - 20, alpha: 0, duration: 700, onComplete: () => b.destroy() });
    }
  },
  bijRaak(v) { v.scene.zegIets(v, Phaser.Utils.Array.GetRandom(['Boer!', 'Psssjt!', 'Suiker!'])); return false; },
  bijAanraking() { return true; },
});

// Prikbubbel (deel 2): komt uit de fles (thuis), stijgt langzaam op tot soort.lift pixels hoog en knapt daar.
// Val je erop, dan stuiter je omhoog (trampoline). Na drie stuiters knapt hij. Slaan of bliksem: meteen knappen.
// Met fase (0..1) zet je meerdere bubbels om en om in de rij: zo vormen ze samen een stijgende trap.
export const prikBubbel = ({ stijg = 24, kracht = 330, wachtMs = 700 } = {}) => () => ({
  start(v) {
    v.body.setAllowGravity(false); v.setDepth(7);
    v.top = v.soort.lift || 300; v.duur = v.top / stijg * 1000 + wachtMs;
    v.t = ((1 - (v.soort.fase || 0)) % 1) * v.duur; v.stuiters = 0; verberg(v); v.weg = true; v.gestart = false; // meteen verspreid over de hoogte
  },
  bijwerken(v, dt) {
    v.t += dt * 1000; v.setVelocity(0, 0);
    if (v.t < 0) return;
    if (v.t >= v.duur) { v.t -= v.duur; }
    if (v.t < wachtMs) { if (!v.weg) knap(v); return; }
    const hoog = (v.t - wachtMs) / 1000 * stijg;
    const x = v.thuis.x + Math.sin(v.t / 500) * 6;
    if (v.weg) { if (v.t - wachtMs < 120 || !v.gestart) { v.weg = false; v.gestart = true; v.stuiters = 0; v.setAlpha(1).setScale(0.4); toon(v, x, v.thuis.y - hoog);
      v.scene.tweens.add({ targets: v, scaleX: 1, scaleY: 1, duration: 300, ease: 'Back.out' }); } else return; }
    v.setPosition(x, v.thuis.y - hoog); v.body.reset(x, v.thuis.y - hoog);
    if (hoog >= v.top - 2) { knap(v); return; }
    const h = v.held;
    if (h.body.velocity.y > 0 && h.body.bottom >= v.body.top - 2 && h.body.bottom <= v.body.top + 10
      && h.body.right > v.body.left && h.body.left < v.body.right) {
      h.stuiter(kracht); v.stuiters += 1;
      v.scene.tweens.add({ targets: v, scaleY: 0.7, scaleX: 1.2, yoyo: true, duration: 90 });
      if (v.stuiters >= 3) knap(v); else v.setTint(v.stuiters === 2 ? 0xffb0b0 : 0xffffd0);
    }
  },
  bijRaak(v) { if (!v.weg) knap(v); return false; },
  bijAanraking() { return true; },
});
function knap(v) {
  v.weg = true; v.clearTint();
  const s = v.scene;
  for (let i = 0; i < 8; i++) {
    const hoek = i / 8 * Math.PI * 2;
    const d = s.add.rectangle(v.x, v.y - 8, 2, 2, 0xd8ffb0).setDepth(8);
    s.tweens.add({ targets: d, x: v.x + Math.cos(hoek) * 16, y: v.y - 8 + Math.sin(hoek) * 16, alpha: 0, duration: 260, onComplete: () => d.destroy() });
  }
  verberg(v);
}
