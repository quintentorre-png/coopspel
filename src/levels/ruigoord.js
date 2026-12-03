// Ruigoord (Q 1-12): het zwart-witte hoofdstuk, deel 2. Van de haven naar het kunstenaarsdorp.
// Gemaakt met project-map art/westpoort/stijlgids/level_ruigoord.py (pas dat script aan en draai het opnieuw).
//   0-40     Zand uit de haven, containers en strobalen. Nog grijs, maar de kleur glitcht steeds vaker terug.
//   41-100   Het dorp: een hippiebus, een toren van sloophout, het kampvuur, de moestuin. De mensen hier zien je.
//            Hoe verder je komt, hoe meer kleur.
//   101-131  De kerk: na de ceremoniemeester ga je naar binnen, naar de ceremonie (levels/ceremonie.js).
// Testen: ?level=ruigoord   (met &hoopnu krijg je bij de kerk meteen Radicale Hoop); de ceremonie zelf: ?level=ceremonie
import { grijzeWereld } from '../systems/Grijs.js';
import { vraagOfKlaar } from '../systems/Ceremonie.js';
import { doemscroll } from '../systems/Doemscroll.js';
import { doemscroller } from '../objects/vijanden/gedrag/ceremonie.js';

export const ruigoord = {
  naam: 'Ruigoord',
  art: 'ruigoord',      // assets/ruigoord/ (erft westpoort)
  zonderKrachten: true,
  vaardigheden: { zwaard: false, dubbelsprong: true },
  klaarTekst: 'Radicale hoop!',
  kamers: [{ naam: 'ruigoord', vanX: 0, totX: 131 }],
  tegelsoorten: [{ soort: 'park', vanX: 41 }],
  systemen: [grijzeWereld({ depri: true, glitchVanaf: 0, glitchTot: 112 }),
    doemscroll({ telefoonX: 0, aantal: 2 })],   // Q 3-12: je telefoon gaat af, doemscrollen, en de ceremoniemeester schiet ze kapot   // Q 3-12: geen langzame kleur meer, kleur glitcht naar binnen
  naMissieDoe: (scene) => vraagOfKlaar(scene),   // na het praten met de ceremoniemeester: "Ben je er klaar voor?" (Q 2-12)
  maatjesPlek: [108, 111],                        // je buren staan bij de kerkdeur; binnen kun je niet ruilen (Q 2-12)
  praters: ['rg_kunstenaar', 'rg_poppenmaker', 'rg_muzikant', 'rg_tuinvrouw'],
  missieFiguur: 'rg_ceremoniemeester',   // niet de CWB-man (persoon_missie)
  vanzelfPraten: [1],
  // Q 1-12 avond: geen losse blokken, alles om op te staan is getekend (vlakken in pixels van het plaatje).
  eigenDingen: {
    containers: { b: 99, h: 74, vlakken: [[1, 97, 72]] },                          // uit de haven (plaatje: westpoort)
    stro: { b: 62, h: 56, vlakken: [[14, 44, 50], [2, 14, 35], [44, 60, 35]] },      // strobalen (zitplek feest)
    bus: { b: 100, h: 70, vlakken: [[6, 94, 54]] },                                  // beschilderde hippiebus
    toren: { b: 106, h: 121, zak: 4, vlakken: [[11, 95, 47], [40, 75, 88]], klim: [[44, 88, 47]] }, // toren van sloophout
    kampvuur: { b: 78, h: 75, zak: 6, vlakken: [] },                                 // vuurschaal op het gras (foto Q)
  },
  dingen: [
    { soort: 'containers', x: 14 }, { soort: 'stro', x: 31 },
    { soort: 'bus', x: 54 }, { soort: 'toren', x: 65 },
    { soort: 'stro', x: 78 }, { soort: 'kampvuur', x: 89 },
    { soort: 'stro', x: 104 },
  ],
  bordjes: [
    { x: 40, y: 14, tekst: 'Vrijstaat Ruigoord' },
  ],
  kaart: [
    "                                                                                                                                    ",
    "                                                                                                                                    ",
    "                                                                                                                                    ",
    "                                                                                                                                    ",
    "                                                                                                                                    ",
    "                                                                                                                                    ",
    "                                                                                                                                    ",
    "                                                                                                                                    ",
    "                                                                                                                                    ",
    "                                                                                                                                    ",
    "                                                                o O                                                                 ",
    "                                                                                                                                    ",
    "              o                o                                                                                                    ",
    "                                                    o  o                      o                                                     ",
    "                                                                                                    o  o  o                         ",
    "                                                                                                                                    ",
    "                                                                                                                                    ",
    "  P                                       N   C                     N                 N     N   C                   M               ",
    "####################################################################################################################################",
    "####################################################################################################################################"
  ],
  // Q 3-12: op het stuk tussen de telefoon en het dorp staan al twee doemscrollers.
  vijanden: [
    { naam: 'Doemscroller', x: 29, vloer: 18, gedrag: [doemscroller({ slaap: 200 })] },
    { naam: 'Doemscroller', x: 37, vloer: 18, gedrag: [doemscroller({ slaap: 200 })] },
  ],
  gesprekken: [
    [ // 1 kunstenaar bij de ingang (spreekt je aan)
      { spreker: 'Kunstenaar', tekst: 'Hé! Jij komt uit de haven, hè? Helemaal grijs. Dat zie je hier vaker.' },
      { spreker: 'Kunstenaar', tekst: 'Kom maar binnen. Hier mag je kleur hebben. Niemand zegt hier dat iets normaal is.' },
    ],
    [ // 2 poppenmaker bij de poppenboom
      { spreker: 'Poppenmaker', tekst: 'In 1973 moest dit hele dorp weg. Onder het zand, voor de haven. Iedereen zei: daar kun je niks tegen doen.' },
      { spreker: 'Poppenmaker', tekst: 'Toen kwamen wij. We bleven gewoon. We maakten kunst, feest, een moestuin. Het dorp staat er nog.' },
      { spreker: 'Poppenmaker', tekst: 'Dat noemen wij radicale hoop.' },
    ],
    [ // 3 muzikant met trommel
      { spreker: 'Muzikant', tekst: 'Status Quo? Die kennen we wel. Hij zegt altijd dat het niet anders kan.' },
      { spreker: 'Muzikant', tekst: 'Maar hij is leeg, weet je. Een pak zonder iemand erin. Hij leeft alleen zolang jij gelooft dat er niks anders is.' },
    ],
    [ // 4 tuinvrouw in de moestuin
      { spreker: 'Tuinvrouw', tekst: 'Je wapen kwijt? Geeft niks. Een wapen is maar een ding. Waar het om gaat, is wat erin zit.' },
      { spreker: 'Tuinvrouw', tekst: 'Ga naar de kerk. Daar wachten ze op je.' },
    ],
  ],
  missie: [ // de ceremoniemeester bij de kerkdeur
    { spreker: 'Ceremoniemeester', tekst: 'Daar ben je. We zagen je al aankomen, helemaal grijs, met hangende schouders.' },
    { spreker: 'Ceremoniemeester', tekst: 'Luister. Er is wel een manier om Status Quo te verslaan. Niet met een wapen alleen.' },
    { spreker: 'Ceremoniemeester', tekst: 'De enige manier om Status Quo te verslaan is met radicale hoop. Daarvoor hebben we de ceremonie nodig.' },
    { spreker: 'Ceremoniemeester', tekst: 'Kom met ons mee. Dan laten we het je zien.' },
  ],
};
