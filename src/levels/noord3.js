// Noord, deel 3: de NDSM-werf en Tuindorp Oostzaan (Q 2-12: Noord in 3 delen).
// Gemaakt met project-map art/noord/stijlgids/level3.py (pas dat script aan en draai het opnieuw).
//   0-21     De pontsteiger van de NDSM-werf (veer 906 vanaf Centraal).
//   22-43    Pllek: restaurant van oude zeecontainers, stadsstrand. Over de containers.
//   44-62    Kraan Faralda: de ladder in de toren op, over de arm naar rechts.
//   63-72    Het water voor de loods: vanaf de punt van de arm spring je naar de hoge kop van de loods.
//   69-96    De scheepsbouwloods: graffiti, het dak. Dan de dijk over, naar het tuindorp.
//   100-144  Tuindorp Oostzaan: dubbele arbeidershuizen met puntgevels (1920). De Grondgraaier zit je op de hielen.
//   145-170  Het Zonneplein: de poort onder het lange dak. Daken op, de nok over.
//   171-194  Het Zonnehuis: buurthuis en theater. De Grondgraaier zit je tot het eind op de hielen (Q 2-12).
//   195-211  Het oude badhuis (nu wonen en werken). Rechts eruit, naar NoordOogst en Het Groene Veld.
//
// Tekens: # grond, P start, N bewoner om mee te praten, C checkpoint, o munt.
import { NOORD1_DINGEN } from './noord1_dingen.js';
import { NOORD3_DINGEN } from './noord3_dingen.js';
import { NOORD4_DINGEN } from './noord4_dingen.js';

export const noord3 = {
  naam: 'Noord 3: de NDSM-werf en Tuindorp Oostzaan',
  art: 'noord3', // plaatjes in assets/noord3/ (erft noord2 -> noord1 -> ...); het tuindorp haalt zijn plaatjes uit assets/noord4/
  vaardigheden: { zwaard: true, schildstoot: true, bliksem: true },
  uitgangOpen: true,
  volgende: 'noord5',
  klaarTekst: 'Op naar Het Groene Veld!',
  randjes: true,
  eigenDingen: { ...NOORD1_DINGEN, ...NOORD4_DINGEN, ...NOORD3_DINGEN },
  kamers: [{ naam: 'buiten', vanX: 0, totX: 241 }],
  tegelsoorten: [
    { soort: 'markt', vanX: 100, vanY: 34 },   // het tuindorp: klinkers (tegels van deel 4)
  ],
  dingen: [
    { soort: 'ndsm_steiger', x: 11 },
    { soort: 'pllek', x: 33 },
    { soort: 'faralda_b', x: 56 },
    { soort: 'loods', x: 81 },
    { soort: 'zuil', poster: 'verbroederij', x: 94, diepte: -1.9 }, // posterplan ronde 3; vóór de boom, zodat de poster leesbaar blijft
    { soort: 'boom', x: 98, decor: true },
    { soort: 'boom', x: 103, decor: true },
    { soort: 'td_rij', x: 114.5 },
    { soort: 'boom', x: 126, decor: true, diepte: -2.5 },
    { soort: 'td_klok', x: 133.5 },
    { soort: 'td_eind', x: 151 },
    { soort: 'boom', x: 162, decor: true, diepte: -2.5 },
    { soort: 'td_klok_2', x: 170 },
    { soort: 'zonneplein', x: 188 },
    { soort: 'boom', x: 199.5, decor: true },
    { soort: 'zonnehuis', x: 212 },
    { soort: 'badhuis', x: 229 },
    { soort: 'zuil', poster: 'meentcoop', x: 235, diepte: -1.9 },   // Meentcoop 3 van 3 (posterplan ronde 3)
    { soort: 'boom', x: 238, decor: true },
  ],
  ladders: [],
  vijanden: [
    // De werf: een groepje eindeloze opschalers bij Pllek en de loods, bonusfolders waar je springt, een pompoen voor de loods.
    // Q 2-12: veel meer eindeloze opschalers, en meer bonusfolders.
    { naam: 'Opschaler', x: 28, vloer: 34 }, { naam: 'Opschaler', x: 31, vloer: 34 },   // Q 2-12: pas na de uitleg van de werfbewoner in beeld
    { naam: 'Opschaler', x: 36, vloer: 34 }, { naam: 'Opschaler', x: 39, vloer: 34 }, { naam: 'Opschaler', x: 41, vloer: 34 }, { naam: 'Opschaler', x: 43, vloer: 34 },
    { naam: 'Opschaler', x: 52, vloer: 34 }, { naam: 'Opschaler', x: 55, vloer: 34 },
    { naam: 'Opschaler', x: 76, vloer: 34 }, { naam: 'Opschaler', x: 80, vloer: 34 }, { naam: 'Opschaler', x: 83, vloer: 34 }, { naam: 'Opschaler', x: 85, vloer: 34 },
    { naam: 'Opschaler', x: 91, vloer: 34 }, { naam: 'Opschaler', x: 95, vloer: 34 },
    { naam: 'Pompoen', x: 89, vloer: 34 },   // Q 3-12: stond voor de kunstenaar (N op 73), nu na de opschalers
    { naam: 'Bonusfolder', x: 22, vloer: 30 }, { naam: 'Bonusfolder', x: 48, vloer: 29 }, { naam: 'Bonusfolder', x: 67, vloer: 30 },
    { naam: 'Bonusfolder', x: 88, vloer: 28 }, { naam: 'Bonusfolder', x: 93, vloer: 30 },
    // Q 2-12: ook hoog in de lucht, zodat je er niet alleen overheen springt (bij de containerdaken, de kraan en de loods).
    { naam: 'Bonusfolder', x: 30, vloer: 22 }, { naam: 'Bonusfolder', x: 41, vloer: 20 }, { naam: 'Bonusfolder', x: 53, vloer: 17 },
    { naam: 'Bonusfolder', x: 62, vloer: 15 }, { naam: 'Bonusfolder', x: 76, vloer: 21 }, { naam: 'Bonusfolder', x: 84, vloer: 23 },
    { naam: 'Meeuw', x: 24, vloer: 34 }, { naam: 'Meeuw', x: 51, vloer: 34 },
    { naam: 'Snoek', x: 67, vloer: 34 },
    // Het tuindorp: De Grondgraaier (Q 2-12: zo heet hij in het spel) komt met een cutscene en jaagt je op tot hij vastloopt
    // voor het Zonnehuis. Onderweg (Q 2-12) staan overal eindeloze opschalers in de weg, en bonusfolders waaien rond.
    { naam: 'Grondgrijper', x: 103, vloer: 34, eind: 241, vastTekst: 'Ontsnapt?! Ik krijg jullie nog wel!' },
    { naam: 'Opschaler', x: 112, vloer: 34 }, { naam: 'Opschaler', x: 115, vloer: 34 }, { naam: 'Opschaler', x: 119, vloer: 34 }, { naam: 'Opschaler', x: 123, vloer: 34 },
    { naam: 'Opschaler', x: 129, vloer: 34 }, { naam: 'Opschaler', x: 133, vloer: 34 }, { naam: 'Opschaler', x: 137, vloer: 34 }, { naam: 'Opschaler', x: 142, vloer: 34 },
    { naam: 'Opschaler', x: 148, vloer: 34 }, { naam: 'Opschaler', x: 153, vloer: 34 }, { naam: 'Opschaler', x: 157, vloer: 34 }, { naam: 'Opschaler', x: 162, vloer: 34 },
    { naam: 'Opschaler', x: 166, vloer: 34 }, { naam: 'Opschaler', x: 170, vloer: 34 }, { naam: 'Opschaler', x: 174, vloer: 34 },
    { naam: 'Opschaler', x: 179, vloer: 34 }, { naam: 'Opschaler', x: 182, vloer: 34 }, { naam: 'Opschaler', x: 185, vloer: 34 }, { naam: 'Opschaler', x: 190, vloer: 34 },
    { naam: 'Opschaler', x: 194, vloer: 34 }, { naam: 'Opschaler', x: 198, vloer: 34 }, { naam: 'Opschaler', x: 202, vloer: 34 }, { naam: 'Opschaler', x: 206, vloer: 34 },
    { naam: 'Opschaler', x: 210, vloer: 34 }, { naam: 'Opschaler', x: 214, vloer: 34 }, { naam: 'Opschaler', x: 218, vloer: 34 }, { naam: 'Opschaler', x: 221, vloer: 34 },
    { naam: 'Opschaler', x: 223, vloer: 34 }, { naam: 'Opschaler', x: 227, vloer: 34 },
    { naam: 'Bonusfolder', x: 194, vloer: 28 }, { naam: 'Bonusfolder', x: 126, vloer: 27 }, { naam: 'Bonusfolder', x: 144, vloer: 28 },
    { naam: 'Bonusfolder', x: 229, vloer: 26 },
    { naam: 'Bonusfolder', x: 116, vloer: 22 }, { naam: 'Bonusfolder', x: 136, vloer: 21 }, { naam: 'Bonusfolder', x: 186, vloer: 20 },
    { naam: 'Bonusfolder', x: 208, vloer: 19 }, { naam: 'Bonusfolder', x: 226, vloer: 21 },
    // Q 2-12 (3e ronde): bij het Zonnehuis nog meer opschalers en folders
    { naam: 'Bonusfolder', x: 204, vloer: 23 }, { naam: 'Bonusfolder', x: 214, vloer: 17 }, { naam: 'Bonusfolder', x: 220, vloer: 22 },
    // Q 2-12 (3e ronde): vanaf de Grondgraaier liggen er pompoenen op de grond. Loop je ertegenaan, dan kaats je terug;
    // spring erop en je stuitert omhoog. Zo kun je niet zomaar doorrennen.
    { naam: 'Pompoen', x: 117, vloer: 34 }, { naam: 'Pompoen', x: 140, vloer: 34 }, { naam: 'Pompoen', x: 158, vloer: 34 },
    { naam: 'Pompoen', x: 196, vloer: 34 }, { naam: 'Pompoen', x: 224, vloer: 34 },
    // Noorderlingen (vriendelijk, een knuffel mag)
    { naam: 'Noorderling', x: 5, vloer: 34 }, { naam: 'Noorderling', x: 26, vloer: 34 }, { naam: 'Noorderling', x: 38, vloer: 34 },
    { naam: 'Noorderling', x: 77, vloer: 34 },
    { naam: 'Noorderling', x: 108, vloer: 34 }, { naam: 'Noorderling', x: 127, vloer: 34 }, { naam: 'Noorderling', x: 192, vloer: 34 },
    { naam: 'Noorderling', x: 216, vloer: 34 }, { naam: 'Noorderling', x: 232, vloer: 34 },
  ],
  vanzelfPraten: [1],
  uitroep: [1],
  praters: ['zo_buurvrouw', 'nd_pllek', 'nd_kraan', 'nd_kunstenaar', 'nd_veldbuur', 'nd_plein', 'nd_zonnehuis', 'nd_badhuis'],
  knuffelZinnen: {
    Noorderling: ['Welkom in Noord!', 'Kom je kijken?', 'Mooi hè, al die kunst?', 'Wat een held!', 'Goeiemorgen!', 'Mooi dorp hè?', 'Tot bij de oogst!'],
  },
  kaart: [
    "                                                                                                                                                                                                                                                  ",
    "                                                                                                                                                                                                                                                  ",
    "                                                                                                                                                                                                                                                  ",
    "                                                                                                                                                                                                                                                  ",
    "                                                                                                                                                                                                                                                  ",
    "                                                                                                                                                                                                                                                  ",
    "                                                                                                                                                                                                                                                  ",
    "                                                                                                                                                                                                                                                  ",
    "                                                                                                                                                                                                                                                  ",
    "                                                                                                                                                                                                                                                  ",
    "                                                                                                                                                                                                                                                  ",
    "                                                                                                                                                                                                                                                  ",
    "                                                                                                                                                                                                                                                  ",
    "                                                                                                                                                                                                                                                  ",
    "                                                                                                                                                                                                                                                  ",
    "                                                                                                                                                                                                                                                  ",
    "                                                                                                                                                                                                                                                  ",
    "                                                                                                                                                                                                                                                  ",
    "                                                                o  o  o                                                                                                                                                                           ",
    "                                                                                                                                                                                                                                                  ",
    "                                                                                                                                                                                                                                                  ",
    "                                                                                                                                                                                                                                                  ",
    "                                                                                                                                                                                                            o   o   o   o   o                     ",
    "                                                                                                                                                                                                                                                  ",
    "                                                                                                                                                                                    o   o   o   o   o                                             ",
    "                                                                                                                                                 oo                                                                                               ",
    "                                                                         o   o   o   o   o                       o o                                  o o                                                                                         ",
    "                                                                                                                                                                                                                                                  ",
    "                                                                                                             o o     o o          o       o                           o       o                                                                   ",
    "                                                                                                                                                           o                                                                                      ",
    "                                                                                                                                     oo                                  oo                                                                       ",
    "                                                                                                                                                                                                                                                  ",
    "                                                                                                                                                                                                                                                  ",
    " P   N              C         N              CN                       C  N                               N               C                              C                       N C                       C                N                N     ",
    "###############################################################          #########################################################################################################################################################################",
    "###############################################################          #########################################################################################################################################################################"
  ],
  bordjes: [
    { x: 1, y: 29, tekst: 'NDSM-werf' },
    { x: 22, y: 29, tekst: 'Pllek' },
    { x: 45, y: 29, tekst: 'kraan Faralda' },
    { x: 70, y: 29, tekst: 'NDSM-loods' },
    { x: 100, y: 29, tekst: 'Tuindorp Oostzaan' },
    { x: 177, y: 29, tekst: 'Zonneplein' },
    { x: 201, y: 29, tekst: 'Zonnehuis' },
    { x: 238, y: 29, tekst: 'naar het Groene Veld  >>' },
  ],
  gesprekken: [
    [ // 1 werfbewoonster bij de pont (figuur naar een echt mens; Q 3-12: vertelt over werknemerscoöperaties)
      { spreker: 'Werfbewoonster', portret: 'portret_zo_buurvrouw', tekst: 'Welkom op de NDSM-werf! Hier bouwden ze vroeger schepen. Nu werken hier kunstenaars, makers en koks.' },
      { spreker: 'Werfbewoonster', portret: 'portret_zo_buurvrouw', tekst: 'Zie je die wankele mannetjes in pak, met een glazen kom als hoofd? Dat zijn eindeloze opschalers.' },
      { spreker: 'Werfbewoonster', portret: 'portret_zo_buurvrouw', tekst: 'Ze willen maar één ding: groeien. Meer filialen, grotere hallen, meer winst. Het is nooit genoeg.' },
      { spreker: 'Werfbewoonster', portret: 'portret_zo_buurvrouw', tekst: 'Een buurtzaak die precies goed is zoals hij is? Die kopen ze op en blazen ze op tot een keten. Tot ze over hun eigen groeicijfers struikelen.' },
      { spreker: 'Werfbewoonster', portret: 'portret_zo_buurvrouw', tekst: 'Wij doen het hier anders. Veel werkplaatsen op de werf zijn werknemerscoöperaties: wie er werkt, is samen de baas.' },
      { spreker: 'Werfbewoonster', portret: 'portret_zo_buurvrouw', tekst: 'Dat is echt belangrijk! De winst blijft bij de mensen die het werk doen. En een bedrijf dat van de werkers zelf is, koopt niemand zomaar op.' },
    ],
    [ // 2 kok bij Pllek
      { spreker: 'Kok', portret: 'portret_nd_pllek', tekst: 'Wij koken hier met groente die de supermarkt niet wil hebben. Krom is ook lekker!' },
      { spreker: 'Kok', portret: 'portret_nd_pllek', tekst: 'Die groente komt van de moestuinen verderop, in Tuindorp Oostzaan en bij NoordOogst.' },
    ],
    [ // 3 kraanmachinist
      { spreker: 'Kraanmachinist', portret: 'portret_nd_kraan', tekst: 'Dit is kraan Faralda. Vroeger tilde hij scheepsdelen, nu zit er een hotel in.' },
      { spreker: 'Kraanmachinist', portret: 'portret_nd_kraan', tekst: 'Wil je over het water? Klim de ladder in de toren op en loop over de arm. Vanaf de punt spring je zo op de loods.' },
    ],
    [ // 4 kunstenaar bij de loods (figuur naar een echt mens, Q 3-12)
      { spreker: 'Kunstenaar', portret: 'portret_nd_kunstenaar', tekst: 'Mooi hè? Deze muren zijn van iedereen. Ik schilder een lange tafel waar de hele buurt aan eet.' },
      { spreker: 'Kunstenaar', portret: 'portret_nd_kunstenaar', tekst: 'Achter de dijk ligt Tuindorp Oostzaan. Daar telen ze hun eigen groente.' },
    ],
    [ // 5 buurman in het tuindorp (figuur naar een echt mens, Q 3-12)
      { spreker: 'Buurman', portret: 'portret_nd_veldbuur', tekst: 'Welkom in Tuindorp Oostzaan! Deze huisjes zijn honderd jaar geleden gebouwd voor de werkers van de werven.' },
      { spreker: 'Buurman', portret: 'portret_nd_veldbuur', tekst: 'Iedereen had een tuintje. Groente uit eigen grond. Dat doen we nog steeds.' },
      { spreker: 'Buurman', portret: 'portret_nd_veldbuur', tekst: 'Maar hoor je een motor brullen? Dat is de Grondgraaier, een reuzenbulldozer. Hij wil het hele dorp platgooien voor bouwgrond.' },
    ],
    [ // 6 buurvrouw op het Zonneplein
      { spreker: 'Buurvrouw', portret: 'portret_nd_plein', tekst: 'Dit is het Zonneplein. Onder die poort door kom je in het hart van het dorp.' },
      { spreker: 'Buurvrouw', portret: 'portret_nd_plein', tekst: 'De winkeltjes hier zijn van mensen uit de buurt. Dat houden we zo.' },
    ],
    [ // 7 vrijwilliger bij het Zonnehuis
      { spreker: 'Vrijwilliger', portret: 'portret_nd_zonnehuis', tekst: 'Dit is het Zonnehuis, het buurthuis van het tuindorp. Toneel, koor, soep op woensdag.' },
      { spreker: 'Vrijwilliger', portret: 'portret_nd_zonnehuis', tekst: 'Die bulldozer komt er hier niet langs. Als de buren samen in de deur staan, gaat niemand erdoor.' },
    ],
    [ // 8 bewoonster bij het badhuis
      { spreker: 'Bewoonster', portret: 'portret_nd_badhuis', tekst: 'Vroeger ging het hele dorp hier in bad. Nu wonen en werken er mensen.' },
      { spreker: 'Bewoonster', portret: 'portret_nd_badhuis', tekst: 'Verderop ligt NoordOogst, en daarachter Het Groene Veld. Daar staan De Grote Graaiers. Ze willen ons veld hebben.' },
    ],
  ],
};
