// Level 1: Nieuw-West. Je loopt van station Lelylaan door je eigen wijk naar de buurtkamer (RuParé)
// en leert onderweg de besturing. Binnen legt de coöperatieman uit waar het om gaat
// en krijg je het coöperatiezwaard.
//
// Q, 29-11 (na ronde 8): terug naar de basis van ronde 6, korter, vier delen die echt anders zijn:
//   0-69     Station Lelylaan (Q 2-12, fotoverslag): je begint op het perron van het metroviaduct, de metro rijdt weg,
//            via de rode trap naar beneden. Daarna de tuinstad: klimrek op zand, wit bruggetje over de sloot.
//   70-149   Osdorpplein, markt: klinkers, marktbezoekers met winkelwagens, zakenmensen. Van kraam naar kraam,
//            en op het dak van de muurschildering.
//   150-239  Sloterpark en Sloterplas: gras, water met bootjes, parkgangers, fatbikes, meeuwen. 
//   240-289  RuParé en de buurtkamer.
// Klimmen alleen op dingen op mensmaat (halte, lantaarnpaal, kraam, vrachtwagen, steiger, letters).
// Grote gebouwen staan alleen op de achtergrond.
//
// Tekens: # grond, P start, N bewoner om mee te praten, C checkpoint, o munt, D deur,
// M de coöperatieman (gesprek eindigt het level), r Rat, z Zakenman, m Meeuw, b Bewoner,
// a Forens, q Marktbezoeker, y Parkganger,
// w Winkelwagen (van de bewoner ernaast; op hol als een zakenpersoon die bewoner opzij duwt), f Fatbike (verkeer).

// Romée Smithuis (Meentcoop), getekend naar een foto (Q, 30-11).
import { maakDrietal } from '../systems/Drietal.js';
import { maakOefenplein } from '../systems/Oefenplein.js';
import { maakMetroVertrek, maakTramLaan } from '../systems/MetroVertrek.js';
import { maakAankomst } from '../systems/Aankomst.js';

const FIGUUR_ROMEE = 'romee';
const PORTRET_ROMEE = 'portret_romee';

export const nieuwwest = {
  naam: 'Nieuw-West',
  art: 'nieuwwest', // plaatjes in assets/nieuwwest/ (met ?grijs in de link: grijze blokjes)
  // Wisselen van figuur (Q 2-12, nieuwste): pas op het oefenplein helemaal rechts. Daar legt de Ru Paré-vrouw het uit
  // en staan de twee anderen klaar (systems/Maatjes.js). Eerder in het level kan het nog niet.
  wisselVanaf: 326,
  maatjesPlek: [343, 349],
  // Op het oefenplein komen steeds weer zakenmensen aanlopen, nooit vlak bij jou (systems/Oefenplein.js).
  oefenplein: { vanX: 326, totX: 389, startX: 338, soort: 'Zakenman', max: 2, elke: 2200 },
  vaardigheden: { zwaard: false }, // dubbelsprong mag wel (Q, ronde 5)
  zwaardNaGesprek: true,
  // Met z'n vijven in Ru Paré (Q 1-12): de twee andere speelbare figuren komen na jou binnen en krijgen tegelijk
  // hun spullen. Daarna blijven de twee anderen als maatjes staan (systems/Drietal.js, systems/Maatjes.js).
  systemen: [maakDrietal, maakOefenplein, maakMetroVertrek, maakTramLaan, maakAankomst],
  // Q 2-12: de Coöperatievrouw staat op het perron en loopt meteen naar je toe (filmpje, niet over te slaan).
  aankomst: { prater: 1, afstand: 34, wacht: 900 },
  // Binnenkomst (Q 2-12, fotoverslag A): je stapt uit metro 50 op het perron van Lelylaan, en hij rijdt weg.
  // Tram over de grasbaan van de Cornelis Lelylaan, in de achtergrond (laag 3, rails op y 184).
  tramLaan: { beeld: 'tram_lelylaan', factor: 0.6, y: 185, van: -100, tot: 500, duur: 15000, elke: 6000 },
  metroVertrek: { beeld: 'metro_m5', y: 98, vanX: 70, knip: 612, wacht: 1400, elke: 26000 },
  drietal: { kamer: 'buurtkamer' },
  // Naast de coöperatieman (M) staat de Ru Paré-vrouw; zij praat mee (zelfde gesprek). dx in tegels.
  missieNaast: { figuur: 'ruparevrouw', dx: -2.5 },
  // Na de eerste zakenman die je met het zwaard bekeert: even uitleg van de held zelf (Q 1-12, Q 2-12).
  eersteKoZin: { soort: 'Zakenman', tekst: [
    'Kijk! Onder dat pak zat gewoon een buurman.',
    'Ons zwaard maakt van vijanden weer buren.',
    'Zo laten we zien dat een andere wereld mogelijk is!',
  ] },
  // Vanaf deze tegel ben je veilig: vijanden en wat ze gooien komen niet bij de deur van de buurtkamer.
  veiligVanaf: 242,
  veiligTot: 286, // buiten achter de buurtkamer mag je weer vechten (oefenen met het zwaard)
  // Twee kamers: de straat en de buurtkamer. De camera blijft binnen de kamer waar je bent.
  kamers: [
    { naam: 'straat', vanX: 0, totX: 250, boven: 96 }, // boven: zo ver mag de camera boven het scherm komen (laag, Q: geen gaten zien)
    { naam: 'buurtkamer', vanX: 251, totX: 285 },
    { naam: 'buiten', vanX: 286, totX: 389, boven: 96 }, // achter Ru Paré, daarna het oefenplein (326-389)
  ],
  lageCamera: [[0, 40]], // station Lelylaan: altijd het hele viaduct in beeld
  gevel: { vanX: 236, totX: 250, vanY: 4 },
  // Ru Paré binnen (Q 1-12, naar foto's): de oude gymzaal, dubbel hoog. De tussenverdieping met de kassen is getekend,
  // de tegels eronder zijn onzichtbaar (alleen om op te staan).
  onzichtbaar: [{ vanX: 253, totX: 259, y: 6 }],
  // Q (30-11): met het zwaard ga je door de achterdeur naar buiten, oefent daar, en loopt rechts het scherm uit.
  deurPlaatje: 'deur_groot', // houten deuren op de maat van de held (Q 30-11)
  slotDeuren: [2],     // deze deur (en zijn tweeling) gaat pas open als je het zwaard hebt
  uitgangRechts: true, // rechts het scherm uit = level gehaald
  naMissie: [
    { spreker: 'Ru Paré-vrouw', portret: 'portret_ruparevrouw', tekst: 'Achter de achterdeur lopen een paar zakenmensen. Test het maar uit!' },
  ],
  zwaardKlaarTekst: 'Jullie zijn met z\'n drieën! Ga door de achterdeur naar buiten.',
  tegelsoorten: [
    { soort: 'vloer', vanX: 253, totX: 275, vanY: 12, totY: 12 },
    { soort: 'school', vanX: 251, totX: 285 },
    { soort: 'platform', totY: 11 },
    { soort: 'markt', vanX: 70, totX: 149 },
    { soort: 'park', vanX: 150, totX: 234 }, // daarna het pleintje voor RuParé
    { soort: 'park', vanX: 326, totX: 389 }, // het oefenplein
  ],
  // RuParé: de trap (treetjes) loopt van de stoep naar het bordes voor de glazen puien, 2 tegels hoog.
  // Daar zit de ingang (de D op rij 9). Het hek van het bordes komt vóór je als je erop staat.
  eigenDingen: {
    // Station Lelylaan (Q 2-12, fotoverslag 1a): het betonnen metroviaduct. Perron bovenop, rode trap naar de straat.
    // Gemaakt met tools/nieuwwest/maak_viaduct.py. Beeld-x = wereld-x (x: 20.25).
    viaduct_lelylaan: { b: 664, h: 196, zak: 4, randje: false, vlakken: [[0, 356, 116]], trap: [356, 116, 466, 4], trapAlleenHeld: true },
    viaduct_lelylaan_achter: { b: 664, h: 196, zak: 4, vlakken: [] },
    rupare: { b: 282, h: 134, zak: 7, randje: false, vlakken: [[74, 204, 39]], trap: [18, 7, 74, 39], trapAlleenHeld: true, // de jogger liep de trap op en kwam vast te zitten (Q 1-12)
      hekjesUitPlaatje: true, hekjes: [[74, 205, 51, 40]] },
    // De achterkant van Ru Paré rond de achterdeur (Q 2-12: geen deur meer die los in de lucht staat). Achter de deur.
    // Tuinstad (tools/nieuwwest/maak_tuinstad.py): wit betonnen bruggetje met blauwe leuning, en een klimrek.
    witbrug: { b: 144, h: 40, zak: 2, randje: false, vlakken: [[28, 115, 12]], trappen: [[0, 2, 28, 12], [115, 12, 143, 2]] },
    klimrek: { b: 120, h: 64, zak: 4, vlakken: [[8, 44, 30], [36, 76, 48], [68, 108, 34], [88, 112, 18], [8, 44, 17], [36, 76, 26], [68, 108, 19]] },
    muurwand: { b: 256, h: 72, zak: 3, vlakken: [[0, 255, 63]] }, // tools/nieuwwest/maak_osdorp.py
    rupare_achter: { b: 80, h: 134, zak: 7, vlakken: [] },
  },
  // Dingen om op te klimmen (zie src/systems/Dingen.js): x = midden in tegels.
  dingen: [
    // Station Lelylaan: het viaduct, met de overkant van het perron erachter (achter de metro).
    { soort: 'viaduct_lelylaan_achter', x: 20.25, diepte: -4 },
    { soort: 'viaduct_lelylaan', x: 20.25 },
    // De tuinstad van Van Eesteren (Q 2-12, fotoverslag 2a, 2b): klimrek op het zand en een wit bruggetje over de sloot.
    { soort: 'zuil', poster: 'cwb', x: 37.5 },                 // CWB 1 van 3 (posterplan ronde 3)
    { soort: 'lamp', x: 41 },
    { soort: 'zuil', poster: 'debundel', x: 43.5 }, // De Bundel (Q 1-12), met de NPC ernaast
    { soort: 'klimrek', x: 51 },
    { soort: 'witbrug', x: 60 },
    { soort: 'zuil', poster: 'meentcoop', x: 66 },   // was Cinema De Vlugt (Q 2-12: weg)
    // Osdorpplein, markt
    { soort: 'container', x: 74 },
    { soort: 'vrachtwagen', x: 83 },
    { soort: 'zuil', poster: 'vrouwaanhetij', x: 92 }, // Vrouw aan het IJ, vrouwen- en meidencentrum (Q 2-12)
    { soort: 'muurwand', x: 104.5, diepte: -2.5 }, // de muurschildering achter de markt; dak om op te staan (Q 2-12, 3b)
    { soort: 'kraam_rood', x: 97 },
    { soort: 'kraam_blauw', x: 102 },
    { soort: 'kraam_rood', x: 107 },
    { soort: 'kraam_blauw', x: 112 },
    { soort: 'zuil', poster: 'meentcoop', x: 116 },
    { soort: 'steiger', x: 123 },
    { soort: 'kraam_rood', x: 131 },
    { soort: 'kraam_blauw', x: 136 },
    { soort: 'kraam_rood', x: 141 },
    { soort: 'lamp', x: 146 },
    // Sloterpark en Sloterplas
    { soort: 'ylamp', x: 155 },
    { soort: 'zuil', poster: 'desering', x: 158 },            // De Sering (posterplan ronde 3, Q 2-12)
    { soort: 'boot', x: 164.5, y: 12.95 },
    { soort: 'bouwplaats', x: 181 },               // wooncoöperatie Eureka! in aanbouw (alleen decor)
    { soort: 'ylamp', x: 196 },
    { soort: 'boot', x: 203, y: 12.95 },
    { soort: 'boot', x: 209.5, y: 12.95 },
    // Q 2-12: geen grote letters hier; dit stuk weer zoals het was.
    { soort: 'ylamp', x: 218 },
    { soort: 'zuil', poster: 'tuinenvanwest', x: 221.5 },
    { soort: 'bbq', x: 226 },                       // de barbecue van de buurman (Q 30-11)
    { soort: 'zuil', poster: 'rupare', x: 229 },
    // RuParé (Q 1-12): groot gebouw, met de stalen trap omhoog naar de ingang op het bordes (tools/rupare).
    { soort: 'rupare', x: 241.6875 },
    // Buiten achter de buurtkamer: oefenen met het zwaard
    { soort: 'rupare_achter', x: 288, diepte: -4 },
    { soort: 'zuil', poster: 'kaskantine', x: 301 },
    { soort: 'lamp', x: 312 },
    // Het oefenplein: wisselen van figuur en oefenen op zakenmensen (Q 2-12).
    { soort: 'ylamp', x: 330 },
    { soort: 'zuil', poster: 'renieuwwest', x: 357 },
    { soort: 'ylamp', x: 366 },
    { soort: 'zuil', poster: 'commonsnetwork', x: 377 },
  ],
  // Losse ladders: x = midden in tegels, van = bovenkant, tot = onderkant (in tegels).
  ladders: [],
  // Wie er staat bij de N's (in volgorde): echte figuren in plaats van grijze blokjes (Q, 30-11).
  vanzelfPraten: [1, 6], // de Coöperatievrouw bij de metro en de Ru Paré-vrouw op het oefenplein spreken je zelf aan
  praters: [FIGUUR_ROMEE, 'debundel', 'prater_2', 'eureka_han', 'prater_4', 'ruparevrouw'],
  // Munten die hoger liggen dan de kaart (boven het scherm): x en y in tegels.
  extraMunten: [
    { x: 41, y: -1 },
    { x: 121, y: -2 }, { x: 122, y: -2.5 }, { x: 123, y: -2.7 }, { x: 124, y: -2.5 }, { x: 125, y: -2 },
  ],
  kaart: [
    "#                                                                                                                                                                                                                                                          ###################################                                                                                                        ",
    "#                                                                                                                                                                                                                                                          ##                      ###########                                                                                                        ",
    "#                                                                                                                                                                                                                                                          ##                      ###########                                                                                                        ",
    "#       ooooo                                                                                                                                                                                                                                              ##                      ###########                                                                                                        ",
    "#     P          N                                                                                                                                                                                                                                         ##                      ###########                                                                                                        ",
    "#                                                  o                                                                                                                                                                                                       ##                      ###########                                                                                                        ",
    "#                                                                               oooooo          oooooooooooooooo                                                                                                                                           #########               ###########                                                                                                        ",
    "#                                                                                                                                                                                                                                                          ##                      ###########                                                                                                        ",
    "#                                                                                                                                ooooooooooooo                   ooooooo                                 ooooooooooo                                       ##                      ###########              oooooo                                                                                    ",
    "#                                                                                                                                                                                                                                                 D        ##                      ###########                                                                                                        ",
    "#                                                                                                                                                                                                                                                          ##                      ###########                                                                                                        ",
    "#                   a                C    a   N   a                m          a           q w  C     z      m    q    N         q w   z       q       C  y    m                 y             fN  y                    C    y   N    y   C                 ##  D             M   D ###########   D  C       z        z      z  m        C    N                                                        ",
    "#################################   ######################     #################################################################################################         ###############################             #################################################################################################################################################################################",
    "#################################   ######################     #################################################################################################         ###############################             #################################################################################################################################################################################",
  ],
  bordjes: [
    { x: 46, y: 8, tekst: 'X = knuffelen' },
    { x: 62, y: 9, tekst: 'omlaag = bukken' },
    { x: 70, y: 8, tekst: 'omlaag + springen: eraf' },
    { x: 88, y: 9, tekst: 'markt Osdorpplein' },
    { x: 151, y: 8, tekst: 'Sloterpark' },
    { x: 172, y: 9, tekst: 'pas op: fatbikes!' },
    { x: 185, y: 3.5, tekst: 'wooncoöperatie Eureka!' },
    { x: 324, y: 8, tekst: 'oefenplein: samen oefenen' },
    { x: 385, y: 8, tekst: 'naar het volgende level  >>' },
    { x: 263, y: 2.6, tekst: 'de buurtkamer' },
  ],
  // Gesprekken met buurtbewoners, in volgorde van de N's in de kaart.
  gesprekken: [
    // Romée Smithuis van Meentcoop wacht je op bij de metro (Q, 30-11). Ze spreekt je zelf aan.
    [
      { spreker: 'Coöperatievrouw', portret: PORTRET_ROMEE, tekst: 'Hé {naam}, daar ben je! Welkom in Nieuw-West.' },
      { spreker: 'Coöperatievrouw', portret: PORTRET_ROMEE, tekst: 'Ik ben van Meentcoop. Dat is een vereniging van Amsterdamse coöperaties.' },
      { spreker: 'Coöperatievrouw', portret: PORTRET_ROMEE, tekst: 'Wij hebben een opdracht voor je, van Community Wealth Building in RuParé.' },
      { spreker: 'Jij', tekst: 'RuParé? Waar is dat?' },
      { spreker: 'Coöperatievrouw', portret: PORTRET_ROMEE, tekst: 'Gewoon rechtdoor, door de wijk. Ga daarheen en kijk wat er speelt.' },
      { spreker: 'Coöperatievrouw', portret: PORTRET_ROMEE, tekst: 'Pas op voor die types in pak. Die duwen iedereen opzij, behalve hun eigen aandeelhouders.' },
      { spreker: 'Coöperatievrouw', portret: PORTRET_ROMEE, tekst: 'En de meeuwen willen je broodje. Ze vragen het niet netjes, net als de huisjesmelkers.' },
      { spreker: 'Coöperatievrouw', portret: PORTRET_ROMEE, tekst: 'O, en de fatbikes hier rijden overal doorheen. Zelfs dwars door de bestemmingsplannen.' },
      { spreker: 'Coöperatievrouw', portret: PORTRET_ROMEE, tekst: 'Succes!' },
    ],
    // De Bundel (Q 1-12): wooncoöperatie in Nieuw-West, 132 woningen, minstens de helft voor mensen uit de buurt.
    // Ze staat bij de poster; praten mag, hoeft niet.
    [
      { spreker: 'De Bundel', portret: 'portret_debundel', tekst: 'Hoi {naam}! Zie je die poster? Dat zijn wij: De Bundel.' },
      { spreker: 'De Bundel', portret: 'portret_debundel', tekst: 'Een wooncoöperatie hier in Nieuw-West. 132 woningen, samen gebouwd en samen beheerd.' },
      { spreker: 'De Bundel', portret: 'portret_debundel', tekst: 'Minstens de helft is voor mensen die hier al wonen of werken. Zo blijft de buurt van de buurt.' },
      { spreker: 'Jij', tekst: 'Dus geen huisjesmelker die de huur opdrijft?' },
      { spreker: 'De Bundel', portret: 'portret_debundel', tekst: 'Precies. Alleen bewoners die samen beslissen. Los ben je een takje, samen een bundel!' },
    ],
    // Markt op het Osdorpplein: eten uit de hele wereld.
    [
      { spreker: 'Marktkoopvrouw', portret: 'portret_prater_2', tekst: 'Hé jij! Proef eens: msemen, vers van de plaat.' },
      { spreker: 'Jij', tekst: 'Mmm! Wat lekker. Mag ik er nog een?' },
      { spreker: 'Marktkoopvrouw', portret: 'portret_prater_2', tekst: 'Turks brood, roti, baklava, kibbeling. Op dit plein eet je de hele wereld rond.' },
    ],
    // Initiatiefnemer = Han de Jong (likeness, Q 2-12, altijd in zijn kleurige blousje; geen naam in beeld). Wooncoöperatie Eureka! (Slotermeer, Research ronde 8): 100 woningen, CO2-neutraal, betaald met obligettes van buurtgenoten.
    [
      { spreker: 'Initiatiefnemer Eureka!', portret: 'portret_eureka_han', tekst: 'Hé {naam}! Leuk je hier te zien!' },
      { spreker: 'Jij', tekst: 'Mooi blousje!' },
      { spreker: 'Initiatiefnemer Eureka!', portret: 'portret_eureka_han', tekst: 'Haha, die heb ik altijd aan. Zo herkent de hele bouwplaats me.' },
      { spreker: 'Initiatiefnemer Eureka!', portret: 'portret_eureka_han', tekst: 'Dit wordt Eureka!, ons huis. Honderd woningen, en we bouwen het samen als wooncoöperatie.' },
      { spreker: 'Jij', tekst: 'Samen? Van wie is het dan?' },
      { spreker: 'Initiatiefnemer Eureka!', portret: 'portret_eureka_han', tekst: 'Van ons allemaal. De buurt heeft meebetaald met obligettes. Van baby tot opa van honderd woont hier straks.' },
      { spreker: 'Initiatiefnemer Eureka!', portret: 'portret_eureka_han', tekst: 'Groet ze in de buurtkamer van me.' },
    ],
    // Picknick aan de Sloterplas.
    [
      { spreker: 'Buurman', portret: 'portret_prater_4', tekst: 'Zondag barbecueën we hier met de hele flat. Kom je ook?' },
      { spreker: 'Buurman', portret: 'portret_prater_4', tekst: 'Iedereen neemt iets mee. Zo eet niemand alleen. En ik doe de saus, want mijn saus is legendarisch.' },
    ],
    // Oefenplein (Q 2-12): de Ru Paré-vrouw legt uit dat je kunt wisselen.
    [
      { spreker: 'Ru Paré-vrouw', portret: 'portret_ruparevrouw', tekst: 'Hé {naam}, wacht even! Je hoeft het niet alleen te doen.' },
      { spreker: 'Ru Paré-vrouw', portret: 'portret_ruparevrouw', tekst: 'Jullie zijn met z\'n drieën, en iedereen kan iets anders.' },
      { spreker: 'Ru Paré-vrouw', portret: 'portret_ruparevrouw', tekst: 'Loop naar een van de anderen toe en druk omhoog. High five, en jullie wisselen!' },
      { spreker: 'Ru Paré-vrouw', portret: 'portret_ruparevrouw', tekst: 'Kijk, daar komen weer zakenmensen aan. Probeer maar!' },
    ],
  ],
  // Wat iemand zegt na een knuffel (teksten van het Verhaal-spoor).
  knuffelZinnen: {
    Bewoner: [
      'Zo, die had ik nodig vandaag.',
      'Haha, jij ook een fijne dag!',
      'Doe de groeten aan je moeder!',
      'Eindelijk iemand die gedag zegt hier.',
      'Rustig, mijn boodschappen!',
      'Kom je straks ook naar de buurtkamer?',
      'Ken ik jou? Maakt niet uit, dankjewel.',
      'Wollah, wat een knuffel.',
      'Mijn huur gaat weer omhoog. Dit helpt even.',
      'Jij bent toch die jongen van de sportschool?',
    ],
    Zakenman: [
      'Dit... staat niet in mijn agenda.',
      'Is dit... warmte? Ik voel me raar.',
      'Knuffels hebben geen rendement!',
      'Mijn bonus voelt ineens zo leeg.',
      'Ik bel mijn advocaat. Straks. Eerst even liggen.',
      'Nee! Niet zwak worden!',
      'Ik denk... dat ik mijn moeder ga bellen.',
      'Dit gaat ten koste van de kwartaalcijfers.',
    ],
  },
  // Wat bewoners zeggen als een zakenman ze omverduwt (Q, ronde 7).
  duwZinnen: {
    Bewoner: [
      'Hé! Ik woon hier, hoor!',
      'Au! Mijn boodschappen!',
      'Pak gewoon een rondje om, man.',
      'Haast jij je maar naar je vergadering.',
      'Dit is mijn stoep, niet jouw kantoor!',
      'Zo, en sorry zeggen kan zeker niet?',
    ],
  },
  // Het gesprek bij M (teksten van het Verhaal-spoor). Daarna krijg je het zwaard en is het level klaar.
  // Ru Paré-vrouw en de Community Wealth Building man geven je samen de missie en het zwaard (Q 1-12). Q 2-12: korter en minder om beurten.
  missie: [
    { spreker: 'Jij', tekst: 'Ze zeiden dat ik me hier moest melden?' },
    { spreker: 'Ru Paré-vrouw', portret: 'portret_ruparevrouw', tekst: 'Welkom in Ru Paré, {naam}! Vroeger een school, nu van de buurt. Hier regelen we het samen.' },
    { spreker: 'Ru Paré-vrouw', portret: 'portret_ruparevrouw', tekst: 'Samen eigenaar, samen beslissen. En wat het oplevert, blijft in de wijk.' },
    { spreker: 'Community Wealth Building man', portret: 'portret_cwb-man', tekst: 'Maar sommigen willen dat tegenhouden. In Oost kopen beleggers de huizen op. Daar moeten jullie heen.' },
    { spreker: 'Community Wealth Building man', portret: 'portret_cwb-man', tekst: 'Daarom krijgen jullie coöperatieve wapens: een zwaard, bokshandschoenen en twee zonneschijven.' },
    { spreker: 'Community Wealth Building man', portret: 'portret_cwb-man', tekst: 'Daarmee laten jullie zien dat een andere wereld mogelijk is.' },
    { spreker: 'Jij', tekst: 'Komt goed. Samen.' },
  ],
};
