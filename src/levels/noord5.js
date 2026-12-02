// Noord, laatste deel: Het Groene Veld (Q 2-12: van een afstand binnenkomen, naar het fotoverslag).
// Gemaakt met project-map art/noord/stijlgids/level5.py (pas dat script aan en draai het opnieuw).
//   0-22     NoordOogst: boomgaard, bijenkasten, de schuur met grasdak, de uitkijktoren.
//   24-82    Elzenhagen-Noord: houten en bakstenen huizen, een grachtje met een wit bruggetje, een grachtje om over te springen.
//   84-102   De poort van Het Groene Veld: blauwgroene hekken, WELKOM, de roestige vogel.
//   103-153  Het Groene Veld: de raket, Eetcafe ADM Noord met terras, de boomstronk op de paal, graffitiblokken,
//            twee ronde bezinkbakken (nu vijvers).
//   155-180  De arena (één scherm): de wei tussen de silo’s, stapels groentekisten. De Grote Grijpers.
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
  klaarTekst: 'De Grote Grijpers verslagen! De oogst is weer van de buurt.',
  baas: 'grotegrijper',
  // De arena (in tegels): van x tot x, vloer = rij van de grond, start = hier begint het gevecht.
  arena: { van: 155, tot: 180, vloer: 34, start: 159 },
  randjes: true,
  eigenDingen: { ...NOORD1_DINGEN, ...NOORD3_DINGEN, ...NOORD4_DINGEN, ...NOORD5_DINGEN },
  kamers: [{ naam: 'buiten', vanX: 0, totX: 180 }],
  tegelsoorten: [
    { soort: 'park', totX: 23, vanY: 34 },     // NoordOogst: gras en klei
    { soort: 'park', vanX: 83, vanY: 34 },     // Het Groene Veld
  ],                                           // Elzenhagen-Noord: klinkers
  dingen: [
    { soort: 'noordoogst', x: 12 },
    { soort: 'boom', x: 23.5 },
    { soort: 'elzenhagen', x: 37 },
    { soort: 'brug', x: 51 },
    { soort: 'elzenhagen_b', x: 66 },
    { soort: 'boom', x: 84 },
    { soort: 'poort', x: 94, decor: true },
    { soort: 'vogel', x: 99.5 },
    { soort: 'raket', x: 103.5 },
    { soort: 'muur_a', x: 108 },
    { soort: 'eetcafe', x: 122 },
    { soort: 'stronk', x: 135.5 },
    { soort: 'muur_a', x: 144 },
    { soort: 'kisten_trap', x: 160 },
    { soort: 'kisten_pallet', x: 171 },
    { soort: 'kisten_9', x: 176 },
  ],
  ladders: [],
  vijanden: [
    // De wandeling erheen (Q 2-12): gewoon wat vijanden bij elkaar. Kiloknallers en opschalers in de wijk,
    // een supermarkt aan het grachtje, een rijdende container voor de poort.
    { naam: 'Kiloknaller', x: 28, vloer: 34 }, { naam: 'Opschaler', x: 40, vloer: 34 }, { naam: 'Opschaler', x: 43, vloer: 34 },
    { naam: 'Supermarkt', x: 57, vloer: 34 }, { naam: 'Kiloknaller', x: 70, vloer: 34 }, { naam: 'Opschaler', x: 74, vloer: 34 },
    { naam: 'Container', x: 90, vloer: 34 },
    { naam: 'Meeuw', x: 46, vloer: 34 }, { naam: 'Meeuw', x: 76, vloer: 34 },
    // Het veld: de Grijpers hebben hun hulpjes al gestuurd.
    { naam: 'Opschaler', x: 110.5, vloer: 34 }, { naam: 'Opschaler', x: 128, vloer: 34 }, { naam: 'Opschaler', x: 131, vloer: 34 },
    { naam: 'Kiloknaller', x: 145.5, vloer: 34 }, { naam: 'Pompoen', x: 137.5, vloer: 34 },
    // Q 2-12: de levende gifspuiten pas hier, op het veld (niet meer in Noord 3).
    { naam: 'Gifspuit', x: 112.5, vloer: 34 }, { naam: 'Gifspuit', x: 133.5, vloer: 34 }, { naam: 'Gifspuit', x: 152.5, vloer: 34 },
    // In de arena: een reuzenpompoen midden op de wei (stuiter omhoog naar de kabel, of over de slingerende grijper).
    { naam: 'Pompoen', x: 166.5, vloer: 34 },
    { naam: 'Noorderling', x: 33, vloer: 34 }, { naam: 'Noorderling', x: 64, vloer: 34 },
    { naam: 'Noorderling', x: 115, vloer: 34 }, { naam: 'Noorderling', x: 119, vloer: 34 },
  ],
  vanzelfPraten: [4],
  uitroep: [4],
  praters: ['nd_oogst', 'nd_elz', 'nd_poort', 'nd_veld'],
  knuffelZinnen: {
    Noorderling: ['Zet hem op!', 'Haal onze oogst terug!', 'Samen!', 'Proost, straks op het terras!', 'Welkom op het veld!'],
  },
  kaart: [
    "                                                                                                                                                                                     ",
    "                                                                                                                                                                                     ",
    "                                                                                                                                                                                     ",
    "                                                                                                                                                                                     ",
    "                                                                                                                                                                                     ",
    "                                                                                                                                                                                     ",
    "                                                                                                                                                                                     ",
    "                                                                                                                                                                                     ",
    "                                                                                                                                                                                     ",
    "                                                                                                                                                                                     ",
    "                                                                                                                                                                                     ",
    "                                                                                                                                                                                     ",
    "                                                                                                                                                                                     ",
    "                                                                                                                                                                                     ",
    "                                                                                                                                                                                     ",
    "                                                                                                                                                                                     ",
    "                                                                                                                                                                                     ",
    "                                                                                                                                                                                     ",
    "                                                                                                                                                                                     ",
    "                                                                                                                                                                                     ",
    "                                                                                                                                                                                     ",
    "                                                                                                                                                                                     ",
    "                                                                                                                                                                                     ",
    "                                                                                                                                                                                     ",
    "                                                                                                                  o   o   o   o                                                      ",
    "                                                                                                                                                                                     ",
    "                                                                                                                                                                                     ",
    "                                o  o  o                     o  o  o                                                                                                                  ",
    "                                                                                                                                                                                     ",
    "                                                                                                                                                                                     ",
    "                                                                               o o                                                          o       o                                ",
    "                                                                                                                                                                                     ",
    "                                                                                                                                                                                     ",
    "  P   N                  C    N                                                         C        N               C                                    CN                             ",
    "#################################################     #########################   #########################################################   #####   ###############################",
    "#################################################     #########################   #########################################################   #####   ###############################"
  ],
  bordjes: [
    { x: 28, y: 31, tekst: 'Elzenhagen-Noord' },
    { x: 88, y: 31, tekst: 'Het Groene Veld' },
  ],
  gesprekken: [
    [ // 1 NoordOogst
      { spreker: 'Boerin', portret: 'portret_nd_oogst', tekst: 'Je bent er bijna! Dit is NoordOogst: een boomgaard, bijen en groente, van en voor de buurt.' },
      { spreker: 'Boerin', portret: 'portret_nd_oogst', tekst: 'De Grote Grijpers zitten op Het Groene Veld. Loop door de wijk, dan zie je de poort vanzelf.' },
    ],
    [ // 2 Elzenhagen-Noord
      { spreker: 'Buurtvrouw', portret: 'portret_nd_elz', tekst: 'Al die nieuwe huizen hier, en geen buurtwinkel. Dus komen de kiloknallers langs met hun megapakken.' },
      { spreker: 'Buurtvrouw', portret: 'portret_nd_elz', tekst: 'Wij halen onze groente gewoon bij NoordOogst. En op vrijdag eten we samen op Het Groene Veld.' },
    ],
    [ // 3 bij de poort
      { spreker: 'Veldbewoner', portret: 'portret_nd_poort', tekst: 'Welkom op Het Groene Veld! Vroeger zuiverden ze hier water. Nu wonen en werken we er samen.' },
      { spreker: 'Veldbewoner', portret: 'portret_nd_poort', tekst: 'Het wagendorp, de koepel, het eetcafe, de kunst. Alles zelf gebouwd. Dat willen de Grijpers inpikken.' },
    ],
    [ // 4 voor de wei (spreekt je zelf aan: de waarschuwing voor de baas)
      { spreker: 'Boer', portret: 'portret_nd_veld', tekst: 'Daar ben je! Kijk, boven de wei tussen de silo’s. De Grote Grijpers. Ze grijpen alles wat wij samen telen.' },
      { spreker: 'Boer', portret: 'portret_nd_veld', tekst: 'Onze kolen, onze pompoenen. Ze verkopen ze straks terug in de supermarkt, voor het dubbele. In plastic.' },
      { spreker: 'Boer', portret: 'portret_nd_veld', tekst: 'We hebben kisten opgestapeld op de wei. Wij staan achter je!' },
    ],
  ],
};
