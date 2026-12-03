// Vijandencodex (Q 3-12): onthoudt welke vijanden je al gezien hebt. Op de kaart (kaart/Codex.js) staan die
// met plaatje en naam; wie je nog niet tegenkwam is een zwart silhouet met vraagtekens.
// Gezien = de vijand was een keer in beeld, of zijn baasnaam knalde in beeld (ui/BaasNaam.js).
// Werelden die je al gehaald hebt tellen helemaal mee (zo zie je ook wat je speelde vóór de codex er was).
// Met ?alles in de link, of na 'alles ontgrendelen' in de opties, zie je alles.
import { CODEX } from '../kaart/codexLijst.js';
import { gehaald } from '../kaart/plekken.js';
import { isOntgrendeld } from './Ontgrendel.js';

const SLEUTEL = 'coopspel_codex';
let gezien = null;

function lees() {
  if (gezien) return gezien;
  try { gezien = new Set(JSON.parse(localStorage.getItem(SLEUTEL) || '[]')); } catch (e) { gezien = new Set(); }
  return gezien;
}

// soort: naam uit soorten.js, of 'baas:<sleutel>'.
export function zagVijand(soort) {
  const g = lees();
  if (!soort || g.has(soort)) return;
  g.add(soort);
  try { localStorage.setItem(SLEUTEL, JSON.stringify([...g])); } catch (e) { /* alleen deze sessie */ }
}

export function kentVijand(v, wereld) {
  if (isOntgrendeld() || new URLSearchParams(location.search).has('alles')) return true;
  if (wereld.gehaald && gehaald().includes(wereld.gehaald)) return true;
  const g = lees();
  return (v.soort && g.has(v.soort)) || (v.baas && g.has(`baas:${v.baas}`));
}

export function telGekend() {
  let n = 0; let van = 0;
  CODEX.forEach((w) => {
    if (w.geheim && !w.vijanden.some((v) => kentVijand(v, w))) return;   // nog geheim: telt ook niet mee
    w.vijanden.forEach((v) => { van++; if (kentVijand(v, w)) n++; });
  });
  return { n, van };
}

export function wisCodex() {
  gezien = new Set();
  try { localStorage.removeItem(SLEUTEL); } catch (e) { /* geen opslag */ }
}
