// Alles ontgrendelen en opslag wissen (Q 2-12), via het slotje rechtsboven in het optiescherm.
//
// Ontgrendelen: alle werelden staan op 'gehaald' en je hebt alle krachten (schildstoot, bliksem, rankenhaak en
// Radicale Hoop). Wie dat doet, krijgt aan het eind het geheime bericht van Quinten niet meer te zien
// (AftitelingScene). Daarna wordt het slotje een knop om de opslag te wissen: dan begin je weer helemaal opnieuw,
// en komt het bericht ook terug.
import { PLEKKEN, markeerGehaald, wisVoortgang } from '../kaart/plekken.js';
import { geefBliksem } from './Bliksemschot.js';
import { geefHaak } from './Rankenhaak.js';
import { geefSchildstoot } from './Schildstoot.js';
import { zetHoop, vergeetHoofdstuk } from './Hoop.js';
import { wisCodex } from './Codex.js';

const SLEUTEL = 'coopspel_ontgrendeld';
let nu = null;   // ook zonder opslag werkt het deze sessie

export function isOntgrendeld() {
  if (nu !== null) return nu;
  try { return localStorage.getItem(SLEUTEL) === '1'; } catch (e) { return false; }
}

// scenes: de scènes die nu lopen (bijv. het level), zodat de krachten meteen werken.
export function ontgrendelAlles(game, scenes = []) {
  nu = true;
  try { localStorage.setItem(SLEUTEL, '1'); } catch (e) { /* alleen deze sessie */ }
  PLEKKEN.forEach((p) => markeerGehaald(p.level));
  zetHoop();
  // De geef-functies zetten de kracht in het register, de opslag en (als er een level loopt) meteen bij de held.
  const doel = scenes.length ? scenes : [{ registry: game.registry }];
  doel.forEach((s) => { geefSchildstoot(s); geefBliksem(s); geefHaak(s); });
}

// Alles wat met voortgang te maken heeft weer leeg. Je naam, je figuur en de geluidsknoppen blijven.
export function wisOpslag(game) {
  nu = false;
  wisVoortgang();
  vergeetHoofdstuk();
  wisCodex();
  try {
    ['coopspel_ontgrendeld', 'coopspel_bliksem', 'coopspel_haak', 'coopspel_void', 'coopspel_hoop'].forEach((k) => localStorage.removeItem(k));
    Object.keys(localStorage).filter((k) => k.startsWith('coopfighter_beste_') || k.startsWith('coopfighter_wereld_'))
      .forEach((k) => localStorage.removeItem(k));
  } catch (e) { /* geen opslag */ }
  ['schildstoot', 'bliksem', 'haak'].forEach((k) => game.registry.remove(k));
}
