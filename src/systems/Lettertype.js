// Leesbare letters (Q 1-12: "de tekst is overal mega pixelig, heel moeilijk te lezen").
// Overal waar het spel 'monospace' vraagt, gebruiken we VT323: een retro pixellettertype (OFL, lib/fonts) dat op
// ons kleine scherm veel scherper en rustiger leest dan het standaard monospace van de browser.
// VT323 is smaller dan monospace, dus de letters worden groter gemaakt (ongeveer even breed, maar hoger en duidelijker).
// Vet laten we weg: dat maakt pixelletters vlekkerig.
import { SCHERP } from './Scherp.js';

export const LETTER = 'VT323';

export function groterLetter(px) {
  if (px <= 10) return px + 6;         // 7 -> 13, 8 -> 14, 9 -> 15, 10 -> 16
  if (px <= 16) return Math.round(px * 1.5);
  return Math.round(px * 1.25);
}

function omzetten(stijl) {
  if (!stijl || typeof stijl !== 'object') return stijl;
  const fam = stijl.fontFamily;
  // Alle tekst op de hoge resolutie van het tekenvlak (Scherp.js), dan is hij scherp.
  if (fam && !/monospace/i.test(fam)) return { resolution: SCHERP, ...stijl };   // een eigen lettertype laten we staan
  const uit = { ...stijl, resolution: SCHERP, fontFamily: `${LETTER}, monospace` };
  const m = /^(\d+(?:\.\d+)?)px$/.exec(stijl.fontSize || '');
  if (m) uit.fontSize = `${groterLetter(parseFloat(m[1]))}px`;
  else if (!stijl.fontSize) uit.fontSize = `${groterLetter(8)}px`;
  if (uit.fontStyle === 'bold') uit.fontStyle = '';
  return uit;
}

let gedaan = false;
export function zetLettertype() {
  if (gedaan) return; gedaan = true;
  const TS = Phaser.GameObjects.TextStyle.prototype;
  const setStyle = TS.setStyle;
  TS.setStyle = function (stijl, ...rest) { return setStyle.call(this, omzetten(stijl), ...rest); };
}

// Wacht (kort) tot het lettertype geladen is, anders tekent Phaser de eerste teksten nog in het oude.
export function laadLettertype() {
  if (!document.fonts || !document.fonts.load) return Promise.resolve();
  return Promise.race([
    document.fonts.load(`16px ${LETTER}`).catch(() => {}),
    new Promise((r) => setTimeout(r, 2500)),
  ]);
}
