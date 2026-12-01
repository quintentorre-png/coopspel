// Eindwereld, deel 3: Amsterdam Zuid (Q 30-11). Het laatste stuk van het spel.
// Gemaakt met project-map art/centraal/stijlgids/level3.py (pas dat script aan en draai het opnieuw).
//   0-34     Het perron van station Zuid (hoog, tussen de A10). Je stapt uit, de metro rijdt verder met de wolven erin.
//   35-47    De trap af naar het plein.
//   48-205   De Zuidas: glazen torens met balkons en dakranden. Zielloze geldgraaiers sissen je toe.
//            Een knuffel geeft ze hun kleur terug.
//   206-261  Het plein bij station Zuid: het gevecht met Status Quo. Daarna de bedankjes en de aftiteling.
import { metroAankomst } from '../systems/Metrorit.js';
import { statusQuo } from '../objects/baas/StatusQuo.js';
import { einde } from '../systems/Einde.js';
import { CENTRAAL_DINGEN } from './centraal_dingen.js';

export const centraal3 = {
  naam: 'Centraal 3: Zuid en Status Quo',
  art: 'centraal3',
  vaardigheden: { zwaard: true, schildstoot: true, bliksem: true, haak: true },
  klaarTekst: 'Status Quo verslagen!',
  randjes: true,
  eigenDingen: CENTRAAL_DINGEN,
  kamers: [{ naam: 'buiten', vanX: 0, totX: 261 }],
  tegelsoorten: [{ soort: 'school', vanX: 0, totX: 261 }],  // natuursteen op het plein bij Zuid
  systemen: [
    (scene) => {
      // Station Zuid ligt hoog, op een viaduct (Q 1-12: geen kaal blok bakstenen): betonnen dek op pijlers, eronder
      // de passage met verlichte winkeltjes, en een betonnen trap met leuning naar het plein.
      const P = 22, S = 34, T = 16, rechts = 35 * T;
      scene.lvl.laag.forEachTile((t) => { t.alpha = 0; }, scene, 0, P, 48, S - P);
      const g = scene.add.graphics().setDepth(-3);
      g.fillStyle(0x2e2639).fillRect(0, P * T, rechts, (S - P) * T);                       // passage
      for (let x = 40; x < rechts - 40; x += 96) {                                           // winkeltjes
        g.fillStyle(0x1a1423).fillRect(x, (S - 5) * T, 56, 5 * T);
        g.fillStyle(0xf2c9a0).fillRect(x + 3, (S - 5) * T + 3, 50, 4 * T - 6);
        g.fillStyle(0xe8a87c).fillRect(x + 3, (S - 2) * T - 10, 50, 4);
        g.fillStyle(0x2d4f7c).fillRect(x + 3, (S - 5) * T - 10, 50, 9);
      }
      for (let x = 0; x < rechts; x += 96) {                                                 // pijlers
        g.fillStyle(0x1a1423).fillRect(x - 1, P * T, 26, (S - P) * T);
        g.fillStyle(0x9a96a3).fillRect(x, P * T, 24, (S - P) * T); g.fillStyle(0xc8c4c8).fillRect(x + 2, P * T, 4, (S - P) * T);
      }
      // Het dek: dezelfde perronrand als het getekende perron, doorgetrokken over het hele viaduct.
      if (scene.textures.exists('ding_zuid_perron') && !scene.textures.exists('zuid_perronrand')) {
        const src = scene.textures.get('ding_zuid_perron').getSourceImage();
        const c = scene.textures.createCanvas('zuid_perronrand', 64, 30);
        c.context.drawImage(src, 96, src.height - 30, 64, 30, 0, 0, 64, 30); c.refresh();
      }
      if (scene.textures.exists('zuid_perronrand')) scene.add.tileSprite(0, P * T - 2, rechts, 30, 'zuid_perronrand').setOrigin(0).setDepth(-2.5);
      // De trap: treden van beton, met een stalen leuning.
      for (let k = 0; k < S - P; k++) {
        const x = (35 + k) * T, y = (P + 1 + k) * T;
        g.fillStyle(0x6e6a7c).fillRect(x, y, T, (S - P - k) * T);
        g.fillStyle(0xc8c4c8).fillRect(x, y, T, 4); g.fillStyle(0x1a1423).fillRect(x, y + 4, T, 1);
      }
      g.fillStyle(0x4a4458).fillRect(35 * T, (P + 1) * T, 2, (S - P - 1) * T);
      g.lineStyle(2, 0x1a1423).lineBetween(35 * T, (P + 1) * T - 14, (35 + S - P) * T, S * T - 14);
      g.lineStyle(1, 0x9a96a3).lineBetween(35 * T, (P + 1) * T - 15, (35 + S - P) * T, S * T - 15);
      for (let k = 0; k <= S - P; k += 3) g.fillStyle(0x1a1423).fillRect((35 + k) * T, (P + 1 + k) * T - 14, 2, 14);
      // De rechterrand van het plein: geen kale muur, die tegels zijn onzichtbaar (de camera stopt daar toch).
      scene.lvl.laag.forEachTile((t) => { t.alpha = 0; }, scene, 261, 0, 1, S);
      return { bijwerken() {} };
    },
    metroAankomst({ vanX: 1, totX: 33, vloer: 22 }),
    statusQuo({ vanX: 206, totX: 261, vloer: 34 }),
    einde({ x: 233, vloer: 34 }),
  ],
  dingen: [
    { soort: 'zuid_perron', x: 17, y: 22 },
    { soort: 'terras', x: 54, y: 34 },
    { soort: 'ito', x: 64, y: 34 },
    { soort: 'mahler4', x: 72, y: 34 },
    { soort: 'ito', x: 80, y: 34 },
    { soort: 'mahler4', x: 88, y: 34 },
    { soort: 'terras', x: 96, y: 34 },
    { soort: 'mahler4', x: 105, y: 34 },
    { soort: 'terras', x: 113, y: 34 },
    { soort: 'ito', x: 123, y: 34 },
    { soort: 'mahler4', x: 131, y: 34 },
    { soort: 'ito', x: 139, y: 34 },
    { soort: 'mahler4', x: 147, y: 34 },
    { soort: 'terras', x: 155, y: 34 },
    { soort: 'mahler4', x: 164, y: 34 },
    { soort: 'terras', x: 172, y: 34 },
    { soort: 'ito', x: 182, y: 34 },
    { soort: 'mahler4', x: 190, y: 34 },
    { soort: 'ito', x: 198, y: 34 },
    { soort: 'station_zuid', x: 233, y: 34, decor: true },
    { soort: 'zuidboom', x: 55, y: 34, decor: true },
    { soort: 'zuidboom', x: 65, y: 34, decor: true },
    { soort: 'zuidboom', x: 75, y: 34, decor: true },
    { soort: 'zuidboom', x: 85, y: 34, decor: true },
    { soort: 'zuidboom', x: 95, y: 34, decor: true },
    { soort: 'zuidboom', x: 105, y: 34, decor: true },
    { soort: 'zuidboom', x: 115, y: 34, decor: true },
    { soort: 'zuidboom', x: 125, y: 34, decor: true },
    { soort: 'zuidboom', x: 135, y: 34, decor: true },
    { soort: 'zuidboom', x: 145, y: 34, decor: true },
    { soort: 'zuidboom', x: 155, y: 34, decor: true },
    { soort: 'zuidboom', x: 165, y: 34, decor: true },
    { soort: 'zuidboom', x: 175, y: 34, decor: true },
    { soort: 'zuidboom', x: 185, y: 34, decor: true },
    { soort: 'zuidboom', x: 195, y: 34, decor: true },
  ],
  haakpunten: [{ x: 214, y: 22 }, { x: 226, y: 18 }, { x: 238, y: 22 }, { x: 250, y: 18 }],
  ladders: [],
  vijanden: [
    { naam: 'Geldgraaier', x: 66, vloer: 34 },
    { naam: 'Geldgraaier', x: 74, vloer: 34 },
    { naam: 'Geldgraaier', x: 88, vloer: 34 },
    { naam: 'Geldgraaier', x: 104, vloer: 34 },
    { naam: 'Geldgraaier', x: 116, vloer: 34 },
    { naam: 'Geldgraaier', x: 132, vloer: 34 },
    { naam: 'Geldgraaier', x: 150, vloer: 34 },
    { naam: 'Geldgraaier', x: 162, vloer: 34 },
    { naam: 'Geldgraaier', x: 176, vloer: 34 },
    { naam: 'Geldgraaier', x: 186, vloer: 34 },
    { naam: 'Geldgraaier', x: 196, vloer: 34 },
  ],
  vanzelfPraten: [1],
  uitroep: [2],
  praters: ['nd_metro', 'zo_sjaal', 'nd_scooter'],  // bestaande buurtbewoners (Q 1-12: geen grijze blokken),
  kaart: [
    "                                                                                                                                                                                                                                                                     #",
    "                                                                                                                                                                                                                                                                     #",
    "                                                                                                                                                                                                                                                                     #",
    "                                                                                                                                                                                                                                                                     #",
    "                                                                                                                                                                                                                                                                     #",
    "                                                                                                                                                                                                                                                                     #",
    "                                                                                                                                                                                                                                                                     #",
    "                                                                                                                                                                                                                                                                     #",
    "                                                                                                                                                                                                                                                                     #",
    "                                                                                                                                                                                                                                                                     #",
    "                                                                                                                                                                                                                                                                     #",
    "                                                                                                                                                                                                                                                                     #",
    "                                                                                                                                                                                                                                                                     #",
    "                                                                                                                                                                                                                                                                     #",
    "                                                                                                                                                                                                                                                                     #",
    "                                                                                                                                                                                                                                                                     #",
    "                                                                                                                                                                                                                                                                     #",
    "                                                                                                                                                                                                                                                                     #",
    "                                                                                                                                                                                                                                                                     #",
    "                                                                                                                                                                                                                                                                     #",
    "                                                                                                                                                                                                                                                                     #",
    "    P                         N                                                                                                                                                                                                                                      #",
    "###################################                                                                                                                                                                                                                                  #",
    "####################################                                                                                                                                                                                                                                 #",
    "#####################################                                                                                                                                                                                                                                #",
    "######################################                                                                                                                                                                                                                               #",
    "#######################################                                                                                                                                                                                                                              #",
    "########################################                                                                                                                                                                                                                             #",
    "#########################################                             o  o  o  o  o  o  o                                                                                                                                                                            #",
    "##########################################                                                                                                                                                                                                                           #",
    "###########################################                                                                                                                                                                                                                          #",
    "############################################                                                                                                                                                                                                                         #",
    "#############################################                                                                                                                                                                                                                        #",
    "##############################################      C       N                                       C                                       N         C                                                 C                                                            #",
    "######################################################################################################################################################################################################################################################################",
    "######################################################################################################################################################################################################################################################################"
  ],
  bordjes: [
    { x: 8, y: 22 - 4, tekst: 'Amsterdam Zuid' },
    { x: 60, y: 34 - 4, tekst: 'Zuidas' },
    { x: 210, y: 34 - 4, tekst: 'Zuidplein' },
  ],
  gesprekken: [
    [ // 1 reiziger op het perron (praat zelf)
      { spreker: 'Reiziger', portret: 'portret_nd_metro', tekst: 'Wauw, jij sprong net uit die metro vol wolven! Gaat het?' },
      { spreker: 'Reiziger', portret: 'portret_nd_metro', tekst: 'Status Quo zit op het plein, hier vlak bij het station. Tussen de torens van de Zuidas.' },
    ],
    [ // 2 schoonmaker (uitroep: geldgraaiers)
      { spreker: 'Schoonmaker', portret: 'portret_zo_sjaal', tekst: 'Pas op voor de geldgraaiers. Ze kijken alleen nog naar geld. Ze sissen naar iedereen.' },
      { spreker: 'Schoonmaker', portret: 'portret_zo_sjaal', tekst: 'Ik maak hier al twintig jaar schoon. Niemand zegt ooit goedemorgen. Weet je wat ze echt nodig hebben? Gewoon een knuffel.' },
    ],
    [ // 3 fietskoerier
      { spreker: 'Koerier', portret: 'portret_nd_scooter', tekst: 'Klim via de luifels, balkons en daken van de torens, dan ontwijk je de meesten.' },
    ],
  ],
  // Het einde (Q 30-11): de vier hoofdpersonen bedanken je, dan Romée, dan de aftiteling.
  eindPersonen: [
    { figuur: 'persoon_missie', gesprek: [
      { spreker: 'Community Wealth Building man', portret: 'portret_cwb-man', tekst: 'Het is je gelukt! Weet je nog, in Nieuw-West, toen ik je dat zwaard gaf?' },
      { spreker: 'Community Wealth Building man', portret: 'portret_cwb-man', tekst: 'Rijkdom die in de buurt blijft, bij de mensen die er wonen. Dat is waar we voor vochten. Dank je wel.' },
    ] },
    { figuur: 'oost5_bewoonster', gesprek: [
      { spreker: 'Bewoonster', portret: 'portret_oost5_bewoonster', tekst: 'Namens De Nieuwe Meent: bedankt! Ons huis blijft van ons allemaal.' },
      { spreker: 'Bewoonster', portret: 'portret_oost5_bewoonster', tekst: 'En er komen er meer. Overal in de stad willen mensen samen wonen.' },
    ] },
    { figuur: 'zo_pionier', gesprek: [
      { spreker: 'Energiepionier', portret: 'portret_zo_pionier', tekst: 'De Groene Hub draait weer. Zon op het dak, en de stroom is van de buurt.' },
      { spreker: 'Energiepionier', portret: 'portret_zo_pionier', tekst: 'Zonder jou was het niet gelukt. Dank je, held!' },
    ] },
    { figuur: 'nd_menno', gesprek: [
      { spreker: 'Voedselpionier', portret: 'portret_nd_menno', tekst: 'In Noord oogsten we weer samen. Er is genoeg voor iedereen, als we het delen.' },
      { spreker: 'Voedselpionier', portret: 'portret_nd_menno', tekst: 'Kom eens eten! Er staat altijd een bord voor je klaar.' },
    ] },
  ],
  eindRomee: { figuur: 'romee', gesprek: [
    { spreker: 'Coöperatievrouw', portret: 'portret_romee', tekst: 'Daar ben je! Ik zei het toch, helemaal aan het begin: jij kunt dit.' },
    { spreker: 'Coöperatievrouw', portret: 'portret_romee', tekst: 'Namens Meentcoop en alle coöperaties in de stad: dank je wel!' },
    { spreker: 'Coöperatievrouw', portret: 'portret_romee', tekst: 'Gefeliciteerd! Van Nieuw-West tot Zuid: de hele stad doet weer mee. Samen!' },
  ] },
};
