// Noord, deel 5: Het Groene Veld (Q 30-11: voedselwereld). Het laatste level van Noord: de eindbazen De Grote Grijpers.
// Gemaakt met project-map art/noord/stijlgids/level5.py (pas dat script aan en draai het opnieuw).
//   0-43     Het Groene Veld: oogstkramen, de buren waarschuwen je.
//   44-68    De arena (één scherm): stapels groentekisten. De Grote Grijpers hangen aan hun kabels boven het veld.
//            Zie src/objects/baas/GroteGrijper.js. Na de baas: de Voedselpionier geeft je de Rankenhaak.
//
// Tekens: # grond, P start, N bewoner om mee te praten, C checkpoint, o munt.
import { NOORD1_DINGEN } from './noord1_dingen.js';
import { NOORD2_DINGEN } from './noord2_dingen.js';
import { NOORD5_DINGEN } from './noord5_dingen.js';

export const noord5 = {
  naam: 'Noord 5: Het Groene Veld',
  art: 'noord5', // plaatjes in assets/noord5/ (erft noord4 -> noord3 -> noord2 -> noord1 -> ...)
  vaardigheden: { zwaard: true, schildstoot: true, bliksem: true },
  volgende: 'ij',  // met de rankenhaak over het IJ terug naar Centraal (Q 30-11), daarna de eindwereld
  klaarTekst: 'De Grote Grijpers verslagen! De oogst is weer van de buurt.',
  baas: 'grotegrijper',
  // De arena (in tegels): van x tot x (muren van kisten), vloer = rij van de grond, start = hier begint het gevecht.
  arena: { van: 44, tot: 69, vloer: 34, start: 48 },
  randjes: true,
  eigenDingen: { ...NOORD1_DINGEN, ...NOORD2_DINGEN, ...NOORD5_DINGEN },
  kamers: [{ naam: 'buiten', vanX: 0, totX: 69 }],
  tegelsoorten: [
    { soort: 'park', vanY: 34 },   // Het Groene Veld: gras en klei (Q 1-12: geen bakstenen weg door het veld)
  ],
  dingen: [
    { soort: 'boom', x: 4 },
    { soort: 'kraam_a', x: 10 },
    { soort: 'zuil', poster: 'oogstfeest', x: 23 },
    { soort: 'boom_b', x: 28 },
    { soort: 'kraam_c', x: 31 },
    { soort: 'boom', x: 41 },
    { soort: 'kisten_trap', x: 49 },
    { soort: 'kisten_pallet', x: 60 },
    { soort: 'kisten_9', x: 65 },
  ],
  ladders: [],
  vijanden: [
    // Gekozen vijanden (Q 1-12), deel 5 = opwarmer voor de baas: een mini-supermarkt en kiloknallers op het Groene Veld.
    // Design-pass (1-12): de laatste proef voor de baas gebruikt alles van Noord: een kiloknaller op de kraam, een supermarkt
    // die vers eten over de sloot smijt, en de pompoen die je er in één boog overheen stuitert.
    // Q 1-12: deel 5 = examen, van elke kleine vijand één (in een groepje voor de opschalers), dan de baas.
    { naam: 'Kiloknaller', x: 10, vloer: 27 }, { naam: 'Opschaler', x: 20, vloer: 34 }, { naam: 'Opschaler', x: 22, vloer: 34 },
    { naam: 'Opschaler', x: 27, vloer: 34 }, { naam: 'Gifspuit', x: 31, vloer: 27 }, { naam: 'Supermarkt', x: 39.5, vloer: 34 }, { naam: 'Pompoen', x: 33.5, vloer: 34 },
    // In de arena: een reuzenpompoen midden op het veld. Stuiter omhoog naar de kabel (fase 2) of over de slingerende
    // grijper heen, op zijn kop (fase 3).
    { naam: 'Pompoen', x: 55.5, vloer: 34 },
    { naam: 'Noorderling', x: 7, vloer: 34 }, { naam: 'Noorderling', x: 25, vloer: 34 },
  ],
  vanzelfPraten: [1],
  uitroep: [1],
  praters: ['nd_veld'],
  knuffelZinnen: {
    Noorderling: ['Zet hem op!', 'Haal onze oogst terug!', 'Samen!'],
  },
  kaart: [
    "                                                                      ",
    "                                                                      ",
    "                                                                      ",
    "                                                                      ",
    "                                                                      ",
    "                                                                      ",
    "                                                                      ",
    "                                                                      ",
    "                                                                      ",
    "                                                                      ",
    "                                                                      ",
    "                                                                      ",
    "                                                                      ",
    "                                                                      ",
    "                                                                      ",
    "                                                                      ",
    "                                                                      ",
    "                                                                      ",
    "                                                                      ",
    "                                                                      ",
    "                                                                      ",
    "                                                                      ",
    "                                                                      ",
    "                                                                      ",
    "                                                                      ",
    "                           o o     o o                                ",
    "                                                                      ",
    "        o  o   o o                                                    ",
    "                                                                      ",
    "                                                                      ",
    "                                                                      ",
    "                                                                      ",
    "                                                                      ",
    "  P                N                    C                             ",
    "###############   #################    ###############################",
    "###############   #################    ###############################"
  ],
  bordjes: [
    { x: 1, y: 29, tekst: 'Het Groene Veld' },
  ],
  gesprekken: [
    [ // 1 boer op het veld (spreekt je zelf aan: de waarschuwing voor de baas)
      { spreker: 'Boer', portret: 'portret_nd_veld', tekst: 'Daar ben je! Kijk, boven het veld. De Grote Grijpers. Ze grijpen alles wat wij samen telen.' },
      { spreker: 'Boer', portret: 'portret_nd_veld', tekst: 'Onze kolen, onze pompoenen. Ze verkopen ze straks terug in de supermarkt, voor het dubbele. In plastic.' },
      { spreker: 'Boer', portret: 'portret_nd_veld', tekst: 'We hebben kisten opgestapeld op het veld. Klim erop als het moet. Wij staan achter je!' },
    ],
  ],
};
