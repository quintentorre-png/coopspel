// Samen spelen (Q 2-12): haalt iemand in de kamer een level (vlag gehaald, baas verslagen, missie gekregen),
// dan telt dat voor iedereen in de kamer. Ook voor wie achterloopt, knock-out ligt of de baas niet zag vallen.
//
// Berichtje 'gehaald' { id, level, wereld, titel, eind }: level = het deel, wereld = de plek op de kaart.
// Wie het krijgt, slaat het op (net als na het eigen level). Zit je zelf nog in datzelfde deel,
// dan ben je het meteen ook klaar (met het wereldrapport als het het laatste deel was).
import { kamer } from './Kamer.js';
import { markeerGehaald } from '../kaart/plekken.js';

// Een berichtje kan onderweg zoekraken: nog twee keer herhalen. Dubbel ontvangen is niet erg.
const HERHAAL_MS = [1200, 3000];

export function meldGehaald(scene, titel, eind) {
  if (!kamer.aan || scene.arena || !scene.vanKaart || !scene.levelNaam) return;
  const m = {
    id: kamer.ik.id, level: scene.levelNaam,
    wereld: typeof scene.vanKaart === 'string' ? scene.vanKaart : scene.levelNaam,
    titel: titel || '', eind: !!eind,
  };
  kamer.stuur('gehaald', m);
  HERHAAL_MS.forEach((ms) => setTimeout(() => { if (kamer.aan) kamer.stuur('gehaald', m); }, ms));
}

let aan = false;
export function zetGehaaldAan() {
  if (aan) return;
  aan = true;
  kamer.opBericht((soort, m) => {
    if (soort !== 'gehaald' || !m || !m.wereld || !m.level) return;
    markeerGehaald(m.wereld);
    markeerGehaald(m.level);
    const sm = window.spel && window.spel.scene;
    if (!sm || !sm.isActive('level')) return;
    const lv = sm.getScene('level');
    if (!lv || lv.levelNaam !== m.level || lv.klaar || lv.arena) return;
    // Baas ook hier net verslagen (SamenBaas.js): eerst zijn eigen einde (bedankje, nieuwe kracht), dat meldt het zelf.
    if (lv.baas && lv.baas.over && lv.baas.bedankt && !lv.ko) return;
    // Lag je knock-out als geest mee te kijken: dat stopt nu, het level is gehaald.
    if (lv.ko && lv.samenStopWacht) lv.samenStopWacht();
    lv.levelKlaar(m.titel || 'Gehaald!', m.eind, true);
  });
}
