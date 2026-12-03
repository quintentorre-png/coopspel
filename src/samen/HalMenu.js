// Wie is er online (Q 2-12): knopje linksboven op het startscherm, bij figuur kiezen en op de kaart.
// Tik erop: een lijst van wie het spel nu open heeft, waar ze zijn, en per persoon
// "Nodig uit" (kom in mijn kamer) en "Bericht" (een kort chatberichtje).
// Berichtjes en uitnodigingen komen bovenin als kaartje binnen, waar je ook bent in het spel.
// Gewone HTML over het spel heen, net als het samen-schermpje (SamenMenu.js).
import { hal, MAX_TEKST } from './Lobby.js';
import { kamer, KLEUREN } from './Kamer.js';
import { gaKamer, nieuweCode } from './SamenMenu.js';
import { haalNaam, bewaarNaam, vraagNaam } from '../systems/Naam.js';

// Toetsen, tikken en klikken niet doorgeven aan het spel (Phaser luistert op het hele venster).
const houdVast = (el) => ['keydown', 'keyup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'pointerdown', 'pointerup']
  .forEach((s) => el.addEventListener(s, (e) => e.stopPropagation()));
const veilig = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const kleurVan = (id) => KLEUREN[[...id].reduce((a, c) => a + c.charCodeAt(0), 0) % KLEUREN.length];

let paneel = null;
let gesprekMet = null;   // id van wie je nu chat

export function startHal() {
  hal.start();
  maakKnop();
  maakToastPlek();
  hal.op((soort, inhoud) => {
    if (soort === 'lijst') { werkKnopBij(); if (paneel) tekenLijst(); }
    else if (soort === 'bericht') {
      if (paneel && gesprekMet === inhoud.id) tekenPaneel();
      else toast(`<b style="color:${kleurVan(inhoud.id)}">${veilig(inhoud.naam)}</b>: ${veilig(inhoud.tekst)}`,
        [['Antwoord', () => openPaneel(inhoud.id)]], 9000);
    } else if (soort === 'uitnodiging') {
      toast(`<b style="color:${kleurVan(inhoud.id)}">${veilig(inhoud.naam)}</b> nodigt je uit om samen te spelen!`, [
        ['Meedoen', () => neemAan(inhoud)],
        ['Nee', () => hal.antwoord(inhoud.id, false)],
      ], 30000);
    } else if (soort === 'antwoord') {
      toast(inhoud.ja ? `<b>${veilig(inhoud.naam)}</b> doet mee! Kies samen een level op de kaart.`
        : `${veilig(inhoud.naam)} kan nu niet.`, [], 6000);
    }
  });
  // Het knopje alleen buiten de levels (daar zit je te spelen); berichten komen overal binnen.
  setInterval(werkKnopBij, 1000);
}

// ---------- Het knopje
function maakKnop() {
  const knop = document.createElement('button');
  knop.id = 'halknop';
  knop.type = 'button';
  knop.onclick = () => openPaneel();
  houdVast(knop);
  document.body.appendChild(knop);
}
function buitenLevel() {
  const sm = window.spel && window.spel.scene;
  return !!sm && ['titel', 'kies', 'kaart'].some((k) => sm.isActive(k)) && !sm.isActive('level');
}
function werkKnopBij() {
  const knop = document.getElementById('halknop');
  if (!knop) return;
  knop.style.display = buitenLevel() ? 'block' : 'none';
  const n = hal.online.size;
  knop.innerHTML = `<span class="stip${n ? ' aan' : ''}"></span>${n ? `${n} ONLINE` : 'ONLINE'}`;
}

// ---------- De lijst (en het chatten)
function openPaneel(met = null) {
  gesprekMet = met;
  if (!paneel) {
    paneel = document.createElement('div');
    paneel.id = 'halpaneel';
    paneel.className = 'samenscherm';
    houdVast(paneel);
    document.body.appendChild(paneel);
  }
  tekenPaneel();
}
function sluitPaneel() { if (paneel) paneel.remove(); paneel = null; gesprekMet = null; }

function lijstHtml() {
  // Wie zijn naam nog niet heeft ingevuld (nog op het startscherm), komt onderaan als 'nieuwe speler'.
  const rijen = [...hal.online.values()].sort((a, b) => (!a.naam - !b.naam) || a.naam.localeCompare(b.naam));
  return rijen.length ? rijen.map((s) => `
      <div class="halrij">
        <span class="wie">${s.naam ? `<b style="color:${kleurVan(s.id)}">${veilig(s.naam)}</b>` : '<b class="zonder">nieuwe speler</b>'}
          <i>${veilig(s.waar)}${s.kamer ? (kamer.code === s.kamer ? ' · in jouw kamer' : ` · kamer ${veilig(s.kamer)}`) : ''}</i></span>
        <button type="button" data-uit="${s.id}">Nodig uit</button>
        <button type="button" data-chat="${s.id}" class="${gesprekMet === s.id ? 'gekozen' : ''}">Bericht</button>
      </div>`).join('')
    : '<div class="leeg">Er is nu niemand anders online.<br>Stuur een vriend de link van het spel!</div>';
}

// Alleen de lijst opnieuw (elke paar seconden), zodat wat je aan het typen bent blijft staan.
function tekenLijst() {
  const el = paneel && paneel.querySelector('.lijst');
  if (!el) return;
  el.innerHTML = lijstHtml();
  bindLijst();
}

function mijnNaam() {
  const melding = paneel.querySelector('.melding');
  const veld = paneel.querySelector('input.naam');
  if (!veld) return haalNaam();
  const n = veld.value.trim();
  if (!n) { veld.classList.add('leeg'); veld.focus(); melding.textContent = 'Vul eerst je naam in.'; return ''; }
  bewaarNaam(n);
  return n;
}

function bindLijst() {
  const melding = paneel.querySelector('.melding');
  paneel.querySelectorAll('[data-uit]').forEach((b) => { b.onclick = () => {
    const n = mijnNaam(); if (!n) return;
    nodigUit(b.dataset.uit, n);
    melding.textContent = `Uitnodiging gestuurd naar ${(hal.online.get(b.dataset.uit) || {}).naam || 'de nieuwe speler'}.`;
  }; });
  paneel.querySelectorAll('[data-chat]').forEach((b) => { b.onclick = () => { gesprekMet = b.dataset.chat; tekenPaneel(); }; });
}

function tekenPaneel() {
  const naam = haalNaam();
  const lijst = lijstHtml();
  const met = gesprekMet && (hal.online.get(gesprekMet) || { naam: 'weg', id: gesprekMet });
  const gesprek = met ? `
      <div class="chat">
        <div class="log">${(hal.gesprekken.get(met.id) || []).map((r) => `<div class="${r.van}">${r.van === 'ik' ? 'jij' : veilig(met.naam)}: ${veilig(r.tekst)}</div>`).join('') || '<i>Nog geen berichtjes.</i>'}</div>
        <div class="rij"><input class="tekst" maxlength="${MAX_TEKST}" placeholder="Bericht aan ${veilig(met.naam)}" autocomplete="off"><button type="submit">Stuur</button></div>
      </div>` : '';
  const oudeTekst = paneel.querySelector('input.tekst');
  const bezig = oudeTekst ? oudeTekst.value : '';
  const oudeNaam = paneel.querySelector('input.naam');
  const naamBezig = oudeNaam ? oudeNaam.value : '';
  paneel.innerHTML = `
    <form>
      <div class="kop">WIE IS ER ONLINE?</div>
      ${naam ? '' : '<label>Jouw naam <input class="naam" maxlength="14" autocomplete="off" autocapitalize="words"></label>'}
      <div class="lijst">${lijst}</div>
      ${gesprek}
      <button type="button" class="alleen">Sluiten</button>
      <div class="melding"></div>
    </form>`;
  const vorm = paneel.querySelector('form');
  paneel.querySelector('.alleen').onclick = sluitPaneel;
  bindLijst();
  vorm.onsubmit = (e) => {
    e.preventDefault();
    const veld = paneel.querySelector('input.tekst');
    if (!veld || !gesprekMet) return;
    if (!mijnNaam()) return;
    if (hal.stuurBericht(gesprekMet, veld.value)) { veld.value = ''; tekenPaneel(); }
  };
  const naamVeld = paneel.querySelector('input.naam');
  if (naamVeld) naamVeld.value = naamBezig;
  const tekst = paneel.querySelector('input.tekst');
  if (tekst) { tekst.value = bezig; tekst.focus(); const log = paneel.querySelector('.log'); log.scrollTop = log.scrollHeight; }
}

// Uitnodigen: zit je nog niet in een kamer, dan maken we er eerst een (jij kiest dan het level).
function nodigUit(id, naam) {
  if (!kamer.aan) gaKamer(nieuweCode(), naam);
  hal.nodigUit(id, kamer.code);
}

// Uitnodiging aangenomen: naar die kamer. Wie uitnodigt is de baas en kiest het level; je gaat vanzelf mee.
function neemAan(u) {
  // Nog geen naam? Eerst even vragen, anders zien de anderen geen naam.
  if (!haalNaam()) {
    const sm = window.spel && window.spel.scene;
    const sc = sm && sm.getScenes(true)[0];
    if (sc) { vraagNaam(sc, () => neemAan(u)); return; }
  }
  const naam = haalNaam() || 'Speler';
  if (kamer.aan && kamer.code !== u.code) kamer.verlaat();
  if (!kamer.aan) gaKamer(u.code, naam);
  hal.antwoord(u.id, true);
  const sm = window.spel && window.spel.scene;
  const waar = sm && (sm.isActive('titel') || sm.isActive('kies'))
    ? 'Ga naar de kaart: je gaat vanzelf mee naar het level dat'
    : 'Je gaat vanzelf mee naar het level dat';
  toast(`Je speelt nu samen met <b>${veilig(u.naam)}</b>. ${waar} ${veilig(u.naam)} kiest.`, [], 7000);
}

// ---------- Kaartjes bovenin
function maakToastPlek() {
  const plek = document.createElement('div');
  plek.id = 'haltoasts';
  houdVast(plek);
  document.body.appendChild(plek);
}
function toast(html, knoppen, duur) {
  const plek = document.getElementById('haltoasts');
  if (!plek) return;
  const t = document.createElement('div');
  t.className = 'haltoast';
  t.innerHTML = `<span>${html}</span>`;
  const weg = () => t.remove();
  knoppen.forEach(([tekst, doe]) => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = tekst;
    b.onclick = () => { weg(); doe(); };
    t.appendChild(b);
  });
  plek.appendChild(t);
  while (plek.children.length > 3) plek.firstChild.remove();
  setTimeout(weg, duur);
}
