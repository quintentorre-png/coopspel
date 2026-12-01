// Samen spelen (Q 1-12): samen door het gewone spel. De baas van de kamer (wie hem maakte) kiest op de kaart
// waar jullie heen gaan. Gaat de baas een deel in, dan gaan de anderen vanzelf mee naar dat deel.
// Loopt een vriend al vooruit naar het volgende deel, dan wordt hij niet teruggetrokken: pas als de baas
// zelf een nieuw deel in gaat, gaat iedereen mee.
//
// Berichtje 'waar' { id, level, wereld, keer }: keer telt op bij elk nieuw deel van de baas.
import { kamer } from './Kamer.js';
import { gaNaar } from '../systems/Wissel.js';

const HERHAAL_MS = 3000;   // de baas zegt elke 3 seconden waar hij is (voor wie net binnenkomt)
let keer = 0;              // hoe vaak de baas al een nieuw deel in ging (deze sessie)
let gevolgd = null;        // welke 'keer' van de baas wij al gevolgd hebben
let aan = false;

// De baas: in elk deel laten weten waar hij is. Aangeroepen vanuit koppelSamen (Spoken.js).
export function meldWaar(scene) {
  keer += 1;
  const mijnKeer = keer;
  const stuur = () => {
    if (!kamer.ikBenBaas || !scene.levelNaam) return;
    kamer.stuur('waar', {
      id: kamer.ik.id, naam: kamer.ik.naam, sinds: kamer.ik.sinds, level: scene.levelNaam,
      wereld: typeof scene.vanKaart === 'string' ? scene.vanKaart : null, keer: `${kamer.ik.id}-${mijnKeer}`,
    });
  };
  stuur();
  const klok = setInterval(stuur, HERHAAL_MS);
  scene.events.once('shutdown', () => clearInterval(klok));
}

// De anderen: de baas volgen. Eén keer aanzetten (SamenMenu).
export function zetVolgenAan() {
  if (aan) return;
  aan = true;
  kamer.opBericht((soort, m) => {
    if (soort !== 'waar' || kamer.ikBenBaas || kamer.volgorde[0].id !== m.id) return;
    if (m.keer === gevolgd) return;
    const spel = window.spel;
    if (!spel) return;
    const sm = spel.scene;
    const lv = sm.getScene('level');
    const inLevel = sm.isActive('level');
    // Al in dat deel: klaar.
    if (inLevel && lv && lv.levelNaam === m.level) { gevolgd = m.keer; return; }
    // Nog bij het titelscherm of figuur kiezen: eerst dat afmaken, daarna gaan we mee.
    if (!inLevel && !sm.isActive('kaart')) return;
    // Midden in een gesprek, knock-out of overgang: even wachten (de baas zegt het over 3 seconden nog eens).
    if (inLevel && lv && (lv.inGesprek || lv.ko || lv.doorDeur || lv.klaar)) return;
    gevolgd = m.keer;
    gaNaar(spel, `?level=${m.level}&wereld=${m.wereld || m.level}`);
  });
}
