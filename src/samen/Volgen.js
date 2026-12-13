// Samen spelen (Q 1-12, Q 13-12): samen door het gewone spel.
// - Gaat een van jullie een nieuw deel in (vanaf de kaart, door een deur naar het volgende deel, na de vlag),
//   dan gaan de anderen vanzelf mee naar dat deel. Q 13-12: dat geldt voor iedereen, niet alleen voor wie de kamer maakte.
// - Gaat een vriend binnen een deel door een deur naar een ander stuk (een ander scherm), dan word jij er ook
//   heen gebracht.
// Wie het laatst een nieuw deel in ging, wint: zo gaan jullie nooit om en om heen en weer.
//
// Berichtjes:
//   waar { id, level, wereld, keer, t }   keer = welke keer deze speler een nieuw deel in ging, t = wanneer
//   deur { id, l, x, y }                   ik ging net door een deur naar (x, y) in deel l
import { kamer } from './Kamer.js';
import { gaNaar } from '../systems/Wissel.js';
import { flits, bezig, vindBaas } from './SamenBaas.js';

const HERHAAL_MS = 3000;   // elke 3 seconden zeggen we waar we zijn (voor wie net binnenkomt)
let keer = 0;              // hoe vaak ik al een nieuw deel in ging (deze sessie)
let mijnT = 0;             // wanneer ik het deel in ging waar ik nu ben
const gevolgd = new Set(); // welke 'keer' van vrienden we al gevolgd (of bekeken) hebben
let aan = false;

// In elk deel laten weten waar ik ben, en mijn vrienden meenemen door deuren. Aangeroepen vanuit koppelSamen (Spoken.js).
export function meldWaar(scene) {
  keer += 1;
  mijnT = Date.now();
  const m = {
    id: kamer.ik.id, naam: kamer.ik.naam, sinds: kamer.ik.sinds, level: scene.levelNaam,
    wereld: typeof scene.vanKaart === 'string' ? scene.vanKaart : null, keer: `${kamer.ik.id}-${keer}`, t: mijnT,
  };
  const stuur = () => { if (scene.levelNaam && !(scene.levelData && scene.levelData.pvp)) kamer.stuur('waar', m); };
  stuur();
  const klok = setInterval(stuur, HERHAAL_MS);

  // Door een deur binnen dit deel: de anderen komen mee.
  const opDeur = (naar) => kamer.stuur('deur', { id: kamer.ik.id, l: scene.levelNaam, x: Math.round(naar.x), y: Math.round(naar.y) });
  scene.events.on('doorDeur', opDeur);
  const uit = kamer.opBericht((soort, d) => {
    if (soort !== 'deur' || !d || d.l !== scene.levelNaam || !scene.held || !scene.lvl) return;
    if (scene.levelData && scene.levelData.pvp) return;
    if (bezig(scene)) return;   // net in gesprek, knock-out (dan kijk je als geest al mee), of zelf bij een deur
    const b = vindBaas(scene);
    if (b && b.gestart() && !b.over()) return;   // ik vecht tegen de baas: blijven
    // Al in hetzelfde stuk (dezelfde camerakamer) en dichtbij? Dan hoeft het niet.
    const kamers = scene.lvl.kamers || [];
    const waar = (x) => kamers.findIndex((k) => x >= k.links && x < k.rechts);
    if (waar(d.x) === waar(scene.held.x) && Math.abs(d.x - scene.held.x) < 400) return;
    flits(scene, d.x, d.y);
  });
  scene.events.once('shutdown', () => { clearInterval(klok); scene.events.off('doorDeur', opDeur); uit(); });
}

// Vrienden volgen naar een ander deel. Eén keer aanzetten (SamenMenu).
export function zetVolgenAan() {
  if (aan) return;
  aan = true;
  kamer.opBericht((soort, m) => {
    if (soort !== 'waar' || !m || !m.level || m.keer === undefined) return;
    if (gevolgd.has(m.keer)) return;
    const spel = window.spel;
    if (!spel) return;
    const sm = spel.scene;
    const lv = sm.getScene('level');
    const inLevel = sm.isActive('level');
    // Al in dat deel: klaar.
    if (inLevel && lv && lv.levelNaam === m.level) { gevolgd.add(m.keer); return; }
    // Nog bij het titelscherm of figuur kiezen: eerst dat afmaken, daarna gaan we mee.
    if (!inLevel && !sm.isActive('kaart')) return;
    // Ik ging later een nieuw deel in dan deze vriend: dan komt hij naar mij, niet andersom.
    // (Oude versie zonder t: alleen de kamermaker volgen, zoals vroeger.)
    if (inLevel && (m.t ? m.t < mijnT : kamer.volgorde[0].id !== m.id)) { gevolgd.add(m.keer); return; }
    // Midden in een gesprek, knock-out of overgang: even wachten (de vriend zegt het over 3 seconden nog eens).
    if (inLevel && lv && (lv.inGesprek || lv.ko || lv.doorDeur || lv.klaar || (lv.levelData && lv.levelData.pvp))) return;
    gevolgd.add(m.keer);
    gaNaar(spel, `?level=${m.level}&wereld=${m.wereld || m.level}`);
  });
}
