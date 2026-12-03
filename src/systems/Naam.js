// Je eigen naam (Q, 1-12): op het startscherm vul je hem in, en mensen in het spel gebruiken hem.
// Bewaard op dit apparaat. In teksten staat {naam}; zonder naam wordt dat 'buurtgenoot'.
import { ontgrendelAlles } from './Ontgrendel.js';

const SLEUTEL = 'coopspel_naam';

// Cheatcode (Q 3-12): heet je 'unlockall' (hoofdletters maken niet uit), dan staat meteen alles open.
// Je scores tellen dan niet mee voor de ranglijsten (Ranglijst.js, Teamscore.js). Samen spelen en PvP werken gewoon.
export function isCheatNaam(naam = haalNaam()) {
  return String(naam || '').trim().toLowerCase() === 'unlockall';
}

export function haalNaam() {
  try { return (localStorage.getItem(SLEUTEL) || '').trim(); } catch (e) { return ''; }
}

export function bewaarNaam(naam) {
  try { localStorage.setItem(SLEUTEL, naam); } catch (e) { /* geen opslag: alleen deze keer */ }
  if (isCheatNaam(naam) && window.spel) {
    const lopend = window.spel.scene.getScenes(true).filter((sc) => sc.held);
    ontgrendelAlles(window.spel, lopend);
  }
}

// Zet {naam} in een tekst om (en 'Jij' als spreker wordt je eigen naam).
// Q 3-12: je naam is in elke tekst gemarkeerd ([n:...] = roze in gesprekken; in wolkjes haalt kaal() het weg).
export function metNaam(tekst) {
  const naam = (haalNaam() || 'buurtgenoot').replace(/[[\]]/g, '');
  return String(tekst).replace(/\{naam\}/g, `[n:${naam}]`);
}
export function sprekerNaam(spreker) {
  return spreker === 'Jij' ? (haalNaam() || 'Jij') : spreker;
}

// Een invulvak over het spel heen (werkt ook met het toetsenbord van een telefoon).
export function vraagNaam(scene, klaar) {
  const kb = scene.input.keyboard;
  if (kb) kb.enabled = false;
  const doos = document.createElement('div');
  doos.id = 'naamvraag';
  doos.innerHTML = `
    <form>
      <label for="naamveld">Hoe heet je?</label>
      <input id="naamveld" maxlength="14" autocomplete="off" autocapitalize="words" spellcheck="false">
      <button type="submit">VERDER</button>
    </form>`;
  document.body.appendChild(doos);
  const veld = doos.querySelector('input');
  veld.value = haalNaam();
  // Toetsen in het vak niet doorgeven aan het spel (anders springt de held, of telt spatie als 'verder').
  ['keydown', 'keyup', 'keypress'].forEach((s) => veld.addEventListener(s, (e) => e.stopPropagation()));
  doos.addEventListener('pointerdown', (e) => e.stopPropagation());
  doos.addEventListener('touchstart', (e) => e.stopPropagation());
  setTimeout(() => veld.focus(), 50);
  doos.querySelector('form').addEventListener('submit', (e) => {
    e.preventDefault();
    const naam = veld.value.replace(/[<>{}[\]]/g, '').trim().slice(0, 14);
    if (!naam) { veld.focus(); veld.classList.add('leeg'); return; }
    bewaarNaam(naam);
    scene.registry.set('naam', naam);
    veld.blur();
    doos.remove();
    if (kb) kb.enabled = true;
    klaar(naam);
  });
}
