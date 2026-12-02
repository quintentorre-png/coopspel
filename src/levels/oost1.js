// Oost, deel 1: Weesperplein en de Plantage. Ronde 3 (Q, 30-11).
// Gemaakt met project-map art/oost1/stijlgids/level.py (pas dat script aan en draai het opnieuw).
//   0-39     Metrostation Weesperplein (eigen kamer): van het perron MOET je omhoog naar de uitgang.
//   40-95    Weesperplein: metropaviljoen, tramhalte, galerijflat en café om op te klimmen, Carré achter.
//   96-114   Nieuwe Herengracht: over de woonboten.
//   115-141  Grachtenpanden, de Hortus (achtergrond).
//   142-174  Plantage Middenlaan: de stoep is dicht (steigerdoek), dus over de balkons en daken.
//   175-195  Artis, de poort met de gouden adelaars.
//   196-251  Entrepotdok: pakhuizen op de kade, met brede stukken water zonder boten. Over de pakhuizen MOET je.
//   249-261  Kade, rechts het scherm uit: naar de Dapperbuurt (deel 2).
// Vijanden (Q 30-11): ratten in de metro, daarna speculanten, snoeken en parkieten.
//
// Tekens: # grond, P start, N bewoner om mee te praten, C checkpoint, o munt, D deur (twee aan twee).
import { statusQuoScene } from '../systems/StatusQuoScene.js';

export const oost1 = {
  naam: 'Oost 1: Weesperplein en de Plantage',
  art: 'oost1', // plaatjes in assets/oost1/ (erft de held en de mensen van Nieuw-West)
  geenMaatjes: true,  // Q 2-12: in Oost pas wisselen vanaf deel 3 (daar legt de econoom het uit)
  vaardigheden: { zwaard: true }, // het zwaard kreeg je in Nieuw-West
  deurBreedte: { 0: [506, 594] },  // metro-uitgang: het hele donkere vlak van de doorgang (Q)
  uitgangOpen: true,   // rechts het scherm uit = naar deel 2
  volgende: 'oost2',   // ...en daar begint deel 2 (de Dapperbuurt)
  klaarTekst: 'Weesperplein en de Plantage gehaald!',
  randjes: true,       // dun donker randje op alles waar je kunt staan (Q, ronde 3)
  // Status Quo verschijnt hier voor het eerst (Q 1-12): meteen als je uit de metro stapt spreekt hij je aan.
  // Daarna loopt hij weg en duwt de oma bij het tramhokje omver. Alles als korte cutscene: jij kunt niks (Q 1-12).
  systemen: [statusQuoScene({
    x: 53, vloer: 34,
    regels: [
      { tekst: 'Kijk eens aan. Een held met een zwaard, net uit de metro.' },
      { tekst: 'Ik ben Status Quo. Alles blijft zoals het is. Dat is altijd zo geweest.' },
      { tekst: 'Wooncoöperaties? Huizen van de buurt zelf, die nooit te koop komen? Hoe schattig.' },
      { tekst: 'Wonen is een product, en producten hebben een prijs. Loop maar naar De Nieuwe Meent. Het maakt toch niets uit.' },
    ],
    weglopen: { duwX: 64, zegt: 'Opzij, mevrouw. Tijd is geld.', roept: 'Au! Hé!' },
  })],
  // Vaste trap in het metrostation (Q 2-12, naar het fotovel): treden van het perron (rechts) omhoog naar de verdeelhal (links).
  eigenDingen: {
    metrotrap: { b: 192, h: 136, randje: false, vlakken: [], trap: [0, 130, 176, 2] },
  },
  kamers: [
    { naam: 'metro', vanX: 0, totX: 39, top: 10 },
    { naam: 'straat', vanX: 40, totX: 264 },
  ],
  tegelsoorten: [
    { soort: 'platform', vanX: 0, totX: 39 },            // metro: blauwe vloeren met lichte rand
    { soort: 'school', vanX: 94, totX: 95, vanY: 34 },    // kademuren
    { soort: 'school', vanX: 115, totX: 116, vanY: 34 },
    { soort: 'school', vanX: 213, totX: 214, vanY: 34 },
    { soort: 'school', vanX: 224, totX: 224, vanY: 30 },  // kademuurtje (Q 1-12: hoger)
    { soort: 'school', vanX: 225, totX: 225, vanY: 34 },
    { soort: 'school', vanX: 238, totX: 239, vanY: 34 },
    { soort: 'school', vanX: 251, totX: 251, vanY: 30 },  // kademuurtje (Q 1-12: hoger)
    { soort: 'school', vanX: 252, totX: 252, vanY: 34 },
  ],
  dingen: [
    { soort: 'roltrap', x: 9.5, y: 27 },
    { soort: 'metrotrap', x: 32.5, y: 34 },   // vaste betonnen trap van het perron naar de verdeelhal (Q 2-12: geen losse blokken)
    // Weesperplein
    { soort: 'lantaarn', x: 51 },
    { soort: 'zuil', poster: 'cwb', x: 58 },
    { soort: 'tramhokje', x: 65 },
    { soort: 'gevel_flat', x: 74 },
    { soort: 'gevel_cafe', x: 83.5 },
    { soort: 'zuil', poster: '1018', x: 91 },
    { soort: 'lantaarn', x: 94 },
    // Nieuwe Herengracht
    { soort: 'woonboot_a', x: 100, y: 34.5 },
    { soort: 'woonboot_b', x: 109, y: 34.5 },
    { soort: 'gevel_gracht', x: 118 },
    { soort: 'gevel_rood', x: 125.5 },
    // Hortus
    { soort: 'lantaarn', x: 133 },
    { soort: 'zuil', poster: 'meentcoop', x: 139 },
    // Plantage Middenlaan: over de panden
    { soort: 'gevel_wit', x: 145.5 },
    { soort: 'gevel_rood', x: 153.5 },
    { soort: 'gevel_wit_b', x: 161.5 },
    { soort: 'gevel_cafe', x: 169.5 },
    // Artis
    { soort: 'lantaarn', x: 194 },
    // Entrepotdok: twee keer twee pakhuizen, ertussen water zonder boten
    { soort: 'pakhuis', x: 202.5 },
    { soort: 'pakhuis_b', x: 210.5 },
    { soort: 'pakhuis', x: 227.5 },
    { soort: 'pakhuis_b', x: 235.5 },
    { soort: 'pakhuis', x: 255.5 },  // laatste pakhuis: alleen via de daken te halen
  ],
  ladders: [],
  // Vijanden (Q 30-11): ratten in de metro, daarna speculanten; snoeken in het water, halsbandparkieten in de lucht.
  // Plaatjes komen van de art-thread; zolang ze er niet zijn een tijdelijk plaatje.
  vijanden: [
    // Q 30-11: geen ratten op de onderste laag (het perron); daar geeft de bewoonster je de missie.
    { naam: 'Rat', x: 20, vloer: 26 },        // metro, tussenverdieping
    // Q 2-12: meer ratten in de metro, ook beneden op het perron (rechts, ver van de bewoonster).
    { naam: 'Rat', x: 31, vloer: 34 },        // perron, onder de trap
    { naam: 'Rat', x: 36, vloer: 34 },        // perron, bij de voet van de trap
    { naam: 'Rat', x: 9, vloer: 26 },         // tussenverdieping, bij de roltrap
    { naam: 'Rat', x: 15, vloer: 26 },        // tussenverdieping
    { naam: 'Rat', x: 28, vloer: 19 },        // bovenhal
    // Speculanten (Q, was makelaars): de oma bij het tramhokje waarschuwt, één pand later de eerste. Daarna vooral op de daken.
    { naam: 'Speculant', x: 80, vloer: 34 },     // Weesperplein, voor het café
    { naam: 'Speculant', x: 126, vloer: 22.8 },  // dak rood pand na de gracht
    { naam: 'Speculant', x: 146, vloer: 23.4 },  // dak, Plantage Middenlaan
    { naam: 'Speculant', x: 162, vloer: 23.4 },  // dak
    { naam: 'Speculant', x: 189, vloer: 34 },    // bij Artis
    { naam: 'Speculant', x: 203, vloer: 21.75 }, // dak eerste pakhuis
    { naam: 'Speculant', x: 229, vloer: 21.75 }, // dak pakhuis
    { naam: 'Speculant', x: 256, vloer: 21.75 }, // dak laatste pakhuis
    { naam: 'Snoek', x: 105, vloer: 35.5 },   // Nieuwe Herengracht
    { naam: 'Snoek', x: 219, vloer: 35.5 },   // Entrepotdok
    { naam: 'Snoek', x: 243, vloer: 35.5, fase: 0 },    // laatste water: twee om en om (Q)
    { naam: 'Snoek', x: 248, vloer: 35.5, fase: 0.55 },
    { naam: 'Parkiet', x: 80, vloer: 30 },    // Weesperplein
    { naam: 'Parkiet', x: 104, vloer: 28 },   // boven de gracht
    { naam: 'Parkiet', x: 138, vloer: 34 },   // Hortus
    { naam: 'Parkiet', x: 150, vloer: 34 },   // Plantage Middenlaan
    { naam: 'Parkiet', x: 175, vloer: 26 },   // boven de daken
    { naam: 'Parkiet', x: 196, vloer: 28 },   // Artis
    { naam: 'Parkiet', x: 205, vloer: 30 },   // Entrepotdok
    { naam: 'Parkiet', x: 230, vloer: 30 },   // boven de pakhuizen
    { naam: 'Parkiet', x: 246, vloer: 24 },   // boven het laatste water
  ],
  // Geen pop-up-uitleg (Q): bewoners waarschuwen je. De bewoonster op het perron (missie en ratten), de oma die Status Quo
  // omverduwde (die waarschuwt ook voor de speculanten, Q 1-12; de bewoner met koffie is weg).
  // Zij spreken je zelf aan, en pas als je vlak naast ze staat.
  // Q 2-12: druk bij Weesperplein, zoals in het echt. Gewone reizigers en buren (Levelbouwer: omstanders).
  omstanders: [
    { x: 12, vloer: 34, figuur: 'oost_3', wie: 'Reiziger', zegt: 'Die metro is weer eens te laat. Gelukkig is er altijd een volgende.' },
    { x: 17, vloer: 34, figuur: 'oost_fietser', spiegel: true, wie: 'Reiziger', zegt: 'Ik woon hier al twintig jaar. Mijn huur is in die tijd drie keer zo duur geworden.' },
    { x: 23, vloer: 34, figuur: 'oost_1', wie: 'Reiziger', zegt: 'Pas op voor de ratten hoor. Ze zijn hier groter dan mijn kat.' },
    { x: 4, vloer: 26, figuur: 'oost_schoonmaker', wie: 'Schoonmaker', zegt: 'Elke dag poets ik dit station. Dat er iemand oplet, maakt het al de moeite waard.' },
    { x: 24, vloer: 26, figuur: 'oost_5', spiegel: true, wie: 'Reiziger', zegt: 'Ik check even in. O wacht, ik had al uitgecheckt. Of toch niet?' },
    { x: 26, vloer: 19, figuur: 'oost_2', spiegel: true, wie: 'Reiziger', zegt: 'Boven is het nog drukker. Iedereen moet naar zijn werk.' },
    { x: 31, vloer: 19, figuur: 'oost_badjas', wie: 'Buurtbewoner', zegt: 'Ik kom alleen even mijn krant halen. Ja, in mijn badjas. Dat mag in Oost.' },
    { x: 44, vloer: 34, figuur: 'oost_4', wie: 'Buurtbewoner', zegt: 'Altijd druk op het Weesperplein. Trams, metro, fietsers, en nu jij ook nog.' },
    { x: 71, vloer: 34, figuur: 'oost_3', spiegel: true, wie: 'Reiziger', zegt: 'Waar gaat tram 7 ook alweer heen? Nee, laat maar, ik loop wel.' },
    { x: 78, vloer: 34, figuur: 'oost_fietser', wie: 'Fietser', zegt: 'Mijn fiets staat hier ergens. Ergens tussen die tweeduizend andere fietsen.' },
    { x: 89, vloer: 34, figuur: 'oost_5', wie: 'Buurtbewoner', zegt: 'Op de hoek zat vroeger een bakker. Nu is het een kantoor dat niemand gebruikt.' },
  ],
  vanzelfPraten: [2, 4],
  uitroep: [],
  praters: ['oost_student', 'oost_louisa', 'oost_fietser', 'oost_buurvrouw', 'oost_2', 'oost_3', 'oost_4', 'oost_5'],
  kaart: [
    "########################################                                                                                                                                                                                                                                 ",
    "########################################                                                                                                                                                                                                                                 ",
    "########################################                                                                                                                                                                                                                                 ",
    "########################################                                                                                                                                                                                                                                 ",
    "########################################                                                                                                                                                                                                                                 ",
    "########################################                                                                                                                                                                                                                                 ",
    "########################################                                                                                                                                                                                                                                 ",
    "########################################                                                                                                                                                                                                                                 ",
    "########################################                                                                                                                                                                                                                                 ",
    "########################################                                                                                                                                                                                                                                 ",
    "########################################                                                                                                                                                                                                                                 ",
    "########################################                                                                                                                                                                                                                                 ",
    "#                                      #                                                                                                                                                                                                                                 ",
    "#                                      #                                                                                                                                                                                                                                 ",
    "#                                      #                                                                                                                                                                                                                                 ",
    "#                                      #                                                                                                                                                                                                                                 ",
    "#                                      #                                                                                                                                                                                                                                 ",
    "#                     ooooo            #                                                                                                                                                                                                                                 ",
    "#                    N            D    #                                                                                                                                                                                                                                 ",
    "#                 ######################                                                                             ooo                                                                                                                                                 ",
    "#                 ######################                                                                                                         o o o o o o o o o o o o o o                         o  o  o  o  o  o  o  o  o  o  o  o  o  o  o  o  o  o                ",
    "#                                      #                                                                                                                                                                                                                                 ",
    "#                                      #                              ooooooooo                                                                                                                                                                                          ",
    "#                                      #                                         o o o                                                                                                                                                                                   ",
    "#                                      #                                                                                                                                                                                                                                 ",
    "#                                      #           o                                                                                 o                      ####                                  o                                                                      ",
    "###########################  ooo       #                                                                                                                    ####                                                                                                         ",
    "###########################            #                                                                                                                    ####                                                                                                         ",
    "#                                 ooo  #                                                                                                                    ####                                                                                                         ",
    "#                                      #                       ooooo                                                                                        ####                                                                                                         ",
    "#                                      #                                                                                                                    ####                                                                #                          #             ",
    "#                                      #                                                           ooo      ooo                                             ####                                                                #                          #             ",
    "#                                      #                                                                                                                    ####                                                                #                          #             ",
    "#  P   N                               #   D    N     C         N                        N                                         C    N                   ####                C               N  C   N                        # C                        #             ",
    "################################################################################################                   ####################################################################################################         ################           ##############",
    "################################################################################################                   ####################################################################################################         ################           ##############"
  ],
  bordjes: [
    { x: 7, y: 30, tekst: 'metro Weesperplein' },
    { x: 30, y: 25, tekst: 'naar boven!' },
    { x: 56, y: 29, tekst: 'Weesperplein' },
    { x: 105, y: 28, tekst: 'Nieuwe Herengracht' },
    { x: 136, y: 28, tekst: 'Hortus Botanicus' },
    { x: 150, y: 18.5, tekst: 'Plantage Middenlaan' },
    { x: 218, y: 17, tekst: 'Entrepotdok' },
    { x: 262, y: 29, tekst: 'naar de Dapperbuurt  >>' },
  ],
  // Gesprekken, in volgorde van de N's in de kaart.
  gesprekken: [
    // Teksten uit het vijandendoc (Verhaal, 30-11). Volgorde: van boven naar beneden, dan van links naar rechts.
    [ // 1 metro, bovenaan de roltrap
      { spreker: 'Student', portret: 'portret_oost_student', tekst: 'Ben jij ook op weg naar boven? Ik woon al drie jaar bij mijn moeder.' },
      { spreker: 'Student', portret: 'portret_oost_student', tekst: 'Niet erg hoor. Maar ik sta op twaalf wachtlijsten.' },
    ],
    [ // 2 metro, perron: de bewoonster geeft de missie (praat zelf)
      // Q 30-11: de bewoonster van deel 5 (gebaseerd op de voorzitter van het platform wooncoöperaties) geeft je de missie.
      { spreker: 'Bewoonster', portret: 'portret_oost_louisa', tekst: 'Hé, daar ben je! De CWB-man zei al dat je zou komen. Welkom in Oost.' },
      { spreker: 'Bewoonster', portret: 'portret_oost_louisa', tekst: 'Eerst even: boven in de metro lopen ratten rond. Spring erop of geef ze een tik, dan zijn ze even van de kaart.' },
      { spreker: 'Bewoonster', portret: 'portret_oost_louisa', tekst: 'En buiten duiken de parkieten op je af, en in de grachten springen snoeken omhoog. Die zie je hier vaker dan een betaalbaar huis.' },
      { spreker: 'Bewoonster', portret: 'portret_oost_louisa', tekst: 'Huizen hier worden opgekocht door beleggers. Speculanten kopen ze op, laten ze leeg staan en verkopen ze duurder door. Buren moeten weg.' },
      { spreker: 'Bewoonster', portret: 'portret_oost_louisa', tekst: 'Maar bij De Nieuwe Meent bouwen bewoners samen een huis dat nooit te koop komt: een wooncoöperatie.' },
      { spreker: 'Bewoonster', portret: 'portret_oost_louisa', tekst: 'De Oude Economie wil dat huis inpikken. Loop door Oost naar De Nieuwe Meent en help ons. Ik zie je daar!' },
    ],
    [ // 3 net buiten de metro
      { spreker: 'Fietser', portret: 'portret_oost_fietser', tekst: 'Sorry, sorry! Moet door, heb een bezichtiging met 80 andere mensen.' },
    ],
    [ // 4 bij het tramhokje (praat zelf): Status Quo duwde haar net omver (Q 1-12)
      { spreker: 'Buurvrouw', portret: 'portret_oost_buurvrouw', tekst: 'Au... Zag je dat, jongen? Die man in dat pak duwde me gewoon omver.' },
      { spreker: 'Buurvrouw', portret: 'portret_oost_buurvrouw', tekst: 'Zo gaat het hier steeds. Wie geen geld heeft, moet opzij. Welkom in Oost.' },
      // Q 1-12: de oma vertelt nu ook over de speculanten (de bewoner met koffie staat er niet meer).
      { spreker: 'Buurvrouw', portret: 'portret_oost_buurvrouw', tekst: 'En pas op, verderop lopen speculanten! Die kopen huizen niet om erin te wonen. Ze kopen, wachten tot de prijs stijgt en verkopen weer.' },
      { spreker: 'Buurvrouw', portret: 'portret_oost_buurvrouw', tekst: "Ze gooien met bordjes die als een boemerang terugkomen. Sla zo'n bordje terug, dan krijgen ze hun eigen winst tegen hun kop." },
    ],
    [
      { spreker: 'Buurtbewoner', portret: 'portret_oost_2', tekst: 'Zie je die zuil? Buurtorganisatie 1018.' },
      { spreker: 'Buurtbewoner', portret: 'portret_oost_2', tekst: 'Van en voor de buurt: de Plantage, de Weesperbuurt en de eilanden. Ze maken zelfs een eigen buurtblad.' },
    ],
    [
      { spreker: 'Buurman', portret: 'portret_oost_3', tekst: 'Daar achter ligt de Hortus Botanicus. Die tuin is er al sinds 1638!' },
      { spreker: 'Buurman', portret: 'portret_oost_3', tekst: 'Verderop is de stoep dicht, ze zijn aan het verbouwen. Over de balkons dan maar.' },
    ],
    [
      { spreker: 'Buurvrouw', portret: 'portret_oost_4', tekst: 'De poort van Artis, met de gouden adelaars. Die kent iedereen in Amsterdam.' },
    ],
    [
      { spreker: 'Bewoner', portret: 'portret_oost_5', tekst: 'Het Entrepotdok. Vroeger pakhuizen vol handelswaar, nu wonen er mensen.' },
      { spreker: 'Bewoner', portret: 'portret_oost_5', tekst: 'Verderop ligt er water tussen de pakhuizen, en geen boot te zien. Over de gevels, en niet in het water vallen!' },
    ],
  ],
};
