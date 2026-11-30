// Zuidoost, deel 1: Amsterdamse Poort, station Bijlmer ArenA en de ArenA Boulevard. Net na een Ajaxwedstrijd.
// Ronde 2 (Q 30-11): grotendeels opnieuw gebouwd, naar foto's van de echte plekken.
// Gemaakt met project-map art/zuidoost1/stijlgids/level.py (pas dat script aan en draai het opnieuw).
//   0-84     Amsterdamse Poort / Bijlmerplein: visgraatbaksteen, winkels (AH, roti, Afro Beauty), markt, muziek, veel buren.
//   84-96    De trap op naar het station.
//   96-152   Station Bijlmer ArenA: het spoor ligt hoog, met het houten dak op grijze V-kolommen. De doorgang
//            eronder is dicht (supportersroute), dus je gaat over het perron, tussen de supporters door naar de metro.
//   152-164  De trap af naar de ArenA Boulevard.
//   164-235  ArenA Boulevard: Pathé, de ArenAPoort-kantoren, kraampjes. Een dichte stroom supporters, stuiterende ballen.
//   235-261  Johan Cruijff ArenA: de trap op het podium op, en rechts eruit naar het Kraaiennest.
//
// Tekens: # grond, P start, N bewoner om mee te praten, C checkpoint, o munt.
import { ZUIDOOST_DINGEN } from './zuidoost_dingen.js';

export const zuidoost1 = {
  naam: 'Zuidoost 1: Bijlmer ArenA',
  art: 'zuidoost1', // plaatjes in assets/zuidoost1/ (erft van oost1 -> Nieuw-West: held, munten, geest)
  vaardigheden: { zwaard: true },
  uitgangOpen: true,  // rechts het scherm uit = op naar het Kraaiennest (deel 2)
  volgende: 'zuidoost2',
  klaarTekst: 'Bijlmer ArenA gehaald!',
  randjes: true,
  eigenDingen: ZUIDOOST_DINGEN,
  kamers: [{ naam: 'straat', vanX: 0, totX: 261 }],
  tegelsoorten: [
    { soort: 'markt', vanX: 0, totX: 95, vanY: 34 },                      // Bijlmerplein: rode baksteen in visgraat
    { soort: 'platform', vanX: 96, totX: 151, vanY: 22, totY: 23 },  // het spoordek
    { soort: 'school', vanX: 97, totX: 98, totY: 33 },                 // de hekken onder het station
    { soort: 'school', vanX: 242, totY: 33 },                              // het podium van de ArenA
  ],
  dingen: [
    { soort: 'poort_ah', x: 6 },
    { soort: 'fruit', x: 15 },
    { soort: 'dj', x: 22.5 },
    { soort: 'poort_winkels', x: 31 },
    { soort: 'mural', x: 43 },
    { soort: 'poort_boog', x: 54 },
    { soort: 'fruit_b', x: 63 },
    { soort: 'zuil', poster: 'groenehub', x: 68 },
    { soort: 'zuil', poster: 'cwb', x: 72 },
    { soort: 'poort_ah_b', x: 78.5 },
    { soort: 'trap_op', x: 89.5 },
    { soort: 'stationsdak', x: 123.5, y: 22 },
    { soort: 'metro', x: 130, y: 22 },
    { soort: 'trap_af', x: 157.5 },
    { soort: 'pathe', x: 171 },
    { soort: 'snack', x: 180.5 },
    { soort: 'kantoor_grijs', x: 189 },
    { soort: 'kraam', x: 197.5 },
    { soort: 'vlag', x: 203 },
    { soort: 'ledbord', x: 208 },
    { soort: 'snack_b', x: 214 },
    { soort: 'kantoor_kleur', x: 221.5 },
    { soort: 'vlag', x: 228 },
    { soort: 'podiumtrap', x: 235.5 },
    { soort: 'vlag', x: 250, y: 28 },
    { soort: 'vlag', x: 259, y: 28 },
  ],
  ladders: [],
  vijanden: [
    // Amsterdamse Poort: buren die boodschappen doen (vriendelijk), kauwen op de patat, olievaten van Fossiel & Co.
    { naam: 'Poortganger', x: 10, vloer: 34 }, { naam: 'Poortganger', x: 19, vloer: 34 }, { naam: 'Poortganger', x: 28, vloer: 34 },
    { naam: 'Poortganger', x: 37, vloer: 34 }, { naam: 'Poortganger', x: 48, vloer: 34 }, { naam: 'Poortganger', x: 57, vloer: 34 },
    { naam: 'Poortganger', x: 66, vloer: 34 }, { naam: 'Poortganger', x: 75, vloer: 34 }, { naam: 'Poortganger', x: 33, vloer: 34 },
    { naam: 'Poortganger', x: 52, vloer: 34 },
    { naam: 'Kauw', x: 30, vloer: 34, fase: 0 }, { naam: 'Kauw', x: 32, vloer: 34, fase: 1 }, { naam: 'Kauw', x: 34, vloer: 34, fase: 2 },
    { naam: 'Olievat', x: 60, vloer: 34 }, { naam: 'Olievat', x: 80, vloer: 34 },
    // Op het perron: supporters op weg naar de metro (vóór je langs), een olievat.
    { naam: 'Supporter', x: 118, vloer: 22 }, { naam: 'Supporter', x: 122, vloer: 22 }, { naam: 'Supporter', x: 126, vloer: 22 },
    { naam: 'Supporter', x: 134, vloer: 22 }, { naam: 'Supporter', x: 140, vloer: 22 }, { naam: 'Supporter', x: 146, vloer: 22 },
    { naam: 'Olievat', x: 144, vloer: 22 },
    // ArenA Boulevard: een dichte stroom supporters, stuiterende ballen, kauwen bij de snackwagens, de veegwagen.
    { naam: 'Supporter', x: 172, vloer: 34 }, { naam: 'Supporter', x: 176, vloer: 34 }, { naam: 'Supporter', x: 180, vloer: 34 },
    { naam: 'Supporter', x: 186, vloer: 34 }, { naam: 'Supporter', x: 192, vloer: 34 }, { naam: 'Supporter', x: 198, vloer: 34 },
    { naam: 'Supporter', x: 204, vloer: 34 }, { naam: 'Supporter', x: 210, vloer: 34 }, { naam: 'Supporter', x: 216, vloer: 34 },
    { naam: 'Supporter', x: 222, vloer: 34 }, { naam: 'Supporter', x: 228, vloer: 34 },
    { naam: 'Voetbal', x: 174, vloer: 34 }, { naam: 'Voetbal', x: 188, vloer: 34 }, { naam: 'Voetbal', x: 200, vloer: 34 },
    { naam: 'Voetbal', x: 212, vloer: 34 }, { naam: 'Voetbal', x: 224, vloer: 34 },
    { naam: 'Kauw', x: 179, vloer: 34, fase: 0 }, { naam: 'Kauw', x: 181, vloer: 34, fase: 1 }, { naam: 'Kauw', x: 183, vloer: 34, fase: 2 },
    { naam: 'Kauw', x: 213, vloer: 34, fase: 0 }, { naam: 'Kauw', x: 215, vloer: 34, fase: 1 },
    { naam: 'Olievat', x: 194, vloer: 34 }, { naam: 'Olievat', x: 226, vloer: 34 },
    { naam: 'Veegwagen', x: 205, vloer: 34 },
    // Op het podium van de ArenA
    { naam: 'Supporter', x: 254, vloer: 28 }, { naam: 'Supporter', x: 258, vloer: 28 }, { naam: 'Voetbal', x: 256, vloer: 28 },
  ],
  vanzelfPraten: [1],
  uitroep: [1],
  praters: ['zo_steward', 'zo_bewoonster', 'zo_markt', 'zo_dj', 'zo_sjaal'],
  knuffelZinnen: {
    Supporter: ['Haha, jij bent ook blij!', 'Een knuffel van een held!', 'Wat een dag, hè?'],
    Poortganger: ['Ach, lief van je!', 'Welkom in de Poort!', 'Jij bent hier nieuw, hè?', 'Kom je ook naar de markt?', 'Fijne dag, schat!'],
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
    "                                                                                                                                    o  o  o                                                                                                                           ",
    "                                                                                                                                                                                                                                                                      ",
    "                                                                                                                                                                                                                                                                      ",
    "                                                                                                                                                                                                                                                                      ",
    "                                                                                                                                                                                                                                                                      ",
    "                                                                                                                                                                                                                                                                      ",
    "                                                                                                                                                                                                                                                                      ",
    "                                                                                                                                                                                                                                                                      ",
    "                                                                                                              o  o  o  o                                                                                                                                              ",
    "                                                     o o                                                  N                 C                            o                                                                                                            ",
    "    o o o                                                                                       ########################################################                                  o o o                                                                       ",
    "                                                                                             o  ########################################################   o                                                                                                          ",
    "                            o  o  o                                                              ##                                                                                                                                                                   ",
    "                                                                                           o     ##                                                          o                                                                                                        ",
    "                                                                                                 ##                                                                                                             o o                                           o o o   ",
    "                                                                                         o       ##                                                            o                                                                                        C   N         ",
    "                                       o o o o o                                                 ##                                                                                                                                              o####################",
    "                                                                                       o         ##                                                              o                                                                            o   ####################",
    "                                                                                                 ##                                                                                                                                        o      ####################",
    "                                                                                     o           ##                                                                                                                                     o         ####################",
    "                                                                                                 ##                                                                                                                                               ####################",
    "   P         N          N                   C                                         C          ##                                                                                   C                N                      C                   ####################",
    "######################################################################################################################################################################################################################################################################",
    "######################################################################################################################################################################################################################################################################"
  ],
  bordjes: [
    { x: 2, y: 29, tekst: 'Amsterdamse Poort' },
    { x: 46, y: 29, tekst: 'Bijlmerplein' },
    { x: 84, y: 29, tekst: 'metro / trein  Bijlmer ArenA' },
    { x: 166, y: 29, tekst: 'ArenA Boulevard' },
    { x: 230, y: 29, tekst: 'Johan Cruijff ArenA' },
    { x: 260, y: 24, tekst: 'naar het Kraaiennest  >>' },
  ],
  gesprekken: [
    [ // 1 stewardess op het perron (praat zelf, uitroepteken)
      { spreker: 'Stewardess', portret: 'portret_zo_steward', tekst: 'Hé, jij gaat de verkeerde kant op! Iedereen moet naar de metro, de wedstrijd is net uit. Ajax heeft gewonnen!' },
      { spreker: 'Stewardess', portret: 'portret_zo_steward', tekst: 'Beneden op de boulevard is het één grote mensenmassa. Je ziet bijna niks meer tussen alle supporters door.' },
      { spreker: 'Stewardess', portret: 'portret_zo_steward', tekst: 'En overal stuiteren voetballen. Spring eroverheen, duik eronderdoor of schiet ze weg met je zwaard.' },
    ],
    [ // 2 buurtbewoonster op het podium van de ArenA
      { spreker: 'Buurtbewoonster', portret: 'portret_zo_bewoonster', tekst: 'Je hebt het gehaald! Mooi hè, de ArenA. Maar Zuidoost is veel meer dan het stadion. Hier wonen bijna 90.000 mensen.' },
      { spreker: 'Buurtbewoonster', portret: 'portret_zo_bewoonster', tekst: 'Fossiel & Co probeert onze energiecoöperaties over te nemen. Zonnepanelen op ónze daken, en de winst naar hen.' },
      { spreker: 'Buurtbewoonster', portret: 'portret_zo_bewoonster', tekst: 'Ga via het Kraaiennest naar de flats. Daar weten ze meer. En dan door naar De Groene Hub!' },
    ],
    [ // 3 marktkoopvrouw bij de fruitkraam
      { spreker: 'Marktkoopvrouw', portret: 'portret_zo_markt', tekst: 'Mango, cassave, bakbanaan! Proef maar, schat. Welkom in de Poort!' },
      { spreker: 'Marktkoopvrouw', portret: 'portret_zo_markt', tekst: 'Hier vind je de hele wereld op één plein. Surinaams, Ghanees, Antilliaans, Turks... en iedereen kent elkaar.' },
      { spreker: 'Marktkoopvrouw', portret: 'portret_zo_markt', tekst: 'Let op die olievaten. Die zijn van Fossiel & Co. Ze rollen zomaar op je af.' },
    ],
    [ // 4 DJ bij de muziekhoek
      { spreker: 'DJ', portret: 'portret_zo_dj', tekst: 'Yo! Hoor je dat? Kaseko, afrobeats, een beetje dancehall. Dit is de sound van Zuidoost.' },
      { spreker: 'DJ', portret: 'portret_zo_dj', tekst: 'Mijn speakers draaien straks op stroom van ons eigen dak. Als Fossiel & Co ons tenminste met rust laat.' },
    ],
    [ // 5 sjaalverkoopster op de boulevard
      { spreker: 'Sjaalverkoopster', portret: 'portret_zo_sjaal', tekst: 'Sjaals! Shirts! Alles moet weg, nu iedereen blij is!' },
      { spreker: 'Sjaalverkoopster', portret: 'portret_zo_sjaal', tekst: 'Vroeger stond ik hier alleen. Nu kopen we met een paar kraampjes samen in. Dat scheelt de helft.' },
    ],
  ],
};
