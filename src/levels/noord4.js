// Noord, deel 4: Tuindorp Oostzaan en NoordOogst (Q 30-11: voedselwereld).
// Gemaakt met project-map art/noord/stijlgids/level4.py (pas dat script aan en draai het opnieuw).
//   0-44     Tuindorp Oostzaan: dubbele arbeidershuizen met puntgevels (1920). Wolkjes slagroom zweven over de straat.
//   45-70    Het Zonneplein: de poort onder het lange dak. Daken op, de nok over. Spreeuwen boven het plein.
//   71-94    Het Zonnehuis: buurthuis en theater. Trap, vensterbanken, het hoge dak. Een spreeuwenbrug naar het badhuis.
//   95-110   Het oude badhuis (nu wonen en werken).
//   111-123  De sloot: over de slagroomwolkjes (blijf niet te lang staan) of over de spreeuwenbrug.
//   124-150  NoordOogst: boomgaard, bijenkasten, de schuur met het grasdak, de houten uitkijktoren.
//   151-213  Het veld van NoordOogst: een muur van oogstkratten (via de boom erover), de Graaimachine. Rechts eruit, naar Het Groene Veld.
//
// Tekens: # grond, P start, N bewoner om mee te praten, C checkpoint, o munt.
import { NOORD1_DINGEN } from './noord1_dingen.js';
import { NOORD4_DINGEN } from './noord4_dingen.js';
import { statusQuoScene } from '../systems/StatusQuoScene.js';

export const noord4 = {
  naam: 'Noord 4: Tuindorp Oostzaan en NoordOogst',
  art: 'noord4', // plaatjes in assets/noord4/ (erft noord3 -> noord2 -> noord1 -> ...)
  vaardigheden: { zwaard: true, schildstoot: true, bliksem: true },
  uitgangOpen: true,
  volgende: 'noord5',
  klaarTekst: 'Op naar Het Groene Veld!',
  randjes: true,
  eigenDingen: { ...NOORD1_DINGEN, ...NOORD4_DINGEN },
  kamers: [{ naam: 'buiten', vanX: 0, totX: 213 }],
  tegelsoorten: [
    { soort: 'platform', vanX: 164, totX: 165, vanY: 26, totY: 33 }, // oogstkratten: via de boom erover
    { soort: 'park', vanX: 124, totX: 213, vanY: 34 },          // NoordOogst: gras en klei
  ],
  dingen: [
    { soort: 'boom', x: 3 },
    { soort: 'tuindorp_0', x: 12 },
    { soort: 'tuindorp_1', x: 21 },
    { soort: 'tuindorp_0_b', x: 30 },
    { soort: 'tuindorp_1_b', x: 39 },
    { soort: 'zonneplein', x: 58 },
    { soort: 'zonnehuis', x: 82 },
    { soort: 'badhuis', x: 99 },
    { soort: 'zuil', poster: 'moestuin', x: 105 },
    { soort: 'boom', x: 108 },
    { soort: 'noordoogst', x: 138 },
    { soort: 'zuil', poster: 'oogstfeest', x: 156 },
    { soort: 'boom', x: 160 },
    { soort: 'boom', x: 205 },
    { soort: 'boom', x: 211 },
  ],
  ladders: [],
  vijanden: [
    // Wolkjes slagroom over de straat van het tuindorp: een trap naar de gevels en de poort.
    { naam: 'Opgeklopt', x: 16, vloer: 34, hoogte: 70 },
    { naam: 'Opgeklopt', x: 25, vloer: 34, hoogte: 112 },
    { naam: 'Opgeklopt', x: 34, vloer: 34, hoogte: 130 },
    { naam: 'Opgeklopt', x: 44, vloer: 34, hoogte: 120 },
    // Spreeuwen: boven het Zonneplein, tussen Zonnehuis en badhuis, en over de sloot.
    { naam: 'Spreeuwenzwerm', x: 70, vloer: 34, hoogte: 150, fase: 0 },
    { naam: 'Spreeuwenzwerm', x: 95, vloer: 34, hoogte: 130, fase: 0.3 },
    { naam: 'Spreeuwenzwerm', x: 117, vloer: 34, hoogte: 76, fase: 0.6 },
    // Slagroom over de sloot.
    { naam: 'Opgeklopt', x: 113, vloer: 34, hoogte: 28 },
    { naam: 'Opgeklopt', x: 117, vloer: 34, hoogte: 40 },
    { naam: 'Opgeklopt', x: 121, vloer: 34, hoogte: 28 },
    // De Graaimachine op het veld (een slagroomwolkje als opstapje naar de kast).
    { naam: 'Opgeklopt', x: 177, vloer: 34, hoogte: 64 },
    { naam: 'Graaimachine', x: 186, vloer: 34 },
    { naam: 'Deelscooter', x: 52, vloer: 34 },
    // Noorderlingen (vriendelijk, een knuffel mag)
    { naam: 'Noorderling', x: 8, vloer: 34 }, { naam: 'Noorderling', x: 27, vloer: 34 }, { naam: 'Noorderling', x: 62, vloer: 34 },
    { naam: 'Noorderling', x: 86, vloer: 34 }, { naam: 'Noorderling', x: 102, vloer: 34 }, { naam: 'Noorderling', x: 132, vloer: 34 },
    { naam: 'Noorderling', x: 147, vloer: 34 },
  ],
  // Status Quo daagt je uit (één keer per wereld, Q 30-11): hij meet de moestuin van NoordOogst op. Art uit assets/centraal1.
  systemen: [statusQuoScene({
    x: 150, vloer: 34, doet: 'meten',
    regels: [
      { spreker: 'Status Quo', tekst: 'Hmm. Appels, bonen, bijen. Alles door vrijwilligers. Geen winst.' },
      { spreker: 'Status Quo', tekst: 'Niet rendabel. Dit veld wordt een parkeerplaats. Zo gaat dat nu eenmaal.' },
      { spreker: 'Status Quo', tekst: 'De Grote Grijper haalt de oogst wel op. Alles blijft zoals het is.' },
    ],
    slachtoffers: [{ x: 147, tekst: 'Hé! Dat is onze moestuin!' }],
  })],
  vanzelfPraten: [],
  uitroep: [2, 4, 5],
  praters: ['nd_tuindorp', 'nd_plein', 'nd_zonnehuis', 'nd_badhuis', 'nd_oogst'],
  knuffelZinnen: {
    Noorderling: ['Goeiemorgen!', 'Kom je helpen in de moestuin?', 'Mooi dorp hè?', 'Wat een held!', 'Tot bij de oogst!'],
  },
  kaart: [
    "                                                                                                                                                                                                                      ",
    "                                                                                                                                                                                                                      ",
    "                                                                                                                                                                                                                      ",
    "                                                                                                                                                                                                                      ",
    "                                                                                                                                                                                                                      ",
    "                                                                                                                                                                                                                      ",
    "                                                                                                                                                                                                                      ",
    "                                                                                                                                                                                                                      ",
    "                                                                                                                                                                                                                      ",
    "                                                                                                                                                                                                                      ",
    "                                                                                                                                                                                                                      ",
    "                                                                                                                                                                                                                      ",
    "                                                                                                                                                                                                                      ",
    "                                                                                                                                                                                                                      ",
    "                                                                                                                                                                                                                      ",
    "                                                                                                                                                                                                                      ",
    "                                                                                                                                                                                                                      ",
    "                                                                                                                                                                                                                      ",
    "                                                                                                                                                                                                                      ",
    "                                                                                                                                                                                                                      ",
    "                                                                                                                                                                                                                      ",
    "                                                                                                                                                                                                                      ",
    "                    o     o     o     o                                   o   o   o   o   o                                                                                     o   o   o   o   o                     ",
    "                                                                                                                                                                                                                      ",
    "                                                  o   o   o   o   o                                                                                                                                                   ",
    "                                                                                                                                              ooo                   oo                                                ",
    "           o     o           o     o                                                                                                                                ##                                                ",
    "                                                                                                                                                                    ##                                                ",
    "                                                                                                                                                                    ##                                                ",
    "                                                                                                                 o   o   o                                          ##                                                ",
    "                                                                                                                                                                    ##                                                ",
    "                                                                                                                                                                    ##                                                ",
    "                                                                                                                                                                    ##                                                ",
    "  P  N               C                        N C                       C                N                N C                 C                          N          ##                                                ",
    "###############################################################################################################             ##########################################################################################",
    "###############################################################################################################             ##########################################################################################"
  ],
  bordjes: [
    { x: 1, y: 29, tekst: 'Tuindorp Oostzaan' },
    { x: 47, y: 29, tekst: 'Zonneplein' },
    { x: 71, y: 29, tekst: 'Zonnehuis' },
    { x: 110, y: 29, tekst: 'de sloot' },
    { x: 125, y: 29, tekst: 'NoordOogst' },
    { x: 210, y: 29, tekst: 'naar het Groene Veld  >>' },
  ],
  gesprekken: [
    [ // 1 tuinman in het tuindorp
      { spreker: 'Buurman', portret: 'portret_nd_tuindorp', tekst: 'Welkom in Tuindorp Oostzaan! Deze huisjes zijn honderd jaar geleden gebouwd voor de werkers van de werven.' },
      { spreker: 'Buurman', portret: 'portret_nd_tuindorp', tekst: 'Iedereen had een tuintje. Groente uit eigen grond. Dat doen we nog steeds.' },
    ],
    [ // 2 buurvrouw op het Zonneplein (uitroep: slagroom en spreeuwen)
      { spreker: 'Buurvrouw', portret: 'portret_nd_plein', tekst: 'Kijk uit! Die witte wolkjes boven de straat zijn slagroom. Lucht en suiker, meer niet.' },
      { spreker: 'Buurvrouw', portret: 'portret_nd_plein', tekst: 'Je kunt erop staan, maar ze zakken in. Blijf niet te lang hangen!' },
      { spreker: 'Buurvrouw', portret: 'portret_nd_plein', tekst: 'En die spreeuwen boven het plein vormen een brug. Maar soms worden ze een pijl. Eén bliksem en ze vliegen weg.' },
    ],
    [ // 3 vrijwilliger bij het Zonnehuis
      { spreker: 'Vrijwilliger', portret: 'portret_nd_zonnehuis', tekst: 'Dit is het Zonnehuis, het buurthuis van het tuindorp. Toneel, koor, soep op woensdag.' },
      { spreker: 'Vrijwilliger', portret: 'portret_nd_zonnehuis', tekst: 'Van de groente van NoordOogst koken we hier samen. Iedereen schuift aan.' },
    ],
    [ // 4 bewoonster bij het badhuis (uitroep: de sloot)
      { spreker: 'Bewoonster', portret: 'portret_nd_badhuis', tekst: 'Vroeger ging het hele dorp hier in bad. Nu wonen en werken er mensen.' },
      { spreker: 'Bewoonster', portret: 'portret_nd_badhuis', tekst: 'Over de sloot moet je over de slagroom springen. Snel zijn! Of wacht op de spreeuwenbrug.' },
    ],
    [ // 5 boerin van NoordOogst (uitroep: de Graaimachine)
      { spreker: 'Boerin', portret: 'portret_nd_oogst', tekst: 'Dit is NoordOogst: een boomgaard, bijen en groente, van en voor de buurt. Iedereen mag meehelpen en meeoogsten.' },
      { spreker: 'Boerin', portret: 'portret_nd_oogst', tekst: 'Maar op het veld staat een graaimachine van De Grote Grijper. Hij grijpt alles wat groeit, en jou ook!' },
      { spreker: 'Boerin', portret: 'portret_nd_oogst', tekst: 'Laat je maar pakken. Hij zet je boven op zijn kast. Sla dan op zijn knoppen, drie keer!' },
    ],
  ],
};
