// Noord, laatste deel: Het Groene Veld (Q 2-12: van een afstand binnenkomen, naar het fotoverslag).
// Gemaakt met project-map art/noord/stijlgids/level5.py (pas dat script aan en draai het opnieuw).
//   0-22     NoordOogst: boomgaard, bijenkasten, de schuur met grasdak, de uitkijktoren.
//   24-82    Elzenhagen-Noord: houten en bakstenen huizen, een grachtje met een wit bruggetje, een grachtje om over te springen.
//   84-102   De poort van Het Groene Veld: blauwgroene hekken, WELKOM, de roestige vogel.
//   103-138  Het Groene Veld: de raket, Eetcafe ADM Noord met terras, de boomstronk op de paal, graffitiblokken.
//   139-164  De arena (één scherm): de wei tussen de silo’s, stapels groentekisten. De Grote Graaiers.
//            Zie src/objects/baas/GroteGrijper.js. Na de baas: de Voedselpionier geeft je de Rankenhaak.
//
// Tekens: # grond, P start, N bewoner om mee te praten, C checkpoint, o munt.
import { NOORD1_DINGEN } from './noord1_dingen.js';
import { NOORD3_DINGEN } from './noord3_dingen.js';
import { NOORD4_DINGEN } from './noord4_dingen.js';
import { NOORD5_DINGEN } from './noord5_dingen.js';

export const noord5 = {
  naam: 'Noord 4: Het Groene Veld',
  art: 'noord5', // plaatjes in assets/noord5/ (erft noord4 -> noord3 -> ...)
  vaardigheden: { zwaard: true, schildstoot: true, bliksem: true },
  volgende: 'ij',  // met de rankenhaak over het IJ terug naar Centraal (Q 30-11), daarna de eindwereld
  klaarTekst: 'De Grote Graaiers verslagen! De oogst is weer van de buurt.',
  baas: 'grotegrijper',
  // De arena (in tegels): van x tot x, vloer = rij van de grond, start = hier begint het gevecht.
  arena: { van: 139, tot: 164, vloer: 34, start: 143 },
  randjes: true,
  eigenDingen: { ...NOORD1_DINGEN, ...NOORD3_DINGEN, ...NOORD4_DINGEN, ...NOORD5_DINGEN },
  kamers: [{ naam: 'buiten', vanX: 0, totX: 164 }],
  tegelsoorten: [
    { soort: 'park', totX: 23, vanY: 34 },     // NoordOogst: gras en klei
    { soort: 'park', vanX: 83, vanY: 34 },     // Het Groene Veld
  ],                                           // Elzenhagen-Noord: klinkers
  dingen: [
    { soort: 'noordoogst', x: 12 },
    { soort: 'boom', x: 26.2, decor: true },
    { soort: 'elzenhagen', x: 37 },
    { soort: 'brug', x: 51 },
    { soort: 'elzenhagen_2', x: 66 },
    { soort: 'boom', x: 84, decor: true },
    { soort: 'poort', x: 94, decor: true },
    { soort: 'vogel', x: 99.5 },
    { soort: 'raket', x: 103.5 },
    { soort: 'muur_a', x: 108 },
    { soort: 'eetcafe', x: 122 },
    { soort: 'stronk', x: 135.5 },
    { soort: 'boom', x: 46.3, decor: true },
    { soort: 'boom', x: 56.6, decor: true },
    { soort: 'boom', x: 76.4, decor: true },
    { soort: 'kisten_trap', x: 144 },
    { soort: 'kisten_pallet', x: 155 },
    { soort: 'kisten_9', x: 160 },
  ],
  ladders: [],
  vijanden: [
    // Q 3-12: vóór De Grote Graaiers zijn de enige vijanden de Landvergiftigers (in het spel zo genoemd, intern
    // 'Gifspuit') en de Paniekzaaiers. Vanaf het begin (na de vijandloze boomgaard), ook op de daken.
    { naam: 'Gifspuit', x: 26, vloer: 34 },
    { naam: 'Paniekzaaier', x: 34.5, vloer: 29.13 },                    // dak Elzenhagen
    { naam: 'Gifspuit', x: 41, vloer: 34 },
    { naam: 'Gifspuit', x: 45.5, vloer: 29.56 },                        // dakkapel
    { naam: 'Paniekzaaier', x: 57, vloer: 34 },
    { naam: 'Gifspuit', x: 68.5, vloer: 29.69 }, { naam: 'Paniekzaaier', x: 74.5, vloer: 29.69 },   // lange daklijst
    { naam: 'Gifspuit', x: 84.5, vloer: 34 },
    { naam: 'Paniekzaaier', x: 96, vloer: 34 },
    { naam: 'Gifspuit', x: 106, vloer: 34 }, { naam: 'Gifspuit', x: 113, vloer: 34 },
    { naam: 'Paniekzaaier', x: 117.5, vloer: 27.25 },                    // dak van de hal
    { naam: 'Gifspuit', x: 122, vloer: 34 }, { naam: 'Gifspuit', x: 125.5, vloer: 29.56 },
    { naam: 'Paniekzaaier', x: 129, vloer: 34 },
    { naam: 'Gifspuit', x: 133.5, vloer: 34 },
    // Q 3-12: de reuzenpompoen in de arena is weg (pompoenen uit het spel); de kistenstapels brengen je naar de kabel.
    { naam: 'Noorderling', x: 33, vloer: 34 }, { naam: 'Noorderling', x: 64, vloer: 34 },
    { naam: 'Noorderling', x: 115, vloer: 34 }, { naam: 'Noorderling', x: 119, vloer: 34 },
  ],
  vanzelfPraten: [1, 4],   // Q 3-12: Menno waarschuwt je zelf voor de landvergiftigers en paniekzaaiers
  uitroep: [1, 4],
  praters: ['nd_menno', 'nd_elz', 'nd_poort', 'nd_oogst'],   // Q 2-12: de voedselpionier staat bij NoordOogst, de boerin waarschuwt bij de wei
  knuffelZinnen: {
    Noorderling: ['Zet hem op!', 'Haal onze oogst terug!', 'Samen!', 'Proost, straks op het terras!', 'Welkom op het veld!'],
  },
  kaart: [
    "                                                                                                                                                                     ",
    "                                                                                                                                                                     ",
    "                                                                                                                                                                     ",
    "                                                                                                                                                                     ",
    "                                                                                                                                                                     ",
    "                                                                                                                                                                     ",
    "                                                                                                                                                                     ",
    "                                                                                                                                                                     ",
    "                                                                                                                                                                     ",
    "                                                                                                                                                                     ",
    "                                                                                                                                                                     ",
    "                                                                                                                                                                     ",
    "                                                                                                                                                                     ",
    "                                                                                                                                                                     ",
    "                                                                                                                                                                     ",
    "                                                                                                                                                                     ",
    "                                                                                                                                                                     ",
    "                                                                                                                                                                     ",
    "                                                                                                                                                                     ",
    "                                                                                                                                                                     ",
    "                                                                                                                                                                     ",
    "                                                                                                                                                                     ",
    "                                                                                                                                                                     ",
    "                                                                                                                                                                     ",
    "                                                                                                                  o   o   o   o                                      ",
    "                                                                                                                                                                     ",
    "                                                                                                                                                                     ",
    "                                o  o  o                               o                                                                                              ",
    "                                                                  o o    o                                                                                           ",
    "                                                                                                                                                                     ",
    "                                                            o                  o o                                                                                   ",
    "                                                                                                                                                                     ",
    "                                                                                                                                                                     ",
    "  P   N                  C    N                                                         C            N           C                    C N                            ",
    "#################################################     #########################   ###################################################################################",
    "#################################################     #########################   ###################################################################################"
  ],
  bordjes: [
    { x: 28, y: 31, tekst: 'Elzenhagen-Noord' },
    { x: 88, y: 31, tekst: 'Het Groene Veld' },
  ],
  gesprekken: [
    [ // 1 NoordOogst
      { spreker: 'Voedselpionier', portret: 'portret_nd_menno', tekst: 'Je bent er bijna! Dit is NoordOogst: groente van en voor de buurt.' },
      { spreker: 'Voedselpionier', portret: 'portret_nd_menno', tekst: 'Pas op voor de landvergiftigers en de paniekzaaiers. De een maakt onze grond kapot, de ander roept dat alles op raakt.' },
      { spreker: 'Voedselpionier', portret: 'portret_nd_menno', tekst: 'Daarachter, op Het Groene Veld, zitten de Grote Graaiers.' },
    ],
    [ // 2 Elzenhagen-Noord
      { spreker: 'Buurtvrouw', portret: 'portret_nd_elz', tekst: 'Fijn dat je er bent. Hier in Elzenhagen telen we veel zelf.' },
      { spreker: 'Buurtvrouw', portret: 'portret_nd_elz', tekst: 'Grond, water en voedsel zijn gemeengoed. Die horen niet bij één baas, die beheren we samen.' },
      { spreker: 'Buurtvrouw', portret: 'portret_nd_elz', tekst: 'Wij halen onze groente gewoon bij NoordOogst. En op vrijdag eten we samen op Het Groene Veld.' },
    ],
    [ // 3 bij de poort
      { spreker: 'Veldbewoner', portret: 'portret_nd_poort', tekst: 'Welkom op Het Groene Veld! Vroeger zuiverden ze hier water. Nu wonen en werken we er samen.' },
      { spreker: 'Veldbewoner', portret: 'portret_nd_poort', tekst: 'Het wagendorp, de koepel, het eetcafe, de kunst. Alles zelf gebouwd. Dat willen De Grote Graaiers inpikken.' },
    ],
    [ // 4 voor de wei (spreekt je zelf aan: de waarschuwing voor de baas)
      { spreker: 'Boerin', portret: 'portret_nd_oogst', tekst: 'Daar ben je! Kijk, boven de wei tussen de silo’s. De Grote Graaiers. Ze graaien alles weg wat wij samen telen.' },
      { spreker: 'Boerin', portret: 'portret_nd_oogst', tekst: 'Onze kolen, onze pompoenen. Ze verkopen ze straks terug in de supermarkt, voor het dubbele. In plastic.' },
      { spreker: 'Boerin', portret: 'portret_nd_oogst', tekst: 'We hebben kisten opgestapeld op de wei. Wij staan achter je!' },
    ],
  ],
};
