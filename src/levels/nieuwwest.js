// Level 1: Nieuw-West. Je loopt van station Lelylaan door je eigen wijk naar de buurtkamer (RuParé)
// en leert onderweg de besturing. Binnen legt de coöperatieman uit waar het om gaat
// en krijg je het coöperatiezwaard.
//
// Q, 29-11 (na ronde 8): terug naar de basis van ronde 6, korter, vier delen die echt anders zijn:
//   0-69     Station Lelylaan: tegels, forenzen, ratten, een meeuw. Tramhalte, container, lantaarnpaal.
//   70-149   Osdorpplein, markt: klinkers, marktbezoekers met winkelwagens, zakenmensen. Van kraam naar kraam.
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

const FIGUUR_ROMEE = 'romee';
const PORTRET_ROMEE = 'portret_romee';

export const nieuwwest = {
  naam: 'Nieuw-West',
  art: 'nieuwwest', // plaatjes in assets/nieuwwest/ (met ?grijs in de link: grijze blokjes)
  vaardigheden: { zwaard: false }, // dubbelsprong mag wel (Q, ronde 5)
  zwaardNaGesprek: true,
  // Met z'n vijven in Ru Paré (Q 1-12): de twee andere speelbare figuren komen na jou binnen en krijgen tegelijk
  // hun spullen. Daarna blijven de twee anderen als maatjes staan (systems/Drietal.js, systems/Maatjes.js).
  systemen: [maakDrietal],
  drietal: { kamer: 'buurtkamer' },
  // Naast de coöperatieman (M) staat de Ru Paré-vrouw; zij praat mee (zelfde gesprek). dx in tegels.
  missieNaast: { figuur: 'ruparevrouw', dx: -2.5 },
  // Na de eerste zakenman die je met het zwaard neerhaalt (Q 1-12).
  eersteKoZin: { soort: 'Zakenman', tekst: 'Wauw. Die moet even bijkomen van al die solidariteit!' },
  // Vanaf deze tegel ben je veilig: vijanden en wat ze gooien komen niet bij de deur van de buurtkamer.
  veiligVanaf: 242,
  veiligTot: 286, // buiten achter de buurtkamer mag je weer vechten (oefenen met het zwaard)
  // Twee kamers: de straat en de buurtkamer. De camera blijft binnen de kamer waar je bent.
  kamers: [
    { naam: 'straat', vanX: 0, totX: 250, boven: 96 }, // boven: zo ver mag de camera boven het scherm komen (laag, Q: geen gaten zien)
    { naam: 'buurtkamer', vanX: 251, totX: 285 },
    { naam: 'buiten', vanX: 286, totX: 325, boven: 96 },
  ],
  gevel: { vanX: 236, totX: 250, vanY: 4 },
  // Ru Paré binnen (Q 1-12, naar foto's): de oude gymzaal, dubbel hoog. De tussenverdieping met de kassen is getekend,
  // de tegels eronder zijn onzichtbaar (alleen om op te staan).
  onzichtbaar: [{ vanX: 253, totX: 259, y: 6 }],
  // Q (30-11): met het zwaard ga je door de achterdeur naar buiten, oefent daar, en loopt rechts het scherm uit.
  deurPlaatje: 'deur_groot', // houten deuren op de maat van de held (Q 30-11)
  slotDeuren: [2],     // deze deur (en zijn tweeling) gaat pas open als je het zwaard hebt
  uitgangRechts: true, // rechts het scherm uit = level gehaald
  naMissie: [
    { spreker: 'Community Wealth Building man', portret: 'portret_cwb-man', tekst: 'Jullie gaan om de beurt. De andere twee wachten bij het begin van elk stuk.' },
    { spreker: 'Ru Paré-vrouw', portret: 'portret_ruparevrouw', tekst: 'Wisselen? Loop naar elkaar toe en druk omhoog. Een high five, en jullie ruilen.' },
    { spreker: 'Ru Paré-vrouw', portret: 'portret_ruparevrouw', tekst: 'Ga maar door de achterdeur naar buiten.' },
    { spreker: 'Community Wealth Building man', portret: 'portret_cwb-man', tekst: 'Oefen daar even met jullie spullen, en dan op naar Oost. Succes!' },
  ],
  zwaardKlaarTekst: 'Jullie zijn met z\'n drieën! Ga door de achterdeur naar buiten.',
  tegelsoorten: [
    { soort: 'vloer', vanX: 253, totX: 275, vanY: 12, totY: 12 },
    { soort: 'school', vanX: 251, totX: 285 },
    { soort: 'platform', totY: 11 },
    { soort: 'markt', vanX: 70, totX: 149 },
    { soort: 'park', vanX: 150, totX: 234 }, // daarna het pleintje voor RuParé
  ],
  // RuParé: de trap (treetjes) loopt van de stoep naar het bordes voor de glazen puien, 2 tegels hoog.
  // Daar zit de ingang (de D op rij 9). Het hek van het bordes komt vóór je als je erop staat.
  eigenDingen: {
    rupare: { b: 282, h: 134, zak: 7, randje: false, vlakken: [[74, 204, 39]], trap: [18, 7, 74, 39], trapAlleenHeld: true, // de jogger liep de trap op en kwam vast te zitten (Q 1-12)
      hekjesUitPlaatje: true, hekjes: [[74, 205, 51, 40]] },
  },
  // Dingen om op te klimmen (zie src/systems/Dingen.js): x = midden in tegels.
  dingen: [
    // Station Lelylaan
    { soort: 'halte', x: 23 },
    { soort: 'zuil', poster: 'cwb', x: 36 },
    { soort: 'zuil', poster: 'debundel', x: 43.5 }, // De Bundel (Q 1-12), met de NPC ernaast
    { soort: 'container', x: 52 },
    { soort: 'lamp', x: 56 },
    { soort: 'zuil', poster: 'devlugt', x: 66 },
    // Osdorpplein, markt
    { soort: 'container', x: 74 },
    { soort: 'vrachtwagen', x: 83 },
    { soort: 'zuil', poster: 'vrouwaanhetij', x: 92 }, // Vrouw aan het IJ, vrouwen- en meidencentrum (Q 2-12)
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
    { soort: 'zuil', poster: 'cwb', x: 157.5 },
    { soort: 'boot', x: 164.5, y: 12.95 },
    { soort: 'bouwplaats', x: 181 },               // wooncoöperatie Eureka! in aanbouw (alleen decor)
    { soort: 'ylamp', x: 196 },
    { soort: 'boot', x: 203, y: 12.95 },
    { soort: 'boot', x: 209.5, y: 12.95 },
    { soort: 'ylamp', x: 218 },
    { soort: 'zuil', poster: 'tuinenvanwest', x: 221.5 },
    { soort: 'bbq', x: 226 },                       // de barbecue van de buurman (Q 30-11)
    { soort: 'zuil', poster: 'rupare', x: 229 },
    // RuParé (Q 1-12): groot gebouw, met de stalen trap omhoog naar de ingang op het bordes (tools/rupare).
    { soort: 'rupare', x: 241.6875 },
    // Buiten achter de buurtkamer: oefenen met het zwaard
    { soort: 'zuil', poster: 'cwb', x: 301 },
    { soort: 'lamp', x: 312 },
  ],
  // Losse ladders: x = midden in tegels, van = bovenkant, tot = onderkant (in tegels).
  ladders: [],
  // Wie er staat bij de N's (in volgorde): echte figuren in plaats van grijze blokjes (Q, 30-11).
  vanzelfPraten: [1], // Romée bij de metro spreekt je zelf aan
  praters: [FIGUUR_ROMEE, 'debundel', 'prater_2', 'eureka_han', 'prater_4'],
  // Munten die hoger liggen dan de kaart (boven het scherm): x en y in tegels.
  extraMunten: [
    { x: 56, y: -1 },
    { x: 121, y: -2 }, { x: 122, y: -2.5 }, { x: 123, y: -2.7 }, { x: 124, y: -2.5 }, { x: 125, y: -2 },
  ],
  kaart: [
    "#                                                                                                                                                                                                                                                          ###################################                                        ",
    "#                                                                                                                                                                                                                                                          ##                      ###########                                        ",
    "#                                                                                                                                                                                                                                                          ##                      ###########                                        ",
    "#                                                                                                                                                                                                                                                          ##                      ###########                                        ",
    "#                                                                                                                                                                                                                                                          ##                      ###########                                        ",
    "#                                                       o                                                                                                                                                                                                  ##                      ###########                                        ",
    "#                                                                               oooooo                                                                                                                                                                     #########               ###########                                        ",
    "#                                                                                                                                                                                                                                                          ##                      ###########                                        ",
    "#                    ooooo                                                                      oooooooooooooooo                 ooooooooooooo                   ooooooo                                 ooooooooooo                                       ##                      ###########              oooooo                    ",
    "#                                                                                                                                                                                                                                                 D        ##                      ###########                             B          ",
    "#                                                                                                                                                                                                                                                          ##                      ###########            B                B          ",
    "#  P     N          a                C    a   N   a         r      m          a           q w  C     z      m    q    N         q w   z       q       C  y    m                 y             fN  y                    C    y   N    y   C                 ##  D             M   D ###########   D  C    BB    r     z    BB   m  r   ",
    "###############################   ##############################################################################################################################         ###############################             #################################################################################################################",
    "###############################   ##############################################################################################################################         ###############################             #################################################################################################################",
  ],
  bordjes: [
    { x: 6, y: 8, tekst: 'station Lelylaan' },
    { x: 18, y: 9, tekst: 'spring op het dak' },
    { x: 46, y: 8, tekst: 'X = knuffelen' },
    { x: 62, y: 9, tekst: 'omlaag = bukken' },
    { x: 70, y: 8, tekst: 'omlaag + springen: eraf' },
    { x: 88, y: 9, tekst: 'markt Osdorpplein' },
    { x: 151, y: 8, tekst: 'Sloterpark' },
    { x: 172, y: 9, tekst: 'pas op: fatbikes!' },
    { x: 185, y: 3.5, tekst: 'wooncoöperatie Eureka!' },
    { x: 322, y: 8, tekst: 'naar het volgende level  >>' },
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
      { spreker: 'Coöperatievrouw', portret: PORTRET_ROMEE, tekst: 'En de meeuwen: bukken als ze duiken! Ze willen je broodje, en ze vragen het niet netjes.' },
      { spreker: 'Coöperatievrouw', portret: PORTRET_ROMEE, tekst: 'Ratten? Spring er gewoon op. En fatbikes kun je niet verslaan. Niemand kan dat. Gewoon ontwijken.' },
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
  // Ru Paré-vrouw en de Community Wealth Building man geven je samen de missie en het zwaard (Q 1-12), om beurten.
  missie: [
    { spreker: 'Jij', tekst: 'Ze zeiden dat ik me hier moest melden?' },
    { spreker: 'Ru Paré-vrouw', portret: 'portret_ruparevrouw', tekst: 'Welkom in Ru Paré, {naam}! Vroeger was dit een school. Nu is het van de buurt.' },
    { spreker: 'Community Wealth Building man', portret: 'portret_cwb-man', tekst: 'Goed dat je er bent. Het gaat goed met de coöps in deze stad. Maar sommigen willen dat tegenhouden.' },
    { spreker: 'Jij', tekst: 'Coöps? Wat is dat eigenlijk?' },
    { spreker: 'Ru Paré-vrouw', portret: 'portret_ruparevrouw', tekst: 'Mensen die het zelf regelen. Samen eigenaar, samen beslissen.' },
    { spreker: 'Community Wealth Building man', portret: 'portret_cwb-man', tekst: 'Samen goedkoper eten inkopen. Zelf stroom opwekken. Samen een huis bouwen.' },
    { spreker: 'Ru Paré-vrouw', portret: 'portret_ruparevrouw', tekst: 'En wat het oplevert, blijft gewoon in de wijk. Zoals hier.' },
    { spreker: 'Community Wealth Building man', portret: 'portret_cwb-man', tekst: 'In Oost kopen beleggers de huizen op en moeten buren weg. Daar moet jij heen.' },
    { spreker: 'Ru Paré-vrouw', portret: 'portret_ruparevrouw', tekst: 'Daarom geven we jullie alle drie iets. Van ons samen.' },
    { spreker: 'Community Wealth Building man', portret: 'portret_cwb-man', tekst: 'Een zwaard, bokshandschoenen en twee zonneschijven. Ze zijn van iedereen die meedoet.' },
    { spreker: 'Jij', tekst: 'Komt goed. Samen.' },
  ],
};
