// Noord, deel 4: Tuindorp Oostzaan en NoordOogst (Q 30-11: voedselwereld).
// Gemaakt met project-map art/noord/stijlgids/level4.py (pas dat script aan en draai het opnieuw).
//   0-44     Tuindorp Oostzaan: dubbele arbeidershuizen met puntgevels (1920). Over de gevels.
//   45-70    Het Zonneplein: de poort onder het lange dak. Daken op, de nok over.
//   71-94    Het Zonnehuis: buurthuis en theater. Trap, vensterbanken, het hoge dak.
//   95-110   Het oude badhuis (nu wonen en werken).
//   111-123  De sloot: over de stapstenen.
//   124-150  NoordOogst: boomgaard, bijenkasten, de schuur met het grasdak, de houten uitkijktoren.
//   151-213  Het veld van NoordOogst: een muur van oogstkratten (via de boom erover). Rechts eruit, naar Het Groene Veld.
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
    { soort: 'school', vanX: 111, totX: 123, vanY: 33, totY: 33 }, // stapstenen in de sloot
    { soort: 'platform', vanX: 164, totX: 165, vanY: 26, totY: 33 }, // oogstkratten: via de boom erover
    { soort: 'park', vanX: 124, totX: 213, vanY: 34 },          // NoordOogst: gras en klei
  ],
  dingen: [
    { soort: 'boom', x: 3 },
    { soort: 'tuindorp_0', x: 12 },
    { soort: 'tuindorp_1', x: 21 },
    { soort: 'tuindorp_2_b', x: 30 },
    { soort: 'tuindorp_1_b', x: 39 },
    { soort: 'zonneplein', x: 58 },
    { soort: 'boom', x: 69.5 },
    { soort: 'zonnehuis', x: 82 },
    { soort: 'badhuis', x: 99 },
    { soort: 'zuil', poster: 'moestuin', x: 105 },
    { soort: 'boom', x: 108 },
    { soort: 'noordoogst', x: 138 },
    { soort: 'zuil', poster: 'oogstfeest', x: 156 },
    { soort: 'boom', x: 160 },
    { soort: 'bonen', x: 169.5 },
    { soort: 'kas', x: 190 },
    { soort: 'bonenrank_b', x: 199.5 },
    { soort: 'bijen_b', x: 204 },
    { soort: 'bijen_a', x: 207.5 },
    { soort: 'boom', x: 211 },
  ],
  ladders: [],
  vijanden: [
    // Gekozen vijanden (Q 1-12), deel 4 = de achtervolging: de Grondgrijper komt achter je aan door het hele dorp tot hij
    // vastloopt aan de sloot. Onderweg waggelen een paar opschalers in de weg. Daarna de moestuinen: levende gifspuiten.
    { naam: 'Grondgrijper', x: 3, vloer: 34, eind: 111, vastTekst: 'Een sloot?! Ik kan niet zwemmen!' },
    { naam: 'Opschaler', x: 52, vloer: 34 }, { naam: 'Opschaler', x: 55, vloer: 34 }, { naam: 'Opschaler', x: 98, vloer: 34 },
    // Het veld van NoordOogst (design-pass 1-12): de gifspuiten staan op verschillende hoogtes (veld, kasdak, bijenkast)
    // en hun gifplassen liggen precies waar je wilt landen. De pompoen stuitert je over de sloot, de bonenrank brengt je hoog.
    { naam: 'Gifspuit', x: 131, vloer: 34 }, { naam: 'Gifspuit', x: 171, vloer: 34 }, { naam: 'Pompoen', x: 174.5, vloer: 34 },
    { naam: 'Gifspuit', x: 186, vloer: 34 }, { naam: 'Gifspuit', x: 191, vloer: 27 }, { naam: 'Gifspuit', x: 206, vloer: 34 },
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
      { spreker: 'Status Quo', tekst: 'De Grote Grijpers halen de oogst wel op. Alles blijft zoals het is.' },
    ],
    slachtoffers: [{ x: 147, tekst: 'Hé! Dat is onze moestuin!' }],
  })],
  vanzelfPraten: [],
  uitroep: [],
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
    "                                                                                                                                                                                                       o o o o o o o  ",
    "                                                                                                                                                                                                                      ",
    "                                                                                                                                                                                                                      ",
    "                                                                                                                                                                                                                      ",
    "                                                                          o   o   o   o   o                                                                                                                           ",
    "                                                                                                                                                                                                                      ",
    "                                                  o   o   o   o   o                                                                                                                       o  o  o  o                  ",
    "                                                                                                                                              ooo                   oo                                                ",
    "           o     o           o     o                                                                                                                                ##          o o o o                               ",
    "                                                                                                                                                                    ##                                                ",
    "                                                                                                                                                                    ##                                                ",
    "                                                                                                                                                                    ##                                                ",
    "                                                                                                                  o   o   o                                         ##                                                ",
    "                                                                                                                                                                    ##                                                ",
    "                                                                                                                                                                    ##                                                ",
    "  P  N               C                        N C                       C                N                N C     ##  ##  #   C                          N          ##                                                ",
    "###############################################################################################################             ####################################################      ################################",
    "###############################################################################################################             ####################################################      ################################"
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
      { spreker: 'Buurman', portret: 'portret_nd_tuindorp', tekst: 'Maar kijk uit voor de gifspuiten in de moestuinen. Ze pompen zich op en spuiten een boog gif. Ga niet in die plas staan, dan krijg je groene voeten.' },
      { spreker: 'Buurman', portret: 'portret_nd_tuindorp', tekst: 'En hoor je een motor brullen? Dat is de Grondgrijper, een reuzenbulldozer. Die kun je niet verslaan. Rennen, jongen. Rennen!' },
    ],
    [ // 2 buurvrouw op het Zonneplein
      { spreker: 'Buurvrouw', portret: 'portret_nd_plein', tekst: 'Dit is het Zonneplein. Onder die poort door kom je in het hart van het dorp.' },
      { spreker: 'Buurvrouw', portret: 'portret_nd_plein', tekst: 'De winkeltjes hier zijn van mensen uit de buurt. Dat houden we zo.' },
    ],
    [ // 3 vrijwilliger bij het Zonnehuis
      { spreker: 'Vrijwilliger', portret: 'portret_nd_zonnehuis', tekst: 'Dit is het Zonnehuis, het buurthuis van het tuindorp. Toneel, koor, soep op woensdag.' },
      { spreker: 'Vrijwilliger', portret: 'portret_nd_zonnehuis', tekst: 'Van de groente van NoordOogst koken we hier samen. Iedereen schuift aan.' },
    ],
    [ // 4 bewoonster bij het badhuis
      { spreker: 'Bewoonster', portret: 'portret_nd_badhuis', tekst: 'Vroeger ging het hele dorp hier in bad. Nu wonen en werken er mensen.' },
      { spreker: 'Bewoonster', portret: 'portret_nd_badhuis', tekst: 'Over de sloot? Spring over de stapstenen. Daarachter ligt NoordOogst.' },
    ],
    [ // 5 boerin van NoordOogst
      { spreker: 'Boerin', portret: 'portret_nd_oogst', tekst: 'Dit is NoordOogst: een boomgaard, bijen en groente, van en voor de buurt. Iedereen mag meehelpen en meeoogsten.' },
      { spreker: 'Boerin', portret: 'portret_nd_oogst', tekst: 'Maar De Grote Grijpers willen ons veld hebben. Ze staan op Het Groene Veld, verderop.' },
    ],
  ],
};
