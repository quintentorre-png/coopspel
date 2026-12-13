// Voedselwereld Noord (Q 30-11): bouwstenen voor de vijanden en bewegende dingen van Noord.
// Vijandendoc ronde 2: elke vijand doet iets met platformen (je staat erop, stuitert erop of rijdt mee).
// Plekken en afstanden komen uit het level: { naam: 'Fuut', x, vloer, plekken: [-3, 0, 3] } (zie Levelbouwer).
import { toonBaasNaam } from '../../../ui/BaasNaam.js';
import { TEGEL } from '../../../config.js';
import { Projectiel } from '../Projectiel.js';
import { grondVoor } from './beweging.js';
import { geluid } from '../../../geluid/Geluid.js';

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
    v.van = v.thuis.x; v.richting = 1;   // richting blijft 1: anders spiegelt het plaatje (GVB achterstevoren)
    v.tot = v.thuis.x + (v.soort.afstand || 40) * TEGEL;
    v.vaart = 1; v.wacht = wachtMs; v.setDepth(4);
    v.body.friction.x = 0; // meerijden regelt Vijandbeheer
    // Q 1-12: je staat ACHTER het voorste hek, niet erop. Het loopvlak ligt daarom LOOPVLAK pixels lager in het
    // plaatje (het plaatje zelf blijft op zijn plek), en het voorste hek komt als apart plaatje vóór de held.
    const LOOPVLAK = v.soort.loopvlak || 0;
    if (LOOPVLAK) { v.body.setOffset(v.body.offset.x, v.body.offset.y + LOOPVLAK); v.body.reset(v.x, v.y); }
    if (v.scene.textures.exists('vijand_Pont_hek')) {
      v.hek = v.scene.add.image(v.x, v.y, 'vijand_Pont_hek').setOrigin(v.originX, v.originY).setDepth(11);
    }
  },
  bijwerken(v, dt) {
    if (v.wacht > 0) {
      v.wacht -= dt * 1000; v.setVelocityX(0); if (v.hek) v.hek.setPosition(v.x, v.y);
      if (v.wacht <= 0 && v.held.x > v.van - 200 && v.held.x < v.tot + 200) v.scene.zegIets(v, Phaser.Utils.Array.GetRandom(['Toet toet!', 'De pont vertrekt!', 'Gratis overvaren!']));
      return;
    }
    // Zacht optrekken en afremmen.
    const doel = v.vaart > 0 ? v.tot : v.van;
    const rest = Math.abs(doel - v.x);
    const vaart = snelheid * Math.min(1, 0.25 + rest / 90) * Math.min(1, 0.3 + Math.abs(v.x - (v.vaart > 0 ? v.van : v.tot)) / 60);
    v.setVelocityX(v.vaart * vaart);
    if (rest < 2) { v.x = doel; v.setVelocityX(0); v.vaart *= -1; v.wacht = wachtMs; }
    v.y = v.thuis.y + Math.sin(v.scene.time.now / 500) * 1; // deinen
    if (v.hek) v.hek.setPosition(v.x, v.y);
  },
  bijRaak() { return false; },
  bijAanraking() { return true; },
});

// Een extra dek van de pont (bovendek, stuurhuisdaken, trapbordessen): onzichtbaar, vaart mee met de pont.
// soort.dx = pixels naast het midden van de pont, soort.dy = pixels boven het onderdek. Je staat erop en vaart mee.
export const pontDek = () => () => ({
  start(v) { v.setAlpha(0); v.body.moves = false; v.ouder = null; },
  bijwerken(v) {
    if (!v.ouder || !v.ouder.active) {
      v.ouder = (v.scene.vijanden.lijst || []).filter((o) => o.naam === 'Pont' && o.active)
        .sort((a, b) => Math.abs(a.x - v.x) - Math.abs(b.x - v.x))[0];
      if (!v.ouder) return;
    }
    const o = v.ouder; const x = o.x + (v.soort.dx || 0); const y = o.body.top - (v.soort.dy || 0) + v.body.height;
    v.setPosition(x, y); v.body.reset(x, y); v.body.velocity.x = o.body.velocity.x;
  },
  bijRaak() { return false; },
  bijAanraking() { return true; },
});

// Mensen op de pont (Q 1-12): toeristen en Noorderlingen die meevaren. Geen vijanden: knuffelen mag.
// soort.dx = pixels naast het midden van de pont, soort.dy = pixels boven het onderdek (0 = onderdek).
export const pontGanger = () => () => ({
  start(v) { v.body.moves = false; v.ouder = null; v.setDepth(5); v.zinT = 2000 + Math.random() * 6000; },
  bijwerken(v, dt) {
    if (!v.ouder || !v.ouder.active) {
      v.ouder = (v.scene.vijanden.lijst || []).filter((o) => o.naam === 'Pont' && o.active)
        .sort((a, b) => Math.abs(a.x - v.x) - Math.abs(b.x - v.x))[0];
      if (!v.ouder) return;
    }
    const o = v.ouder; const x = o.x + (v.soort.dx || 0); const y = o.body.top - (v.soort.dy || 0);
    v.setPosition(x, y); v.body.reset(x, y);
    v.zinT -= dt * 1000;
    if (v.zinT <= 0) {
      v.zinT = 7000 + Math.random() * 9000;
      if (Math.abs(v.held.x - v.x) < 160) v.scene.zegIets(v, Phaser.Utils.Array.GetRandom(v.soort.zinnen || ['Mooi uitzicht!']));
    }
  },
  bijRaak() { return false; },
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
    // Het hekje van de bak vóór de held (Q 1-12: je staat IN de bak, achter de reling), als dat plaatje er is.
    const hek = `${v.artSleutel || ''}_hek`;
    if (v.artSleutel && v.scene.textures.exists(hek)) {
      v.hek = v.scene.add.image(v.x, v.y, hek).setOrigin(v.originX, v.originY).setScale(v.scaleX, v.scaleY).setDepth(11);
    }
  },
  bijwerken(v, dt) {
    v.body.setAllowGravity(false);
    const g = v.kabels; g.clear().lineStyle(1, 0x4a4458, 1);
    if (kabels) [-26, 26].forEach((dx) => g.lineBetween(v.x + dx, v.boven - 40, v.x + dx, v.y - 28));
    if (v.hek) v.hek.setPosition(v.x, v.y);
    // soort.stil (Q 2-12: de sloep in de sluis gaat niet op en neer): ligt stil en deint een beetje.
    if (v.soort.stil) {
      v.deinT = (v.deinT || 0) + dt; const y = v.onder + Math.round(Math.sin(v.deinT * 2) * 1.5);
      // Q 3-12: drijft hij op stijgend en dalend water (De Voedselverspillers), dan met snelheid: zo gaat wie erop staat mee.
      // (Zachtjes bijsturen naar het peil: zo blijft hij ook bij een haperend beeld netjes op het water.)
      if (v.drijft) { v.setVelocity(0, Phaser.Math.Clamp((y - v.y) * 10, -160, 160)); return; }
      v.setVelocity(0, 0); v.y = y; v.body.reset(v.x, y); return;
    }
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

// ---------- Gekozen vijanden van Noord (Q 1-12, vijandenthread ronde 3) ----------

// Kiloknaller: een halve bom op veren met een kiloknaller-sticker. Ziet hij je, dan steekt hij zijn lontje aan
// en rent op je af. Het lontje brandt (hij knippert steeds sneller rood) en dan: BOEM. Sta je te dichtbij,
// dan kost dat een hartje. Daarna ligt hij zwartgeblakerd knock-out. Eén klap vooraf en hij gaat meteen knock-out.
// Q 2-12 (3e ronde): eerst kuiert hij rustig heen en weer. Ziet hij je, dan gaat het lontje aan (getekend: het brandt
// zichtbaar korter, staatExtra 'lont'), wordt hij geagiteerd en stuitert hij snel op je af, knippert steeds sneller en knalt.
// Q 3-12: niet meer meteen rood zodra je in beeld komt. Hij knippert altijd zachtjes (het is een bom), heeft je pas door
// als je een tijdje dichtbij bent (merkMs), schrikt dan eerst zichtbaar op (sprongetje, uitroepteken, even kijken)
// en pas daarna gaat het lontje aan. Rood knipperen komt pas aan het eind van het lontje.
export const kiloknaller = ({ zicht = 125, merkMs = 1100, schrikMs = 800, ren = 150, lontMs = 3200, straal = 38, kuier = 22 } = {}) => () => ({
  start(v) { v.lont = -1; v.richting = Math.random() < 0.5 ? -1 : 1; v.merkt = 0; v.schrik = -1; v.knipT = Math.random() * 1400; },
  bijwerken(v, dt) {
    const h = v.held; const dx = h.x - v.x;
    const ms = dt * 1000;
    if (v.lont < 0) {
      // Schrikken: stilstaan, sprongetje met uitroepteken, naar je kijken. Daarna pas het lontje aan.
      if (v.schrik >= 0) {
        v.schrik -= ms;
        if (v.body.blocked.down) v.setVelocityX(0);
        v.richting = Math.sign(dx) || 1;
        if (v.schrik < 0) {
          v.lont = lontMs; v.staatExtra = 'lont'; v.scene.zegIets(v, Phaser.Utils.Array.GetRandom(['Kiloknaller!', 'Op = op!', 'Alles moet weg!', 'Halve prijs!']));
          if (v.artSleutel && v.scene.anims.exists(v.artSleutel + '_lont')) v.anims.play(v.artSleutel + '_lont', true);
        }
        return;
      }
      // Altijd een zacht knipperlichtje: het blijft een bom.
      v.knipT += ms;
      if (v.knipT % 1400 < 140) v.setTint(0xffe2b0); else v.clearTint();
      const ziet = Math.abs(dx) < zicht && Math.abs(h.y - v.y) < 70;
      v.merkt = ziet ? v.merkt + ms : Math.max(0, v.merkt - ms * 2);
      if (v.merkt >= merkMs) {
        v.schrik = schrikMs; v.clearTint();
        v.richting = Math.sign(dx) || 1;
        v.setVelocity(0, v.body.blocked.down ? -110 : v.body.velocity.y);   // klein schrikhupje, verder springt hij niet
        const sx = v.scaleX; const sy = v.scaleY;
        v.scene.tweens.add({ targets: v, scaleY: sy * 1.2, scaleX: sx * 0.88, duration: 110, yoyo: true });
        v.scene.roep(v, '!');
        return;
      }
      // rustig kuieren rond zijn plek
      if (v.body.blocked.left) v.richting = 1; else if (v.body.blocked.right) v.richting = -1;
      else if (Math.abs(v.x - v.thuis.x) > 40) v.richting = Math.sign(v.thuis.x - v.x);
      else if (v.body.blocked.down && !grondVoor(v)) v.richting *= -1;   // op een dak: niet van de rand kuieren
      if (v.body.blocked.down) v.setVelocityX(v.richting * kuier);
      return;
    }
    v.lont -= dt * 1000;
    // knipperen: hoe korter het lontje, hoe sneller
    // eerst warm oranje, pas in de laatste 1,2 seconde rood
    const tik = Math.max(70, v.lont / 5);
    if (Math.floor(v.lont / tik) % 2 === 0) v.setTint(v.lont > 1200 ? 0xffb070 : 0xff6a4a); else v.clearTint();
    if (v.anims) v.anims.timeScale = 1 + 2.5 * (1 - Math.max(0, v.lont) / lontMs);   // het lontje sist steeds feller
    if (v.lont <= 0) { this.boem(v); return; }
    // Q 3-12: niet meer springen, maar hard over de grond op je af rennen (net iets trager dan jij loopt).
    if (!v.body.blocked.down) return;
    if (Math.abs(dx) > 6) v.richting = Math.sign(dx);
    if (!grondVoor(v)) { v.setVelocityX(0); return; }   // niet van een dak of in het water rennen
    const doel = Math.abs(dx) > 6 ? v.richting * ren : 0;
    v.setVelocityX(Phaser.Math.Linear(v.body.velocity.x, doel, Math.min(1, dt * 6)));
  },
  boem(v) {
    this.knal(v);
    v.ontploft = true;
    v.lont = 0; v.clearTint(); v.setTint(0x4a4448);
    v.sterf();
  },
  // De knal zelf: ring, vonken, schudden, en een hartje kwijt als je te dichtbij staat.
  knal(v) {
    const s = v.scene;
    const ring = s.add.circle(v.x, v.y - 12, 6, 0xffd24a).setDepth(20).setStrokeStyle(3, 0xd2122e);
    s.tweens.add({ targets: ring, radius: straal, alpha: 0, duration: 320, ease: 'Quad.out', onComplete: () => ring.destroy() });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2; const p = s.add.rectangle(v.x, v.y - 12, 4, 4, i % 2 ? 0xffd24a : 0xff6a4a).setDepth(20);
      s.tweens.add({ targets: p, x: v.x + Math.cos(a) * straal, y: v.y - 12 + Math.sin(a) * straal, alpha: 0, duration: 380, onComplete: () => p.destroy() });
    }
    s.cameras.main.shake(140, 0.006);
    const h = v.held;
    if (Phaser.Math.Distance.Between(h.x, h.y - 20, v.x, v.y - 12) < straal + 14 && h.raak(v.x)) s.hud.werkBij();
  },
  // Geslagen (Q 2-12): net als een bom-omb gaat hij dan nog even later af. Hij ligt, sist en knippert
  // steeds sneller, en dan BOEM. Dus: slaan en wegwezen.
  bijDood(v) {
    if (v.ontploft) return;
    v.ontploft = true; v.lont = 0;
    const s = v.scene; const tot = 1300; const begin = s.time.now;
    if (Math.random() < 0.5) s.time.delayedCall(200, () => v.active && s.zegIets(v, Phaser.Utils.Array.GetRandom(['Sssss...', 'Laatste kans!', 'Op = op!'])));
    const klok = s.time.addEvent({ delay: 40, loop: true, callback: () => {
      if (!v.active) { klok.remove(); return; }
      const rest = tot - (s.time.now - begin);
      if (rest <= 0) {
        klok.remove();
        this.knal(v);
        v.clearTint(); v.setTint(0x4a4448);
        return;
      }
      const tik = Math.max(60, rest / 5);
      if (Math.floor(rest / tik) % 2 === 0) v.setTint(0xff6a4a); else v.clearTint();
    } });
  },
});

// Rijdende container: rijdt flink heen en weer (draait om bij muren en randen). Je kunt erop meerijden, maar loop je
// er van opzij tegenaan dan raakt hij je (Q 1-12). Q 2-12: er valt geen eten meer uit.
// Q 3-12: de Overdatumbakken rijden sneller (72 -> 100).
export const rijdendeContainer = ({ snelheid = 100 } = {}) => () => ({
  start(v) { v.richting = 1; v.body.friction.x = 0; },
  bijwerken(v, dt) {
    if (v.body.blocked.left) v.richting = 1; else if (v.body.blocked.right) v.richting = -1;
    else if (v.body.blocked.down && v.scene.lvl && v.scene.lvl.laag) {
      const voor = v.scene.lvl.laag.getTileAtWorldXY(v.x + v.richting * (v.body.width / 2 + 4), v.body.bottom + 4);
      if (!voor) v.richting *= -1;
    }
    v.setVelocityX(v.richting * snelheid);
    v.setFlipX(v.richting < 0);
    v.y += Math.sin(v.scene.time.now / 90) * 0.15; // hobbelen
  },
  bijRaak() { return false; },
  bijAanraking(v, held) {
    if (held.body.bottom <= v.body.top + 8) return true; // erop staan: je rijdt mee
    if (held.raak(v.x)) { held.levens -= 1; held.setVelocityX((held.x < v.x ? -1 : 1) * 220); v.scene.hud.werkBij(); }
    return true;
  },
});

// De Grondgrijper (deel 4): een onverwoestbare reuzenbulldozer. Zodra je voorbij zijn startplek bent, komt hij
// achter je aan door het hele dorp en schuift alles op. Hij is net iets langzamer dan jij, maar blijf je hangen
// dan haalt hij je in: 2 hartjes. Eroverheen kan: van een dak of balkon op zijn dak springen (je rijdt mee) of met
// een stuiter op zijn schuif. Bij soort.eind (tegel) loopt hij vast, bijv. aan de rand van de sloot.
// Q 2-12: hij heet in het spel De Grondgraaier, komt binnen met een korte cutscene (filmbalken, de camera laat hem zien,
// zijn naam knalt in beeld) en is 1,3 x zo snel als eerst (112 -> 146, inhalen 175 -> 228). Lopen is 165: blijf gaan.
// Q 3-12: hij komt later (pas 11 tegels voorbij zijn plek, was 4) en staat met zijn rupsbanden echt op de straat
// (raakvlakken.onder 15 in assets/noord1/lijst.json: zo ver zit de onderkant van de rupsband boven de rand van het plaatje).
export const grondgrijper = ({ snelheid = 146, inhalen = 228, ver = 300, start = 11 } = {}) => () => ({
  start(v) {
    v.staat = 'wacht'; v.body.setAllowGravity(false); v.body.moves = true; v.setDepth(7);
    v.eind = (v.soort.eind || 110) * TEGEL; v.vloerY = v.y; v.stof = 0;
    v.setVisible(false); v.body.enable = false;
  },
  bijwerken(v, dt) {
    const h = v.held;
    if (v.staat === 'wacht') {
      if (h.x > v.thuis.x + start * TEGEL) grondgraaierFilm(v, ver);
      return;
    }
    if (v.staat === 'film') return;
    if (v.staat === 'vast') { v.setVelocityX(0); return; }
    if (v.staat === 'schep') { this.schep(v, dt); return; }
    const afstand = h.x - v.x;
    // Q 3-12: sta je boven hem (op zijn dak of op een dak erboven), dan schiet hij niet meer heen en weer, maar valt
    // hij aan: opladen (achteruit, kantelen, rook) en dan schept hij de grond met zijn schuif omhoog, naar jou toe.
    const boven = h.body.bottom <= v.body.top + 10 && Math.abs(afstand) < v.body.width / 2 + 48;
    if (boven && v.scene.time.now > (v.schepWacht || 0)) { this.begin(v); return; }
    if (boven) { v.setVelocityX(0); return; }
    const vaart = afstand > ver ? inhalen : snelheid;
    v.richting = afstand >= 0 ? 1 : -1;
    v.setFlipX(v.richting < 0);
    v.setVelocityX(v.richting * vaart);
    v.y = v.vloerY + Math.sin(v.scene.time.now / 60) * 0.6; // het ronkt
    v.stof -= dt * 1000;
    if (v.stof <= 0) {
      v.stof = 120;
      const p = v.scene.add.circle(v.x - v.richting * v.body.width / 2, v.vloerY - 4, 3 + Math.random() * 3, 0x8a6a4a, 0.8).setDepth(6);
      v.scene.tweens.add({ targets: p, y: p.y - 14, x: p.x - v.richting * 10, alpha: 0, scale: 1.8, duration: 600, onComplete: () => p.destroy() });
    }
    if (v.x + v.body.width / 2 >= v.eind && v.richting > 0) {
      v.staat = 'vast'; v.setVelocityX(0); v.scene.cameras.main.shake(300, 0.006);
      v.scene.zegIets(v, v.soort.vastTekst || 'Ik zit vast!');
    }
  },
  // De schep-aanval: opladen, scheppen, herstellen. Alles getekend met het eigen plaatje: hij rijdt een stukje terug,
  // kantelt achterover terwijl hij ronkt en zwarte rook uitstoot, en zwiept dan met zijn neus omhoog; de grond uit zijn
  // schuif vliegt in brokken (met wortels) in een boog naar waar jij stond.
  begin(v) {
    const s = v.scene;
    v.staat = 'schep'; v.schepT = 0; v.geschept = false; v.setVelocityX(0);
    v.richting = (v.held.x >= v.x ? 1 : -1); v.setFlipX(v.richting < 0);
    s.roep(v, '!');
    maakKluiten(s);
  },
  schep(v, dt) {
    const s = v.scene; const r = v.richting; const LADEN = 950; const GOOI = 260; const HERSTEL = 650;
    v.schepT += dt * 1000;
    const t = v.schepT;
    if (t < LADEN) {
      const f = t / LADEN;
      v.setVelocityX(-r * 22 * (1 - f));                    // een stukje achteruit: aanloop
      v.setAngle(-r * 7 * Phaser.Math.Easing.Sine.Out(f) + Math.sin(t / 28) * 0.8);   // achterover, trillend
      v.y = v.vloerY + Math.sin(t / 25) * 1.2;
      if (v.anims) v.anims.timeScale = 1 + 2 * f;           // rupsbanden draaien steeds harder
      v.rookT = (v.rookT || 0) - dt * 1000;
      if (v.rookT <= 0) {
        v.rookT = 90;
        const rx = v.x - r * 30 * v.scaleX; const ry = v.y - 112;
        const w = s.add.circle(rx, ry, 4 + Math.random() * 3, 0x2a2a30, 0.9).setDepth(6);
        s.tweens.add({ targets: w, y: ry - 26 - Math.random() * 12, x: rx - r * 12, scale: 2.4, alpha: 0, duration: 700, onComplete: () => w.destroy() });
        const p = s.add.circle(v.x + r * 66, v.vloerY - 3, 2 + Math.random() * 3, 0x8a6a4a, 0.85).setDepth(6);
        s.tweens.add({ targets: p, y: p.y - 10, x: p.x + r * 8, alpha: 0, duration: 450, onComplete: () => p.destroy() });
      }
      return;
    }
    if (t < LADEN + GOOI) {
      const f = (t - LADEN) / GOOI;
      v.setVelocityX(r * 60);
      v.setAngle(Phaser.Math.Linear(-r * 7, r * 9, Phaser.Math.Easing.Back.Out(f)));   // neus omhoog: de zwiep
      v.y = v.vloerY;
      if (!v.geschept && f > 0.35) { v.geschept = true; this.gooi(v); }
      return;
    }
    if (t < LADEN + GOOI + HERSTEL) {
      const f = (t - LADEN - GOOI) / HERSTEL;
      v.setVelocityX(0);
      v.setAngle(r * 9 * (1 - Phaser.Math.Easing.Bounce.Out(f)));
      v.y = v.vloerY;
      if (v.anims) v.anims.timeScale = 1;
      return;
    }
    v.setAngle(0); v.y = v.vloerY;
    v.staat = 'jaag'; v.schepWacht = s.time.now + 1800;
  },
  gooi(v) {
    const s = v.scene; const h = v.held; const r = v.richting;
    s.cameras.main.shake(180, 0.006);
    geluid.effect('knockout', { toon: 0.6, volume: 0.6 });
    const x0 = v.x + r * 62; const y0 = v.vloerY - 22;
    const g = s.physics.world.gravity.y || 900;
    for (let i = 0; i < 7; i++) {
      const T = 0.55 + i * 0.07 + Math.random() * 0.05;
      const doelX = h.x + (i - 3) * 9; const doelY = h.y - 24;
      const vx = (doelX - x0) / T; const vy = (doelY - y0 - 0.5 * g * T * T) / T;
      s.time.delayedCall(i * 35, () => {
        if (!v.active) return;
        new Projectiel(s, x0 + (Math.random() - 0.5) * 10, y0, {
          b: 9, h: 8, vx, vy, zwaartekracht: true, doorMuren: true, leeftijd: 2600, slaanbaar: true,
          plaatje: `kluit_${i % 3}`, draai: true,
        });
      });
    }
    // een wolk stof bij de schuif
    for (let i = 0; i < 6; i++) {
      const p = s.add.circle(x0, y0 + 10, 3 + Math.random() * 4, 0x8a6a4a, 0.9).setDepth(8);
      s.tweens.add({ targets: p, x: x0 + r * (10 + Math.random() * 30), y: y0 - 10 - Math.random() * 30, alpha: 0, scale: 2, duration: 500, onComplete: () => p.destroy() });
    }
  },
  bijRaak() { return false; },
  bijAanraking(v, held) {
    if (held.body.bottom <= v.body.top + 8) return true; // erop staan: geen pijn
    if (held.raak(v.x)) { held.levens -= 1; held.setVelocityX(v.richting * 260); v.scene.hud.werkBij(); }
    return true;
  },
});

// Kluiten aarde voor de schep-aanval: rond uitgeknipt uit de berg grond in de schuif van zijn eigen plaatje
// (zelfde pixels en kleuren, met de wortels erin). Eén keer per scène.
function maakKluiten(s) {
  if (s.textures.exists('kluit_0') || !s.textures.exists('vijand_Grondgrijper')) return;
  const bron = s.textures.get('vijand_Grondgrijper').getSourceImage();
  [[112, 133], [124, 138], [140, 135]].forEach(([bx, by], i) => {
    const ct = s.textures.createCanvas(`kluit_${i}`, 14, 12);
    const c = ct.context;
    c.beginPath(); c.ellipse(7, 6, 7, 6, 0, 0, Math.PI * 2); c.clip();
    c.imageSmoothingEnabled = false;
    c.drawImage(bron, bx, by, 14, 12, 0, 0, 14, 12);
    ct.refresh();
  });
}

// De cutscene van De Grondgraaier: jij staat stil, filmbalken, de camera schuift naar links en daar komt hij aan,
// ronkend en stof opwerpend. Zijn naam knalt in beeld, hij roept, en dan begint de achtervolging.
function grondgraaierFilm(v, ver) {
  const s = v.scene; const h = v.held; const cam = s.cameras.main;
  v.staat = 'film';
  s.inGesprek = true; s.filmBezig = true;
  s.physics.pause();
  h.setVelocity(0, 0);
  const hud = s.hud && s.hud.add ? s.hud : s;
  const balken = [0, 1].map((i) => hud.add.rectangle(0, i ? 224 : 0, 400, 22, 0x000000).setOrigin(0, i ? 0 : 1).setScrollFactor(0).setDepth(44));
  hud.tweens.add({ targets: balken[0], y: 22, duration: 400, ease: 'Sine.out' });
  hud.tweens.add({ targets: balken[1], y: 202, duration: 400, ease: 'Sine.out' });
  const doel = Math.max(v.thuis.x - 120, h.x - Math.round(ver * 0.55));
  v.setVisible(true); v.body.enable = true; v.setFlipX(false); v.richting = 1;
  v.setPosition(doel - 170, v.vloerY);
  // Q 2-12: de camera gaat echt naar de Grondgraaier, ook als je net in de lucht hangt: los van de held, naar de straat.
  cam.stopFollow();
  cam.pan(h.x - (h.x - doel) * 0.6, v.vloerY - 70, 600, 'Sine.easeInOut');
  const ronk = s.time.addEvent({ delay: 110, loop: true, callback: () => {
    cam.shake(100, 0.004);
    const p = s.add.circle(v.x - v.body.width / 2, v.vloerY - 4, 3 + Math.random() * 4, 0x8a6a4a, 0.85).setDepth(6);
    s.tweens.add({ targets: p, y: p.y - 16, x: p.x - 12, alpha: 0, scale: 2, duration: 650, onComplete: () => p.destroy() });
  } });
  s.tweens.add({ targets: v, x: doel, duration: 1500, delay: 300, ease: 'Sine.out', onComplete: () => {
    ronk.remove();
    cam.shake(350, 0.01);
    const naam = toonBaasNaam(s, 'grondgraaier', 'DE GRONDGRAAIER', 40, 0.5);
    s.zegIets(v, 'Wat een mooie grond! Weg met die huisjes. Alles wordt bouwgrond!');
    s.time.delayedCall(2300, () => {
      s.tweens.add({ targets: naam, alpha: 0, duration: 400, onComplete: () => naam.destroy() });
      balken.forEach((b, i) => hud.tweens.add({ targets: b, y: i ? 224 : 0, duration: 300, onComplete: () => b.destroy() }));
      cam.pan(h.x, h.y - 24, 450, 'Sine.easeInOut', false, (c, t) => { if (t >= 1) cam.startFollow(h, true, 1, 0.15, 0, 24); });
      v.body.reset(v.x, v.vloerY);
      s.physics.resume();
      s.inGesprek = false; s.filmBezig = false;
      v.staat = 'jaag';
    });
  } });
}

// Klein plaatje voor een projectiel, één keer getekend (blikje, gifdruppel).
function zorgVoorTextuur(s, sleutel, teken) {
  if (s.textures.exists(sleutel)) return;
  const g = s.make.graphics({ x: 0, y: 0, add: false }); const [b, h] = teken(g); g.generateTexture(sleutel, b, h); g.destroy();
}

// Snoepautomaat-mech (deel 2 en 3): een snoepautomaat op robotpoten met een gatling die blikjes frisdrank afvuurt.
// Ziet hij je, dan draait de loop warm en schiet hij een lang salvo recht vooruit (springen of bukken).
// Daarna moet hij afkoelen: dan staat hij te stomen. Je kunt hem altijd raken, maar hij heeft wat meer levens. Hij stapt langzaam heen en weer als hij niets ziet.
export const snoepmech = ({ zicht = 190, warmMs = 650, salvo = 9, tussenMs = 130, koelMs = 2200, snelheid = 22, loop = 18 } = {}) => () => ({
  start(v) {
    v.mfase = 'loop'; v.mT = 0; v.richting = -1; v.loopVan = v.thuis.x - loop * 2; v.loopTot = v.thuis.x + loop * 2;
    zorgVoorTextuur(v.scene, 'blikje', (g) => {
      g.fillStyle(0x1a1423).fillRect(0, 0, 8, 6); g.fillStyle(0xd2122e).fillRect(1, 1, 6, 4);
      g.fillStyle(0xefeae0).fillRect(3, 1, 2, 4); g.fillStyle(0xc8c4cc).fillRect(0, 1, 1, 4).fillRect(7, 1, 1, 4); return [8, 6];
    });
  },
  bijwerken(v, dt) {
    const h = v.held; const dx = h.x - v.x; v.mT -= dt * 1000;
    if (v.mfase === 'loop') {
      if (v.x < v.loopVan) v.richting = 1; else if (v.x > v.loopTot) v.richting = -1;
      v.setVelocityX(v.richting * snelheid);
      if (Math.abs(dx) < zicht && Math.abs(h.y - v.y) < 60 && v.verdoofd <= 0) {
        v.mfase = 'warm'; v.mT = warmMs; v.richting = Math.sign(dx) || 1; v.setVelocityX(0); v.gooitTot = Infinity;
        v.scene.zegIets(v, Phaser.Utils.Array.GetRandom(['Nog eentje dan?', 'Vult wel, voedt niet!', 'Al weer trek?', 'Blijf maar kopen!', 'Suiker!', 'Gratis refill!']));   // Q 3-12: Hongerhouder
      }
      return;
    }
    v.setVelocityX(0);
    if (v.mfase === 'warm') {
      v.x += Math.sin(v.scene.time.now / 20) * 0.3; // trillen: de loop draait warm
      if (v.mT <= 0) { v.mfase = 'vuur'; v.schoten = salvo; v.mT = 0; }
      return;
    }
    if (v.mfase === 'vuur') {
      if (v.mT > 0) return;
      v.mT = tussenMs; v.schoten -= 1;
      const y = v.body.bottom - v.body.height * 0.42;
      const x = v.x + v.richting * (v.body.width / 2 + 2);
      const flits = v.scene.add.circle(x, y, 4, 0xffd24a).setDepth(20);
      v.scene.tweens.add({ targets: flits, alpha: 0, scale: 0.3, duration: 90, onComplete: () => flits.destroy() });
      new Projectiel(v.scene, x, y + Phaser.Math.Between(-2, 2), {
        b: 8, h: 6, kleur: 0xd2122e, plaatje: 'blikje', vx: v.richting * 230, vy: Phaser.Math.Between(-8, 8), leeftijd: 2200, slaanbaar: true,
      });
      if (v.schoten <= 0) {
        // Q 2-12: oververhit is een eigen getekende toestand (gloeiende loop, stoom, smeltend snoep), met overgang erheen en terug.
        v.mfase = 'koel'; v.mT = koelMs; v.gooitTot = 0; v.staatExtra = 'naarheet';
        v.scene.zegIets(v, 'Oververhit...');
        v.stoom = v.scene.time.addEvent({ delay: 180, repeat: Math.floor(koelMs / 180) - 1, callback: () => {
          if (!v.active) return;
          const p = v.scene.add.circle(v.x + Phaser.Math.Between(-8, 8), v.body.top + 4, 3, 0xefeae0, 0.7).setDepth(6);
          v.scene.tweens.add({ targets: p, y: p.y - 18, alpha: 0, scale: 2, duration: 700, onComplete: () => p.destroy() });
        } });
      }
      return;
    }
    if (v.mfase === 'koel') {
      v.staatExtra = v.mT > koelMs - 400 ? 'naarheet' : (v.mT > 500 ? 'heet' : 'afkoel');
      if (v.mT <= 0) { v.mfase = 'loop'; v.staatExtra = null; }
    }
  },
  // Q 1-12: je kunt hem altijd raken (hij heeft daarom wat meer levens, zie soorten.js).
  bijRaak() { return true; },
  bijDood(v) { if (v.stoom) v.stoom.remove(); v.staatExtra = null; v.gooitTot = 0; },
});

// Een spatje gif waar een klodder neerkomt: een paar kleine klodders die wegspringen en verdwijnen.
function gifSpat(s, x, vloer) {
  if (!s.textures.exists('gif_druppel')) return;
  for (let i = 0; i < 3; i++) {
    const k = s.add.image(x, vloer - 3, 'gif_druppel', i).setDepth(9).setScale(0.35);
    const kant = (i - 1) * 9 + Phaser.Math.Between(-3, 3);
    s.tweens.add({ targets: k, x: x + kant, duration: 380 });
    s.tweens.add({ targets: k, y: vloer - 12 - Phaser.Math.Between(0, 6), duration: 190, ease: 'Quad.out', yoyo: true,
      onComplete: () => k.destroy() });
  }
}

// Landvergiftiger (Q 3-12: zo heet de levende gifspuit in het spel; deel 4 en Het Groene Veld): een witte drukspuit op pootjes. Hij scharrelt rond, en ziet hij je, dan
// pompt hij zichzelf op (hij zwelt op en neer) en spuit een boog gif. Waar het gif neerkomt blijft even een
// groene plas liggen: daar niet in staan.
export const gifspuit = ({ zicht = 150, pompMs = 900, pauze = 2600, snelheid = 20, plasMs = 2600, druppels = 5 } = {}) => () => ({
  start(v) {
    v.gWacht = pauze; v.richting = -1;
    zorgVoorTextuur(v.scene, 'gifdruppel', (g) => { g.fillStyle(0x2a6a1a).fillCircle(3, 3, 3); g.fillStyle(0x7ae04a).fillCircle(3, 3, 2); return [6, 6]; });
  },
  bijwerken(v, dt) {
    const h = v.held; const dx = h.x - v.x;
    if (v.pompt) { v.setVelocityX(0); return; }
    v.gWacht -= dt * 1000;
    const ziet = Math.abs(dx) < zicht && Math.abs(h.y - v.y) < 80;
    if (!ziet) {
      if (v.body.blocked.left) v.richting = 1; else if (v.body.blocked.right) v.richting = -1;
      else if (Math.abs(v.x - v.thuis.x) > 40) v.richting = Math.sign(v.thuis.x - v.x);
      if (v.body.blocked.down && !grondVoor(v)) v.richting *= -1;   // Q 3-12: ook op daken, nooit van de rand af
      v.setVelocityX(v.richting * snelheid); return;
    }
    v.richting = Math.sign(dx) || 1; v.setVelocityX(0);
    if (v.gWacht > 0 || v.verdoofd > 0) return;
    v.gWacht = pauze; v.pompt = true; v.gooitTot = v.scene.time.now + pompMs + 500;
    const sy = v.scaleY;
    v.scene.tweens.add({ targets: v, scaleY: sy * 1.12, duration: pompMs / 6, yoyo: true, repeat: 2 });
    v.scene.time.delayedCall(pompMs, () => {
      v.pompt = false;
      if (!v.active || v.ko) return;
      const s = v.scene; const x0 = v.x + v.richting * (v.body.width / 2); const y0 = v.body.bottom - v.body.height * 0.35;
      const doel = Phaser.Math.Clamp(Math.abs(h.x - v.x), 40, zicht);
      for (let i = 0; i < druppels; i++) {
        const tijd = 0.55; const afstand = doel * (0.7 + i * 0.12);
        new Projectiel(s, x0, y0, {
          b: 6, h: 6, kleur: 0x7ae04a, plaatje: 'gifdruppel', anim: 'gif_druppel_vlieg', draai: 'richting', schaal: 0.8,
          zwaartekracht: true, slaanbaar: false, leeftijd: 3000,
          vx: v.richting * afstand / tijd, vy: -0.5 * s.physics.world.gravity.y * tijd + 20,
          bijwerken: (p) => {
            const t = s.lvl.laag.getTileAtWorldXY(p.x, p.y + 5);
            if (!t || p.body.velocity.y <= 0) return;
            const py = t.pixelY - 2; const px = p.x; p.weg();
            gifSpat(s, px, t.pixelY);
            if (s.projectielen.some((q) => q.isPlas && Math.abs(q.x - px) < 18)) return;
            // Q 2-12: een borrelende plas (PixelLab) in plaats van een groen streepje. Komt op, borrelt, zakt weg.
            const plas = new Projectiel(s, px, py, { b: 24, h: 4, kleur: 0x7ae04a, slaanbaar: false, doorMuren: true, leeftijd: plasMs,
              anim: 'gif_plas_borrel', draai: false, beeldDy: -5, diepte: 8,
              bijwerken: (q) => {
                const a = q.t < 150 ? q.t / 150 : q.t > plasMs - 600 ? (plasMs - q.t) / 600 : 1;
                if (q.beeld) q.beeld.setAlpha(a).setScale(1, 0.4 + 0.6 * Math.min(1, q.t / 150));
                else q.setAlpha(a * 0.9);
              } });
            if (!plas.beeld) plas.setStrokeStyle(1, 0x2a6a1a);
            plas.isPlas = true; plas.body.setVelocity(0, 0);
          },
        });
      }
      s.zegIets(v, Phaser.Utils.Array.GetRandom(['Psssht!', 'Onkruid weg!', 'Gifje erover!', 'Nog een laagje!']));
    });
  },
});

// Mini-supermarkt (voedselverspiller): een supermarktje op pootjes. Hij scharrelt rond; ziet hij je, dan schuiven
// zijn deuren open en smijt hij tassen en vers eten in een boog naar buiten (alles nog goed: zo zonde!).
// Met de deuren dicht ketst je klap af; open (tijdens en net na het gooien) kun je hem raken.
const VERS = ['vers_appel', 'vers_wortel', 'vers_brood', 'vers_tas', 'vers_banaan'];
function zorgVoorVers(s) {
  zorgVoorTextuur(s, 'vers_appel', (g) => { g.fillStyle(0x1a1423).fillCircle(5, 6, 5); g.fillStyle(0xd2122e).fillCircle(5, 6, 4); g.fillStyle(0xff8a7a).fillRect(3, 4, 2, 2); g.fillStyle(0x3f7a36).fillRect(5, 0, 3, 2); return [10, 11]; });
  zorgVoorTextuur(s, 'vers_wortel', (g) => { g.fillStyle(0x1a1423).fillTriangle(0, 3, 12, 0, 12, 7); g.fillStyle(0xf08a24).fillTriangle(2, 3, 11, 1, 11, 6); g.fillStyle(0x5fa04a).fillRect(12, 1, 3, 5); return [15, 8]; });
  zorgVoorTextuur(s, 'vers_brood', (g) => { g.fillStyle(0x1a1423).fillRoundedRect(0, 0, 14, 8, 3); g.fillStyle(0xd89a4a).fillRoundedRect(1, 1, 12, 6, 2); g.fillStyle(0xf2c27a).fillRect(3, 2, 2, 1).fillRect(7, 2, 2, 1); return [14, 8]; });
  zorgVoorTextuur(s, 'vers_tas', (g) => { g.fillStyle(0x1a1423).fillRect(0, 3, 12, 11); g.fillStyle(0xd8c49a).fillRect(1, 4, 10, 9); g.fillStyle(0x5fa04a).fillRect(2, 1, 3, 4); g.fillStyle(0xd2122e).fillCircle(8, 3, 2); return [12, 14]; });
  zorgVoorTextuur(s, 'vers_banaan', (g) => { g.lineStyle(4, 0x1a1423).beginPath().arc(7, 0, 7, 0.3, 2.8).strokePath(); g.lineStyle(2, 0xf2d230).beginPath().arc(7, 0, 7, 0.3, 2.8).strokePath(); return [14, 8]; });
}
// Q 2-12: de supermarkten bewegen en schieten meer (rijden op je af tot schootsafstand, sneller opnieuw open, vier worpen),
// en staan 3 seconden na hun knock-out weer op (herrijsMs).
export const miniSupermarkt = ({ zicht = 230, pauze = 1900, ladenMs = 750, gooiMs = 1000, worpen = 4, snelheid = 40, afstand = 110, herrijsMs = 3000 } = {}) => () => ({
  // Q 2-12 (3e ronde): hij gooit niet meer al lopend. Ziet hij je, dan blijft hij staan, laadt zichtbaar op
  // (staatExtra 'laden': hij zet zich schrap en trilt), gooit dan zijn voorraad (staatExtra 'gooien') en loopt pas daarna weer.
  // Geen sterke of zwakke kant meer: hij is altijd raakbaar.
  start(v) { v.sWacht = 900; v.fase = 'loop'; v.richting = -1; zorgVoorVers(v.scene); },
  bijwerken(v, dt) {
    const h = v.held; const dx = h.x - v.x; const nu = v.scene.time.now;
    const ziet = Math.abs(dx) < zicht && Math.abs(h.y - v.y) < 110;
    if (v.fase === 'laden' || v.fase === 'gooien') {
      v.setVelocityX(0);
      if (nu >= v.faseTot) {
        if (v.fase === 'laden') this.gooi(v); else { v.fase = 'loop'; v.staatExtra = null; v.sWacht = pauze; }
      }
      return;
    }
    if (!ziet) {
      if (v.body.blocked.left) v.richting = 1; else if (v.body.blocked.right) v.richting = -1;
      else if (Math.abs(v.x - v.thuis.x) > 32) v.richting = Math.sign(v.thuis.x - v.x);
      v.setVelocityX(v.richting * snelheid); return;
    }
    v.richting = Math.sign(dx) || 1;
    v.setVelocityX(Math.abs(dx) > afstand ? v.richting * snelheid : 0);
    v.sWacht -= dt * 1000;
    if (v.sWacht > 0 || v.verdoofd > 0 || !v.body.blocked.down) return;
    v.fase = 'laden'; v.staatExtra = 'laden'; v.faseTot = nu + ladenMs; v.setVelocityX(0);
    v.scene.zegIets(v, Phaser.Utils.Array.GetRandom(['Alles moet weg!', 'Over de datum? Weg ermee!', 'Te krom? Weg!', 'Nieuwe voorraad!', 'Uitverkoop!']));
  },
  gooi(v) {
    const s = v.scene; const h = v.held;
    v.fase = 'gooien'; v.staatExtra = 'gooien'; v.faseTot = s.time.now + gooiMs;
    v.richting = Math.sign(h.x - v.x) || 1;
    for (let i = 0; i < worpen; i++) {
      s.time.delayedCall(120 + i * 200, () => {
        if (!v.active || v.ko) return;
        const tijd = 0.9; const g = s.physics.world.gravity.y;
        const doelX = h.x + Phaser.Math.Between(-30, 30);
        const dy = (h.body.top + 8) - (v.body.top + 10);
        new Projectiel(s, v.x + v.richting * 8, v.body.top + 10, {
          b: 10, h: 10, kleur: 0xd2122e, plaatje: s.textures.exists('vers_1') ? `vers_${1 + Math.floor(Math.random() * 9)}` : Phaser.Utils.Array.GetRandom(VERS), schaal: 0.5, zwaartekracht: true, slaanbaar: true,
          vx: (doelX - v.x) / tijd, vy: dy / tijd - 0.5 * g * tijd,
        });
      });
    }
  },
  bijDood(v) {
    v.fase = 'loop'; v.staatExtra = null;
    const s = v.scene; const y0 = v.y;
    s.time.delayedCall(herrijsMs - 700, () => {
      if (!v.active || !v.ko) return;
      s.tweens.add({ targets: v, x: v.x + 2, duration: 50, yoyo: true, repeat: 6 });
    });
    s.time.delayedCall(herrijsMs, () => {
      if (!v.active || !v.ko) return;
      v.anims.stop(); v.clearTint(); v.setAngle(0); v.setAlpha(1); v.y = y0;
      v.ko = false; v.levens = v.soort.levens; v.verdoofd = 0; v.sWacht = 600;
      v.body.enable = true; v.body.reset(v.x, v.y);
      if (s.zegIets) s.zegIets(v, Phaser.Utils.Array.GetRandom(['Weer open!', 'Nieuwe voorraad!', 'Heropening!']));
    });
  },
});

// Eindeloze opschaler: een pakje met een glazen kom als hoofd. Ze lopen in groepjes op je af, licht zwalkend.
// Aanval (Q 2-12: niet meer omvallen, een echte aanval): dichtbij zakt hij even door de knieën en trekt zijn
// vuisten in (dat zie je aankomen), dan ramt hij met zijn kom vooruit. Daarna staat hij even uit te hijgen.
// Eén klap en ze gaan knock-out.
export const opschaler = ({ zicht = 220, snelheid = 46, afstand = 64, aanloopMs = 380, stootMs = 300, stoot = 200, herstelMs = 450, wachtMs = 1500 } = {}) => () => ({
  start(v) { v.fase0 = Math.random() * 6; v.richting = -1; v.aanval = null; v.aanvalWacht = Math.random() * 800; },
  bijwerken(v, dt) {
    const h = v.held; const dx = h.x - v.x; const t = v.scene.time.now / 1000; const nu = v.scene.time.now;
    if (v.verdoofd > 0) { v.aanval = null; v.staatExtra = null; v.setAngle(0); return; }
    // Q 2-12: ze lopen pas het beeld in als de buur die ze uitlegt (vanzelfPraten, links van hen) je heeft gesproken.
    const uitlegger = (v.scene.lvl?.personen || []).find((p) => p.vanzelf && !p.alGesproken && p.x < v.x);
    if (uitlegger) { v.setVelocityX(0); v.setAngle(0); return; }
    if (v.aanval) {
      const a = v.aanval; const verstreken = nu - a.begin;
      v.setAngle(0);
      if (a.fase === 'aanloop') {
        v.setVelocityX(-v.richting * 12);   // klein stapje terug: hij neemt aanloop
        if (verstreken >= aanloopMs) { a.fase = 'stoot'; a.begin = nu; v.setVelocityX(v.richting * stoot); this.streepjes(v); }
      } else if (a.fase === 'stoot') {
        v.setVelocityX(v.richting * stoot);
        if (v.body.blocked.down && !grondVoor(v)) { v.setVelocityX(0); a.fase = 'herstel'; a.begin = nu; }   // Q 3-12: nooit van een platform af
        if (verstreken >= stootMs || v.body.blocked.left || v.body.blocked.right) { a.fase = 'herstel'; a.begin = nu; }
      } else {
        v.setVelocityX(v.body.blocked.down && !grondVoor(v) ? 0 : v.body.velocity.x * 0.8);
        if (verstreken >= herstelMs) { v.aanval = null; v.staatExtra = null; v.aanvalWacht = nu + wachtMs; }
      }
      return;
    }
    const ziet = Math.abs(dx) < zicht && Math.abs(h.y - v.y) < 90;
    if (ziet) v.richting = Math.sign(dx) || 1;
    else if (v.body.blocked.left) v.richting = 1; else if (v.body.blocked.right) v.richting = -1;
    if (ziet && v.body.blocked.down && Math.abs(dx) < afstand && Math.abs(h.y - v.y) < 30 && nu > (v.aanvalWacht || 0)) {
      v.aanval = { fase: 'aanloop', begin: nu }; v.staatExtra = 'aanval';
      v.setVelocityX(0);
      if (Math.random() < 0.35) v.scene.zegIets(v, Phaser.Utils.Array.GetRandom(['Opschalen!', 'Groter!', 'Meer!', 'Groeien!']));
      return;
    }
    // Q 3-12: op een platform (of dak) loopt hij nooit zelf over de rand: omdraaien, of blijven staan als hij je ziet.
    if (v.body.blocked.down && !grondVoor(v)) {
      if (ziet) { v.setVelocityX(0); v.setAngle(0); return; }
      v.richting *= -1;
    }
    // lopen: licht zwalkend, maar hij blijft op de been
    const golf = Math.sin(t * 5 + v.fase0);
    v.setVelocityX(v.richting * snelheid * (0.7 + 0.3 * Math.abs(golf)));
    v.setAngle(golf * 3);
  },
  // Snelheidsstreepjes achter hem tijdens de stoot.
  streepjes(v) {
    const s = v.scene;
    for (let i = 0; i < 3; i++) {
      const y = v.body.top + 6 + i * 8;
      const l = s.add.rectangle(v.x - v.richting * 10, y, 10, 2, 0xffffff, 0.8).setDepth(v.depth - 1);
      s.tweens.add({ targets: l, x: l.x - v.richting * 18, alpha: 0, duration: 260, delay: i * 30, onComplete: () => l.destroy() });
    }
  },
  bijRaak(v) { v.aanval = null; v.staatExtra = null; },
  bijDood(v) { v.setAngle(0); v.aanval = null; v.staatExtra = null; },
});

// Reuzenpompoen (design-pass 1-12): een stuiterkussen uit de moestuin. Land erop en je springt hoog (soort.kracht).
// Hij deukt in en veert terug. Niet te verslaan; slaan doet niks (hij bonkt alleen even).
export const pompoen = () => () => ({
  start(v) { v.basisX = v.scaleX; v.basisY = v.scaleY; v.wacht = 0; v.setDepth(5); },
  bijwerken(v, dt) { v.setVelocity(0, 0); if (v.wacht > 0) v.wacht -= dt * 1000; },
  bijRaak(v) { if (!v.tween) v.scene.tweens.add({ targets: v, scaleX: v.basisX * 1.12, scaleY: v.basisY * 0.9, duration: 70, yoyo: true }); return false; },
  bijAanraking(v, held) {
    if (v.wacht <= 0 && held.body.velocity.y > 20 && held.body.bottom < v.body.top + 12) {
      held.y -= Math.max(0, held.body.bottom - v.body.top); held.stuiter(v.soort.kracht || 560);
      v.wacht = 250;
      v.scene.tweens.killTweensOf(v); v.setScale(v.basisX, v.basisY);
      v.scene.tweens.add({ targets: v, scaleX: v.basisX * 1.25, scaleY: v.basisY * 0.7, duration: 90, yoyo: true, ease: 'Quad.out' });
    } else if (v.wacht <= 0) {
      // Q 2-12 (3e ronde): een stuiterkussen. Loop je er opzij tegenaan, dan kaatst hij je terug waar je vandaan kwam,
      // schuin omhoog (zoals een bumper). Het kost niets, maar je kunt er niet doorheen lopen.
      const weg = held.x < v.x ? -1 : 1;
      held.dashTijd = 0; held.knuffelTijd = 0;
      if (held.klimt) held.stopKlimmen();
      held.setVelocity(weg * 230, -250);
      held.muurSlot = 280;   // even geen loopinvoer, zodat de terugkaats echt gebeurt
      v.wacht = 300;
      geluid.effect('springen', { toon: 0.7 });
      v.scene.tweens.killTweensOf(v); v.setScale(v.basisX, v.basisY);
      v.scene.tweens.add({ targets: v, scaleX: v.basisX * 0.78, scaleY: v.basisY * 1.12, duration: 80, yoyo: true, ease: 'Quad.out' });
    }
    return true;
  },
});

// Bonusfolder (Q 1-12, deel 3): een reclamefolder die door de lucht naar je toe fladdert. Hij zwalkt op en neer en draait
// mee met de wind. Eén klap en hij scheurt. Soms roept hij een aanbieding, soms niks.
export const bonusfolder = ({ snelheid = 46, ziet = 260 } = {}) => () => ({
  start(v) { v.fase = Math.random() * 6; v.praatT = 800 + Math.random() * 3000; v.basisX = v.scaleX; },
  bijwerken(v, dt) {
    if (v.verdoofd > 0) return;
    const h = v.held; v.fase += dt * 3; v.praatT -= dt * 1000;
    const dx = h.x - v.x, dy = (h.y - 18) - v.y; const d = Math.hypot(dx, dy) || 1;
    if (d < ziet) {
      const zw = Math.sin(v.fase) * 28;
      v.setVelocity(dx / d * snelheid, dy / d * snelheid * 0.8 + zw);
      if (v.praatT <= 0) {
        v.praatT = 3500 + Math.random() * 3000;
        if (Math.random() < 0.6) v.scene.zegIets(v, Phaser.Utils.Array.GetRandom(['BONUS!', 'In je kar ermee!', '1+1 gratis!', 'Op = op!', 'Alleen vandaag!', 'Spaar zegels!', '2e halve prijs!', 'Nu met 10% meer plastic!', 'Hamsteren!', 'Mega-actie!']));
      }
    } else v.setVelocity(0, Math.sin(v.fase) * 12);
    v.setFlipX(dx < 0);
    v.rotation = Math.sin(v.fase * 1.3) * 0.25;
    v.scaleX = v.basisX * (0.75 + 0.25 * Math.abs(Math.cos(v.fase * 2)));
  },
});

// De Voedselverspillers (Q 3-12): minibaas bij de Willem I-sluis. Een reuzensupermarkt op de kade. Het gevecht zelf
// (filmpje, naam, levensbalk, het water in de kolk) staat in systems/Voedselverspillers.js; dit is wat hij doet.
// - Hij laadt op (zet zich schrap, stoom uit het dak) en smijt dan een hele lading vers eten naar je toe, net als de
//   kleine supermarkten. Onder de helft van zijn levens smijt hij meer en sneller.
// - Eten kun je terugslaan: vliegt het terug in zijn winkel, dan is dat een klap. Zo raak je hem ook als het water laag staat.
// - Sta je naast hem op de kade, dan stampt hij: een schokgolf over de kade (springen!).
// - Langs hem heen glippen kan niet: hij duwt je terug ("Hier geen doorgang!").
// Q 7-12: makkelijker. 0,66x zo veel eten per worp (5 -> 3, boos 7 -> 5) en 0,66x zo vaak gooien: een hele ronde
// (laden + gooien + rust) duurde 3,4 s (boos 2,6 s), nu 5,15 s (boos 3,9 s). Daarom pauze 3250 en boos x0,68.
export const voedselverspillers = ({ pauze = 3250, boosPauze = 0.68, ladenMs = 800, gooiMs = 1100, worpen = 3, bereik = 360 } = {}) => () => ({
  // Het plaatje kijkt al naar links (de kolk in) met leesbare tekst: richting blijft 1, dan spiegelt Vijand niets.
  start(v) { v.fase = 'rust'; v.faseTot = 0; v.wacht = 1200; v.richting = 1; v.duwSlot = 0; zorgVoorVers(v.scene); },
  bijwerken(v, dt) {
    const s = v.scene; const h = v.held; const nu = s.time.now;
    v.setVelocityX(0);
    const gevecht = s.voedselverspillers && s.voedselverspillers.fase === 'gevecht';
    if (!gevecht) { v.staatExtra = null; return; }
    // Niemand glipt erlangs (Q: geen onzichtbare muur, dus hij duwt je zelf terug).
    // (Ook wie achter hem op het dak van het sluiswachtershuisje springt.)
    if (h.x > v.x + 14 && h.body.bottom > v.body.top - 70 && h.body.bottom <= v.body.bottom + 4 && nu > v.duwSlot) {
      v.duwSlot = nu + 700;
      h.omver(v.body.right + 30, 320, -280);
      s.zegIets(v, Phaser.Utils.Array.GetRandom(['Hier geen doorgang!', 'Ik ben gesloten!', 'Eruit!']));
    }
    const boos = v.levens <= v.soort.levens / 2;
    if (v.fase === 'laden' || v.fase === 'gooien' || v.fase === 'stamp') {
      if (nu >= v.faseTot) {
        if (v.fase === 'laden') this.gooi(v, boos);
        else if (v.fase === 'stamp') this.stamp(v);
        else { v.fase = 'rust'; v.staatExtra = null; v.wacht = v.naStamp ? 550 : pauze * (boos ? boosPauze : 1); v.naStamp = false; }
      }
      return;
    }
    v.wacht -= dt * 1000;
    if (v.wacht > 0 || v.verdoofd > 0) return;
    const dx = h.x - v.x;
    const naast = Math.abs(dx) < 96 && Math.abs(h.body.bottom - v.body.bottom) < 24;
    if (naast) {
      // Stampen: even door de knieën (laden), dan BOEM.
      // Uithalen: been omhoog, vuisten in de lucht (stampop), dan BOEM (stamp).
      v.fase = 'stamp'; v.staatExtra = 'stampop'; v.faseTot = nu + 450;
      s.zegIets(v, Phaser.Utils.Array.GetRandom(['Uit de weg!', 'Opruimen!', 'Alles moet weg!']));
      return;
    }
    if (Math.abs(dx) > bereik) return;
    v.fase = 'laden'; v.staatExtra = 'laden'; v.faseTot = nu + ladenMs * (boos ? 0.7 : 1);
    s.tweens.add({ targets: v, x: v.x + 1.5, duration: 45, yoyo: true, repeat: 6 });
    this.stoom(v);
    if (Math.random() < 0.6) s.zegIets(v, Phaser.Utils.Array.GetRandom(['Krom? Weg ermee!', 'Over de datum!', 'Bruin plekje? Weg!', 'Nieuwe voorraad!', 'Alles moet weg!']));
  },
  stoom(v) {
    const s = v.scene;
    for (let i = 0; i < 4; i++) {
      const w = s.add.circle(v.x + Phaser.Math.Between(-30, 30), v.body.top + 4, 4 + Math.random() * 3, 0xf4f1ea, 0.9).setDepth(v.depth + 1);
      s.tweens.add({ targets: w, y: w.y - 22, scale: 1.8, alpha: 0, duration: 600, delay: i * 120, onComplete: () => w.destroy() });
    }
  },
  gooi(v, boos) {
    const s = v.scene; const h = v.held;
    v.fase = 'gooien'; v.staatExtra = 'gooien'; v.faseTot = s.time.now + gooiMs;
    geluid.effect('klonk');
    const n = boos ? worpen + 2 : worpen;
    for (let i = 0; i < n; i++) {
      // Pas loslaten als de arm naar voren zwaait (beeld 3 van de gooi-animatie).
      s.time.delayedCall(300 + i * (boos ? 140 : 180), () => {
        if (!v.active || v.ko) return;
        const tijd = 1.0 + Math.random() * 0.25; const g = s.physics.world.gravity.y;
        const x0 = v.x - 22; const y0 = v.body.top + 44;
        const doelX = h.x + Phaser.Math.Between(-40, 40);
        const dy = (h.body.top + 10) - y0;
        new Projectiel(s, x0, y0, {
          b: 10, h: 10, kleur: 0xd2122e, schaal: 0.5, zwaartekracht: true, slaanbaar: true, leeftijd: 5000,
          plaatje: s.textures.exists('vers_1') ? `vers_${1 + Math.floor(Math.random() * 9)}` : Phaser.Utils.Array.GetRandom(VERS),
          vx: (doelX - x0) / tijd, vy: dy / tijd - 0.5 * g * tijd,
          // Terugslaan: het eten vliegt recht terug zijn winkel in.
          terugslaan: (pr) => {
            pr.opties.doorMuren = true;
            pr.body.setAllowGravity(false);
            const naar = new Phaser.Math.Vector2(v.x - pr.x, (v.body.top + 44) - pr.y).setLength(360);
            pr.body.setVelocity(naar.x, naar.y);
          },
          bijwerken: (pr) => {
            if (pr.teruggeslagen) {
              if (v.active && !v.ko && v.body.enable && Phaser.Geom.Rectangle.Contains(v.getBounds(), pr.x, pr.y)
                && Math.abs(pr.x - v.x) < 40) {
                pr.weg();
                v.raakSlot = 0;
                v.raak(pr.x, 1.5, 1);
                if (Math.random() < 0.5 && v.active && !v.ko) s.zegIets(v, Phaser.Utils.Array.GetRandom(['Au! Mijn eigen appel!', 'Hé! Retour?', 'Geen retouren!']));
              }
              return;
            }
            // In het water van de kolk: plons, weg (zonde!).
            const lvl = s.lvl;
            if (pr.body.velocity.y > 0 && lvl.water.has(Math.floor(pr.x / TEGEL)) && pr.y >= lvl.waterBoven) {
              if (s.voedselverspillers) s.voedselverspillers.plonsje(pr.x);
              pr.weg();
            }
          },
        });
      });
    }
  },
  stamp(v) {
    const s = v.scene; const h = v.held;
    v.fase = 'gooien'; v.staatExtra = 'stamp'; v.faseTot = s.time.now + 700; v.naStamp = true;
    // De stamp-animatie: uitval naar voren, voet en vuisten op de kade (beeld 4), daarna weer overeind.
    s.time.delayedCall(330, () => {
      if (!v.active || v.ko) return;
      s.cameras.main.shake(160, 0.008);
      geluid.effect('klonk', { toon: 0.6 });
      const vloer = v.body.bottom;
      // Schokgolf: vooral naar voren (links) rolt het stof over de kade, met wat steentjes; achter hem een beetje.
      for (let i = 0; i < 7; i++) {
        const w = s.add.circle(v.x - 34 - i * 16, vloer - 4, 4 + i * 0.4, 0xd8cfc0, 0.95).setDepth(8);
        s.tweens.add({ targets: w, y: w.y - 8 - i, scale: 1.8, alpha: 0, duration: 420, delay: i * 45, onComplete: () => w.destroy() });
      }
      for (let i = 0; i < 2; i++) {
        const w = s.add.circle(v.x + 30 + i * 14, vloer - 3, 3, 0xd8cfc0, 0.8).setDepth(8);
        s.tweens.add({ targets: w, y: w.y - 6, scale: 1.4, alpha: 0, duration: 300, delay: i * 50, onComplete: () => w.destroy() });
      }
      for (let i = 0; i < 6; i++) {
        const st = s.add.rectangle(v.x - 30 - Math.random() * 30, vloer - 2, 2, 2, 0x8a7f72).setDepth(8);
        s.tweens.add({ targets: st, x: st.x - 20 - Math.random() * 40, y: st.y - 14 - Math.random() * 12, duration: 220, yoyo: true, ease: 'Quad.out', onComplete: () => st.destroy() });
      }
      if (h.opGrond && Math.abs(h.x - v.x) < 130 && Math.abs(h.body.bottom - vloer) < 12 && h.raak(v.x)) s.hud.werkBij();
    });
  },
  bijDood(v) {
    v.fase = 'rust'; v.staatExtra = null;
    v.scene.tweens.killTweensOf(v);   // geen schud- of springtween meer: hij ligt meteen stil op de kade
    [...v.scene.projectielen].forEach((p) => p.active && !p.teruggeslagen && p.weg());
  },
});

// De Dwarsligger (Q 3-12, "Vijf vijanden voor Noord"): een houten biels die dwars over het pad ligt en de transitie
// tegenhoudt. Geen levens en geen schade: hij zit alleen in de weg (soort.blokkeert), ook als de Grondgraaier achter
// je aan zit. Kom je dichtbij, dan komt hij mopperend overeind en ploft weer neer. Slaan helpt niet: hij wiebelt even.
const DWARS = ['Hier kom je niet langs.', 'Dat doen we hier niet zo.', 'Nee.', 'Eerst maar eens zien.', 'Ik lig hier prima.', 'Waarom zou ik opzij gaan?'];
export const dwarsligger = ({ ziet = 90, liggen = [2200, 4200], staan = [1800, 3400], wissel = 670, staandB = 20, staandH = 40 } = {}) => () => ({
  // Q 3-12: hij ligt niet alleen, hij gaat ook staan en weer liggen (vijand_Dwarsligger_opstaan / _staan /
  // _neerleggen). Zijn raakvlak groeit en krimpt mee, dus sta je op hem, dan ga je mee omhoog en omlaag. Elke
  // dwarsligger heeft zijn eigen tempo (nooit synchroon).
  start(v) {
    v.setDepth(5); v.basisX = v.scaleX; v.basisY = v.scaleY;
    v.dwSc = v.basisX || 1; v.dwOnder = v.height - v.body.offset.y - v.soort.h / v.dwSc;
    v.dwFase = 'liggen'; v.dwKlaar = v.scene.time.now + Math.random() * liggen[1];
    v.dwLijf = (t) => {
      const b = v.soort.b + (staandB - v.soort.b) * t; const h = v.soort.h + (staandH - v.soort.h) * t;
      v.body.setSize(b / v.dwSc, h / v.dwSc, false);
      v.body.setOffset((v.width - b / v.dwSc) / 2, v.height - v.dwOnder - h / v.dwSc);
    };
  },
  bijwerken(v) {
    v.setVelocity(0, 0);
    const s = v.scene; const nu = s.time.now; const h = v.held;
    v.richting = v.richtingNaarHeld();
    const dichtbij = Math.abs(h.x - v.x) < ziet && Math.abs(h.y - v.y) < 70;
    const rest = v.dwKlaar - nu;
    if (v.dwFase === 'opstaan') v.dwLijf(Phaser.Math.Clamp(1 - rest / wissel, 0, 1));
    else if (v.dwFase === 'neerleggen') v.dwLijf(Phaser.Math.Clamp(rest / wissel, 0, 1));
    if (rest > 0) return;
    const r = (a) => a[0] + Math.random() * (a[1] - a[0]);
    if (v.dwFase === 'liggen') {
      v.dwFase = 'opstaan'; v.staatExtra = 'opstaan'; v.dwKlaar = nu + wissel;
      if (dichtbij && Math.random() < 0.5 && nu > (s.dwarsPraatT || 0)) { s.dwarsPraatT = nu + 2500; s.zegIets(v, Phaser.Utils.Array.GetRandom(DWARS)); }
    } else if (v.dwFase === 'opstaan') {
      v.dwFase = 'staan'; v.staatExtra = 'staan'; v.dwKlaar = nu + r(staan); v.dwLijf(1);
    } else if (v.dwFase === 'staan') {
      v.dwFase = 'neerleggen'; v.staatExtra = 'neerleggen'; v.dwKlaar = nu + wissel;
    } else {
      v.dwFase = 'liggen'; v.staatExtra = null; v.dwKlaar = nu + r(liggen); v.dwLijf(0);
      if (s.cameras.main.worldView.contains(v.x, v.y) && dichtbij) s.cameras.main.shake(90, 0.003);   // plof
    }
  },
  bijRaak(v) {
    const s = v.scene;
    s.tweens.killTweensOf(v); v.setScale(v.basisX, v.basisY);
    s.tweens.add({ targets: v, scaleX: v.basisX * 1.08, scaleY: v.basisY * 0.92, duration: 70, yoyo: true });
    if (Math.random() < 0.3 && s.time.now > (s.dwarsPraatT || 0)) { s.dwarsPraatT = s.time.now + 2500; s.zegIets(v, Phaser.Utils.Array.GetRandom(DWARS)); }
    return false;
  },
  bijAanraking() { return true; },   // doet geen pijn
});
