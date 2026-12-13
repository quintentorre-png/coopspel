// Het zwart-witte hoofdstuk (Q 1-12): Westpoort en Ruigoord.
//
// De eerste keer in Zuid is Status Quo onverslaanbaar. Hij trekt je de void in en daarna is de wereld zwart-wit
// ("in de void"). Dan kun je alleen naar Westpoort. In Ruigoord krijg je de kracht Radicale Hoop: dan komt de kleur
// terug, wordt je zwaard zwart-wit en kun je Status Quo echt raken.
//
// Op dit apparaat bewaard (net als de andere krachten). Om te testen in de link:
//   &void   = doen alsof je net uit de void komt (zwart-witte kaart, alleen Westpoort)
//   &hoop   = je hebt Radicale Hoop al
//   &geenhoop = alles vergeten (weer naar het begin van het hoofdstuk)
const VOID = 'coopspel_void';
const HOOP = 'coopspel_hoop';

const zoek = () => new URLSearchParams(location.search);
const lees = (k) => { try { return localStorage.getItem(k) === '1'; } catch (e) { return false; } };
const zet = (k, aan) => { try { if (aan) localStorage.setItem(k, '1'); else localStorage.removeItem(k); } catch (e) { /* alleen nu */ } };

let nuVoid = null; let nuHoop = null;   // ook zonder opslag werkt het deze sessie
// &geenhoop in de link: alles van dit hoofdstuk vergeten (ook in de opslag), om opnieuw te testen.
if (zoek().has('geenhoop')) { try { localStorage.removeItem(VOID); localStorage.removeItem(HOOP); } catch (e) { /* */ } }

export function heeftHoop() {
  const z = zoek();
  if (z.has('geenhoop')) return false;
  if (z.has('hoop') || z.has('statusquo')) return true;   // het losse eindgevecht: zoals in het echte spel, met hoop
  return nuHoop ?? lees(HOOP);
}

// Ben je in de void geweest (en heb je nog geen hoop)? Dan is de wereld zwart-wit.
export function inVoid() {
  const z = zoek();
  if (heeftHoop()) return false;
  if (z.has('geenhoop')) return false;
  if (z.has('void')) return true;
  return nuVoid ?? lees(VOID);
}

export function zetVoid() { nuVoid = true; zet(VOID, true); }
export function zetHoop() { nuHoop = true; zet(HOOP, true); }
export function vergeetHoofdstuk() { nuVoid = false; nuHoop = false; zet(VOID, false); zet(HOOP, false); }

// Het beeld zwart-wit maken. Dat doen we met een CSS-filter op het canvas (niet met een camera-effect: dat botst met
// het scherpe tekenvlak van systems/Scherp.js). Ook de HUD wordt dan grijs: "alles zwart-wit" (Q 1-12).
// kleur: 0 = helemaal grijs, 1 = gewone kleuren. Als de scène stopt gaat de kleur vanzelf terug.
export function maakZwartWit(scene, kleur = 0) {
  const fx = { canvas: scene.game.canvas, laatst: null };
  zetKleur(fx, kleur);
  scene.events.once('shutdown', () => zetKleur(fx, 1));
  return fx;
}

export function zetKleur(fx, kleur) {
  if (!fx || !fx.canvas) return;
  const k = Math.round(Phaser.Math.Clamp(kleur, 0, 1) * 50) / 50;
  if (k === fx.laatst) return;
  fx.laatst = k;
  fx.canvas.style.filter = k >= 1 ? '' : `saturate(${k}) contrast(${(1.12 - 0.12 * k).toFixed(2)})`;
}

// Met Radicale Hoop slaan alle figuren 1,33x zo hard (Q 2-12): de slag, de flurry en de bliksem.
export const HOOP_KRACHT = 1.33;
// In de PvP-arena's van West vecht iedereen zonder Radicale Hoop (Q 2-12): gelijke kansen.
export const inArena = () => !!zoek().get('arena');
export function metHoop(fig) {
  if (!fig || !heeftHoop() || inArena()) return fig;
  const x = (o) => (o && o.schade != null ? { ...o, schade: o.schade * HOOP_KRACHT } : o);
  return { ...fig, schade: (fig.schade ?? 1) * HOOP_KRACHT, flurry: x(fig.flurry), bliksem: x(fig.bliksem) };
}
