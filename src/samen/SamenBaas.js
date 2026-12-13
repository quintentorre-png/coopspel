// Samen spelen bij bazen (Q 13-12): "je hebt niet dezelfde levens bij de bosses".
//
// 1. Dezelfde levens. Elke baas heeft zijn eigen code, maar hier zien ze er voor ons hetzelfde uit (vindBaas):
//    stand() = hoeveel schade hij al heeft, naar(n) = een klap van een vriend verwerken tot hij op n staat.
//    Raak jij hem, dan sturen we 'baasp' { l, d, p } (d = hoeveel erbij, p = de stand nu). De anderen tellen d
//    op bij hun eigen stand. Elke 1,5 s sturen we ook gewoon de stand, voor als er een berichtje zoekraakte:
//    wie minder heeft, haalt in. Zo heeft iedereen dezelfde levensbalk en valt de baas bij iedereen tegelijk om.
// 2. Samen naar de baas. Begint bij een van jullie het gevecht, dan stuurt die elke 2 s 'baas' { l, w, x, y }
//    (waar hij stond toen het begon). Wie in hetzelfde deel is maar nog niet vecht, wordt erheen geflitst;
//    daar begint het gevecht dan vanzelf, net als bij de ander. Wie in een ander deel of op de kaart is,
//    gaat mee naar dat deel en komt meteen bij de baas uit.
//    Niet als je net praat, door een deur gaat of knock-out ligt (dan kijk je als geest al mee).
//
// Bazen: de vier grote (Oude Economie, Olie-Monster/Fossiel, Grote Graaiers) en Status Quo via samenStand /
// samenTreffer in hun eigen bestand; de minibazen Mister Money en De Voedselverspiller via hun levens;
// De Grondgraaier (onverslaanbaar, een achtervolging) alleen samen beginnen.
import { kamer } from './Kamer.js';
import { gaNaar } from '../systems/Wissel.js';

const HERHAAL_MS = 2000;   // 'baas': waar het gevecht is (voor wie nog niet meedoet)
const STAND_MS = 1500;     // 'baasp': de stand nog eens, voor de zekerheid
const STAP_MS = 120;       // klappen van vrienden niet allemaal in hetzelfde beeld
const OPSLAG = 'coopspel_naarbaas';
const KLEIN = 0.001;

// Een vijand als minibaas (Mister Money, De Voedselverspiller): de levens zijn de stand.
function vijandBaas(gevecht, pak) {
  const v = () => { const x = pak(); return x && x.active !== undefined ? x : null; };
  const max = (x) => {
    if (x.samenMax === undefined) x.samenMax = x.levens;   // zijn nummer (zelfde plek, samen knock-out) krijgt hij in Poppen.js
    return x.samenMax;
  };
  return {
    gestart: () => gevecht.fase !== 'wacht' && gevecht.fase !== 'opnieuw',
    over: () => gevecht.fase === 'klaar',
    stand: () => {
      const x = v();
      if (!x || gevecht.fase === 'opnieuw' || gevecht.fase === 'wacht') return 0;
      const m = max(x);
      return x.ko || !x.active ? m : Math.round((m - Math.max(0, x.levens)) * 100) / 100;
    },
    kan: () => { const x = v(); return gevecht.fase === 'gevecht' && !!x && x.active && !x.ko; },
    naar: (n) => {
      const x = v();
      const m = max(x);
      x.levens = Math.max(0, m - n);
      x.setTintFill(0xffffff);
      x.scene.time.delayedCall(90, () => x.active && !x.ko && x.clearTint());
      if (x.levens < 0.01) { x.samenVanAnder = true; x.sterf(); }
    },
  };
}

// Welke baas zit er in dit deel? (null = geen)
export function vindBaas(scene) {
  const b = scene.baas;
  if (b && b.samenStand) {
    return {
      gestart: () => !!b.gestart || !!b.voorfase,   // Status Quo: ook zijn voorfase (StatusQuoVoid.js) doe je samen
      over: () => !!b.over,
      stand: () => b.samenStand(),
      kan: () => (b.samenKan ? b.samenKan() : b.gestart && !b.over),
      naar: () => b.samenTreffer(),   // één klap per keer: dan lopen de fases netjes mee
    };
  }
  if (scene.misterMoney) return vijandBaas(scene.misterMoney, () => scene.misterMoney.money);
  if (scene.voedselverspillers) return vijandBaas(scene.voedselverspillers, () => scene.voedselverspillers.sm);
  const gg = scene.vijanden && scene.vijanden.lijst.find((v) => v.naam === 'Grondgrijper');
  if (gg) {
    return { gestart: () => gg.staat !== 'wacht', over: () => !!gg.ko, stand: () => 0, kan: () => false, naar: () => {} };
  }
  return null;
}

export const bezig = (lv) => !!(lv.inGesprek || lv.filmBezig || lv.ko || lv.samenKijkt || lv.doorDeur || lv.klaar || lv.arena);

// Jezelf naar de plek flitsen waar het gevecht begon (iets erboven, je valt er vanzelf neer).
export function flits(scene, x, y) {
  const held = scene.held;
  if (!held || !held.body) return;
  const wolkje = (px, py) => {
    for (let i = 0; i < 10; i++) {
      const c = scene.add.circle(px, py - 18, 3 + Math.random() * 3, 0xbfe6ff, 0.9).setDepth(30);
      const hoek = Math.random() * Math.PI * 2;
      scene.tweens.add({ targets: c, x: px + Math.cos(hoek) * 22, y: py - 18 + Math.sin(hoek) * 22, alpha: 0, duration: 420, onComplete: () => c.destroy() });
    }
  };
  wolkje(held.x, held.y);
  held.body.reset(x, y - 6);
  scene.checkpoint = { x, y };
  // Wie je oversloeg hoeft je niet meer aan te spreken (net als de testlink &baas).
  if (scene.lvl && scene.lvl.personen) scene.lvl.personen.forEach((q) => { if (q.x < x - 40) q.alGesproken = true; });
  if (scene.zetKamer) scene.zetKamer(x);
  wolkje(x, y);
  scene.cameras.main.flash(180, 191, 230, 255);
}

// Per deel: de baas van dit deel delen met de anderen. Aangeroepen vanuit koppelSamen (Spoken.js).
export function koppelBaas(scene) {
  if (scene.levelData && scene.levelData.pvp) return;
  const l = scene.levelNaam;
  let doel = 0;           // waar de baas volgens de anderen staat (wij halen in)
  let gemeld = 0;         // tot waar wij het al doorgaven
  let startPlek = null;   // waar ik stond toen het gevecht hier begon
  let tStap = 0; let tHerhaal = 0; let tStand = 0;
  let naarPlek = null;    // een vriend vecht al: hierheen flitsen zodra het kan

  // Net hierheen gekomen omdat een vriend in dit deel tegen de baas vecht (zie zetBaasAan hieronder)?
  try {
    const w = JSON.parse(sessionStorage.getItem(OPSLAG) || 'null');
    sessionStorage.removeItem(OPSLAG);
    if (w && w.l === l && Date.now() - w.t < 30000) naarPlek = { x: w.x, y: w.y };
  } catch (e) { /* geen opslag: niet erg */ }

  const uit = kamer.opBericht((soort, m) => {
    if (!m || m.l !== l) return;
    if (soort === 'baasp') {
      doel = Math.max(doel, m.p || 0);
      // Bij bazen die klap voor klap bij iedereen worden nagedaan (BaasSamen.js) telt alleen de stand, anders dubbel.
      if (m.d && !(scene.samenLockstep && scene.samenLockstep())) {
        const b = vindBaas(scene);
        if (b) doel = Math.max(doel, b.stand() + m.d);
      }
    } else if (soort === 'baas') {
      const b = vindBaas(scene);
      if (b && !b.gestart() && !naarPlek) naarPlek = { x: m.x, y: m.y };
    }
  });

  const elkBeeld = () => {
    const b = vindBaas(scene);
    if (!b || !scene.held) return;
    const nu = performance.now();
    // Een vriend vecht al: erheen (en dan begint het hier vanzelf).
    if (naarPlek) {
      if (b.gestart()) naarPlek = null;
      else if (!bezig(scene)) { const p = naarPlek; naarPlek = null; flits(scene, p.x, p.y); }
    }
    if (!b.gestart()) return;
    if (!startPlek) startPlek = { x: Math.round(scene.held.x), y: Math.round(scene.held.y) };
    // Klappen van vrienden verwerken.
    let st = b.stand();
    if (doel > st + KLEIN && b.kan() && nu - tStap > STAP_MS) {
      tStap = nu;
      b.naar(doel);
      const na = b.stand();
      gemeld += Math.max(0, na - st);   // dit was niet mijn klap: niet terugsturen
      st = na;
    }
    // Mijn eigen klappen doorgeven.
    if (st > gemeld + KLEIN) {
      kamer.stuur('baasp', { id: kamer.ik.id, l, d: Math.round((st - gemeld) * 100) / 100, p: st });
      gemeld = st; tStand = nu;
    } else if (st > 0 && nu - tStand > STAND_MS) {
      kamer.stuur('baasp', { id: kamer.ik.id, l, p: st });
      tStand = nu;
    }
    // Zolang het gevecht duurt: laten weten waar het is, voor wie nog niet meedoet.
    if (!b.over() && nu - tHerhaal > HERHAAL_MS) {
      tHerhaal = nu;
      kamer.stuur('baas', {
        id: kamer.ik.id, l, w: typeof scene.vanKaart === 'string' ? scene.vanKaart : null, x: startPlek.x, y: startPlek.y,
      });
    }
  };

  scene.events.on('postupdate', elkBeeld);
  scene.events.once('shutdown', () => { scene.events.off('postupdate', elkBeeld); uit(); });
}

// Wie in een ander deel of op de kaart is: mee naar het deel waar het baasgevecht is. Eén keer aanzetten (SamenMenu).
let aan = false;
let laatst = { l: null, t: 0 };
export function zetBaasAan() {
  if (aan) return;
  aan = true;
  kamer.opBericht((soort, m) => {
    if (soort !== 'baas' || !m || !m.l) return;
    const spel = window.spel;
    if (!spel) return;
    const sm = spel.scene;
    const lv = sm.getScene('level');
    const inLevel = sm.isActive('level');
    if (inLevel && lv && lv.levelNaam === m.l) return;   // zelfde deel: dat doet koppelBaas
    if (!inLevel && !sm.isActive('kaart')) return;        // titelscherm, figuur kiezen: eerst dat afmaken
    if (inLevel && lv && (bezig(lv) || (lv.levelData && lv.levelData.pvp))) return;   // over 2 s nog eens
    if (laatst.l === m.l && Date.now() - laatst.t < 8000) return;
    laatst = { l: m.l, t: Date.now() };
    try { sessionStorage.setItem(OPSLAG, JSON.stringify({ l: m.l, x: m.x, y: m.y, t: Date.now() })); } catch (e) { /* niet erg */ }
    gaNaar(spel, `?level=${m.l}&wereld=${m.w || m.l}`);
  });
}
