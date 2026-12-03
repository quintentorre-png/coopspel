// Eindwereld, deel 3: Amsterdam Zuid (Q 30-11). Het laatste stuk van het spel.
// Gemaakt met project-map art/centraal/stijlgids/level3.py (pas dat script aan en draai het opnieuw).
//   0-34     Het perron van station Zuid (hoog, tussen de A10). Je stapt uit, de metro rijdt verder met de wolven erin.
//   35-47    De trap af naar het plein.
//   48-146   De Zuidas: glazen torens met balkons en dakranden. Zielloze geldgraaiers sissen je toe.
//            Een knuffel geeft ze hun kleur terug.
//   153-183  Het plein bij station Zuid: het gevecht met Status Quo (luifels, koersbord, ranken). Daarna de bedankjes en de aftiteling.
import { metroAankomst } from '../systems/Metrorit.js';
import { heeftHoop } from '../systems/Hoop.js';
import { statusQuo } from '../objects/baas/StatusQuo.js';
import { einde } from '../systems/Einde.js';
import { CENTRAAL_DINGEN } from './centraal_dingen.js';
import { maakAankomst } from '../systems/Aankomst.js';

const GESPREKKEN = [
    [ // 1 reiziger op het perron (praat zelf)
      { spreker: 'Reiziger', portret: 'portret_nd_metro', tekst: 'Wauw, jij sprong net uit die metro vol geldwolven! Gaat het?' },
      { spreker: 'Reiziger', portret: 'portret_nd_metro', tekst: 'Pas op: hier op de Zuidas heerst de Status Quo. Hij zit op het plein, vlak bij het station.' },
      { spreker: 'Reiziger', portret: 'portret_nd_metro', tekst: 'En overal lopen geldgraaiers. Ze lijken misschien eng, maar eigenlijk hebben ze gewoon liefde nodig.' },
    ],
    [ // 2 buurtvrouw van de Zuidas (uitroep: geldgraaiers). Q 2-12: getekend naar een echte persoon, naam nooit in het spel.
      { spreker: 'Buurtvrouw', portret: 'portret_zuid_buurtvrouw', tekst: 'Pas op voor de geldgraaiers. Ze kijken alleen nog naar geld. Ze sissen naar iedereen.' },
      { spreker: 'Buurtvrouw', portret: 'portret_zuid_buurtvrouw', tekst: 'Ik loop hier al twintig jaar elke dag langs. Niemand zegt ooit goedemorgen. Weet je wat ze echt nodig hebben? Gewoon een knuffel.' },
    ],
    [ // 3 fietskoerier
      { spreker: 'Koerier', portret: 'portret_nd_scooter', tekst: 'Klim via de luifels, balkons en daken van de torens, dan ontwijk je de meesten.' },
    ],
  ];

// Q 2-12: na de ceremonie in Ruigoord, op het perron van Zuid.
const MOED = [
  { spreker: 'Ru Paré-vrouw', portret: 'portret_ruparevrouw', tekst: 'Daar ben je! We hoorden hoe je laatste aanvaring met de Status Quo ging. Ai.' },
  { spreker: 'Community Wealth Building man', portret: 'portret_cwb-man', tekst: 'Maar we zijn hier om je moed in te spreken. Je staat er niet alleen voor.' },
  { spreker: 'Ru Paré-vrouw', portret: 'portret_ruparevrouw', tekst: 'Met deze coöperatieve beweging kunnen we echt het verschil maken.' },
  { spreker: 'Community Wealth Building man', portret: 'portret_cwb-man', tekst: 'Wonen, eten, werk en energie weer in handen van de mensen zelf. Ga, {naam}. Wij geloven in je.' },
];

export const centraal3 = {
  naam: 'Centraal 3: Zuid en Status Quo',
  art: 'centraal3',
  vaardigheden: { zwaard: true, schildstoot: true, bliksem: true, haak: true },
  klaarTekst: 'Status Quo verslagen!',
  arena: { start: 148, vloer: 34 },   // Q 2-12: testlink &baas zet je meteen aan de rand van het plein
  randjes: true,
  eigenDingen: CENTRAAL_DINGEN,
  kamers: [{ naam: 'buiten', vanX: 0, totX: 183 }],
  tegelsoorten: [{ soort: 'school', vanX: 0, totX: 183 }],  // natuursteen op het plein bij Zuid
  systemen: [maakAankomst,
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
      // De trap (Q 1-12 avond: niet meer een kaal grijs blok): betonnen treden met lichte neus en schaduw eronder,
      // een trapwang van betonplaten met voegen, een glazen balustrade met stalen leuning, en lampjes in de wang.
      const tw = scene.add.graphics().setDepth(-2.6);
      const voet = S * T, top = (P + 1) * T, n = S - P;
      for (let k = 0; k < n; k++) {
        const x = (35 + k) * T, y = (P + 1 + k) * T;
        // de wang onder deze trede: betonplaten
        tw.fillStyle(0x7d7a8a).fillRect(x, y + 8, T, voet - y - 8);
        tw.fillStyle(0x6e6a7c).fillRect(x, y + 8, 2, voet - y - 8);
        for (let py = y + 8 + 24; py < voet; py += 24) tw.fillStyle(0x5e5a6c).fillRect(x, py, T, 1);
        if (k % 3 === 1 && voet - y > 48) { tw.fillStyle(0x1a1423).fillRect(x + 5, y + 22, 6, 4); tw.fillStyle(0xfff4b0).fillRect(x + 6, y + 23, 4, 2); }
        // de trede: neus, aantrede, stootbord, schaduw
        tw.fillStyle(0x1a1423).fillRect(x, y - 1, T, 10);
        tw.fillStyle(0xe8e6ee).fillRect(x, y, T, 2);
        tw.fillStyle(0xb8b4c2).fillRect(x, y + 2, T, 3);
        tw.fillStyle(0x8a8696).fillRect(x, y + 5, T, 3);
        tw.fillStyle(0x4a4458).fillRect(x, y + 8, T, 2);
      }
      // onderkant: een plantenbak waar de trap op het plein komt
      tw.fillStyle(0x1a1423).fillRect(35 * T - 2, voet - 14, 3 * T + 4, 14);
      tw.fillStyle(0x6e6a7c).fillRect(35 * T, voet - 12, 3 * T, 12); tw.fillStyle(0x9a96a3).fillRect(35 * T, voet - 12, 3 * T, 2);
      for (let i = 0; i < 6; i++) { tw.fillStyle(i % 2 ? 0x3f8a2e : 0x5fa04a).fillCircle(35 * T + 6 + i * 7, voet - 14, 5); }
      // glazen balustrade en stalen leuning, evenwijdig aan de treden
      const lx0 = 35 * T, ly0 = top - 2, lx1 = (35 + n) * T, ly1 = voet - 2, H = 20;
      tw.fillStyle(0xa8d4e6, 0.28).fillTriangle(lx0, ly0, lx1, ly1, lx1, ly1 - H).fillTriangle(lx0, ly0, lx0, ly0 - H, lx1, ly1 - H);
      tw.lineStyle(1, 0xd8f0fa, 0.7).lineBetween(lx0 + 4, ly0 - H + 6, lx1 - 30, ly1 - H - 24);
      for (let k = 0; k <= n; k += 2) { const px = lx0 + k * T, py = ly0 + k * T; tw.fillStyle(0x1a1423).fillRect(px - 1, py - H, 3, H); tw.fillStyle(0x9a96a3).fillRect(px, py - H, 1, H); }
      tw.lineStyle(4, 0x1a1423).lineBetween(lx0 - 2, ly0 - H - 1, lx1 + 2, ly1 - H - 1);
      tw.lineStyle(2, 0xd8dde6).lineBetween(lx0 - 2, ly0 - H - 1, lx1 + 2, ly1 - H - 1);
      // Q 2-12: de grond van Zuid is getekend (geen kale stenen): stoep van granietplaten met geleidelijn, putdeksels
      // en onkruid, een granieten trottoirband en een rood fietspad; en dat loopt door tot op het plein bij het station (geen harde naad).
      // Gemaakt met project-map art/centraal/zuidverbeter/maakgrond.py. De tegels eronder botsen nog, maar zijn onzichtbaar.
      scene.lvl.laag.forEachTile((t) => { t.alpha = 0; }, scene, 0, S, 184, 2);
      if (scene.textures.exists('ding_zuid_grond')) scene.add.tileSprite(0, S * T, 184 * T, 32, 'ding_zuid_grond').setOrigin(0).setDepth(-2.2);
      // De rechterrand van het plein: geen kale muur, die tegels zijn onzichtbaar (de camera stopt daar toch).
      scene.lvl.laag.forEachTile((t) => { t.alpha = 0; }, scene, 183, 0, 1, S);
      // De platforms in de arena: alleen van boven (erdoor springen kan), getekend als glazen luifel en een koersbord.
      [[157, 161, 30, 'luifel'], [175, 179, 30, 'luifel'], [164, 167, 27, 'koersbord']].forEach(([x0, x1, y, soort]) => {
        scene.lvl.laag.forEachTile((t) => { t.alpha = 0; t.setCollision(false, false, true, false); }, scene, x0, y, x1 - x0 + 1, 1);
        const L = x0 * T, R = (x1 + 1) * T, Y = y * T;
        // Q 2-12: getekend (PixelLab): een glazen bushokje en een AEX-koersbord op twee poten. Bovenkant = waar je staat.
        const sleutel = soort === 'luifel' ? 'ding_bushokje' : 'ding_koersbord';
        if (scene.textures.exists(sleutel)) scene.add.image((L + R) / 2, Y - 1, sleutel).setOrigin(0.5, 0).setDepth(-1);
      });
      return { bijwerken() {} };
    },
    metroAankomst({ vanX: 1, totX: 34.75, vloer: 22 }),
    statusQuo({ vanX: 148, totX: 183, vloer: 34, midden: 165.5, middenY: 27 }),
    einde({ x: 165, vloer: 34 }),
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
    { soort: 'station_zuid', x: 168, y: 34, decor: true },
    { soort: 'zuidboom', x: 55, y: 34, decor: true },
    { soort: 'zuidboom', x: 65, y: 34, decor: true },
    { soort: 'zuidboom', x: 75, y: 34, decor: true },
    { soort: 'zuidboom', x: 85, y: 34, decor: true },
    { soort: 'zuidboom', x: 95, y: 34, decor: true },
    { soort: 'zuidboom', x: 105, y: 34, decor: true },
    { soort: 'zuidboom', x: 115, y: 34, decor: true },
    { soort: 'zuidboom', x: 125, y: 34, decor: true },
    { soort: 'zuidboom', x: 135, y: 34, decor: true },
  ],
  haakpunten: [{ x: 155, y: 24 }, { x: 162, y: 24 }, { x: 169, y: 24 }, { x: 176, y: 24 }],
  haakStijl: 'lamp',   // Q 1-12: hanglampen aan kabels boven het plein, geen groene bollen
  ladders: [],
  vijanden: [
    { naam: 'Geldgraaier', x: 56, vloer: 34 },
    { naam: 'Geldgraaier', x: 58, vloer: 34 },
    { naam: 'Geldgraaier', x: 61, vloer: 34 },
    { naam: 'Geldgraaier', x: 68, vloer: 34 },
    { naam: 'Geldgraaier', x: 70, vloer: 34 },
    { naam: 'Geldgraaier', x: 72, vloer: 34 },
    { naam: 'Geldgraaier', x: 74, vloer: 34 },
    { naam: 'Geldgraaier', x: 80, vloer: 34 },
    { naam: 'Geldgraaier', x: 83, vloer: 34 },
    { naam: 'Geldgraaier', x: 85, vloer: 34 },
    { naam: 'Geldgraaier', x: 90, vloer: 34 },
    { naam: 'Geldgraaier', x: 92, vloer: 34 },
    { naam: 'Geldgraaier', x: 94, vloer: 34 },
    { naam: 'Geldgraaier', x: 96, vloer: 34 },
    { naam: 'Geldgraaier', x: 102, vloer: 34 },
    { naam: 'Geldgraaier', x: 104, vloer: 34 },
    { naam: 'Geldgraaier', x: 107, vloer: 34 },
    { naam: 'Geldgraaier', x: 112, vloer: 34 },
    { naam: 'Geldgraaier', x: 114, vloer: 34 },
    { naam: 'Geldgraaier', x: 116, vloer: 34 },
    { naam: 'Geldgraaier', x: 118, vloer: 34 },
    { naam: 'Geldgraaier', x: 124, vloer: 34 },
    { naam: 'Geldgraaier', x: 126, vloer: 34 },
    { naam: 'Geldgraaier', x: 128, vloer: 34 },
    { naam: 'Geldgraaier', x: 133, vloer: 34 },
    { naam: 'Geldgraaier', x: 135, vloer: 34 },
    { naam: 'Geldgraaier', x: 137, vloer: 34 },
    { naam: 'Geldgraaier', x: 139, vloer: 34 },
    { naam: 'Geldgraaier', x: 143, vloer: 34 },
    { naam: 'Geldgraaier', x: 145, vloer: 34 },
  ],
  // Q 3-12: de eerste persoon van elke wereld komt naar je toe in een filmpje dat je niet kunt missen.
  aankomst: { prater: 1, afstand: 170, wacht: 2600 },
  vanzelfPraten: [1],
  uitroep: [2],
  // Q 2-12: na Ruigoord (Radicale Hoop) wachten de Ru Paré-vrouw en de CWB-man je op het perron op, in plaats van de reiziger.
  get praters() { return heeftHoop() ? ['ruparevrouw', 'zuid_buurtvrouw', 'nd_scooter'] : ['nd_metro', 'zuid_buurtvrouw', 'nd_scooter']; },
  get praterNaast() { return heeftHoop() ? { 1: { figuur: 'persoon_missie', dx: 1.6, spiegel: true } } : {}; },
  get gesprekken() { return heeftHoop() ? [MOED, ...GESPREKKEN.slice(1)] : GESPREKKEN; },
  // zonder hoop: bestaande buurtbewoners (Q 1-12: geen grijze blokken)
  kaart: [
    "                                                                                                                                                                                       #",
    "                                                                                                                                                                                       #",
    "                                                                                                                                                                                       #",
    "                                                                                                                                                                                       #",
    "                                                                                                                                                                                       #",
    "                                                                                                                                                                                       #",
    "                                                                                                                                                                                       #",
    "                                                                                                                                                                                       #",
    "                                                                                                                                                                                       #",
    "                                                                                                                                                                                       #",
    "                                                                                                                                                                                       #",
    "                                                                                                                                                                                       #",
    "                                                                                                                                                                                       #",
    "                                                                                                                                                                                       #",
    "                                                                                                                                                                                       #",
    "                                                                                                                                                                                       #",
    "                                                                                                                                                                                       #",
    "                                                                                                                                                                                       #",
    "                                                                                                                                                                                       #",
    "                                                                                                                                                                                       #",
    "                                                                                                                                                                                       #",
    "    P                         N                                                                                                                                                        #",
    "###################################                                                                                                                                                    #",
    "####################################                                                                                                                                                   #",
    "#####################################                                                                                                                                                  #",
    "######################################                                                                                                                                                 #",
    "#######################################                                                                                                                                                #",
    "########################################                                                                                                                            ####               #",
    "#########################################                             o  o  o  o  o  o  o                                                                                              #",
    "##########################################                                                                                                                                             #",
    "###########################################                                                                                                                  #####             #####   #",
    "############################################                                                                                                                                           #",
    "#############################################                                                                                                                                          #",
    "##############################################      C       N                                       C                   N                            C                                 #",
    "########################################################################################################################################################################################",
    "########################################################################################################################################################################################"
  ],
  bordjes: [
    { x: 8, y: 22 - 4, tekst: 'Amsterdam Zuid' },
    { x: 53, y: 34 - 4, tekst: 'Zuidas' },   // Q 2-12: niet achter het uitroepteken van de buurtvrouw
    { x: 210, y: 34 - 4, tekst: 'Zuidplein' },
  ],
  // Het einde (Q 30-11): de hoofdpersonen bedanken je, dan Romée, dan de aftiteling.
  // Q 1-12: de RuParé-vrouw doet samen met de CWB-man het woord, Aman (initiatiefnemer) samen met de Energiepionier,
  // en er juicht een bonte menigte uit de hele stad mee.
  eindPersonen: [
    { figuur: 'persoon_missie', samen: 'ruparevrouw', gesprek: [
      { spreker: 'Ru Paré-vrouw', portret: 'portret_ruparevrouw', tekst: 'Daar is onze held! Weet je nog, in Ru Paré? Toen je nog niet eens wist wat een coöp was.' },
      { spreker: 'Community Wealth Building man', portret: 'portret_cwb-man', tekst: 'Het is je gelukt. Rijkdom die in de buurt blijft, bij de mensen die er wonen. Dat is waar we voor vochten.' },
      { spreker: 'Ru Paré-vrouw', portret: 'portret_ruparevrouw', tekst: 'En het zwaard is nog heel ook. Bijna.' },
      { spreker: 'Community Wealth Building man', portret: 'portret_cwb-man', tekst: 'Dank je wel, {naam}. Namens heel Nieuw-West.' },
    ] },
    { figuur: 'oost5_bewoonster', gesprek: [
      { spreker: 'Bewoonster', portret: 'portret_oost5_bewoonster', tekst: 'Namens De Nieuwe Meent: bedankt! Ons huis blijft van ons allemaal.' },
      { spreker: 'Bewoonster', portret: 'portret_oost5_bewoonster', tekst: 'En er komen er meer. Overal in de stad willen mensen samen wonen.' },
    ] },
    { figuur: 'zo_pionier', samen: 'zo_initiatiefnemer', gesprek: [
      { spreker: 'Energiepionier', portret: 'portret_zo_pionier', tekst: 'De Groene Hub draait weer. Zon op het dak, en de stroom is van de buurt.' },
      { spreker: 'Initiatiefnemer', portret: 'portret_zo_initiatiefnemer', tekst: 'En de koffie in het energiecafé is weer warm. Op zonnestroom, natuurlijk.' },
      { spreker: 'Energiepionier', portret: 'portret_zo_pionier', tekst: 'Zonder jou was het niet gelukt. Dank je, held!' },
      { spreker: 'Initiatiefnemer', portret: 'portret_zo_initiatiefnemer', tekst: 'Kom langs in Zuidoost. Dan zetten we samen nog een paneel op het dak.' },
    ] },
    { figuur: 'nd_menno', gesprek: [
      { spreker: 'Voedselpionier', portret: 'portret_nd_menno', tekst: 'In Noord oogsten we weer samen. Er is genoeg voor iedereen, als we het delen.' },
      { spreker: 'Voedselpionier', portret: 'portret_nd_menno', tekst: 'Kom eens eten! Er staat altijd een bord voor je klaar.' },
    ] },
  ],
  eindJuichers: ['zo_mens3', 'oost_student', 'zo_buurman', 'oost_koopvrouw', 'zo_mens2', 'oost_dynamo', 'nd_plein', 'zo_mens6', 'zo_buurvrouw', 'zo_mens5'],
  eindRomee: { figuur: 'romee', gesprek: [
    { spreker: 'Coöperatievrouw', portret: 'portret_romee', tekst: 'Daar ben je! Ik zei het toch, helemaal aan het begin: jij kunt dit.' },
    { spreker: 'Coöperatievrouw', portret: 'portret_romee', tekst: 'Namens Meentcoop en alle coöperaties in de stad: dank je wel!' },
    { spreker: 'Coöperatievrouw', portret: 'portret_romee', tekst: 'Gefeliciteerd! Van Nieuw-West tot Zuid: de hele stad doet weer mee. Samen!' },
  ] },
};
