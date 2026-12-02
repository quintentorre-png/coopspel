// Zuidoost, deel 3: Reigersbos, het Gaasperpark en de Gaasperplas (Q 30-11). Zonsondergang.
// Gemaakt met project-map art/zuidoost3/stijlgids/level.py (pas dat script aan en draai het opnieuw).
//   0-29     Metro Reigersbos en het winkelcentrum (galerij, glazen trappenhuizen, dak), naar foto's (ronde 2).
//   30-100   De Reigersbosmarkt en de woonerven: rijtjeshuizen met zonnepanelen, een buurtmoestuin met kasje.
//   104-206  Gaasperpark en de Gaasperplas: een strandje, dan water. Over de steigers en de uitkijktoren van de strandwacht.
//            Snoekbaarzen springen tussen de steigers, visdieven duiken, olievreters kruipen over de oevers.
//   206-261  Holendrecht: station Holendrecht (hoog perron), De Groene Hub. Fossiel & Co heeft hem in handen. Door de voordeur naar binnen (deel 4).
//
// Tekens: # grond, P start, N bewoner om mee te praten, C checkpoint, o munt, D deur.
import { ZUIDOOST3_DINGEN } from './zuidoost3_dingen.js';
import { statusQuoScene } from '../systems/StatusQuoScene.js';

export const zuidoost3 = {
  naam: 'Zuidoost 3: Gaasperplas',
  art: 'zuidoost3', // plaatjes in assets/zuidoost3/ (erft van zuidoost2 -> zuidoost1 -> oost1 -> Nieuw-West)
  vaardigheden: { zwaard: true },
  klaarTekst: 'De Groene Hub bereikt!',
  // Het level eindigt bij de voordeur van De Groene Hub: omhoog = naar binnen, naar deel 4.
  deurNaarLevel: { 0: 'zuidoost4' },
  deurBreedte: { 0: [3912, 3976] },
  randjes: true,
  olie: [[0, 262]], // vervuild water (Q 1-12: al het water in Reigersbos is olie)
  // Status Quo daagt je uit (Q 30-11): hij trekt de stekker eruit. Ronde 3 (Q 1-12): meteen als je uit metro
  // Reigersbos stapt, als filmpje, en hij waarschuwt je voor de fossiele lobby's die hier rondvliegen.
  systemen: [statusQuoScene({
    // Ronde 6 (Q 1-12): vlak bij het begin, je ziet hem meteen als het level opent.
    x: 11, vloer: 34, doet: 'stekker', van: 330,
    slachtoffers: [{ x: 15, tekst: 'Hé! Onze marktlampen!' }, { x: 24, tekst: 'Hij trekt de stekker eruit!' }],
    regels: [
      { tekst: 'Zonnepanelen. Op een rijtjeshuis. Van de bewoners zelf. Wat een gedoe.' },
      { tekst: 'Stroom komt uit het stopcontact. En het stopcontact is van ons.' },
      { tekst: 'O, jij weer. Je hebt in Oost één huis gered. Er zijn er nog een miljoen.' },
      { tekst: 'Ik heb geen haast. Ik heb nooit haast. Ik ben er altijd al.' },
      { tekst: 'Kijk maar omhoog. Mijn vrienden van de fossiele lobby vliegen hier overal rond. Ze fluisteren, ze duwen, ze geven nooit op.' },
      { tekst: 'Kom je bij het water, dan zijn het er nog meer. Veel plezier.' },
    ],
  })],
  eigenDingen: ZUIDOOST3_DINGEN,
  kamers: [{ naam: 'straat', vanX: 0, totX: 261 }],
  tegelsoorten: [
    { soort: 'park', vanX: 106, totX: 119, vanY: 34 },
    { soort: 'park', vanX: 198, totX: 206, vanY: 34 },
  ],
  dingen: [
    { soort: 'reigersbos', x: 13.8 },
    { soort: 'fruit', x: 32 },
    { soort: 'zuil', poster: 'meentcoop', x: 37 },
    { soort: 'fruit_b', x: 41 },
    { soort: 'zuil', poster: 'cwb', x: 44 },
    { soort: 'tjasker', x: 102.5 },
    { soort: 'rijtjes', x: 52 },
    { soort: 'rijtjes_b', x: 64.5 },
    { soort: 'moestuin', x: 74.5 },
    { soort: 'rijtjes', x: 87 },
    { soort: 'zuil', poster: 'ecommons', x: 94 },
    { soort: 'watersport', x: 111.6 },
    { soort: 'wilg_eiland', x: 166.4 },
    { soort: 'wilg_oever', x: 202 },
    { soort: 'riet0', x: 137 },
    { soort: 'riet2', x: 196 },
    { soort: 'boorplatform', x: 186 },
    { soort: 'pijp_115', x: 194.6 },
    { soort: 'uitkijktoren', x: 146 },
    { soort: 'zuil', poster: 'onzezon', x: 209 },
    { soort: 'holendrecht', x: 227 },
    { soort: 'groenehub', x: 246 },
    { soort: 'zuil', poster: 'groenehub', x: 258 },
    { soort: 'steiger_6_10', x: 125 },
    { soort: 'steiger_5_40', x: 133 },
    { soort: 'steiger_9_10', x: 142.5 },
    { soort: 'steiger_8_64', x: 153 },
    { soort: 'steiger_5_36', x: 174.5 },
  ],
  ladders: [],
  vijanden: [
    // Reigersbos: olievaten van Fossiel & Co tussen de buren.
    { naam: 'Poortganger', x: 8, vloer: 34 }, { naam: 'Poortganger', x: 18, vloer: 34 }, { naam: 'Poortganger', x: 30, vloer: 34 },
    { naam: 'Poortganger', x: 58, vloer: 34 }, { naam: 'Poortganger', x: 74, vloer: 34 },
    { naam: 'Olievat', x: 46, vloer: 34 }, { naam: 'Olievat', x: 97, vloer: 34 },   // ronde 6: eerste vat verder naar rechts (Q 1-12)
    // Vervuiling (Q 1-12): olievreters kruipen uit de oliesloten, zwermen fossiele lobby's (vliegende bureaus) zitten je achterna.
    { naam: 'Olievat', x: 59, vloer: 34 },   // ronde 6 (Q 1-12): een paar olievreters werden olievaten
    { naam: 'Olievreter', x: 95, vloer: 34 },
    { naam: 'Lobby', x: 43, vloer: 28 },
    { naam: 'Lobby', x: 73, vloer: 27 },
    // Gaasperplas
    { naam: 'Olievat', x: 113, vloer: 34 },
    { naam: 'Olievreter', x: 141, vloer: 33.375 },
    { naam: 'Olievreter', x: 183, vloer: 30.44 },
    // Iets minder olievreters en lobby's (Q 1-12: het werd te moeilijk)
    { naam: 'Lobby', x: 130, vloer: 25 },
    { naam: 'Lobby', x: 200, vloer: 26 },
    // Op het boorplatform: olievreters op de dekken, lobby's eromheen.
    { naam: 'Olievreter', x: 187, vloer: 28.5 },
    { naam: 'Lobby', x: 154, vloer: 26 },
    { naam: 'Olievreter', x: 202, vloer: 34 },
    { naam: 'Snoekbaars', x: 129.5, vloer: 35.5, fase: 0 }, { naam: 'Snoekbaars', x: 137, vloer: 35.5, fase: 0.5 },
    { naam: 'Snoekbaars', x: 151, vloer: 35.5, fase: 0.25 }, { naam: 'Snoekbaars', x: 161, vloer: 35.5, fase: 0.75 },
    { naam: 'Snoekbaars', x: 178.5, vloer: 35.5, fase: 0 }, { naam: 'Snoekbaars', x: 195, vloer: 35.5, fase: 0.5 },
    // Ronde 6 (Q 1-12): geen gewone vogels meer, maar fossiele lobby's boven het water.
    { naam: 'Lobby', x: 138, vloer: 27 }, { naam: 'Lobby', x: 165, vloer: 26 }, { naam: 'Lobby', x: 186, vloer: 25 },
    // Holendrecht: Fossiel & Co houdt De Groene Hub bezet.
    { naam: 'Olievat', x: 226, vloer: 34 }, { naam: 'Olievat', x: 244, vloer: 34 },
    { naam: 'Olievat', x: 216, vloer: 34 },
    { naam: 'Olievreter', x: 240, vloer: 34 },
    { naam: 'Lobby', x: 220, vloer: 30 },
    { naam: 'Lobby', x: 239, vloer: 26 },   // ronde 6: 3 lobby's weg op drukke plekken (79, 180, 245)
  ],
  vanzelfPraten: [1, 4],
  uitroep: [1, 4],
  praters: ['zo3_buurtgenoot', 'zo_markt3', 'zo_tuinier', 'zo_steward', 'zo_bewoonster'],
  knuffelZinnen: {
    Poortganger: ['Ach, lief van je!', 'Kom je vrijdag mee-eten?', 'Mooie avond, hè?', 'Welkom in Reigersbos!'],
  },
  kaart: [
    "                                                                                                                                                                                                                                                                      ",
    "                                                                                                                                                                                                                                                                      ",
    "                                                                                                                                                                                                                                                                      ",
    "                                                                                                                                                                                                                                                                      ",
    "                                                                                                                                                                                                                                                                      ",
    "                                                                                                                                                                                                                                                                      ",
    "                                                                                                                                                                                                                                                                      ",
    "                                                                                                                                                                                                                                                                      ",
    "                                                                                                                                                                                                                                                                      ",
    "                                                                                                                                                                                                                                                                      ",
    "                                                                                                                                                                                                                                                                      ",
    "                                                                                                                                                                                                                                                                      ",
    "                                                                                                                                                                                                                                                                      ",
    "                                                                                                                                                                                                                                                                      ",
    "                                                                                                                                                                                                                                                                      ",
    "                                                                                                                                                                                                                                                                      ",
    "                                                                                                                                                                                                                                                                      ",
    "                                                                                                                                                                                                                                                                      ",
    "                                                                                                                                                                                                                                                                      ",
    "                                                                                                                                                                                                                                                                      ",
    "                                                                                                                                                                                                                                                                      ",
    "                                                                                                                                                                                         ooo                                                                          ",
    "      o   o   o   o   o   o                                                                                                                                                                                                                                           ",
    "                                                                                                                                                                                                                                                                      ",
    "                                                                                                                                                                                                                                                                      ",
    "                                                  o  o  o     o  o  o                                                                             oo                 ooo                                 ooo                                                          ",
    "                                                                                                                                                                                                                                                                      ",
    "          o   o   o                                                                                       o o o o                                                                                                                                                     ",
    "                                                                        o o o                                                                                                                                           o   o   o   o   o   o                         ",
    "                                                                                                                                                                                                                                                                      ",
    "                                                                                                                                                                                o  o                                                                                  ",
    "                                                                                                                            o o o                                                                                                                                     ",
    "                                                                                                                                                                                                                                                                      ",
    "   P                        N     N           C                              N                        C           N                                                                                         C                           C       N     D               ",
    "################################################         #########################           ###########################                                                                              ################################################################",
    "################################################         #########################           ###########################                                                                              ################################################################"
  ],
  bordjes: [
    { x: 30, y: 29, tekst: 'Reigersbosmarkt' },
    { x: 46, y: 29, tekst: 'Reigersbos' },
    { x: 104, y: 29, tekst: 'Gaasperplas' },
    { x: 206, y: 29, tekst: 'Holendrecht' },
    { x: 238, y: 29, tekst: 'De Groene Hub' },
  ],
  gesprekken: [
    [ // 1 buurtgenoot vlak na Status Quo (x28, praat zelf, uitroepteken; Q 2-12; figuur naar een echt mens, Q 2-12, die/hen): legt de fossiele lobby en de olievaten uit
      { spreker: 'Buurtgenoot', portret: 'portret_zo3_buurtgenoot', tekst: 'Zag je hem? Die man in dat lege pak trekt overal de stekker eruit. En kijk eens omhoog: die vliegende bureaus, dat is de [v:fossiele lobby].' },
      { spreker: 'Buurtgenoot', portret: 'portret_zo3_buurtgenoot', tekst: 'Ze fladderen elk gemeentehuis in en uit. "Nog heel even olie, het is maar tijdelijk." Dat zeggen ze al vijftig jaar.' },
      { spreker: 'Buurtgenoot', portret: 'portret_zo3_buurtgenoot', tekst: 'En die [v:olievaten] heeft [v:Fossiel & Co] gewoon tussen onze huizen gezet. Ze huppen rond alsof ze hier wonen. Huur betalen ze niet.' },
      { spreker: 'Buurtgenoot', portret: 'portret_zo3_buurtgenoot', tekst: 'Ondertussen zitten mensen hier in de winter met een trui aan binnen, omdat de energierekening te hoog is. Energiearmoede heet dat.' },
      { spreker: 'Buurtgenoot', portret: 'portret_zo3_buurtgenoot', tekst: 'Wij willen zonnepanelen van de buurt zelf. Maar zolang die lobby aan elk bureau zit, praat niemand met ons.' },
    ],
    [ // 1 marktkoopman
      { spreker: 'Marktkoopman', portret: 'portret_zo_markt3', tekst: 'Goedenavond! Laatste kans voor verse groente. Wat over blijft, gaat vrijdag naar de buurtmaaltijd.' },
      { spreker: 'Marktkoopman', portret: 'portret_zo_markt3', tekst: 'Iedereen kookt mee, iedereen eet mee. Zo doen we dat in Reigersbos.' },
    ],
    [ // 2 tuinier
      { spreker: 'Tuinier', portret: 'portret_zo_tuinier', tekst: 'Dit is onze buurtmoestuin. De regenton vangt water op, de kas houdt de tomaten warm.' },
      { spreker: 'Tuinier', portret: 'portret_zo_tuinier', tekst: 'En op alle daken liggen zonnepanelen van de energiecoöp. Zo houden we de rekening laag.' },
    ],
    [ // 3 strandwacht (praat zelf, uitroepteken)
      { spreker: 'Strandwacht', portret: 'portret_zo_steward', tekst: 'Ho! Zwemmen is er nu niet bij, de plas is te diep en te koud. Neem de steigers.' },
      { spreker: 'Strandwacht', portret: 'portret_zo_steward', tekst: 'Fossiel & Co heeft olievreters losgelaten. Die slurpen ons water vies. En kijk uit voor de snoekbaarzen tussen de steigers.' },
      { spreker: 'Strandwacht', portret: 'portret_zo_steward', tekst: 'Te ver? Klim op mijn uitkijktoren, daar kom je verder.' },
    ],
    [ // 4 buurtbewoonster bij De Groene Hub
      { spreker: 'Buurtbewoonster', portret: 'portret_zo_bewoonster', tekst: 'Je bent er! Dit is De Groene Hub, het hart van alle energiecoöperaties in Zuidoost.' },
      { spreker: 'Buurtbewoonster', portret: 'portret_zo_bewoonster', tekst: 'Maar Fossiel & Co heeft hem ingepikt. Kijk al die olievaten. En binnen zit iets... iets groots en zwarts.' },
      { spreker: 'Buurtbewoonster', portret: 'portret_zo_bewoonster', tekst: 'Ga naar binnen, door de voordeur. Wij staan achter je!' },
    ],
  ],
};
