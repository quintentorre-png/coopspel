// Samen spelen (Q 1-12): het schermpje om een kamer te maken of mee te doen, en het bordje onderin
// met de code en wie er meespeelt. Te openen vanaf het titelscherm (knop SAMEN SPELEN), of los met ?samen (speeltuin). Gewone HTML over het spel heen (dan werkt het toetsenbord van een telefoon ook).
import { kamer, MAX_SPELERS, nieuweCode, netteCode } from './Kamer.js';
import { haalNaam, bewaarNaam } from '../systems/Naam.js';
import { zetVolgenAan } from './Volgen.js';
import { zetGehaaldAan } from './Gehaald.js';
import { zetTeamscoreAan } from './Teamscore.js';

// De link voor vrienden: het gewone spel (titelscherm), en meteen in jouw kamer.
const deelLink = (code) => `${location.origin}${location.pathname}?spel&samen=${code}`;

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
  opKlaar = opties.opKlaar || null;
  opTerug = opties.opTerug || null;
  const code = netteCode(new URLSearchParams(location.search).get('samen'));
  if (code.length === 4 && haalNaam() && !opties.altijdKeuze) { ga(code, haalNaam()); return; }
  toonKeuze(code);
}

// Vanaf het titelscherm: het schermpje openen.
export function openSamen(opties) { startSamen({ ...opties, altijdKeuze: true }); }

// Ook voor uitnodigingen (Lobby): een kamer in gaan zonder schermpje.
export function gaKamer(code, naam) { maakBordje(); zetVolgenAan(); zetGehaaldAan(); zetTeamscoreAan(); opKlaar = null; ga(code, naam); }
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
    ga(nieuweCode(), n);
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

// Het bordje bovenin: code, hoeveel spelers, wie, en een knop om de link te delen.
function maakBordje() {
  if (document.getElementById('samenbord')) return;
  const bord = document.createElement('div');
  bord.id = 'samenbord';
  bord.innerHTML = '<span class="tekst"></span><button type="button" class="deel">Deel</button><button type="button" class="uit">x</button>';
  document.body.appendChild(bord);
  houdToetsen(bord);
  const tekst = bord.querySelector('.tekst');
  const deel = bord.querySelector('.deel');
  deel.onclick = async () => {
    const link = deelLink(kamer.code);
    try {
      if (navigator.share) { await navigator.share({ title: 'Coop Fighter', text: `Speel mee met Coop Fighter! Kamer ${kamer.code}`, url: link }); return; }
      await navigator.clipboard.writeText(link);
      deel.textContent = 'Gekopieerd!';
    } catch (e) { deel.textContent = kamer.code; }
    setTimeout(() => { deel.textContent = 'Deel'; }, 1800);
  };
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
    const wacht = kamer.status === 'binnen' && kamer.spelers.size === 0 ? ' <i>wacht op vrienden</i>' : '';
    tekst.innerHTML = `KAMER <b class="code">${kamer.code}</b> ${kamer.volgorde.length}/${MAX_SPELERS} ${namen}${lijn}${wacht}`;
  };
  kamer.opWijziging(werkBij);
  werkBij();
}

const veilig = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
