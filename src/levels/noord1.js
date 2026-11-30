// Noord, deel 1: het IJ, de pont en het EYE. Zo kom je in Noord (Q 30-11: voedselwereld, laatste wereld).
// Gemaakt met project-map art/noord/stijlgids/level1.py (pas dat script aan en draai het opnieuw).
//   0-25     De steiger achter Centraal: de pontwachter, Noorderlingen op weg naar de pont.
//   26-91    Het IJ. De pont vaart heen en weer: stap op het dek en vaar mee. Het laatste stuk over de futen.
//   92-124   Buiksloterweg-pont en het EYE: over het luifeltje en het schuine witte dak omhoog.
//   125-137  De A'DAM Toren: met de bak van de glazenwassers langs de gevel omhoog, het uitkijkdek op (en de schommel).
//   138-139  Bouwhek van Overhoeks: daar kom je alleen van bovenaf overheen.
//   140-162  Overhoeks: de golvende witte balkons af.
//   163-198  De Tolhuistuin: paviljoen, moestuinbakken van de buurt, deelscooters op het plein.
//   199-271  De Buiksloterweg: houten dijkhuisjes, oude baksteenhuizen, palingen uit de kademuur. Rechts eruit: naar Noorderpark.
//
// Tekens: # grond, P start, N bewoner om mee te praten, C checkpoint, o munt.
import { NOORD1_DINGEN } from './noord1_dingen.js';

export const noord1 = {
  naam: 'Noord 1: het IJ, de pont en het EYE',
  art: 'noord1', // plaatjes in assets/noord1/ (erft zuidoost1 -> oost1 -> nieuwwest)
  // Noord is de laatste wereld: je hebt het zwaard, de schildstoot (Oost) en het bliksemschot (Zuidoost).
  vaardigheden: { zwaard: true, schildstoot: true, bliksem: true },
  uitgangOpen: true,
  volgende: 'noord2',
  klaarTekst: 'Je bent in Noord!',
  randjes: true,
  eigenDingen: NOORD1_DINGEN,
  kamers: [{ naam: 'buiten', vanX: 0, totX: 271 }],
  tegelsoorten: [
    { soort: 'school', vanX: 0, totX: 25, vanY: 34 },          // de kade aan het IJ (natuursteen)
    { soort: 'school', vanX: 92, totX: 99, vanY: 34 },
    { soort: 'platform', vanX: 138, totX: 139, totY: 33 },    // het bouwhek (plaatje staat ervoor)
    { soort: 'markt', vanX: 125, totX: 162, vanY: 34 },             // A'DAM en Overhoeks: grijze klinkers
    { soort: 'park', vanX: 163, totX: 198, vanY: 34 },              // de Tolhuistuin: gras
  ],
  dingen: [
    { soort: 'cs_steiger', x: 12 },
    { soort: 'eye', x: 112 },
    { soort: 'adam', x: 132 },
    { soort: 'overhoeks', x: 151 },
    { soort: 'tolhuis', x: 175 },
    { soort: 'moestuin', x: 189 },
    { soort: 'moestuin_b', x: 193 },
    { soort: 'zuil', poster: 'buurtmaaltijd', x: 199 },
    { soort: 'kademuur', x: 205 },
    { soort: 'dijkhuis_a', x: 214 },
    { soort: 'villa_a', x: 222 },
    { soort: 'dijkhuis_b_b', x: 230 },
    { soort: 'kademuur', x: 238 },
    { soort: 'villa_b_b', x: 247 },
    { soort: 'dijkhuis_a_b', x: 255 },
    { soort: 'zuil', poster: 'noordoogst', x: 262 },
    { soort: 'boom', x: 268 },
  ],
  ladders: [],
  vijanden: [
    // De pont: vaart tussen de steiger achter Centraal en het IJ voor het EYE. Op het dek vaar je mee.
    { naam: 'Pont', x: 35, vloer: 34, afstand: 38 },
    // Futen: het laatste stuk naar de Buiksloterweg. Ze duiken op en weer onder (stapstenen die verdwijnen).
    { naam: 'Fuut', x: 88, vloer: 34, plekken: [-2, 0, 2], fase: 0 },
    { naam: 'Fuut', x: 88, vloer: 34, plekken: [2, -2, 0], fase: 1.2 },
    { naam: 'Fuut', x: 60, vloer: 34, plekken: [-6, 2, 8], fase: 0.5 },
    // De glazenwassersbak aan de A'DAM Toren: gaat op en neer langs de gevel.
    { naam: 'Gondel', x: 131, vloer: 34, lift: 228 },
    // Deelscooters zonder berijder, palingen uit de kademuur.
    { naam: 'Deelscooter', x: 178, vloer: 34 }, { naam: 'Deelscooter', x: 218, vloer: 34 }, { naam: 'Deelscooter', x: 251, vloer: 34 },
    { naam: 'Paling', x: 202, vloer: 34, afstand: 6, fase: 0 }, { naam: 'Paling', x: 235, vloer: 34, afstand: 6, fase: 0.6 },
    // Noorderlingen (vriendelijk, een knuffel mag)
    { naam: 'Noorderling', x: 2, vloer: 34 }, { naam: 'Noorderling', x: 16, vloer: 34 }, { naam: 'Noorderling', x: 98, vloer: 34 },
    { naam: 'Noorderling', x: 117, vloer: 34 }, { naam: 'Noorderling', x: 171, vloer: 34 }, { naam: 'Noorderling', x: 183, vloer: 34 },
    { naam: 'Noorderling', x: 226, vloer: 34 }, { naam: 'Noorderling', x: 259, vloer: 34 },
  ],
  vanzelfPraten: [1],
  uitroep: [2, 4, 6],
  praters: ['nd_menno', 'nd_pont', 'nd_eye', 'nd_scooter', 'nd_tuin', 'nd_visser'],
  knuffelZinnen: {
    Noorderling: ['Goeiemorgen!', 'Ach, lief!', 'Welkom in Noord!', 'Ga je ook naar de markt?', 'Wat een held!'],
  },
  kaart: [
    "                                                                                                                                                                                                                                                                                ",
    "                                                                                                                                                                                                                                                                                ",
    "                                                                                                                                                                                                                                                                                ",
    "                                                                                                                                                                                                                                                                                ",
    "                                                                                                                                                                                                                                                                                ",
    "                                                                                                                                                                                                                                                                                ",
    "                                                                                                                                                                                                                                                                                ",
    "                                                                                                                                                                                                                                                                                ",
    "                                                                                                                                                                                                                                                                                ",
    "                                                                                                                                                                                                                                                                                ",
    "                                                                                                                                                                                                                                                                                ",
    "                                                                                                                                                                                                                                                                                ",
    "                                                                                                                                                                                                                                                                                ",
    "                                                                                                                                                                                                                                                                                ",
    "                                                                                                                                                                                                                                                                                ",
    "                                                                                                                                                                                                                                                                                ",
    "                                                                                                                                 o o o o                                                                                                                                        ",
    "                                                                                                                                                                                                                                                                                ",
    "                                                                                                                                                                                                                                                                                ",
    "                                                                                                                                                                                                                                                                                ",
    "                                                                                                                                                                                                                                                                                ",
    "                                                                                                                                   o                                                                                                                                            ",
    "                                                                                                                                                                                                                                                                                ",
    "                                                                                                                                                                                                                                                                                ",
    "                                                                                                                         o         o                                                                                                                                            ",
    "                                                                                                                      o                   ##    o  o  o  o  o                                                                                                                   ",
    "                                                                                                                   o                      ##                                                                                                                                    ",
    "                                                                                                                o                  o      ##                                                                                                                                    ",
    "                                                                                                             o                            ##                            o  o  o  o  o  o                             o        o       o                o       o                ",
    "                                                                                                          o                               ##                                                                                                                                    ",
    "                                        o     o     o     o     o     o     o                                                      o      ##                                                                                                                                    ",
    "                                                                                      o o o                                               ##                                                                                                                                    ",
    "                                                                                                                                          ##                                                                                                                                    ",
    "    P N    N        C                                                                           C  N                          C           ##                        C  N                    N        N            C                                  C                          ",
    "##########################                                                                  ####################################################################################################################################################################################",
    "##########################                                                                  ####################################################################################################################################################################################"
  ],
  bordjes: [
    { x: 3, y: 29, tekst: 'Steiger achter Centraal' },
    { x: 24, y: 29, tekst: 'pont Buiksloterweg' },
    { x: 95, y: 29, tekst: 'Buiksloterweg' },
    { x: 103, y: 24, tekst: 'EYE Filmmuseum' },
    { x: 126, y: 27, tekst: "A'DAM Toren" },
    { x: 164, y: 29, tekst: 'Tolhuistuin' },
    { x: 201, y: 29, tekst: 'Buiksloterweg' },
    { x: 269, y: 29, tekst: 'naar Noorderpark  >>' },
  ],
  gesprekken: [
    [ // 1 de voedselpionier: geeft de missie van Noord (praat je zelf aan). Likeness van een opdrachtgever (Q 30-11), geen naam in het spel.
      { spreker: 'Voedselpionier', portret: 'portret_nd_menno', tekst: 'Daar ben je! Fijn. Ik wacht al op je. Noord heeft je hulp nodig.' },
      { spreker: 'Voedselpionier', portret: 'portret_nd_menno', tekst: 'Aan de overkant telen buren samen hun eten: in moestuinen, op daken, bij NoordOogst. Ze koken samen en gooien niks weg.' },
      { spreker: 'Voedselpionier', portret: 'portret_nd_menno', tekst: 'Maar De Grote Grijper pakt alles af. Hij grijpt de oogst en verkoopt hem aan de grote ketens. De buurt houdt niks over.' },
      { spreker: 'Voedselpionier', portret: 'portret_nd_menno', tekst: 'Steek over met de pont, ga door Noord naar Het Groene Veld en laat hem alles teruggeven. Je schildstoot en je bliksem heb je nog. Gebruik ze!' },
    ],
    [ // 2 pontwachter (uitroepteken)
      { spreker: 'Pontwachter', portret: 'portret_nd_pont', tekst: 'Goeiemorgen! Jij moet naar Noord? De pont is gratis. Stap maar op het dek.' },
      { spreker: 'Pontwachter', portret: 'portret_nd_pont', tekst: 'Let op de futen in het IJ. Ze duiken onder en komen ergens anders weer boven. Op hun rug kun je even staan, maar niet te lang!' },
      { spreker: 'Pontwachter', portret: 'portret_nd_pont', tekst: 'Aan de overkant begint Noord. Daar telen, koken en delen ze al jaren samen. Groeten aan de buren!' },
    ],
    [ // 3 bezoekster bij het EYE
      { spreker: 'Bezoekster', portret: 'portret_nd_eye', tekst: 'Mooi hè, het EYE? Een filmmuseum, net een witte vogel aan het water.' },
      { spreker: 'Bezoekster', portret: 'portret_nd_eye', tekst: 'Bij de A\'DAM Toren gaan de glazenwassers met een bakje langs de gevel omhoog. Spring erin, dan kom je over het bouwhek.' },
    ],
    [ // 4 buurvrouw op het plein (uitroep: deelscooters)
      { spreker: 'Buurvrouw', portret: 'portret_nd_scooter', tekst: 'Kijk uit! Die deelscooters rijden hier zomaar zelf rond, zonder iemand erop.' },
      { spreker: 'Buurvrouw', portret: 'portret_nd_scooter', tekst: 'Sla er een om. Dan ligt hij stil, en kun je er zelfs op staan.' },
    ],
    [ // 5 tuinier bij de moestuinbakken van de Tolhuistuin
      { spreker: 'Tuinier', portret: 'portret_nd_tuin', tekst: 'Welkom in de Tolhuistuin! Hier kweken buren samen sla, bonen en kruiden.' },
      { spreker: 'Tuinier', portret: 'portret_nd_tuin', tekst: 'Maar de laatste tijd verdwijnt onze oogst. Een enorme grijpmachine pakt alles, voor de grote ketens. Wij zien er niks meer van terug.' },
      { spreker: 'Tuinier', portret: 'portret_nd_tuin', tekst: 'Ze noemen hem De Grote Grijper. Hij zit bij Het Groene Veld, helemaal in het noorden. Bij NoordOogst weten ze meer.' },
    ],
    [ // 6 visser op de Buiksloterweg (uitroep: palingen)
      { spreker: 'Visser', portret: 'portret_nd_visser', tekst: 'Pas op, palingen! Ze glippen uit de gaten in de kademuur en schieten zo over het pad.' },
      { spreker: 'Visser', portret: 'portret_nd_visser', tekst: 'Altijd in hetzelfde ritme. Kijk even goed, en spring op tijd.' },
    ],
  ],
};
