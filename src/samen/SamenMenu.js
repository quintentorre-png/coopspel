// Samen spelen (Q 1-12): het schermpje om een kamer te maken of mee te doen, en het bordje onderin
// met de code en wie er meespeelt. Te openen vanaf het titelscherm (knop SAMEN SPELEN), of los met ?samen (speeltuin). Gewone HTML over het spel heen (dan werkt het toetsenbord van een telefoon ook).
import { zetBaasAan } from './SamenBaas.js';
import { kamer, MAX_SPELERS, nieuweCode, netteCode } from './Kamer.js';
import { haalNaam, bewaarNaam } from '../systems/Naam.js';
import { zetVolgenAan } from './Volgen.js';
import { zetGehaaldAan } from './Gehaald.js';
import { zetTeamscoreAan } from './Teamscore.js';


// Toetsen in de invulvakjes niet ook naar het spel sturen.
// Ook tikken en klikken niet: Phaser luistert op het hele venster, en zou anders 'door' het schermpje heen
// klikken op wat eronder ligt (bijv. een ander level op de kaart).
const houdToetsen = (el) => ['keydown', 'keyup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'pointerdown', 'pointerup']
  .forEach((s) => el.addEventListener(s, (e) => e.stopPropagation()));

function zetCodeInLink(code) {
  const zoek = new URLSearchParams(location.search);
  if (code) zoek.set('samen', code); else zoek.delete('samen');
  history.replaceState(null, '', `${location.pathname}?${zoek.toString().replace(/=(&|$)/g, '$1')}`);
}

// Wat er gebeurt als je in een kamer zit (titelscherm: door naar figuur kiezen) of op Terug drukt.
let opKlaar = null;
let opTerug = null;

// Met een code in de link (van een vriend gekregen): meteen meedoen als je naam al bekend is.
// Geeft true als dat gelukt is (of het keuzeschermpje staat open).
export function startSamen(opties = {}) {
  maakBordje();
  zetVolgenAan();
  zetGehaaldAan();
  zetTeamscoreAan();
  zetBaasAan();
  opKlaar = opties.opKlaar || null;
  opTerug = opties.opTerug || null;
  const code = netteCode(new URLSearchParams(location.search).get('samen'));
  if (code.length === 4 && haalNaam() && !opties.altijdKeuze) { ga(code, haalNaam()); return; }
  toonKeuze(code);
}

// Vanaf het titelscherm: het schermpje openen.
export function openSamen(opties) { startSamen({ ...opties, altijdKeuze: true }); }

// Ook voor uitnodigingen (Lobby): een kamer in gaan zonder schermpje.
export function gaKamer(code, naam) { maakBordje(); zetVolgenAan(); zetGehaaldAan(); zetTeamscoreAan(); zetBaasAan(); opKlaar = null; ga(code, naam); }
export { nieuweCode };

function ga(code, naam) {
  bewaarNaam(naam);
  kamer.ga(code, naam);
  zetCodeInLink(kamer.code);
  if (opKlaar) { const f = opKlaar; opKlaar = null; f(); }
}

function toonKeuze(code = '') {
  const oud = document.getElementById('samenkeuze');
  if (oud) oud.remove();
  const doos = document.createElement('div');
  doos.id = 'samenkeuze';
  doos.className = 'samenscherm';
  doos.innerHTML = `
    <form>
      <div class="kop">SAMEN SPELEN</div>
      <label>Jouw naam <input class="naam" maxlength="14" autocomplete="off" autocapitalize="words" spellcheck="false"></label>
      <button type="button" class="maak">Kamer maken</button>
      <div class="of">of doe mee met een code</div>
      <div class="rij">
        <input class="code" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="KOEK">
        <button type="submit" class="mee">Meedoen</button>
      </div>
      <button type="button" class="alleen">${opTerug ? 'Terug' : 'Toch alleen spelen'}</button>
      <div class="melding"></div>
    </form>`;
  document.body.appendChild(doos);
  houdToetsen(doos);
  const naamVeld = doos.querySelector('.naam');
  const codeVeld = doos.querySelector('.code');
  const melding = doos.querySelector('.melding');
  naamVeld.value = haalNaam();
  codeVeld.value = code;
  codeVeld.addEventListener('input', () => { codeVeld.value = netteCode(codeVeld.value); });
  const naam = () => {
    const n = naamVeld.value.trim();
    if (!n) { naamVeld.classList.add('leeg'); naamVeld.focus(); melding.textContent = 'Vul eerst je naam in.'; }
    return n;
  };
  doos.querySelector('.maak').onclick = () => {
    const n = naam(); if (!n) return;
    doos.remove();
    // Eerst de code groot laten zien (Q 3-12), pas bij Verder het level in.
    const verder = opKlaar; opKlaar = null;
    ga(nieuweCode(), n);
    toonCode(verder);
  };
  doos.querySelector('form').onsubmit = (e) => {
    e.preventDefault();
    const n = naam(); if (!n) return;
    const c = netteCode(codeVeld.value);
    if (c.length !== 4) { codeVeld.classList.add('leeg'); codeVeld.focus(); melding.textContent = 'Een code heeft 4 letters.'; return; }
    doos.remove();
    ga(c, n);
  };
  doos.querySelector('.alleen').onclick = () => {
    doos.remove();
    if (!kamer.aan) zetCodeInLink(null);
    if (opTerug) { const f = opTerug; opTerug = null; f(); }
  };
  (naamVeld.value ? codeVeld : naamVeld).focus();
}

// Kort schermpje (Q 3-12): over de kaart heen, met een paar zinnen en knoppen [tekst, doe, hoofdknop].
function kortScherm(id, html, knoppen) {
  const oud = document.getElementById(id);
  if (oud) oud.remove();
  const doos = document.createElement('div');
  doos.id = id;
  doos.className = 'samenscherm kort';
  doos.innerHTML = `<form>${html}<div class="rij knoppen"></div></form>`;
  const rij = doos.querySelector('.knoppen');
  let hoofd = null;
  knoppen.forEach(([tekst, doe, isHoofd]) => {
    const b = document.createElement('button');
    b.type = isHoofd ? 'submit' : 'button';
    b.textContent = tekst;
    if (!isHoofd) b.className = 'tweede';
    b.onclick = async (e) => { e.preventDefault(); if ((await doe(b)) !== false) doos.remove(); };
    if (isHoofd) hoofd = b;
    rij.appendChild(b);
  });
  document.body.appendChild(doos);
  houdToetsen(doos);
  if (hoofd) hoofd.focus();
  return doos;
}

// Net een kamer gemaakt: de code groot in beeld, zodat je hem aan een vriend kunt geven.
function toonCode(verder) {
  kortScherm('samencode', `
      <div class="kop">JE KAMER IS KLAAR</div>
      <div class="uitleg">Geef deze code aan een vriend:</div>
      <div class="grotecode">${kamer.code}</div>
      <div class="uitleg">Je vriend drukt op SAMEN SPELEN en vult de code in.</div>`, [
    ['Verder', () => { if (verder) verder(); }, true],
  ]);
}

// De eerste keer op de kaart (Q 3-12): je kunt alleen spelen of samen.
const UITLEG_GEZIEN = 'coopspel_samenuitleg';
export function toonSamenUitleg(opSamen, opDicht) {
  // Met twee spelers op één scherm (Q 18-12, TweeSpelers.js) speel je al samen: dan deze vraag niet.
  try { if (sessionStorage.getItem('coopspel_spelers') === '2') return false; } catch (e) { /* gewoon tonen */ }
  try { if (localStorage.getItem(UITLEG_GEZIEN)) return false; localStorage.setItem(UITLEG_GEZIEN, '1'); } catch (e) { return false; }
  kortScherm('samenuitleg', `
      <div class="kop">ALLEEN OF SAMEN?</div>
      <div class="uitleg">Je kunt dit spel in je eentje spelen, of samen met anderen!</div>
      <div class="uitleg">Druk op <b class="blauw">SAMEN SPELEN</b>, dan kan een vriend meedoen.</div>`, [
    ['Samen spelen', () => opSamen()],
    ['Alleen spelen', () => opDicht(), true],
  ]);
  return true;
}

// Het bordje onderin (Q 3-12: klein en rustig, geen Deel-knop): code, wie er meespelen, en een duidelijk kruisje om weg te gaan.
function maakBordje() {
  if (document.getElementById('samenbord')) return;
  const bord = document.createElement('div');
  bord.id = 'samenbord';
  bord.innerHTML = '<span class="tekst"></span><button type="button" class="uit" title="Kamer verlaten" aria-label="Kamer verlaten">×</button>';
  document.body.appendChild(bord);
  houdToetsen(bord);
  const tekst = bord.querySelector('.tekst');
  bord.querySelector('.uit').onclick = () => { kamer.verlaat(); zetCodeInLink(null); toonKeuze(); };

  const werkBij = () => {
    if (kamer.status === 'vol') {
      bord.style.display = 'none';
      zetCodeInLink(null);
      toonKeuze();
      const m = document.querySelector('#samenkeuze .melding');
      if (m) m.textContent = `Die kamer is vol (${MAX_SPELERS} spelers). Maak een eigen kamer!`;
      return;
    }
    bord.style.display = kamer.aan ? 'flex' : 'none';
    if (!kamer.aan) return;
    const namen = kamer.volgorde.map((s) => `<b style="color:${kamer.kleurVan(s.id)}">${veilig(s === kamer.ik ? `${s.naam} (jij)` : s.naam)}</b>`).join(' ');
    const lijn = kamer.status === 'binnen' ? '' : kamer.status === 'weg' ? ' <i>lijn weg, opnieuw...</i>' : kamer.status === 'fout' ? ' <i>lukt niet</i>' : ' <i>verbinden...</i>';
    const wacht = kamer.status === 'binnen' && kamer.spelers.size === 0 ? ' <i>wacht...</i>' : '';
    tekst.innerHTML = `<span class="woord">KAMER</span> <b class="code">${kamer.code}</b> ${namen}${lijn}${wacht}`;
  };
  kamer.opWijziging(werkBij);
  werkBij();
}

const veilig = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
