// Vijanden van de ceremonie in Ruigoord (Q 1-12, wave-voorstel A, "Nieuwe en bestaande vijanden").
//
// Twijfel = De Schouderophaler (Q 2-12, ontwerp B): een grijs mistspookje dat zijn schouders ophaalt. "Ach, waarom
//   zou je?" Hij blijft op een afstandje zweven en blaast af en toe een grijze zucht naar je toe. Raakt de zucht
//   (of hijzelf) je, dan doet het geen pijn, maar loop je 2 seconden traag. Slaan of knuffelen = knock-out.
//   Art: assets/ceremonie/vijanden/vijand_Twijfel*.png (zweven, zucht, ko) en twijfel_zucht.png.
// Grijze kopie = je eigen schaduw (Q 3-12): een donkere versie van jou die je achternazit door precies te doen wat
//   jij 0,7 seconde geleden deed. Hij raakt je wel. Slaan of knuffelen = weg (komt in De Angst na een tijdje terug).
import { Projectiel } from '../Projectiel.js';
import { grondVoor } from './beweging.js';

const ZINNEN = ['Heeft toch geen zin...', 'Waarom zou je?', 'Het lukt toch niet.', 'Ach ja.', 'Zo gaat het nou eenmaal.'];

// Zonder art: het oude wolkje (rond, grijs, met een vraagteken).
function maakWolk(scene) {
  if (scene.textures.exists('twijfel_wolk')) return;
  const g = scene.make.graphics({ x: 0, y: 0, add: false });
  const bol = (x, y, r, c) => { g.fillStyle(c).fillCircle(x, y, r); };
  [[7, 11, 6], [13, 8, 7], [19, 11, 6], [13, 13, 6]].forEach(([x, y, r]) => bol(x, y, r + 1, 0x3a3a3a));
  [[7, 11, 6], [13, 8, 7], [19, 11, 6], [13, 13, 6]].forEach(([x, y, r]) => bol(x, y, r, 0x8e8e8e));
  [[11, 6, 3], [16, 7, 2]].forEach(([x, y, r]) => bol(x, y, r, 0xb4b4b4));
  g.fillStyle(0x1e1e1e);
  [[11, 6], [12, 5], [13, 5], [14, 5], [15, 6], [15, 7], [14, 8], [13, 9], [13, 10], [13, 13]].forEach(([x, y]) => g.fillRect(x, y, 1, 1));
  g.generateTexture('twijfel_wolk', 26, 20);
  g.destroy();
}

// Traag worden: 2 seconden, held even grijs (Ceremonie.js zet de snelheid omlaag zolang traagTot loopt).
function maakTraag(s, held) {
  s.traagTot = s.time.now + 2000;
  held.setTint(0x9a9a9a);
  s.time.delayedCall(2000, () => held.active && held.clearTint());
}

export const twijfel = ({ snelheid = 46, afstand = 78, pauze = 3200 } = {}) => () => ({
  start(v) {
    if (!v.artSleutel) {
      maakWolk(v.scene);
      v.setTexture('twijfel_wolk').setOrigin(0.5, 1);
      v.body.setSize(16, 14).setOffset(5, 4);
    }
    v.fluister = 1 + Math.random() * 2;
    v.zweef = Math.random() * 6;
    v.zuchtWacht = 1200 + Math.random() * pauze;
    v.kant = Math.random() < 0.5 ? -1 : 1;   // aan welke kant van de held hij wil hangen
  },
  bijwerken(v, dt) {
    if (v.ko || v.knuffelBezig) return;
    const s = v.scene; const h = v.held;
    v.zweef += dt * 3;
    // Op een afstandje naast en iets boven de held blijven hangen.
    if (Math.abs(h.x - v.x) < 30) v.kant = Math.sign(v.x - h.x) || v.kant;
    const doelX = h.x + v.kant * afstand; const doelY = h.y - 30;
    const dx = doelX - v.x; const dy = doelY - v.y;
    const d = Math.hypot(dx, dy) || 1;
    const sp = v.gooitTot > s.time.now ? 0 : Math.min(snelheid, d * 2);
    v.setVelocity(dx / d * sp, dy / d * sp + Math.sin(v.zweef) * 14);
    v.richting = Math.sign(h.x - v.x) || v.richting;
    // Zuchten: inademen, dan een grijze zucht naar je toe blazen.
    v.zuchtWacht -= dt * 1000;
    if (v.zuchtWacht <= 0 && v.afstandTotHeld() < 190 && v.verdoofd <= 0) {
      v.zuchtWacht = pauze + Math.random() * 1200;
      v.gooitTot = s.time.now + 750;   // zucht-animatie (vijand_Twijfel_gooien)
      const r = v.richting;
      s.time.delayedCall(300, () => {
        if (!v.active || v.ko) return;
        const sc = v.scaleX || 0.72;
        const mondX = v.x + r * 12; const mondY = v.y - 30 * sc;
        const hoek = Phaser.Math.Angle.Between(mondX, mondY, h.x, h.y - 18);
        new Projectiel(s, mondX, mondY, {
          b: 12, h: 12, kleur: 0xbdbdbd, plaatje: s.textures.exists('twijfel_zucht') ? 'twijfel_zucht' : null,
          schaal: sc, draai: false, doorMuren: true, leeftijd: 2600,
          vx: Math.cos(hoek) * 62, vy: Math.sin(hoek) * 62,
          bijwerken: (p) => { if (p.beeld) { p.beeld.setFlipX(r < 0); p.beeld.setAlpha(Math.max(0.2, 1 - p.t / 2600)); } },
          bijHeld: (p, held) => { maakTraag(s, held); p.weg(); },
        });
      });
    }
    v.fluister -= dt;
    if (v.fluister <= 0) {
      v.fluister = 4 + Math.random() * 3;
      if (v.afstandTotHeld() < 150) s.zegIets(v, Phaser.Utils.Array.GetRandom(ZINNEN));
    }
  },
  // Raakt hij je zelf: ook geen schade, maar traag. Daarna lost hij op.
  bijAanraking(v, held) {
    if (v.ko || v.knuffelBezig || !v.body.enable) return true;
    const s = v.scene;
    maakTraag(s, held);
    v.body.enable = false; v.ko = true;
    s.tweens.add({ targets: v, alpha: 0, scale: v.scaleX * 1.6, duration: 400, onComplete: () => v.ruimOp() });
    return true;
  },
});

// De grijze kopie volgt een opname van jouw bewegingen, 1 seconde later.
export const grijzeKopie = ({ vertraging = 0.7 } = {}) => () => ({
  start(v) {
    const s = v.scene; const h = v.held;
    v.soort = { ...v.soort };   // eigen kopie: knuffel hangt ervan af of je achter hem staat
    v.opname = [];
    v.tijd = 0;
    v.setAlpha(0);              // het raakvlak; het beeld is een aparte figuur
    v.label = s.add.sprite(h.x, h.y, h.texture.key, h.frame.name).setTintFill(0x1c1826).setAlpha(0.82)
      .setOrigin(h.originX, h.originY).setScale(h.scaleX, h.scaleY).setDepth(h.depth - 1);
    v.body.setSize(14, 34);
  },
  bijwerken(v, dt) {
    const h = v.held; const beeld = v.label;
    if (v.ko || !beeld || !beeld.active) return;
    v.tijd += dt;
    v.opname.push({ t: v.tijd, x: h.x, y: h.y, onder: h.body.bottom, key: h.texture.key, frame: h.frame.name, flip: h.flipX, kijkt: h.kijkt });
    while (v.opname.length > 2 && v.opname[1].t <= v.tijd - vertraging) v.opname.shift();
    const o = v.opname[0];
    if (v.knuffelBezig) { beeld.setPosition(v.x, v.y); return; }
    if (v.tijd < vertraging) { v.setVelocity(0, 0); return; }
    beeld.setTexture(o.key, o.frame).setFlipX(o.flip).setPosition(o.x, o.y);
    // Het raakvlak loopt mee met het beeld.
    v.setVelocity((o.x - v.x) * 12, (o.onder - v.y) * 12);
    v.kijkt = o.kijkt;
    v.soort.knuffel = 'ko';
    v.richting = o.kijkt || 1;
  },
  bijDood(v) {
    const beeld = v.label;
    v.label = null;
    if (beeld) v.scene.tweens.add({ targets: beeld, alpha: 0, duration: 500, onComplete: () => beeld.destroy() });
    v.setAlpha(0);
  },
});

// ---------------------------------------------------------------------------------------------------------------
// De Angst (Q 3-12, ontwerpblad "Vijanden van De Angst", versie 2: levende dingen met een woordgrap).
//
// De Paniekzaaier: een vogelverschrikker met een gillende pompoenkop. Hij zaait paniek: hij strooit paarse zaadjes
//   in een boog, en waar ze landen schiet een gillend paddenstoeltje op (raakt je, kun je wegslaan).
// De Doemscroller: een telefoon op spinnenpoten. Hij houdt afstand en stuurt rode meldingen die je achternavliegen.
//   Art: assets/ceremonie/vijanden/vijand_Paniekzaaier*.png en vijand_Doemscroller*.png (lopen, gooien, ko).

function maakAngstPlaatjes(s) {
  if (s.textures.exists('paniek_zaad')) return;
  const g = s.make.graphics({ x: 0, y: 0, add: false });
  // Zaadje: paars boontje met een glimmer.
  g.fillStyle(0x1a0f22).fillEllipse(4, 3, 8, 6);
  g.fillStyle(0x9b3fd6).fillEllipse(4, 3, 6, 4);
  g.fillStyle(0xe2b8ff).fillRect(2, 2, 1, 1);
  g.generateTexture('paniek_zaad', 8, 6);
  g.clear();
  // Gillend paddenstoeltje: paarse hoed met stippen, wit steeltje, open mondje.
  g.fillStyle(0x1a0f22).fillRect(3, 6, 6, 7).fillEllipse(6, 5, 12, 9);
  g.fillStyle(0xf2e8f6).fillRect(4, 7, 4, 5);
  g.fillStyle(0xa54ee0).fillEllipse(6, 4, 10, 7);
  g.fillStyle(0xf4d9ff).fillRect(3, 3, 2, 1).fillRect(8, 2, 1, 1);
  g.fillStyle(0x1a0f22).fillRect(4, 8, 1, 1).fillRect(7, 8, 1, 1).fillRect(5, 10, 2, 2);
  g.generateTexture('paniek_paddo', 12, 13);
  g.clear();
  // Melding: rood belletje met een wit uitroepteken.
  g.fillStyle(0x1a0a0a).fillRoundedRect(0, 0, 12, 10, 3).fillTriangle(2, 8, 6, 8, 2, 12);
  g.fillStyle(0xe0302a).fillRoundedRect(1, 1, 10, 8, 2).fillTriangle(3, 8, 5, 8, 3, 10);
  g.fillStyle(0xffffff).fillRect(5, 2, 2, 4).fillRect(5, 7, 2, 1);
  g.generateTexture('doem_melding', 12, 13);
  g.clear();
  // Zoeklicht van Het Wantrouwen: een geel lichtbundeltje met een fel randje.
  g.fillStyle(0x3a2a08).fillEllipse(8, 5, 16, 10);
  g.fillStyle(0xffd23a).fillEllipse(8, 5, 14, 8);
  g.fillStyle(0xfff6c0).fillEllipse(6, 5, 6, 4);
  g.generateTexture('wantrouw_licht', 16, 10);
  g.destroy();
}

const PANIEK = ['Straks is alles op!', 'Paniek! PANIEK!', 'Hamsteren!', 'We gaan eraan!', 'Pak wat je pakken kan!'];
const WANTROUW = ['Ik hou je in de gaten...', 'Wat moet jij hier?', 'Daar! Pak hem!', 'Ik vertrouw het niet.', 'Wie heeft jou gestuurd?'];
const DOEM = ['Heb je dit al gezien?!', 'Breaking!', 'Het wordt alleen maar erger!', 'Nog eentje dan...', 'Iedereen is boos!'];

function praat(v, zinnen, kans = 0.4) {
  const s = v.scene;
  if (Math.random() < kans && s.time.now > (s.angstPraatT || 0)) { s.angstPraatT = s.time.now + 2600; s.zegIets(v, Phaser.Utils.Array.GetRandom(zinnen)); }
}

export const paniekzaaier = ({ snelheid = 30, pauze = 2600 } = {}) => () => ({
  start(v) { maakAngstPlaatjes(v.scene); v.wacht = 1200 + Math.random() * 1500; },
  bijwerken(v, dt) {
    if (v.ko || v.knuffelBezig) return;
    const s = v.scene; const h = v.held;
    v.wacht -= dt * 1000;
    const gooit = v.gooitTot > s.time.now;
    v.richting = v.richtingNaarHeld();
    const dx = Math.abs(h.x - v.x);
    // Zenuwachtig naar je toe schuifelen (niet te dichtbij: hij gooit liever).
    // Q 3-12: ook op daken (Groene Veld); nooit zelf van een dak af lopen.
    const rand = v.body.blocked.down && !grondVoor(v);
    v.setVelocityX(gooit || v.verdoofd > 0 || dx < 60 || rand ? 0 : v.richting * snelheid);
    if (v.wacht > 0 || gooit || v.afstandTotHeld() > 230) return;
    v.wacht = pauze + Math.random() * 1200;
    v.gooitTot = s.time.now + 750;
    praat(v, PANIEK);
    const r = v.richting;
    s.time.delayedCall(420, () => {
      if (!v.active || v.ko) return;
      for (let i = 0; i < 3; i++) {
        new Projectiel(s, v.x + r * 10, v.y - 30, {
          b: 6, h: 6, plaatje: 'paniek_zaad', zwaartekracht: true, leeftijd: 3000, draai: true, slaanbaar: true,
          vx: r * (45 + i * 38 + Math.random() * 10), vy: -175 - Math.random() * 30,
          // Waar een zaadje landt, schiet een gillend paddenstoeltje op.
          bijwerken: (p) => {
            if (p.body.velocity.y <= 0) return;
            const tegel = s.lvl.laag.getTileAtWorldXY(p.x, p.y + 4);
            if (!tegel || !tegel.collides) return;
            const top = tegel.pixelY;
            p.weg();
            // Q 3-12: het paddenstoeltje blijft niet liggen: even opschieten, dan krimpt het weg.
            const paddo = new Projectiel(s, p.x, top - 6, { b: 9, h: 11, plaatje: 'paniek_paddo', leeftijd: 1100, draai: false, doorMuren: true, slaanbaar: true });
            if (paddo.beeld) {
              paddo.beeld.setScale(0.2);
              s.tweens.add({ targets: paddo.beeld, scale: 1, duration: 220, ease: 'Back.out' });
              s.tweens.add({ targets: paddo.beeld, scale: 0, alpha: 0, delay: 800, duration: 280, ease: 'Quad.in' });
            }
          },
        });
      }
    });
  },
});

// slaap (px): staat stil tot je zo dichtbij komt (Ruigoord, Q 3-12: twee doemscrollers langs de weg).
export const doemscroller = ({ snelheid = 42, afstand = 110, pauze = 2800, slaap = 0 } = {}) => () => ({
  start(v) { maakAngstPlaatjes(v.scene); v.wacht = 1000 + Math.random() * 1600; },
  bijwerken(v, dt) {
    if (v.ko || v.knuffelBezig) return;
    const s = v.scene; const h = v.held;
    v.wacht -= dt * 1000;
    const gooit = v.gooitTot > s.time.now;
    v.richting = v.richtingNaarHeld();
    // Op afstand blijven: dichterbij als je ver weg bent, achteruit als je te dichtbij komt.
    const dx = Math.abs(h.x - v.x);
    if (slaap && !v.wakker) { if (dx < slaap) v.wakker = true; else { v.setVelocityX(0); return; } }
    let vx = 0;
    if (dx > afstand + 30) vx = v.richting * snelheid; else if (dx < afstand - 30) vx = -v.richting * snelheid * 0.8;
    if (v.body.blocked.left || v.body.blocked.right) vx = 0;
    v.setVelocityX(gooit || v.verdoofd > 0 ? 0 : vx);
    if (v.wacht > 0 || gooit || v.afstandTotHeld() > 260) return;
    v.wacht = pauze + Math.random() * 1000;
    v.gooitTot = s.time.now + 700;
    praat(v, DOEM);
    s.time.delayedCall(330, () => {
      if (!v.active || v.ko) return;
      const x0 = v.x + v.richting * 8; const y0 = v.y - 34;
      let hoek = Phaser.Math.Angle.Between(x0, y0, h.x, h.y - 18);
      new Projectiel(s, x0, y0, {
        b: 10, h: 9, plaatje: 'doem_melding', leeftijd: 3600, draai: false, doorMuren: true, slaanbaar: true,
        vx: Math.cos(hoek) * 80, vy: Math.sin(hoek) * 80,
        // Vliegt je een beetje achterna (bocht van hooguit 70 graden per seconde).
        bijwerken: (p, d) => {
          const doel = Phaser.Math.Angle.Between(p.x, p.y, h.x, h.y - 18);
          hoek = Phaser.Math.Angle.RotateTo(hoek, doel, Phaser.Math.DegToRad(70) * d);
          p.body.setVelocity(Math.cos(hoek) * 80, Math.sin(hoek) * 80);
          if (p.beeld) p.beeld.setFlipX(p.body.velocity.x < 0);
        },
      });
    });
  },
});

// Het Wantrouwen (Q 3-12, uit "Nog tien vijanden"): een groot oog in een regenjas. Kijk je hem aan, dan verstopt hij
//   zich in zijn jas en staat hij stil. Draai je je om, dan sluipt hij achter je en schijnt hij met zijn
//   vergrootglas een zoeklicht op je. Dan weten de andere vijanden in de buurt ook waar je bent: die vallen meteen aan.
// Q 3-12: elk Wantrouwen heeft een eigen plek in de lucht om je heen (niet op een kluitje), en gooit zijn vergrootglas
//   naar je (geanimeerd: vijand_Wantrouwen_gooien, 17 beelden). Het glas tolt naar waar je stond en komt terug.
const WANTROUW_PLEKKEN = [[70, -20], [-60, -70], [20, -100], [130, -45], [-120, -30], [80, -85]];
export const wantrouwen = ({ snelheid = 64, pauze = 2800 } = {}) => () => ({
  start(v) {
    maakAngstPlaatjes(v.scene); v.wacht = 1500 + Math.random() * 1500; v.zweef = Math.random() * 6;
    const al = (v.scene.vijanden ? v.scene.vijanden.lijst : []).filter((w) => w !== v && w.soort && w.soort.naam === 'Wantrouwen').length;
    v.plek = WANTROUW_PLEKKEN[al % WANTROUW_PLEKKEN.length];
  },
  bijwerken(v, dt) {
    if (v.ko || v.knuffelBezig) { v.staatExtra = null; return; }
    const s = v.scene; const h = v.held;
    v.wacht -= dt * 1000;
    v.zweef += dt * 2.6;
    const gooit = v.gooitTot > s.time.now;
    const dx = h.x - v.x;
    // Kijkt de held mijn kant op (en ben ik in de buurt)? Dan verstoppen.
    const gezien = Math.sign(-dx) === h.kijkt && Math.abs(dx) < 240 && !gooit;
    if (gezien) {
      v.staatExtra = 'verstop';
      v.richting = Math.sign(dx) || v.richting;
      v.setVelocity(0, Math.sin(v.zweef) * 6);
      return;
    }
    v.staatExtra = null;
    // Naar mijn eigen plek om de held heen (vooral achter hem), en een beetje afstand van de anderen.
    let doelX = h.x - h.kijkt * v.plek[0]; let doelY = h.y - 10 + v.plek[1];
    (s.vijanden ? s.vijanden.lijst : []).forEach((w) => {
      if (w === v || !w.active || w.ko || !w.soort || w.soort.naam !== 'Wantrouwen') return;
      const ax = v.x - w.x; const ay = v.y - w.y; const d2 = ax * ax + ay * ay;
      if (d2 < 44 * 44 && d2 > 0.01) { const d = Math.sqrt(d2); doelX += ax / d * 30; doelY += ay / d * 30; }
    });
    const ex = doelX - v.x; const ey = doelY - v.y;
    const d = Math.hypot(ex, ey) || 1;
    const sp = gooit || v.verdoofd > 0 ? 0 : Math.min(snelheid, d * 2);
    v.setVelocity(ex / d * sp, ey / d * sp + Math.sin(v.zweef) * 10);
    v.richting = Math.sign(dx) || v.richting;
    if (v.wacht > 0 || gooit || v.glasWeg || v.afstandTotHeld() > 220) return;
    v.wacht = pauze + Math.random() * 1400;
    v.gooitTot = s.time.now + 1250;
    praat(v, WANTROUW, 0.5);
    // Beeld 14 van 17 (bij 14 per seconde): dan laat het glas zijn hand los.
    s.time.delayedCall(950, () => {
      if (!v.active || v.ko) return;
      const r = v.richting;
      const x0 = v.x + r * 14; const y0 = v.y - 24;
      const doel = { x: h.x, y: h.y - 16 };
      v.glasWeg = true;
      let terug = false; let t = 0;
      const glas = new Projectiel(s, x0, y0, {
        b: 12, h: 12, plaatje: 'wantrouw_glas', leeftijd: 4000, draai: true, doorMuren: true, slaanbaar: true,
        vx: 0, vy: 0,
        bijwerken: (p, dd) => {
          t += dd;
          const naar = terug ? (v.active && !v.ko ? { x: v.x + v.richting * 10, y: v.y - 24 } : null) : doel;
          if (!naar) { p.weg(); return; }
          const ax = naar.x - p.x; const ay = naar.y - p.y; const afst = Math.hypot(ax, ay) || 1;
          const snel = terug ? 170 : 150;
          p.body.setVelocity(ax / afst * snel, ay / afst * snel);
          if (!terug && (afst < 8 || t > 1.4)) terug = true;
          else if (terug && afst < 10) p.weg();
        },
      });
      glas.once && glas.once('destroy', () => { v.glasWeg = false; });
      s.time.delayedCall(3800, () => { v.glasWeg = false; });
      // Zoeklicht: de anderen in de buurt weten nu waar je bent.
      (s.lvl.vijanden || []).forEach((w) => {
        if (w === v || !w.active || w.ko || Phaser.Math.Distance.Between(w.x, w.y, h.x, h.y) > 260) return;
        if (w.wacht != null) w.wacht = Math.min(w.wacht, 250 + Math.random() * 400);
        if (w.zuchtWacht != null) w.zuchtWacht = Math.min(w.zuchtWacht, 400);
      });
    });
  },
});
