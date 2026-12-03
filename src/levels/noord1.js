// Noord, deel 1: het IJ, de pont en het EYE. Zo kom je in Noord (Q 30-11: voedselwereld, laatste wereld).
// Gemaakt met project-map art/noord/stijlgids/level1.py (pas dat script aan en draai het opnieuw).
//   0-25     De steiger achter Centraal: de pontwachter, Noorderlingen op weg naar de pont.
//   26-91    Het IJ. De grote pont vaart heen en weer: stap op het dek, klim naar het bovendek en vaar mee.
//   92-99    De pontsteiger aan de Buiksloterweg.
//   100-108  Water voor het EYE: spring op de neus en ren het schuine witte dak op.
//   109-137  Het EYE en de A'DAM Toren: met de bak van de glazenwassers langs de gevel omhoog, het uitkijkdek op.
//   138-139  Het bouwhek van Overhoeks: vanaf het uitkijkdek van de A'DAM Toren spring je eroverheen.
//   140-168  Overhoeks (zo hoog als de flat): op het dak landen en de golvende witte balkons af.
//   169-196  De Tolhuistuin: paviljoen met rode luifel (snoepautomaat op de luifel).
//   191-221  Café de Ceuvel (Q 3-12: 6 tegels dichter bij de Tolhuistuin, alles erna schoof 6 op), in zijn geheel. De Ceuvelmaker vertelt erover.
//   222-249  Buiksloterham: flat in de steigers. Steigerdoek en bouwcontainers blokkeren de stoep: de steiger op, omlaag aan de overkant.
//   245-254  De hoge sluisdeur van de Willem I-sluis: stenen trap op, de deur is een echte muur (Q 3-12).
//   255-266  De sluiskolk: minibaas De Voedselverspillers (systems/Voedselverspillers.js). Het water stijgt en daalt,
//            de schutboot drijft mee tot helemaal boven.
//   267-281  De hoge kade met de grote supermarkt en het sluiswachtershuisje. Rechts eruit: naar Noorderpark.
//
// Tekens: # grond, P start, N bewoner om mee te praten, C checkpoint, o munt.
import { NOORD1_DINGEN } from './noord1_dingen.js';
import { voedselverspillers } from '../systems/Voedselverspillers.js';
import { maakAankomst } from '../systems/Aankomst.js';

export const noord1 = {
  naam: 'Noord 1: het IJ, de pont en het EYE',
  art: 'noord1', // plaatjes in assets/noord1/ (erft zuidoost1 -> oost1 -> nieuwwest)
  // Noord is de laatste wereld: je hebt het zwaard, de schildstoot (Oost) en het bliksemschot (Zuidoost).
  vaardigheden: { zwaard: true, schildstoot: true, bliksem: true },
  uitgangOpen: true,
  volgende: 'noord2',
  klaarTekst: 'Je bent in Noord!',
  randjes: true,
  eigenDingen: NOORD1_DINGEN,
  kamers: [{ naam: 'buiten', vanX: 0, totX: 281 }],
  tegelsoorten: [
    { soort: 'school', vanX: 0, totX: 25, vanY: 34 },          // de kade aan het IJ (natuursteen)
    { soort: 'school', vanX: 92, totX: 99, vanY: 34 },
    { soort: 'platform', vanX: 138, totX: 139, totY: 33 },    // het bouwhek (plaatje staat ervoor)
    { soort: 'markt', vanX: 125, totX: 168, vanY: 34 },             // A'DAM en Overhoeks: grijze klinkers
    { soort: 'park', vanX: 169, totX: 222, vanY: 34 },              // de Tolhuistuin en De Ceuvel: gras
    { soort: 'markt', vanX: 223, totX: 249, vanY: 34 },             // de bouwplaats in Buiksloterham: klinkers
    { soort: 'platform', vanX: 234, totX: 243, vanY: 25, totY: 33 }, // steigerdoek en bouwcontainers (plaatjes staan ervoor)
    { soort: 'school', vanX: 267, totX: 281, vanY: 27 },            // de hoge kade van de sluis: natuursteen
    { soort: 'school', vanX: 250, totX: 254, vanY: 26 },            // de sluisdeur en de voet van de trap (plaatje staat ervoor)
  ],
  dingen: [
    { soort: 'cs_steiger', x: 12 },
    { soort: 'steiger_noord', x: 95.5 },
    { soort: 'eye', x: 112 },
    { soort: 'adam', x: 132 },
    { soort: 'overhoeks', x: 147.4 },
    { soort: 'tolhuis', x: 181 },
    { soort: 'zuil', poster: 'clothingloop', x: 168.5 },
    { soort: 'ceuvel_cafe', x: 207 },
    { soort: 'flat_steiger', x: 234 },
    { soort: 'steigerdoek', x: 236 },
    { soort: 'sluisdeur_hoog', x: 249.5 },
    { soort: 'dijkhuis_a_b', x: 277, y: 27 },
    { soort: 'zuil', poster: 'noordoogst', x: 281, y: 27 },
  ],
  ladders: [],
  // Minibaas (Q 3-12): De Voedselverspillers, een reuzensupermarkt op de kade van de Willem I-sluis.
  systemen: [maakAankomst, voedselverspillers({ kolk: [255, 266], kade: 27, x: 272 })],
  // Testlink: ?level=noord1&baas zet je meteen onder aan de trap van de sluis.
  arena: { start: 246, vloer: 34 },
  // In de kolk: alleen onzichtbare tegels onder de getekende sluisdeur.
  onzichtbaar: [26, 27, 28, 29, 30, 31, 32, 33, 34, 35].map((y) => ({ vanX: 250, totX: 254, y })),
  vijanden: [
    // Gekozen vijanden (Q 1-12), deel 1 = kennismaking: kiloknallers in de Tolhuistuin en op de dijk (stuiteren je
    // achterna tussen dijk en dijkhuisjes), een rijdende container in het laagland. Verder draait dit deel om de pont,
    // de toren en Overhoeks.
    // Q 1-12 (eigen verdeling): deel 1 = snoepautomaten, meeuwen van boven, veel fatbikes bij de pont en containers.
    // Q 1-12: flink meer snoepautomaten (5 levens, overal te raken), geen pompoen en geen bonenstaken meer.
    { naam: 'Snoepmech', x: 163, vloer: 34 },
    // Overhoeks (Q 2-12 avond): een snoepautomaat op een balkon halverwege en een extra bonusfolder.
    { naam: 'Snoepmech', x: 149, vloer: 25.56 }, { naam: 'Bonusfolder', x: 152, vloer: 30 },
    { naam: 'Snoepmech', x: 185, vloer: 29 }, { naam: 'Snoepmech', x: 192, vloer: 34 },
    // De Ceuvel: voor het café en op het dakterras
    { naam: 'Bonusfolder', x: 195, vloer: 32 }, { naam: 'Snoepmech', x: 202, vloer: 28 },
    // De flat in de steigers: op de tweede plank links, de derde plank rechts en op de bouwcontainers
    // Q 3-12: één snoepautomaat minder op de flat (die op de derde plank rechts is weg).
    { naam: 'Snoepmech', x: 226, vloer: 28.2 }, { naam: 'Snoepmech', x: 242, vloer: 31 },
    // Q 2-12: geen containers in deel 1, wel veel bonusfolders. Ze fladderen op je af, juist waar je springt.
    // Q 3-12: geen bonusfolders meer boven de pont, en daarna iets minder (8 in plaats van 12).
    { naam: 'Bonusfolder', x: 104, vloer: 30 },
    { naam: 'Bonusfolder', x: 146, vloer: 22 },
    { naam: 'Bonusfolder', x: 179, vloer: 28 }, { naam: 'Bonusfolder', x: 212, vloer: 30 },
    { naam: 'Bonusfolder', x: 246, vloer: 34 },
    // Fatbikes: de bestaande uit Nieuw-West (niet te verslaan, ontwijken). vloer 33.9: net boven de straat, anders rijdt hij niet weg.
    // Q 2-12: na de pont twee fatbikes (niet drie), bij Overhoeks en de Tolhuistuin nog maar één.
    { naam: 'Fatbike', x: 100, vloer: 33.9 }, { naam: 'Fatbike', x: 116, vloer: 33.9 },
    { naam: 'Fatbike', x: 172, vloer: 33.9 },
    // Q 2-12: meeuwen alleen boven het IJ, niet meer vanaf het EYE.
    // Q 3-12: boven de pont maar twee meeuwen, en die vliegen hoog (boven de daken van de stuurhuizen).
    { naam: 'Meeuw', x: 46, vloer: 27.5 }, { naam: 'Meeuw', x: 72, vloer: 27.5 },
    // De pont (Q 1-12: groot, twee verdiepingen, zonder getekende mensen): vaart van de steiger achter Centraal naar de
    // pontsteiger aan de Buiksloterweg. Onderdek, trapbordessen, bovendek en de daken van de twee stuurhuizen: overal
    // kun je op staan en meevaren.
    // Q (1-12): de pont lag te diep in het water (romp helemaal onder water). Nu 28 pixels hoger: je ziet de romp,
    // en vanaf de steiger stap je met een klein sprongetje aan boord.
    { naam: 'Pont', x: 50, vloer: 32.25, afstand: 17 },
    { naam: 'Pontdek', x: 50, vloer: 32.25, dx: -149, dy: 60, b: 30 }, { naam: 'Pontdek', x: 50, vloer: 33.25, dx: 150, dy: 60, b: 30 },
    { naam: 'Pontdek', x: 50, vloer: 32.25, dx: 0, dy: 79, b: 290 },
    { naam: 'Pontdek', x: 50, vloer: 32.25, dx: -101, dy: 115, b: 76 }, { naam: 'Pontdek', x: 50, vloer: 33.25, dx: 109, dy: 115, b: 76 },
    // Q 1-12: mensen die meevaren (toeristen en buren, geen vijanden). Achter het hek op het onderdek, eentje boven.
    { naam: 'Pontganger', x: 50, vloer: 32.25, dx: -70, dy: 0, art: 'nd_toerist_a' }, { naam: 'Pontganger', x: 50, vloer: 32.25, dx: 30, dy: 0, art: 'nd_fietser' },
    { naam: 'Pontganger', x: 50, vloer: 32.25, dx: 150, dy: 0, art: 'nd_vader' }, { naam: 'Pontganger', x: 50, vloer: 32.25, dx: -30, dy: 79, art: 'nd_toerist_b' },
    // De glazenwassersbak aan de A'DAM Toren: gaat op en neer langs de gevel.
    { naam: 'Gondel', x: 131, vloer: 34, lift: 228 },
    // De schutboot in de Willem I-sluis (Q 2-12): ligt in het water en deint een beetje. Q 3-12: tijdens het gevecht met
    // De Voedselverspillers stijgt en daalt het water, en de boot drijft mee tot helemaal boven.
    { naam: 'Sluisboot', x: 257.6, vloer: 34 },
    // Noorderlingen (vriendelijk, een knuffel mag)
    { naam: 'Noorderling', x: 2, vloer: 34 }, { naam: 'Noorderling', x: 16, vloer: 34 }, { naam: 'Noorderling', x: 98, vloer: 34 },
    { naam: 'Noorderling', x: 117, vloer: 34 }, { naam: 'Noorderling', x: 177, vloer: 34 }, { naam: 'Noorderling', x: 194, vloer: 34 },
    { naam: 'Noorderling', x: 248, vloer: 34 },
  ],
  // Q 3-12: de eerste persoon van elke wereld komt naar je toe in een filmpje dat je niet kunt missen.
  aankomst: { prater: 2, afstand: 34, wacht: 500 },
  vanzelfPraten: [2],
  uitroep: [3, 7],
  praters: ['nd_visser', 'nd_menno', 'nd_pont', 'nd_eye', 'nd_scooter', 'nd_tuin', 'nd_toon'],
  knuffelZinnen: {
    Noorderling: ['Goeiemorgen!', 'Ach, lief!', 'Welkom in Noord!', 'Ga je ook naar de markt?', 'Wat een held!'],
  },
  kaart: [
    "                                                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                                                          ",
    "                                                                                                                                 o o o o oo o  o  o  o  o                                                                             o  o  o  o  o                                       ",
    "                                                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                        o o o o o o o                                     ",
    "                                                                                                                                              o                                                                                                                                           ",
    "                                                                                                                                                                                                                                                                                          ",
    "                                                                                                                                   o                  o                                                                         o o o o o o                                    o o        ",
    "                                                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                                                          ",
    "                                                                                                                         o         o      ##  o                              o o o                      o o o o                                                                           ",
    "                                                                                                                      o                   ##                                                                                              ####                                            ",
    "                                                o    o    o    o    o    o    o    o                               o                      ##          o                                                          o o                      ####             ####                       N C ",
    "                                                                                                                o                  o      ##                                                                                              ####             ####            ###############",
    "                                                                                                             o                            ##                                  o  o  o  o  o  o                                            ####             ####            ###############",
    "                                                                                                     o o oo                               ##  o                                                                                           ####             ####            ###############",
    "                                                                                                                                   o      ##                                                                                              ####             ####            ###############",
    "                                                                                      o o o                                               ##          o                                                                                   ##########       ####      o o o ###############",
    "                                                                                                                                          ##                                                                                              ##########       ####            ###############",
    "    P     N         C   N                                                                       CN                            C           ##                              C  N                                              N C           ##########    C  ####            ###############",
    "##########################                                                                  ########         ##################################################################################################################################################            ###############",
    "##########################                                                                  ########         ##################################################################################################################################################            ###############"
  ],
  bordjes: [
    { x: 3, y: 29, tekst: 'Steiger achter Centraal' },
    { x: 21, y: 29, tekst: 'pont Buiksloterweg' },
    { x: 95, y: 29, tekst: 'Buiksloterweg' },
    { x: 103, y: 24, tekst: 'EYE Filmmuseum' },
    { x: 126, y: 27, tekst: "A'DAM Toren" },
    { x: 156, y: 29, tekst: 'Overhoeks' },
    { x: 170, y: 29, tekst: 'Tolhuistuin' },
    { x: 194, y: 29, tekst: 'De Ceuvel' },
    { x: 223, y: 29, tekst: 'Buiksloterham' },
    { x: 244, y: 29, tekst: 'Willem I-sluis' },
    { x: 278, y: 22, tekst: 'naar Noorderpark  >>' },
  ],
  gesprekken: [
    [ // 1 visser op de Buiksloterweg
      { spreker: 'Visser', portret: 'portret_nd_visser', tekst: 'Vroeger ving ik hier zo een emmer vol. Nu bijt er bijna niks meer.' },
      { spreker: 'Visser', portret: 'portret_nd_visser', tekst: 'Verderop is het Noorderpark. Daar is de buurt nog volop bezig.' },
    ],
    [ // 2 de voedselpionier aan het begin (Q 2-12: korter, niets over de fatbikes). Likeness, geen naam in het spel.
      { spreker: 'Voedselpionier', portret: 'portret_nd_menno', tekst: 'Hé {naam}, daar ben je! Wist je dat een derde van al het eten nooit wordt opgegeten? En wat in de winkel ligt, is vaak goedkoop en ongezond.' },
      { spreker: 'Voedselpionier', portret: 'portret_nd_menno', tekst: 'Aan de overkant telen buren samen hun eten en gooien ze niks weg. Maar De Grote Graaiers pakken alles af voor de grote ketens.' },
      // Q 3-12: de nieuwe namen. Hongerhouders (de snoepautomaten) en Verleidvliegers (de bonusfolders).
      { spreker: 'Voedselpionier', portret: 'portret_nd_menno', tekst: 'Pas op voor de Hongerhouders: ze vullen je zonder te voeden, dus blijf je kopen.' },
      { spreker: 'Voedselpionier', portret: 'portret_nd_menno', tekst: 'En de Verleidvliegers fladderen je kar in met ongezonde aanbiedingen.' },
      { spreker: 'Voedselpionier', portret: 'portret_nd_menno', tekst: 'Steek over met de pont en laat ze alles teruggeven. Succes!' },
    ],
    [ // 3 pontwachter (uitroepteken, oranje hesje, Q 2-12)
      { spreker: 'Pontwachter', portret: 'portret_nd_pont', tekst: 'Goeiemorgen! Jij moet naar Noord? De pont is gratis. Stap maar op het dek.' },
      { spreker: 'Pontwachter', portret: 'portret_nd_pont', tekst: 'Neem de trap naar het bovendek, daar heb je het mooiste uitzicht. Vanaf het dak van het stuurhuis zie je heel Noord!' },
      { spreker: 'Pontwachter', portret: 'portret_nd_pont', tekst: 'Aan de overkant begint Noord. Daar telen, koken en delen ze al jaren samen. Groeten aan de buren!' },
    ],
    [ // 4 bezoekster bij het EYE
      { spreker: 'Bezoekster', portret: 'portret_nd_eye', tekst: 'Mooi hè, het EYE? Een filmmuseum, net een witte vogel aan het water.' },
      { spreker: 'Bezoekster', portret: 'portret_nd_eye', tekst: 'Bij de A\'DAM Toren gaan de glazenwassers met een bakje langs de gevel omhoog. Spring erin, dan kom je over het bouwhek.' },
    ],
    [ // 5 buurvrouw op het plein
      { spreker: 'Buurvrouw', portret: 'portret_nd_scooter', tekst: 'Hoi! Hier op het plein eten we in de zomer samen, met groente uit de tuin.' },
      { spreker: 'Buurvrouw', portret: 'portret_nd_scooter', tekst: 'Tenminste, als er nog wat te oogsten valt.' },
    ],
    [ // 6 tuinier bij de moestuinbakken van de Tolhuistuin
      // Q 3-12: kort, en niets over De Grote Graaiers.
      { spreker: 'Tuinier', portret: 'portret_nd_tuin', tekst: 'Welkom in de Tolhuistuin! Hier kweken buren samen sla, bonen en kruiden.' },
    ],
    [ // 7 de Ceuvelmaker bij Café de Ceuvel (likeness, Q 1-12; geen naam in het spel)
      { spreker: 'Ceuvelmaker', portret: 'portret_nd_toon', tekst: 'Hé {naam}! Welkom op De Ceuvel. Vroeger een scheepswerf vol gif, nu werkplaatsen in oude woonboten.' },
      { spreker: 'Ceuvelmaker', portret: 'portret_nd_toon', tekst: 'De planten maken de grond weer schoon. En alles hier bouwden we zelf, van afgedankt spul.' },
      { spreker: 'Ceuvelmaker', portret: 'portret_nd_toon', tekst: 'Maar ons contract loopt af. Samen met de buren houden we De Ceuvel, want wat de buurt zelf bouwt, mag niet wijken.' },
      { spreker: 'Ceuvelmaker', portret: 'portret_nd_toon', tekst: 'De stoep langs de flat is dicht. Klim maar over de steiger, en pas op voor die Hongerhouders.' },
    ],
  ],
};
