// Noord, deel 3: de NDSM-werf (Q 30-11: voedselwereld). Oude scheepswerf, nu kunstenaars, makers en eten.
// Gemaakt met project-map art/noord/stijlgids/level3.py (pas dat script aan en draai het opnieuw).
//   0-21     De pontsteiger van de NDSM-werf (veer 906 vanaf Centraal).
//   22-43    Pllek: restaurant van oude zeecontainers, stadsstrand. Over de containers.
//   44-74    De oude hellingbaan, vol water: over de meerpalen, dan het trappenhuis van de Kraanspoor op en over de
//            loopbrug (de Kraanspoor staat op zijn oude kraanbaan boven het water).
//   75-93    Kraan Faralda: de ladder in de toren op, over de arm naar rechts.
//   94-103   Het water voor de loods: vanaf de punt van de arm spring je naar de hoge kop van de loods.
//   100-127  De scheepsbouwloods: graffiti, het dak.
//   128-153  De IJ-hallen: vlooienmarkt.
//   154-160  Water: over een meerpaal.
//   161-199  Graffitimuren aan de hellingbaan, naar Tuindorp Oostzaan. Rechts eruit.
//
// Tekens: # grond, P start, N bewoner om mee te praten, C checkpoint, o munt.
import { NOORD1_DINGEN } from './noord1_dingen.js';
import { NOORD3_DINGEN } from './noord3_dingen.js';

export const noord3 = {
  naam: 'Noord 3: de NDSM-werf',
  art: 'noord3', // plaatjes in assets/noord3/ (erft noord2 -> noord1 -> zuidoost1 -> ...)
  vaardigheden: { zwaard: true, schildstoot: true, bliksem: true },
  uitgangOpen: true,
  volgende: 'noord4',
  klaarTekst: 'Op naar Tuindorp Oostzaan!',
  randjes: true,
  eigenDingen: { ...NOORD1_DINGEN, ...NOORD3_DINGEN },
  kamers: [{ naam: 'buiten', vanX: 0, totX: 199 }],
  tegelsoorten: [
    { soort: 'school', vanY: 33, totY: 33 },   // meerpalen in het water (steen)
  ],
  dingen: [
    { soort: 'ndsm_steiger', x: 11 },
    { soort: 'pllek', x: 33 },
    { soort: 'kraanspoor', x: 63 },
    { soort: 'faralda_b', x: 87 },
    { soort: 'loods', x: 112 },
    { soort: 'zuil', poster: 'langetafel', x: 125 },
    { soort: 'ijhallen', x: 141 },
    { soort: 'muur_a', x: 168 },
    { soort: 'muur_b', x: 175 },
    { soort: 'muur_c', x: 182 },
    { soort: 'bonenrank_a', x: 189 },
    { soort: 'zuil', poster: 'werfoogst', x: 193.5 },
    { soort: 'boom', x: 198 },
  ],
  ladders: [],
  vijanden: [
    // Gekozen vijanden (Q 1-12), deel 3 = de werf: snoepmechs als zware machines bij de loods en de graffitimuren,
    // een horde eindeloze opschalers in de IJ-hallen (struikelen over elkaar), containers bij Pllek.
    // Q 1-12 (eigen verdeling): deel 3 = de horde opschalers, dieren, pompoenen om op te stuiteren en bonusfolders.
    { naam: 'Opschaler', x: 36, vloer: 34 }, { naam: 'Opschaler', x: 39, vloer: 34 }, { naam: 'Opschaler', x: 41, vloer: 34 },
    { naam: 'Opschaler', x: 107, vloer: 34 }, { naam: 'Opschaler', x: 111, vloer: 34 }, { naam: 'Opschaler', x: 116, vloer: 34 },
    // Pompoenen: een drijvende pompoen in de hellingbaan (de hoge route naar het dak van de Kraanspoor), een op de
    // meerpaal in de insteekhaven, een voor de loods (naar de luifel) en een boven op de middelste graffitimuur.
    { naam: 'Pompoen', x: 54, vloer: 34.5 }, { naam: 'Pompoen', x: 104, vloer: 34 }, { naam: 'Pompoen', x: 157, vloer: 33 },
    { naam: 'Pompoen', x: 176, vloer: 29.4 },
    // Bonusfolders fladderen op je af, juist waar je springt (water, de arm van de kraan, de daken).
    { naam: 'Bonusfolder', x: 66, vloer: 34 }, { naam: 'Bonusfolder', x: 98, vloer: 30 }, { naam: 'Bonusfolder', x: 124, vloer: 30 },
    { naam: 'Bonusfolder', x: 152, vloer: 34 }, { naam: 'Bonusfolder', x: 186, vloer: 30 },
    // Dieren: meeuwen boven de werf, snoeken in de hellingbaan en voor de loods.
    { naam: 'Meeuw', x: 24, vloer: 34 }, { naam: 'Meeuw', x: 82, vloer: 34 }, { naam: 'Meeuw', x: 165, vloer: 34 },
    { naam: 'Snoek', x: 60, vloer: 34 }, { naam: 'Snoek', x: 98, vloer: 34 },
    // De IJ-hallen (design-pass 1-12): de horde opschalers zit op drie hoogtes (straat, luifels, dak). Een rijdende
    // container dendert er dwars doorheen: spring erop en rij over ze heen.
    { naam: 'Container', x: 127, vloer: 34 },
    { naam: 'Opschaler', x: 133, vloer: 34 }, { naam: 'Opschaler', x: 137, vloer: 34 }, { naam: 'Opschaler', x: 141, vloer: 34 },
    { naam: 'Opschaler', x: 146, vloer: 30 }, { naam: 'Opschaler', x: 138, vloer: 26 }, { naam: 'Opschaler', x: 147, vloer: 26 },
    // De graffitimuren: een trap van drie muren met een snoepmech bovenop de hoogste. Klim terwijl hij afkoelt.
    { naam: 'Opschaler', x: 182, vloer: 27 }, { naam: 'Opschaler', x: 185, vloer: 27 }, { naam: 'Opschaler', x: 172, vloer: 34 }, { naam: 'Opschaler', x: 179, vloer: 34 },
    // Noorderlingen (vriendelijk, een knuffel mag)
    { naam: 'Noorderling', x: 5, vloer: 34 }, { naam: 'Noorderling', x: 26, vloer: 34 }, { naam: 'Noorderling', x: 38, vloer: 34 },
    { naam: 'Noorderling', x: 108, vloer: 34 }, { naam: 'Noorderling', x: 140, vloer: 34 }, { naam: 'Noorderling', x: 186, vloer: 34 },
  ],
  vanzelfPraten: [],
  uitroep: [],
  praters: ['nd_veer', 'nd_pllek', 'nd_kraan', 'nd_graffiti', 'nd_vlooien'],
  knuffelZinnen: {
    Noorderling: ['Welkom op de werf!', 'Kom je kijken?', 'Mooi hè, al die kunst?', 'Wat een held!', 'Tot zo!'],
  },
  kaart: [
    "                                                                                                                                                                                                        ",
    "                                                                                                                                                                                                        ",
    "                                                                                                                                                                                                        ",
    "                                                                                                                                                                                                        ",
    "                                                                                                                                                                                                        ",
    "                                                                                                                                                                                                        ",
    "                                                                                                                                                                                                        ",
    "                                                                                                                                                                                                        ",
    "                                                                                                                                                                                                        ",
    "                                                                                                                                                                                                        ",
    "                                                                                                                                                                                                        ",
    "                                                                                                                                                                                                        ",
    "                                                                                                                                                                                                        ",
    "                                                                                                                                                                                                        ",
    "                                                                                                                                                                                                        ",
    "                                                                                                                                                                                                        ",
    "                                                                                                                                                                                                        ",
    "                                                                                                                                                                                          o o o o o o o ",
    "                                                                                               o  o  o                                                                                                  ",
    "                                                                                                                                                                                                        ",
    "                                                                                                                                                                                                        ",
    "                                                                                                                                                                                                        ",
    "                                                       o  o  o  o  o  o                                                                                                     o     o     o               ",
    "                                                                                                                                                                                                        ",
    "                                                                                                                                    o   o   o   o   o                                                   ",
    "                                                                                                                                                                                                        ",
    "                                                                                                        o   o   o   o   o                                                                               ",
    "                                                         o   o   o   o   o                                                                                                                              ",
    "                                                                                                                                                                                                        ",
    "                                                                                                                                                            o o                                         ",
    "                                                                                                                                                                                                        ",
    "                                             o   o  o                                                                                                                                                   ",
    "                                                                                                                                                                                                        ",
    "  P      N          C         N                ## #                         CN                       C  N                       C        N                   #      C                                   ",
    "############################################                               ###################          ##################################################       #######################################",
    "############################################                               ###################          ##################################################       #######################################"
  ],
  bordjes: [
    { x: 1, y: 29, tekst: 'NDSM-werf' },
    { x: 22, y: 29, tekst: 'Pllek' },
    { x: 54, y: 29, tekst: 'Kraanspoor' },
    { x: 76, y: 29, tekst: 'kraan Faralda' },
    { x: 101, y: 29, tekst: 'NDSM-loods' },
    { x: 129, y: 29, tekst: 'IJ-hallen' },
    { x: 196, y: 29, tekst: 'naar Tuindorp  >>' },
  ],
  gesprekken: [
    [ // 1 werfbewoonster bij de pont
      { spreker: 'Werfbewoner', portret: 'portret_nd_veer', tekst: 'Welkom op de NDSM-werf! Hier bouwden ze vroeger schepen. Nu werken hier kunstenaars, makers en koks.' },
      { spreker: 'Werfbewoner', portret: 'portret_nd_veer', tekst: 'De werkplaatsen in de loods hebben we zelf opgeknapt. Samen, als vereniging.' },
      { spreker: 'Werfbewoner', portret: 'portret_nd_veer', tekst: 'Zie je die wankele mannetjes in pak? Eindeloze opschalers. Alles moet groter, sneller, meer. Ze struikelen over hun eigen groeicijfers.' },
      { spreker: 'Werfbewoner', portret: 'portret_nd_veer', tekst: 'Eén tikje en ze liggen. Ze komen wel in groepjes, want alleen durven ze niks. En pas op voor de bonusfolders, die waaien je zo in je gezicht.' },
    ],
    [ // 2 kok bij Pllek
      { spreker: 'Kok', portret: 'portret_nd_pllek', tekst: 'Over de hellingbaan? Spring over de oude meerpalen. Daar lagen vroeger de schepen aan vast.' },
      { spreker: 'Kok', portret: 'portret_nd_pllek', tekst: 'Wij koken hier met groente die de supermarkt niet wil hebben. Krom is ook lekker!' },
    ],
    [ // 3 kraanmachinist
      { spreker: 'Kraanmachinist', portret: 'portret_nd_kraan', tekst: 'Dit is kraan Faralda. Vroeger tilde hij scheepsdelen, nu zit er een hotel in.' },
      { spreker: 'Kraanmachinist', portret: 'portret_nd_kraan', tekst: 'Wil je over het water? Klim de ladder in de toren op en loop over de arm. Vanaf de punt spring je zo op de loods.' },
    ],
    [ // 4 graffitikunstenaar bij de loods
      { spreker: 'Graffitikunstenaar', portret: 'portret_nd_graffiti', tekst: 'Mooi hè? Deze muren zijn van iedereen. Ik schilder een lange tafel waar de hele buurt aan eet.' },
      { spreker: 'Graffitikunstenaar', portret: 'portret_nd_graffiti', tekst: 'Klim maar over het dak van de loods. Daarboven zie je de hele werf.' },
    ],
    [ // 5 marktkoopman op de vlooienmarkt
      { spreker: 'Marktkoopman', portret: 'portret_nd_vlooien', tekst: 'Tweedehands is de beste hands! Alles hier krijgt een tweede leven.' },
      { spreker: 'Marktkoopman', portret: 'portret_nd_vlooien', tekst: 'Verderop ligt Tuindorp Oostzaan. Daar telen ze hun eigen groente.' },
    ],
  ],
};
