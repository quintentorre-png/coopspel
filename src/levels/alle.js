// Alle levels op een rij, met de map waar hun art staat (assets/<art>/lijst.json).
// Zonder art (of met ?grijs in de link) toont het spel de grijze blokjes.
import { nieuwwest } from './nieuwwest.js';
import { testlevel } from './testlevel.js';
import { speeltuin } from './speeltuin.js';
import { wonen } from './wonen.js';

export const LEVELS = { nieuwwest, testlevel, speeltuin, wonen };

// Welk level start er, en met welke art?
export function kiesLevel() {
  const zoek = new URLSearchParams(location.search);
  let naam = zoek.has('test') ? 'speeltuin' : (zoek.get('level') || 'nieuwwest');
  if (!LEVELS[naam]) naam = 'nieuwwest';
  // In de speeltuin kun je met ?test&art=nieuwwest de art van een level uitproberen.
  const art = zoek.has('grijs') ? null : (zoek.get('art') || LEVELS[naam].art || null);
  return { naam, art };
}
