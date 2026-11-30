// Zuidoost, deel 2: Kraaiennest en Kleiburg (Q 30-11). Eind van de middag, warm licht.
// Gemaakt met project-map art/zuidoost2/stijlgids/level.py (pas dat script aan en draai het opnieuw).
//   0-34     Metrostation Kraaiennest: hoog perron onder het lange donkere dak op blauwe kolommen. De trap af.
//   46-108   Kraaiennest: het regenboogpad, de nieuwe bakstenen torens, het rood-witte winkelcentrum, de Taibah-moskee
//            op de achtergrond. Kraaien op de lantaarnpalen, fatbikes over het plein.
//   112-192  Kleiburg (de Flat): tien galerijen hoog. Er ligt een vijver voor (brasems). In het midden zijn de onderste
//            galerijen in de steigers (renovatie door de bewoners): klim via het trappenhuis naar galerij 5 en loop over het water.
//   192-249  De K-buurt: het buurthuis met zonnepanelen, een vijvertje, en rechts eruit naar Gaasperdam.
//
// Tekens: # grond, P start, N bewoner om mee te praten, C checkpoint, o munt.
import { ZUIDOOST2_DINGEN } from './zuidoost2_dingen.js';

export const zuidoost2 = {
  naam: 'Zuidoost 2: Kraaiennest en Kleiburg',
  art: 'zuidoost2', // plaatjes in assets/zuidoost2/ (erft van zuidoost1 -> oost1 -> Nieuw-West)
  vaardigheden: { zwaard: true },
  uitgangOpen: true,
  volgende: 'zuidoost3',
  klaarTekst: 'Kleiburg gehaald!',
  randjes: true,
  eigenDingen: ZUIDOOST2_DINGEN,
  kamers: [{ naam: 'straat', vanX: 0, totX: 249 }],
  tegelsoorten: [
    { soort: 'platform', vanX: 0, totX: 33, vanY: 22, totY: 23 },  // het perron
  ],
  dingen: [
    { soort: 'trap_af', x: 39.5 },
    { soort: 'kn_toren', x: 52 },
    { soort: 'lamp', x: 62 },
    { soort: 'winkelcentrum_kn', x: 74 },
    { soort: 'zuil', poster: 'bewoners', x: 84 },
    { soort: 'lamp', x: 88 },
    { soort: 'zuil', poster: 'buurtfeest', x: 92 },
    { soort: 'kn_toren_b', x: 101 },
    { soort: 'kleiburg', x: 151.5 },
    { soort: 'lamp', x: 196 },
    { soort: 'buurthuis', x: 206 },
    { soort: 'lamp', x: 226 },
    { soort: 'zuil', poster: 'zon', x: 231 },
    { soort: 'kn_toren', x: 241 },
  ],
  ladders: [],
  vijanden: [
    // Kraaiennest: kraaien op de lantaarnpalen (krassen en duiken), fatbikes, olievaten, buren.
    { naam: 'Kraai', x: 62, vloer: 28 }, { naam: 'Kraai', x: 88, vloer: 28 },
    { naam: 'Fatbike', x: 70, vloer: 34 }, { naam: 'Fatbike', x: 96, vloer: 34 },
    { naam: 'Olievat', x: 66, vloer: 34 }, { naam: 'Olievat', x: 98, vloer: 34 },
    { naam: 'Poortganger', x: 54, vloer: 34 }, { naam: 'Poortganger', x: 76, vloer: 34 }, { naam: 'Poortganger', x: 86, vloer: 34 },
    { naam: 'Poortganger', x: 104, vloer: 34 },
    // Kleiburg: brasems in de vijver, kraaien op de galerijen, een olievat op galerij 5.
    { naam: 'Brasem', x: 134, vloer: 35.5, fase: 0 }, { naam: 'Brasem', x: 146, vloer: 35.5, fase: 0.5 },
    { naam: 'Brasem', x: 158, vloer: 35.5, fase: 0.25 }, { naam: 'Brasem', x: 170, vloer: 35.5, fase: 0.75 },
    { naam: 'Kraai', x: 124, vloer: 28.0 }, { naam: 'Kraai', x: 150, vloer: 21.0 }, { naam: 'Kraai', x: 172, vloer: 24.5 },
    { naam: 'Olievat', x: 160, vloer: 24.5 },
    // K-buurt
    { naam: 'Kraai', x: 196, vloer: 28 }, { naam: 'Kraai', x: 226, vloer: 28 },
    { naam: 'Brasem', x: 219, vloer: 35.5, fase: 0 },
    { naam: 'Fatbike', x: 236, vloer: 34 }, { naam: 'Olievat', x: 212, vloer: 34 },
    { naam: 'Poortganger', x: 202, vloer: 34 }, { naam: 'Poortganger', x: 232, vloer: 34 },
  ],
  vanzelfPraten: [2],
  uitroep: [2],
  praters: ['zo_buurman2', 'zo_buurvrouw', 'zo_vrijwilliger'],
  knuffelZinnen: {
    Poortganger: ['Ach, lief van je!', 'Welkom in de K-buurt!', 'Jij bent hier nieuw, hè?', 'Kom je ook naar het buurtfeest?'],
  },
  kaart: [
    "                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                      o  o  o                                                                                             ",
    "                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                          ",
    "        o   o   o   o   o   o                                                                                                                                                                                                                             ",
    "    P                              o                                                                                                                                                                                                                      ",
    "##################################               o  o  o                                                                                                                                                                                                  ",
    "##################################   o                                                                                                      o  o  o  o  o  o  o  o  o  o                                                                                  ",
    "                                                                                                                                                                                                                                                          ",
    "                                       o                                                                                                                                                                                                                  ",
    "                                                                      o o o o o                                                                                                                             o o o                                         ",
    "                                         o                                                                                                                                                                                                                ",
    "                                                                                                                                                                                                                                                          ",
    "                                           o                                                                                                                                                                                                              ",
    "                                                                                                                          o  o  o  o                                                                                                                      ",
    "                                                                                                                                                                                                                                                o o o o   ",
    "                                                                                                                                                                                                                                                          ",
    "                                                C         N                                                   C         N                                                                             C N                                   C             ",
    "################################################################################################################################                                                ########################################       ###########################",
    "################################################################################################################################                                                ########################################       ###########################"
  ],
  bordjes: [
    { x: 2, y: 17, tekst: 'metro Kraaiennest' },
    { x: 48, y: 29, tekst: 'Kraaiennest' },
    { x: 110, y: 29, tekst: 'Kleiburg' },
    { x: 196, y: 29, tekst: 'K-buurt' },
    { x: 248, y: 29, tekst: 'naar Gaasperdam  >>' },
  ],
  gesprekken: [
    [ // 1 buurman bij het regenboogpad
      { spreker: 'Buurman', portret: 'portret_zo_buurman2', tekst: 'Zie je dat pad? Het regenboogpad. Iedereen hoort erbij hier, welke kleur, welk land, van wie je ook houdt.' },
      { spreker: 'Buurman', portret: 'portret_zo_buurman2', tekst: 'Pas op voor de kraaien. Het is niet voor niks het Kraaiennest. Ze zitten op de lantaarnpalen en duiken zo op je hoofd.' },
    ],
    [ // 2 buurvrouw voor Kleiburg (praat zelf, uitroepteken)
      { spreker: 'Buurvrouw', portret: 'portret_zo_buurvrouw', tekst: 'Hé jij! Je wilt naar de overkant? Dan moet je over de galerijen van Kleiburg, want de vijver ligt ervoor.' },
      { spreker: 'Buurvrouw', portret: 'portret_zo_buurvrouw', tekst: 'De onderste galerijen zitten in het midden in de steigers. Kleiburg moest gesloopt worden, weet je, maar wij hebben hem zelf opgeknapt.' },
      { spreker: 'Buurvrouw', portret: 'portret_zo_buurvrouw', tekst: 'Neem het trappenhuis in het midden naar galerij vijf. Dat loopt helemaal door, hoog boven het water.' },
    ],
    [ // 3 vrijwilliger bij het buurthuis
      { spreker: 'Vrijwilliger', portret: 'portret_zo_vrijwilliger', tekst: 'Kijk, ons dak ligt vol zonnepanelen. Van de buurt, voor de buurt. De opbrengst gaat naar de energierekening van iedereen hier.' },
      { spreker: 'Vrijwilliger', portret: 'portret_zo_vrijwilliger', tekst: 'Maar Fossiel & Co komt met brieven en mooie beloftes. Ze willen onze coöperatie opkopen en het stroomnet in handen krijgen.' },
      { spreker: 'Vrijwilliger', portret: 'portret_zo_vrijwilliger', tekst: 'Ga naar Gaasperdam. Daar zijn ze ook bezig. En daarna naar De Groene Hub, daar komt alles samen.' },
    ],
  ],
};
