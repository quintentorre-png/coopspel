// Noord, deel 3: de NDSM-werf (Q 30-11: voedselwereld). Oude scheepswerf, nu kunstenaars, makers en eten.
// Gemaakt met project-map art/noord/stijlgids/level3.py (pas dat script aan en draai het opnieuw).
//   0-21     De pontsteiger van de NDSM-werf (veer 906 vanaf Centraal).
//   22-43    Pllek: restaurant van oude zeecontainers, stadsstrand. Over de containers.
//   44-52    De oude hellingbaan: een brug van noppenfolie (knapt onder je weg; schildstoot!).
//   53-75    De Kraanspoor: glazen kantoor op een oude kraanbaan. Trappenhuis op, over de baan, het dak op.
//   76-93    Kraan Faralda: een prijsballon brengt je naar de arm. Daar zit een slechtvalk.
//   94-99    Insteekhaven: noppenfolie en een prijsballon.
//   100-127  De scheepsbouwloods: graffiti, het dak, nog een slechtvalk.
//   128-153  De IJ-hallen: vlooienmarkt met rommelkisten (het deksel is een springplank naar het dak).
//   154-160  Water: prijsballon.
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
  tegelsoorten: [],
  dingen: [
    { soort: 'ndsm_steiger', x: 11 },
    { soort: 'pllek', x: 33 },
    { soort: 'kraanspoor', x: 63 },
    { soort: 'faralda', x: 87 },
    { soort: 'loods', x: 112 },
    { soort: 'zuil', poster: 'langetafel', x: 125 },
    { soort: 'ijhallen', x: 141 },
    { soort: 'muur_a', x: 168 },
    { soort: 'muur_b', x: 175 },
    { soort: 'muur_c', x: 182 },
    { soort: 'zuil', poster: 'werfoogst', x: 190 },
    { soort: 'boom', x: 195 },
  ],
  ladders: [],
  vijanden: [
    // Noppenfolie over de hellingbaan en de insteekhaven.
    { naam: 'Noppenfolie', x: 45, vloer: 34 }, { naam: 'Noppenfolie', x: 47, vloer: 34 }, { naam: 'Noppenfolie', x: 49, vloer: 34 },
    { naam: 'Noppenfolie', x: 51, vloer: 34 },
    { naam: 'Noppenfolie', x: 95, vloer: 34 }, { naam: 'Noppenfolie', x: 97, vloer: 34 }, { naam: 'Noppenfolie', x: 99, vloer: 34 },
    // Prijsballonnen: liften die bovenin knappen (bliksem = eerder knappen, munten).
    { naam: 'Prijsballon', x: 79, vloer: 34, hoogte: 24, lift: 236 },
    { naam: 'Prijsballon', x: 157, vloer: 34, hoogte: 30, lift: 110 },
    // Slechtvalken: op de arm van de kraan, op de loods en op de IJ-hallen.
    { naam: 'Slechtvalk', x: 84, vloer: 34, hoogte: 268 },
    { naam: 'Slechtvalk', x: 118, vloer: 34, hoogte: 136 },
    { naam: 'Slechtvalk', x: 147, vloer: 34, hoogte: 150 },
    // Rommelkisten op de vlooienmarkt.
    { naam: 'Rommelkist', x: 134, vloer: 34 }, { naam: 'Rommelkist', x: 148, vloer: 34 },
    { naam: 'Deelscooter', x: 64, vloer: 34 }, { naam: 'Deelscooter', x: 175, vloer: 34 },
    // Noorderlingen (vriendelijk, een knuffel mag)
    { naam: 'Noorderling', x: 5, vloer: 34 }, { naam: 'Noorderling', x: 26, vloer: 34 }, { naam: 'Noorderling', x: 38, vloer: 34 },
    { naam: 'Noorderling', x: 108, vloer: 34 }, { naam: 'Noorderling', x: 140, vloer: 34 }, { naam: 'Noorderling', x: 186, vloer: 34 },
  ],
  vanzelfPraten: [],
  uitroep: [2, 3, 5],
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
    "                                                                                  o o o                                                                                                                 ",
    "                                                                                                                                                                                                        ",
    "                                                                                                                                                                                                        ",
    "                                                                                                                                                                                                        ",
    "                                                                                                                                                                                                        ",
    "                                                                                                                                                                                                        ",
    "                                                                                                                                                                                                        ",
    "                                                       o  o  o  o  o  o                                                                                                     o     o     o               ",
    "                                                                                                                                                                                                        ",
    "                                                                                                                                    o   o   o   o   o                                                   ",
    "                                                                                                                                                                                                        ",
    "                                                                                                        o   o   o   o   o                                                                               ",
    "                                                                                                                                                                                                        ",
    "                                                                                                                                                                                                        ",
    "                                                                                                                                                            o o                                         ",
    "                                                                                                                                                                                                        ",
    "                                             o o o o                                                                                                                                                    ",
    "                                                                                                                                                                                                        ",
    "  P      N          C         N                                             CN                       C  N                       C        N                          C                                   ",
    "############################################         #########################################      ######################################################       #######################################",
    "############################################         #########################################      ######################################################       #######################################"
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
      { spreker: 'Werfbewoonster', portret: 'portret_nd_veer', tekst: 'Welkom op de NDSM-werf! Hier bouwden ze vroeger schepen. Nu werken hier kunstenaars, makers en koks.' },
      { spreker: 'Werfbewoonster', portret: 'portret_nd_veer', tekst: 'De werkplaatsen in de loods hebben we zelf opgeknapt. Samen, als vereniging.' },
    ],
    [ // 2 kok bij Pllek (uitroep: noppenfolie)
      { spreker: 'Kok', portret: 'portret_nd_pllek', tekst: 'Pas op bij de hellingbaan! Iemand heeft er een brug van noppenfolie overheen gelegd.' },
      { spreker: 'Kok', portret: 'portret_nd_pllek', tekst: 'Blijf niet stilstaan, dan knapt het onder je weg. Met je schildstoot ben je er zo overheen.' },
      { spreker: 'Kok', portret: 'portret_nd_pllek', tekst: 'Wij koken hier met groente die de supermarkt niet wil hebben. Krom is ook lekker!' },
    ],
    [ // 3 kraanmachinist (uitroep: prijsballonnen en de slechtvalk)
      { spreker: 'Kraanmachinist', portret: 'portret_nd_kraan', tekst: 'Zie je die rode ballonnen? Prijsballonnen. Ga erop staan en ze stijgen, net als de prijzen.' },
      { spreker: 'Kraanmachinist', portret: 'portret_nd_kraan', tekst: 'Bovenin knappen ze. Spring op tijd naar de arm van de kraan! Met je bliksem knallen ze eerder, dan regent het munten.' },
      { spreker: 'Kraanmachinist', portret: 'portret_nd_kraan', tekst: 'En boven op de kraan woont een slechtvalk. Duikt hij mis, dan zit hij even versuft.' },
    ],
    [ // 4 graffitikunstenaar bij de loods
      { spreker: 'Graffitikunstenaar', portret: 'portret_nd_graffiti', tekst: 'Mooi hè? Deze muren zijn van iedereen. Ik schilder een lange tafel waar de hele buurt aan eet.' },
      { spreker: 'Graffitikunstenaar', portret: 'portret_nd_graffiti', tekst: 'Klim maar over het dak van de loods. Daarboven zie je de hele werf.' },
    ],
    [ // 5 marktkoopman op de vlooienmarkt (uitroep: rommelkisten)
      { spreker: 'Marktkoopman', portret: 'portret_nd_vlooien', tekst: 'Tweedehands is de beste hands! Maar let op die oude kisten. Ze lopen weg en bijten.' },
      { spreker: 'Marktkoopman', portret: 'portret_nd_vlooien', tekst: 'Spring op het deksel. Dat werkt als een springplank, zo kom je op het dak van de hallen.' },
    ],
  ],
};
