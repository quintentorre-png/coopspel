// Samen spelen (Q 13-12): "je zit gewoon twee spellen apart te spelen". Nu speel je echt in één spel:
// dezelfde vijanden, op dezelfde plek, met dezelfde levens, die dezelfde dingen doen.
//
// Hoe: in elk deel is er één REGISSEUR: van de spelers die in dit deel zijn, wie het eerst in de kamer zat.
// Alleen bij de regisseur denken de vijanden zelf na (lopen, springen, gooien). Hij stuurt 8 keer per seconde
// 'vv' { id, l, e, p, c }:
//   e  vijanden bij een van de spelers in de buurt: [nr, naam, x, y, animatie, flipX, levens, zichtbaar, alpha]
//   p  wat ze gooien of schieten:                     [nr, x, y, vx, vy, b, h, kleur, plaatje, anim, zwaartekracht]
//   c  de ceremonie in Ruigoord (golf, hoop, stand)  (zie Ceremonie.js samenStand / samenVolg)
// Bij de anderen zijn de vijanden POPPEN: ze denken niet zelf, maar staan en bewegen waar ze bij de regisseur
// staan (we schuiven er vloeiend naartoe). Klappen en knock-outs gaan al heen en weer (SamenVechten.js), dus wie
// er ook slaat, het telt bij iedereen. Wat ze gooien maken we na; het doet bij jou net zo goed pijn.
//
// Elke vijand heeft bij iedereen hetzelfde nummer: vijanden die bij het begin van het deel klaarstaan hun plek in
// de lijst (SamenVechten), en vijanden die later komen (golven, filmpjes) "Naam#k": de k-de Speculant van dit deel.
// Komt er bij de regisseur een vijand die jij nog niet hebt, dan zetten we hem neer. Zet jouw spel later zelf
// dezelfde neer (bijv. een filmpje), dan krijgt het die pop terug in plaats van een tweede.
//
// De grote bazen (Oude Economie, Fossiel, Grote Graaiers, Status Quo) zijn geen gewone vijanden: die delen hun
// levens via SamenBaas.js.
import { kamer } from './Kamer.js';
import { Projectiel } from '../objects/vijanden/Projectiel.js';

const ELKE_MS = 125;       // 8 keer per seconde
const BEREIK = 460;        // vijanden zo ver (pixels, links/rechts) van een speler sturen we
const VERS_MS = 3000;      // zo lang na het laatste berichtje telt een vriend nog als "in dit deel"
const WEG_MS = 1500;       // een pop bij mij die zo lang niet meer genoemd werd, is bij de regisseur weg
const BAAS_ZELF = ['MisterMoney', 'Voedselverspillers'];   // levens via SamenBaas.js, niet via 'raak'

const r1 = (n) => Math.round(n * 10) / 10;

export function koppelPoppen(scene, maakKlaar) {
  if (scene.levelData && scene.levelData.pvp) return;
  const l = scene.levelNaam;
  const beheer = scene.vijanden;
  const lijst = beheer.lijst;
  const tel = {};                 // naam -> hoeveel er al later bij kwamen
  const data = new Map();         // nr -> { e, t } laatste van de regisseur
  const projectielen = new Map(); // nr -> Projectiel (pop-kant)
  const kapot = new Set();        // projectielen die ik zelf kapotsloeg (niet opnieuw maken)
  let regisseurId = null;
  let tStuur = 0;
  let pNr = 0;
  let laatsteVV = 0;

  // ---- Wie is de regisseur in dit deel?
  const inDitDeel = () => {
    const nu = performance.now();
    return [...kamer.spelers.values()].filter((s) => {
      const z = s.snaps[s.snaps.length - 1];
      return z && z.l === l && nu - (s.laatst || 0) < VERS_MS;
    });
  };
  const bepaal = () => {
    const hier = new Set([kamer.ik.id, ...inDitDeel().map((s) => s.id)]);
    const r = kamer.volgorde.find((s) => hier.has(s.id));
    regisseurId = r ? r.id : kamer.ik.id;
  };
  const ikRegisseer = () => regisseurId === kamer.ik.id;
  // Pop zijn alleen als de regisseur echt berichtjes stuurt (anders zouden vijanden stilstaan).
  const ikBenPop = () => !ikRegisseer() && performance.now() - laatsteVV < 1500;
  scene.samenPop = ikBenPop;
  scene.samenRegisseur = () => ikRegisseer() && inDitDeel().length > 0;
  scene.samenInDeel = () => inDitDeel();

  // ---- Nieuwe vijanden krijgen een nummer (en wie pop is krijgt de bestaande pop terug).
  const zetNeer = beheer.zetNeer.bind(beheer);
  beheer.zetNeer = (naam, x, y, extra, nrVast) => {
    let nr = nrVast;
    if (nr === undefined) {
      const k = tel[naam] || 0;
      tel[naam] = k + 1;
      nr = `${naam}#${k}`;
      const al = lijst.find((v) => v.samenNr === nr && v.active);
      if (al) return al;
    }
    const v = zetNeer(naam, x, y, extra);
    if (!v) return v;
    v.samenNr = nr;
    if (!BAAS_ZELF.includes(naam) && !v.soort.vriendelijk) maakKlaar(v);
    return v;
  };

  // ---- Regisseur: alles doorsturen.
  const spelersX = () => [scene.held.x, ...inDitDeel().map((s) => s.snaps[s.snaps.length - 1].b[2])];
  const stuur = () => {
    const xs = spelersX();
    const dichtbij = (x) => xs.some((px) => Math.abs(px - x) < BEREIK);
    const e = [];
    lijst.forEach((v) => {
      if (!v.active || v.ko || v.soort.vriendelijk || v.samenNr === undefined || !dichtbij(v.x)) return;
      const anim = v.anims && v.anims.currentAnim ? v.anims.currentAnim.key : '';
      e.push([v.samenNr, v.naam, Math.round(v.x), Math.round(v.y), anim, v.flipX ? 1 : 0, r1(v.levens),
        v.visible && v.body && v.body.enable ? 1 : 0, r1(v.alpha)]);
    });
    // Wat vijanden gooien. Niet tijdens een groot baasgevecht: die baas gooit bij iedereen zelf (SamenBaas.js).
    const p = [];
    const baasBezig = scene.baas && scene.baas.gestart && !scene.baas.over;
    if (!baasBezig) {
      (scene.projectielen || []).forEach((q) => {
        if (!q.active || !q.body || !dichtbij(q.x) || q.samenVanAnder) return;
        if (q.samenNr === undefined) q.samenNr = ++pNr;
        const o = q.opties;
        p.push([q.samenNr, Math.round(q.x), Math.round(q.y), Math.round(q.body.velocity.x), Math.round(q.body.velocity.y),
          o.b || 6, o.h || 6, o.kleur || 0xdddddd, o.plaatje || '', o.anim || '', o.zwaartekracht ? 1 : 0]);
      });
    }
    const m = { id: kamer.ik.id, l, e, p };
    if (scene.ceremonie && scene.ceremonie.samenStand) m.c = scene.ceremonie.samenStand();
    if (scene.samenFoto) { const b = scene.samenFoto(); if (b) m.b = b; }   // baas en schaduwen (BaasSamen.js)
    kamer.stuur('vv', m);
  };

  // ---- Pop: berichtje van de regisseur verwerken.
  const opBericht = (soort, m) => {
    if (soort !== 'vv' || !m || m.l !== l) return;
    bepaal();
    if (m.id !== regisseurId || ikRegisseer()) return;
    laatsteVV = performance.now();
    const nu = laatsteVV;
    m.e.forEach((e) => {
      const [nr, naam, x, y] = e;
      data.set(nr, { e, t: nu });
      // Nog niet bij mij? Neerzetten.
      if (!lijst.some((v) => v.samenNr === nr)) {
        const v = beheer.zetNeer(naam, x, y, null, nr);
        if (v) v.setPosition(x, y);
      }
    });
    // Projectielen nadoen.
    const nuNrs = new Set();
    (m.p || []).forEach(([nr, x, y, vx, vy, b, h, kleur, plaatje, anim, zw]) => {
      nuNrs.add(nr);
      if (kapot.has(nr)) return;
      let q = projectielen.get(nr);
      if (!q || !q.active) {
        q = new Projectiel(scene, x, y, { b, h, kleur, plaatje: plaatje || undefined, anim: anim || undefined, zwaartekracht: !!zw, vx, vy, leeftijd: 6000 });
        q.samenVanAnder = true;
        q.samenPopNr = nr;
        projectielen.set(nr, q);
        return;
      }
      if (Math.abs(q.x - x) > 24 || Math.abs(q.y - y) > 24) q.setPosition(x, y);
      else { q.x += (x - q.x) * 0.5; q.y += (y - q.y) * 0.5; }
      q.body.setVelocity(vx, vy);
    });
    // Wat de regisseur niet meer noemt (kapot, weg) haal ik ook weg.
    projectielen.forEach((q, nr) => {
      if (nuNrs.has(nr)) return;
      if (q.active) q.weg();
      projectielen.delete(nr);
    });
    if (m.c && scene.ceremonie && scene.ceremonie.samenVolg) scene.ceremonie.samenVolg(m.c);
    if (m.b && scene.samenZetFoto) scene.samenZetFoto(m.b);
  };
  const uit = kamer.opBericht(opBericht);

  // ---- Pop: een vijand naar zijn plek bij de regisseur schuiven (in plaats van zelf nadenken). Vijand.bijwerken vraagt dit.
  scene.samenStuurPop = (v) => {
    if (!ikBenPop() || v.samenNr === undefined) return false;
    const d = data.get(v.samenNr);
    const nu = performance.now();
    if (!d) {
      // Nooit genoemd: bij de regisseur ver weg (dan staat hij stil), of (nog) niet bij hem. Dichtbij: verstoppen.
      const dichtbij = Math.abs(v.x - scene.held.x) < BEREIK - 60;
      v.samenVerstopt = dichtbij;
      v.setVisible(!dichtbij);
      if (v.body) v.body.enable = !dichtbij;
      if (v.body) v.body.setVelocity(0, 0);
      return true;
    }
    const [, , x, y, anim, flip, levens, zichtbaar, alpha] = d.e;
    if (nu - d.t > WEG_MS && Math.abs(v.x - scene.held.x) < BEREIK - 60) {
      // Bij de regisseur verdwenen (weggevlogen, golf voorbij): hier ook.
      data.delete(v.samenNr);
      v.ruimOp();
      return true;
    }
    if (v.samenVerstopt) { v.samenVerstopt = false; v.setPosition(x, y); }
    if (Math.abs(v.x - x) > 90 || Math.abs(v.y - y) > 90) v.setPosition(x, y);
    else { v.x += (x - v.x) * 0.3; v.y += (y - v.y) * 0.3; }
    if (v.body) {
      v.body.setVelocity(0, 0);
      v.body.reset(v.x, v.y);
      v.body.enable = !!zichtbaar;
    }
    v.setVisible(!!zichtbaar || alpha > 0.05);
    v.setAlpha(alpha);
    v.setFlipX(!!flip);
    if (anim && scene.anims.exists(anim) && !(v.anims.currentAnim && v.anims.currentAnim.key === anim)) v.play(anim);
    if (levens < v.levens) v.levens = levens;   // klappen van anderen (een klap van mij telt hier al)
    if (v.label) v.label.setPosition(v.x, v.body ? v.body.top - 2 : v.y);
    return true;
  };

  // Pop: een projectiel dat ik kapotsla, maak ik niet opnieuw.
  const opKapot = (q) => { if (q && q.samenPopNr !== undefined) kapot.add(q.samenPopNr); };
  scene.events.on('samenProjectielWeg', opKapot);

  const elkBeeld = () => {
    if (!scene.held) return;
    bepaal();
    const nu = performance.now();
    if (ikRegisseer() && kamer.spelers.size && nu - tStuur > ELKE_MS) { tStuur = nu; stuur(); }
    // Net geen pop meer (de regisseur ging weg)? Dan denken de vijanden weer zelf: verstopte weer tevoorschijn.
    if (!ikBenPop()) lijst.forEach((v) => { if (v.samenVerstopt && v.active) { v.samenVerstopt = false; v.setVisible(true); if (v.body) v.body.enable = true; } });
  };
  scene.events.on('postupdate', elkBeeld);
  scene.events.once('shutdown', () => {
    scene.events.off('postupdate', elkBeeld);
    scene.events.off('samenProjectielWeg', opKapot);
    uit();
    scene.samenStuurPop = null;
    scene.samenPop = null;
    scene.samenRegisseur = null;
    scene.samenInDeel = null;
  });
}
