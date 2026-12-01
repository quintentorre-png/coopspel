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
export const gondelLift = ({ snelheid = 46, wachtMs = 1400, kabels = true } = {}) => () => ({
  start(v) {
    v.onder = v.thuis.y; v.boven = v.thuis.y - (v.soort.lift || 160);
    v.richting = -1; v.wacht = wachtMs; v.setDepth(6);
    v.kabels = v.scene.add.graphics().setDepth(5);
  },
  bijwerken(v, dt) {
    v.body.setAllowGravity(false);
    const g = v.kabels; g.clear().lineStyle(1, 0x4a4458, 1);
    if (kabels) [-20, 20].forEach((dx) => g.lineBetween(v.x + dx, v.boven - 40, v.x + dx, v.y - 14));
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

// Prijsballon (deel 3, NDSM): zweeft deinend op zijn plek. Ga erop staan, dan stijgt hij op (een lift) tot
// soort.lift pixels hoog. Daar knapt hij: zorg dat je dan op een dak of de kraan springt. Even later is er een nieuwe.
// Het bliksemschot laat hem eerder knappen: dan regent het munten (de opgeblazen prijs loopt leeg).
export const prijsballon = ({ stijg = 40, terugMs = 2600 } = {}) => () => ({
  start(v) { v.top = v.soort.lift || 160; v.staat = 'wacht'; v.t = Math.random() * 6; v.setDepth(6); v.richting = 1; },
  bijwerken(v, dt) {
    v.body.setAllowGravity(false); const ms = dt * 1000;
    if (v.staat === 'weg') {
      v.t -= ms;
      if (v.t <= 0) { v.staat = 'wacht'; toon(v, v.thuis.x, v.thuis.y); v.setScale(0.3);
        v.scene.tweens.add({ targets: v, scaleX: 1, scaleY: 1, duration: 400, ease: 'Back.out' }); }
      return;
    }
    v.t += dt;
    if (v.staat === 'wacht') {
      v.setVelocity(0, (v.thuis.y + Math.sin(v.t * 2) * 3 - v.y) * 4);
      if (heldStaatOp(v)) { v.staat = 'stijgt'; v.scene.zegIets(v, Phaser.Utils.Array.GetRandom(['Prijzen omhoog!', 'Alles wordt duurder!', 'Omhoog maar!'])); }
      return;
    }
    // stijgt
    v.setVelocity(0, -stijg);
    if (v.thuis.y - v.y > v.top - 30) v.setTint(Math.floor(v.t * 10) % 2 ? 0xffa0a0 : 0xffffff); // hij gaat zo knappen
    if (v.thuis.y - v.y >= v.top) ballonKnal(v, terugMs, false);
  },
  bijRaak(v) { if (v.staat !== 'weg') v.scene.zegIets(v, 'Prijs is prijs!'); return false; },
  bijBliksem(v) { if (v.staat !== 'weg') ballonKnal(v, terugMs, true); return false; },
  bijAanraking() { return true; },
});
function ballonKnal(v, terugMs, munten) {
  const s = v.scene; v.clearTint();
  s.cameras.main.shake(90, 0.004); s.zegIets(v, 'KNAL!');
  for (let i = 0; i < 10; i++) {
    const hoek = i / 10 * Math.PI * 2;
    const d = s.add.rectangle(v.x, v.body.center.y, 3, 2, 0xd2122e).setDepth(8);
    s.tweens.add({ targets: d, x: v.x + Math.cos(hoek) * 22, y: v.body.center.y + Math.sin(hoek) * 22 + 8, alpha: 0, duration: 380, onComplete: () => d.destroy() });
  }
  if (munten && s.strooiMunt) for (let i = 0; i < 4; i++) s.strooiMunt(v.x, v.body.center.y);
  v.staat = 'weg'; v.t = terugMs; verberg(v);
}

// Noppenfolie (deel 3): een brug van noppenfolie. Sta je erop, dan knappen de noppen (plop plop) en na een
// halve seconde zak je erdoor. Even later ligt hij er weer. Met de schildstoot (dash) ben je er zo overheen.
export const noppenfolie = ({ houdtMs = 480, terugMs = 2800 } = {}) => () => ({
  start(v) { v.t = 0; v.staat = 'heel'; v.setDepth(5); },
  bijwerken(v, dt) {
    v.body.setAllowGravity(false); v.setVelocity(0, 0); const ms = dt * 1000;
    if (v.staat === 'heel') {
      if (heldStaatOp(v)) { v.staat = 'knapt'; v.t = houdtMs; }
    } else if (v.staat === 'knapt') {
      v.t -= ms; v.x = v.thuis.x + (Math.random() - 0.5) * 2;
      if (Math.random() < dt * 14) {
        const p = v.scene.add.text(v.x + Phaser.Math.Between(-12, 12), v.body.top - 4, 'plop', { fontFamily: 'monospace', fontSize: '6px', color: '#ffffff' }).setDepth(9);
        v.scene.tweens.add({ targets: p, y: p.y - 8, alpha: 0, duration: 300, onComplete: () => p.destroy() });
      }
      if (v.t <= 0) { v.staat = 'weg'; v.t = terugMs; verberg(v); }
    } else if (v.t > 0) {
      v.t -= ms;
      if (v.t <= 0) { v.staat = 'heel'; toon(v, v.thuis.x, v.thuis.y); v.setAlpha(0); v.scene.tweens.add({ targets: v, alpha: 1, duration: 300 }); }
    }
  },
  bijRaak() { return false; },
  bijAanraking() { return true; },
});

// Rommelkist (deel 3, IJ-hallen): sjokt heen en weer over de vlooienmarkt. Opzij lopen doet pijn, maar
// het deksel is een springplank: land erop en je vliegt omhoog. Drie klappen en hij valt dicht (knock-out).
export const rommelkist = ({ snelheid = 26, bereik = 70, kracht = 520 } = {}) => () => ({
  start(v) { v.richting = -1; },
  bijwerken(v) {
    if (v.verdoofd > 0) return;
    const b = v.body;
    if (b.blocked.left || v.x < v.thuis.x - bereik) v.richting = 1;
    if (b.blocked.right || v.x > v.thuis.x + bereik) v.richting = -1;
    v.setVelocityX(v.richting * snelheid);
    const h = v.held;
    if (h.body.velocity.y > 0 && h.body.bottom >= v.body.top - 3 && h.body.bottom <= v.body.top + 8
      && h.body.right > v.body.left && h.body.left < v.body.right) {
      lanceer(h, kracht); v.scene.zegIets(v, Phaser.Utils.Array.GetRandom(['BOING!', 'Krak!', 'Hee, mijn deksel!']));
      v.scene.tweens.add({ targets: v, scaleY: 0.75, yoyo: true, duration: 90 });
    }
  },
  bijAanraking(v, h) { return h.body.bottom <= v.body.top + 8; },
});

// Slechtvalk (deel 3): zit hoog op de kraan (thuis). Kom je eronder, dan duikt hij razendsnel op je af.
// Mist hij, dan zit hij versuft op de grond: sla hem dan, of stuiter erop (je stuitert extra hoog). Daarna vliegt hij terug.
export const slechtvalk = ({ zicht = 90, duik = 260, versuftMs = 2400 } = {}) => () => ({
  start(v) { v.staat = 'zit'; v.t = 0; v.body.setAllowGravity(false); },
  bijwerken(v, dt) {
    const ms = dt * 1000; const h = v.held; v.body.setAllowGravity(false);
    if (v.verdoofd > 0 && v.staat !== 'versuft') { v.setVelocity(0, 0); return; }
    if (v.staat === 'zit') {
      v.setVelocity(0, 0); v.richting = v.richtingNaarHeld();
      if (Math.abs(h.x - v.x) < zicht && h.y > v.y + 30) {
        v.staat = 'kijkt'; v.t = 450; v.scene.zegIets(v, 'Kiek-kiek!');
      }
    } else if (v.staat === 'kijkt') {
      v.t -= ms; v.setVelocity(0, 0);
      if (v.t <= 0) {
        v.staat = 'duikt'; v.duikt = true;
        v.duikTot = Math.min(h.body.bottom, v.thuis.y + (v.soort.hoogte || 0)); // tot waar de held stond (dak of straat)
        const hoek = Phaser.Math.Angle.Between(v.x, v.y, h.x, h.body.bottom);
        v.setVelocity(Math.cos(hoek) * duik, Math.sin(hoek) * duik); v.richting = Math.cos(hoek) < 0 ? -1 : 1;
      }
    } else if (v.staat === 'duikt') {
      if (v.y >= v.duikTot || v.y > v.thuis.y + 600) {
        v.y = Math.min(v.y, v.duikTot); v.body.reset(v.x, v.y);
        v.staat = 'versuft'; v.duikt = false; v.t = versuftMs; v.setVelocity(0, 0);
        v.scene.cameras.main.shake(60, 0.003);
      }
    } else if (v.staat === 'versuft') {
      v.t -= ms; v.setVelocity(0, 0);
      v.setAngle(Math.sin(v.scene.time.now / 90) * 8);
      if (v.t <= 0) { v.staat = 'terug'; v.setAngle(0); }
    } else if (v.staat === 'terug') {
      const hoek = Phaser.Math.Angle.Between(v.x, v.y, v.thuis.x, v.thuis.y);
      v.setVelocity(Math.cos(hoek) * 120, Math.sin(hoek) * 120); v.richting = Math.cos(hoek) < 0 ? -1 : 1;
      if (Phaser.Math.Distance.Between(v.x, v.y, v.thuis.x, v.thuis.y) < 6) { v.setPosition(v.thuis.x, v.thuis.y); v.staat = 'zit'; }
    }
  },
  // Alleen tijdens de duik doet hij pijn.
  bijAanraking(v) { return v.staat !== 'duikt'; },
  bijRaak(v) { return v.staat === 'versuft' || v.staat === 'kijkt' ? undefined : false; },
});

// Opgeklopt (deel 4): een wolkje slagroom dat in de lucht hangt. Sta je erop, dan zakt het langzaam in
// (en krimpt). Zakt het te ver, dan valt het uit elkaar (plof). Stap je eraf, dan klopt het zich weer op.
export const opgeklopt = ({ zak = 26, terug = 20, max = 56, wegMs = 2200 } = {}) => () => ({
  start(v) { v.diep = 0; v.wegT = 0; v.t = Math.random() * 6; v.setDepth(6); v.richting = 1; },
  bijwerken(v, dt) {
    v.body.setAllowGravity(false); const ms = dt * 1000; v.t += dt;
    if (v.wegT > 0) {
      v.wegT -= ms;
      if (v.wegT <= 0) { v.diep = 0; toon(v, v.thuis.x, v.thuis.y); v.setScale(0.3); v.scene.tweens.add({ targets: v, scaleX: 1, scaleY: 1, duration: 350, ease: 'Back.out' }); }
      return;
    }
    if (heldStaatOp(v)) v.diep += zak * dt; else v.diep = Math.max(0, v.diep - terug * dt);
    const y = v.thuis.y + v.diep + Math.sin(v.t * 1.6) * 1.5;
    v.setVelocity(0, (y - v.y) * 12);
    if (!v.scene.tweens.isTweening(v)) v.setScale(1 - v.diep / max * 0.3, 1 - v.diep / max * 0.15);
    if (v.diep >= max) {
      v.scene.zegIets(v, 'Plof!'); v.wegT = wegMs; verberg(v);
      for (let i = 0; i < 8; i++) {
        const d = v.scene.add.circle(v.x + Phaser.Math.Between(-14, 14), v.y - 6, 3, 0xfff8ec).setDepth(8);
        v.scene.tweens.add({ targets: d, y: d.y + 30, alpha: 0, duration: 500, onComplete: () => d.destroy() });
      }
    }
  },
  bijRaak() { return false; },
  bijAanraking() { return true; },
});

// Spreeuwenzwerm (deel 4): een wolk spreeuwen. Eerst vormen ze een brug in de lucht (daar kun je op staan),
// dan trekken ze samen tot een pijl en schieten op je af (au). Daarna vormen ze weer een brug.
// Eén bliksemschot en ze stuiven uit elkaar (een tijdje weg). Het zwaard zijn ze te snel af.
export const spreeuwenzwerm = ({ aantal = 12, brugMs = 3400, pijlMs = 1300, snel = 150, wegMs = 4500 } = {}) => () => ({
  start(v) {
    v.staat = 'brug'; v.t = brugMs * (0.4 + (v.soort.fase || 0)); v.setAlpha(0); v.richting = 1;
    v.vogels = Array.from({ length: aantal }, (_, i) => {
      const img = v.scene.add.sprite(v.x, v.y, 'vijand_Spreeuw').setDepth(7).setScale(0.55); // spreeuwen zijn klein
      if (v.scene.anims.exists('vijand_Spreeuw_stil')) img.play({ key: 'vijand_Spreeuw_stil', startFrame: i % 2 });
      return { img, i, x: v.x, y: v.y };
    });
  },
  bijwerken(v, dt) {
    v.body.setAllowGravity(false); const ms = dt * 1000; v.t -= ms; const h = v.held;
    if (v.staat === 'brug') {
      v.setVelocity((v.thuis.x - v.x) * 4, (v.thuis.y - v.y) * 4);
      if (v.t <= 0) { v.staat = 'pijl'; v.t = pijlMs; v.scene.zegIets(v, 'Tsjirp tsjirp!');
        const hoek = Phaser.Math.Angle.Between(v.x, v.y, h.x, h.body.center.y); v.vx = Math.cos(hoek) * snel; v.vy = Math.sin(hoek) * snel; }
    } else if (v.staat === 'pijl') {
      v.setVelocity(v.vx, v.vy); v.richting = v.vx < 0 ? -1 : 1;
      if (v.t <= 0) { v.staat = 'terug'; }
    } else if (v.staat === 'terug') {
      v.setVelocity((v.thuis.x - v.x) * 3, (v.thuis.y - v.y) * 3);
      if (Phaser.Math.Distance.Between(v.x, v.y, v.thuis.x, v.thuis.y) < 6) { v.staat = 'brug'; v.t = brugMs; }
    } else if (v.staat === 'weg') {
      v.setVelocity(0, 0);
      if (v.t <= 0) { v.staat = 'terug'; toon(v, v.x, v.y); v.setAlpha(0); }
    }
    // De vogels zelf: in een rij (brug) of in een punt (pijl), steeds een beetje fladderen.
    const tijd = v.scene.time.now / 1000;
    v.vogels.forEach((b) => {
      let dx; let dy;
      if (v.staat === 'pijl') { const rij = Math.floor((b.i + 1) / 2); dx = -v.richting * rij * 6; dy = (b.i % 2 ? -1 : 1) * rij * 4; }
      else if (v.staat === 'weg') { dx = b.wegX; dy = b.wegY; }
      else { dx = (b.i - (v.vogels.length - 1) / 2) * 5.5; dy = -4 + Math.sin(tijd * 6 + b.i) * 1.5; }
      b.x += (v.x + dx - b.x) * Math.min(1, dt * 10); b.y += (v.y + dy - b.y) * Math.min(1, dt * 10);
      b.img.setPosition(b.x, b.y).setFlipX(v.richting < 0).setAlpha(v.staat === 'weg' ? Math.max(0, v.t / wegMs) : 1);
    });
  },
  bijRaak(v) { if (v.staat !== 'weg') v.scene.zegIets(v, 'Tsjilp!'); return false; },
  bijBliksem(v) {
    if (v.staat === 'weg') return false;
    v.staat = 'weg'; v.t = wegMs; v.scene.zegIets(v, 'TSJIRRRP!');
    v.vogels.forEach((b) => { const a = Math.random() * Math.PI * 2; b.wegX = Math.cos(a) * 140; b.wegY = Math.sin(a) * 90 - 40; });
    v.body.enable = false;
    return false;
  },
  // Als brug doen ze geen pijn, als pijl wel.
  bijAanraking(v) { return v.staat !== 'pijl'; },
});

// Graaimachine (deel 4, groot): een levende grijpautomaat vol gestolen oogst. Zijn grijper zweeft boven het veld,
// volgt je en zakt op je af. Pakt hij je, dan tilt hij je op en laat je boven op de kast vallen.
// Daar zitten zijn knoppen: sla of stuiter er drie keer op en hij geeft alles terug (knock-out, munten).
export const graaimachine = ({ volg = 70, zak = 170, hoog = 190, wachtMs = 1500 } = {}) => () => ({
  start(v) {
    v.richting = -1; v.klauw = { x: v.x - 90, y: v.thuis.y - hoog, staat: 'volg', t: wachtMs, held: false };
    v.klauwBeeld = v.scene.add.graphics().setDepth(8);
  },
  bijwerken(v, dt) {
    const k = v.klauw; const h = v.held; const ms = dt * 1000; const railY = v.thuis.y - hoog;
    v.setVelocity(0, 0);
    if (v.ko) return;
    k.t -= ms;
    if (k.staat === 'volg') {
      const doel = Phaser.Math.Clamp(h.x, v.thuis.x - 220, v.thuis.x + 160);
      k.x += Phaser.Math.Clamp(doel - k.x, -volg * dt, volg * dt);
      k.y += (railY - k.y) * Math.min(1, dt * 4);
      if (k.t <= 0 && Math.abs(h.x - k.x) < 10 && h.body.top > railY) { k.staat = 'zak'; v.scene.zegIets(v, 'GRIJP!'); }
    } else if (k.staat === 'zak') {
      k.y += zak * dt;
      const raak = Math.abs(h.x - k.x) < 14 && k.y + 14 > h.body.top && k.y < h.body.bottom && !h.aanHaak;
      if (raak) { k.staat = 'omhoog'; k.held = true; }
      else if (k.y >= v.thuis.y - 16) { k.staat = 'omhoog'; k.held = false; }
    } else if (k.staat === 'omhoog') {
      k.y -= zak * 0.8 * dt;
      if (k.y <= railY) { k.y = railY; k.staat = k.held ? 'naar' : 'volg'; k.t = wachtMs; }
    } else if (k.staat === 'naar') {
      k.x += Phaser.Math.Clamp(v.x - k.x, -volg * 1.4 * dt, volg * 1.4 * dt);
      if (Math.abs(v.x - k.x) < 2) { k.staat = 'volg'; k.held = false; k.t = wachtMs * 2; v.scene.zegIets(v, 'Prijs! ...Hè?'); }
    }
    if (k.held) { h.setPosition(k.x, k.y + 12 + (h.body.height || 30)); h.setVelocity(0, 0); }
    tekenKlauw(v, railY);
  },
  // Alleen van boven (op de kast, bij de knoppen) kun je hem raken.
  bijRaak(v) {
    const h = v.held;
    if (h.body.bottom <= v.body.top + 10) { v.scene.zegIets(v, Phaser.Utils.Array.GetRandom(['Au, mijn knoppen!', 'TILT!', 'Game over?!'])); return undefined; }
    v.scene.zegIets(v, 'Klong.'); return false;
  },
  bijAanraking() { return true; },
  bijDood(v) {
    if (v.klauw.held) v.klauw.held = false;
    v.klauwBeeld.clear();
    for (let i = 0; i < 12; i++) v.scene.time.delayedCall(i * 60, () => v.scene.strooiMunt && v.scene.strooiMunt(v.x, v.body.top));
  },
});
function tekenKlauw(v, railY) {
  const g = v.klauwBeeld; const k = v.klauw; g.clear();
  // twee palen dragen de rails (de rails zweeft niet zomaar)
  const grond = v.thuis.y + v.body.height / 2;
  [v.thuis.x - 240, v.thuis.x + 180].forEach((px) => {
    g.fillStyle(0x1a1423).fillRect(px - 3, railY - 10, 6, grond - railY + 10);
    g.fillStyle(0xd2122e).fillRect(px - 2, railY - 9, 4, grond - railY + 8);
    g.fillStyle(0xf2c230); for (let y = railY; y < grond - 6; y += 16) g.fillRect(px - 2, y, 4, 6);
  });
  g.lineStyle(3, 0x1a1423).lineBetween(v.thuis.x - 240, railY - 8, v.thuis.x + 180, railY - 8);
  g.lineStyle(1, 0x9a96a3).lineBetween(v.thuis.x - 240, railY - 8, v.thuis.x + 180, railY - 8);
  g.lineStyle(2, 0x1a1423).lineBetween(k.x, railY - 8, k.x, k.y);
  g.fillStyle(0x1a1423).fillRect(k.x - 8, k.y - 3, 16, 7);
  g.fillStyle(0xc8c4cc).fillRect(k.x - 7, k.y - 2, 14, 5);
  const open = k.held ? 3 : 8;
  [-1, 1].forEach((z) => { g.lineStyle(3, 0x1a1423).lineBetween(k.x + z * 5, k.y + 3, k.x + z * open, k.y + 16);
    g.lineStyle(1, 0xc8c4cc).lineBetween(k.x + z * 5, k.y + 3, k.x + z * open, k.y + 16); });
}
