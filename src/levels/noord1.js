// Noord, deel 1: het IJ, de pont en het EYE. Zo kom je in Noord (Q 30-11: voedselwereld, laatste wereld).
// Gemaakt met project-map art/noord/stijlgids/level1.py (pas dat script aan en draai het opnieuw).
//   0-25     De steiger achter Centraal: de pontwachter, Noorderlingen op weg naar de pont.
//   26-91    Het IJ. De grote pont vaart heen en weer: stap op het dek, klim naar het bovendek en vaar mee.
//   92-99    De pontsteiger aan de Buiksloterweg.
//   100-108  Water voor het EYE: spring op de neus en ren het schuine witte dak op.
//   109-137  Het EYE en de A'DAM Toren: met de bak van de glazenwassers langs de gevel omhoog, het uitkijkdek op.
//   138-150  Bouwhek en bouwput van Overhoeks (vol water): de schommel van de A'DAM Toren slingert je erover.
//   151-168  Overhoeks: de golvende witte balkons af.
//   169-196  De Tolhuistuin: paviljoen met rode luifel (snoepautomaat op de luifel).
//   197-252  De Ceuvel: oude woonboten op het land, een sloot, Café de Ceuvel. De Ceuvelmaker vertelt erover.
//   253-281  Buiksloterham: flat in de steigers. Steigerdoek en bouwcontainers blokkeren de stoep: de steiger op, omlaag aan de overkant.
//   282-290  De Willem I-sluis: over de sluisdeur, de schutboot gaat op en neer in de kolk.
//   291-305  De hoge kade met het sluiswachtershuisje. Rechts eruit: naar Noorderpark.
//
// Tekens: # grond, P start, N bewoner om mee te praten, C checkpoint, o munt.
import { NOORD1_DINGEN } from './noord1_dingen.js';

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
  kamers: [{ naam: 'buiten', vanX: 0, totX: 305 }],
  tegelsoorten: [
    { soort: 'school', vanX: 0, totX: 25, vanY: 34 },          // de kade aan het IJ (natuursteen)
    { soort: 'school', vanX: 92, totX: 99, vanY: 34 },
    { soort: 'platform', vanX: 138, totX: 139, totY: 33 },    // het bouwhek (plaatje staat ervoor)
    { soort: 'markt', vanX: 125, totX: 168, vanY: 34 },             // A'DAM en Overhoeks: grijze klinkers
    { soort: 'park', vanX: 169, totX: 254, vanY: 34 },              // de Tolhuistuin en De Ceuvel: gras
    { soort: 'markt', vanX: 255, totX: 281, vanY: 34 },             // de bouwplaats in Buiksloterham: klinkers
    { soort: 'platform', vanX: 266, totX: 275, vanY: 25, totY: 33 }, // steigerdoek en bouwcontainers (plaatjes staan ervoor)
    { soort: 'school', vanX: 291, totX: 305, vanY: 27 },            // de hoge kade van de sluis: natuursteen
  ],
  dingen: [
    { soort: 'cs_steiger', x: 12 },
    { soort: 'steiger_noord', x: 95.5 },
    { soort: 'eye', x: 112 },
    { soort: 'adam', x: 132 },
    { soort: 'overhoeks', x: 157 },
    { soort: 'tolhuis', x: 181 },
    { soort: 'zuil', poster: 'buurtmaaltijd', x: 168.5 },
    { soort: 'ceuvel_boot_a', x: 202 },
    { soort: 'beschoeiing', x: 206.56 },
    { soort: 'beschoeiing_b', x: 210.44 },
    { soort: 'ceuvel_boot_b', x: 215 },
    { soort: 'ceuvel_boot_d', x: 223.5 },
    { soort: 'ceuvel_cafe', x: 239 },
    { soort: 'flat_steiger', x: 266 },
    { soort: 'steigerdoek', x: 268 },
    { soort: 'sluisdeur', x: 282.44 },
    { soort: 'dijkhuis_a_b', x: 297, y: 27 },
    { soort: 'zuil', poster: 'noordoogst', x: 304, y: 27 },
  ],
  ladders: [],
  vijanden: [
    // Gekozen vijanden (Q 1-12), deel 1 = kennismaking: kiloknallers in de Tolhuistuin en op de dijk (stuiteren je
    // achterna tussen dijk en dijkhuisjes), een rijdende container in het laagland. Verder draait dit deel om de pont,
    // de toren en de schommel.
    // Q 1-12 (eigen verdeling): deel 1 = snoepautomaten, meeuwen van boven, veel fatbikes bij de pont en containers.
    // Q 1-12: flink meer snoepautomaten (5 levens, overal te raken), geen pompoen en geen bonenstaken meer.
    { naam: 'Snoepmech', x: 163, vloer: 34 },
    { naam: 'Snoepmech', x: 185, vloer: 29 }, { naam: 'Snoepmech', x: 192, vloer: 34 },
    // De Ceuvel: op het dak van de woonboot, tussen de boten, op het dakterras van het café
    { naam: 'Snoepmech', x: 215, vloer: 30.4 }, { naam: 'Snoepmech', x: 221, vloer: 34 }, { naam: 'Snoepmech', x: 234, vloer: 28 },
    // De flat in de steigers: op de tweede plank links, de derde plank rechts en op de bouwcontainers
    { naam: 'Snoepmech', x: 258, vloer: 28.2 }, { naam: 'Snoepmech', x: 273, vloer: 25.3 }, { naam: 'Snoepmech', x: 274, vloer: 31 },
    // Fatbikes: de bestaande uit Nieuw-West (niet te verslaan, ontwijken). vloer 33.9: net boven de straat, anders rijdt hij niet weg.
    { naam: 'Fatbike', x: 100, vloer: 33.9 }, { naam: 'Fatbike', x: 116, vloer: 33.9 }, { naam: 'Fatbike', x: 128, vloer: 33.9 },
    { naam: 'Fatbike', x: 172, vloer: 33.9 },
    { naam: 'Meeuw', x: 110, vloer: 34 }, { naam: 'Meeuw', x: 158, vloer: 34 }, { naam: 'Meeuw', x: 212, vloer: 34 },
    { naam: 'Meeuw', x: 247, vloer: 34 }, { naam: 'Meeuw', x: 286, vloer: 34 },
    { naam: 'Container', x: 162, vloer: 34 },
    { naam: 'Container', x: 300, vloer: 27 },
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
    // De schommel bovenop de A'DAM Toren ("over de rand"): slingert over de bouwput. Spring erop vanaf het uitkijkdek
    // en laat je los boven het dak van Overhoeks.
    { naam: 'Schommel', x: 140.5, vloer: 12.5, fase: 0 },
    // De schutboot in de Willem I-sluis: gaat met het water op en neer. Zo kom je op de hoge kade.
    { naam: 'Sluisboot', x: 287, vloer: 34, lift: 116 },
    // Noorderlingen (vriendelijk, een knuffel mag)
    { naam: 'Noorderling', x: 2, vloer: 34 }, { naam: 'Noorderling', x: 16, vloer: 34 }, { naam: 'Noorderling', x: 98, vloer: 34 },
    { naam: 'Noorderling', x: 117, vloer: 34 }, { naam: 'Noorderling', x: 177, vloer: 34 }, { naam: 'Noorderling', x: 225, vloer: 34 },
    { naam: 'Noorderling', x: 280, vloer: 34 },
  ],
  vanzelfPraten: [2, 3],
  uitroep: [4, 8],
  praters: ['nd_visser', 'nd_fotograaf', 'nd_menno', 'nd_pont', 'nd_eye', 'nd_scooter', 'nd_tuin', 'nd_toon'],
  // Het tweetal van het fotoproject staat samen: de schrijver naast de fotograaf.
  praterNaast: { 2: { figuur: 'nd_schrijver', dx: 1.1 } },
  knuffelZinnen: {
    Noorderling: ['Goeiemorgen!', 'Ach, lief!', 'Welkom in Noord!', 'Ga je ook naar de markt?', 'Wat een held!'],
  },
  kaart: [
    "                                                                                                                                                                                                                                                                                                                  ",
    "                                                                                                                                                                                                                                                                                                                  ",
    "                                                                                                                                                                                                                                                                                                                  ",
    "                                                                                                                                                                                                                                                                                                                  ",
    "                                                                                                                                                                                                                                                                                                                  ",
    "                                                                                                                                                                                                                                                                                                                  ",
    "                                                                                                                                                                                                                                                                                                                  ",
    "                                                                                                                                                                                                                                                                                                                  ",
    "                                                                                                                                                                                                                                                                                                                  ",
    "                                                                                                                                                                                                                                                                                                                  ",
    "                                                                                                                                                                                                                                                                                                                  ",
    "                                                                                                                                                                                                                                                                                                                  ",
    "                                                                                                                                                                                                                                                                                                                  ",
    "                                                                                                                                                                                                                                                                                                                  ",
    "                                                                                                                                                                                                                                                                                                                  ",
    "                                                                                                                                                                                                                                                                                                                  ",
    "                                                                                                                                 o o o o                                                                                                                              o  o  o  o  o                               ",
    "                                                                                                                                                                                                                                                                                                                  ",
    "                                                                                                                                                                                                                                                                        o o o o o o o                             ",
    "                                                                                                                                           o o o o                                                                                                                                                                ",
    "                                                                                                                                                                                                                                                                                                                  ",
    "                                                                                                                                   o                                                                                                                            o o o o o o                            o o        ",
    "                                                                                                                                                                                                                                                                                                                  ",
    "                                                                                                                                                                                                                                                                                                                  ",
    "                                                                                                                         o         o      ##          o  o  o  o             o o o                                                      o o o o                                                                   ",
    "                                                                                                                      o                   ##                                                                                                                              ####                 o                  ",
    "                                                o    o    o    o    o    o    o    o                               o                      ##                                                                                                     o o                      ####               o   o   N C          ",
    "                                                                                                                o                  o      ##                                                                    oo                                                        ####                     ###############",
    "                                                                                                             o                            ##                                  o  o  o  o  o  o                 o  o                                                       ####                     ###############",
    "                                                                                                     o o oo                               ##                                                            o o o        o o o                                                ####                     ###############",
    "                                                                                                                                   o      ##                                                                                                                              ####                     ###############",
    "                                                                                      o o o                                               ##                                                                                                                              ##########               ###############",
    "                                                                                                                                          ##                                                                                                                              ##########               ###############",
    "    P  N  N  N      C                                                                           CN                            C           ##                              C  N                    N    C                                                   N C            ##########   C           ###############",
    "##########################                                                                  ########         ###############################           ########################################################    #######################################################################         ###############",
    "##########################                                                                  ########         ###############################           ########################################################    #######################################################################         ###############"
  ],
  bordjes: [
    { x: 3, y: 29, tekst: 'Steiger achter Centraal' },
    { x: 24, y: 29, tekst: 'pont Buiksloterweg' },
    { x: 95, y: 29, tekst: 'Buiksloterweg' },
    { x: 103, y: 24, tekst: 'EYE Filmmuseum' },
    { x: 126, y: 27, tekst: "A'DAM Toren" },
    { x: 145, y: 29, tekst: 'Bouwput Overhoeks' },
    { x: 170, y: 29, tekst: 'Tolhuistuin' },
    { x: 197, y: 29, tekst: 'De Ceuvel' },
    { x: 254, y: 29, tekst: 'Buiksloterham' },
    { x: 280, y: 29, tekst: 'Willem I-sluis' },
    { x: 302, y: 22, tekst: 'naar Noorderpark  >>' },
  ],
  gesprekken: [
    [ // 1 visser op de Buiksloterweg
      { spreker: 'Visser', portret: 'portret_nd_visser', tekst: 'Vroeger ving ik hier zo een emmer vol. Nu bijt er bijna niks meer.' },
      { spreker: 'Visser', portret: 'portret_nd_visser', tekst: 'Verderop is het Noorderpark. Daar is de buurt nog volop bezig.' },
    ],
    [ // 2 het tweetal van Wat Niet Mag Wijken (likeness, Q 1-12; geen namen in het spel). Ze spreken je zelf aan.
      { spreker: 'Fotograaf', portret: 'portret_nd_fotograaf', tekst: 'Hé {naam}! Daar ben je. Wij wachtten al op je. Wij zijn van Wat Niet Mag Wijken.' },
      { spreker: 'Schrijver', portret: 'portret_nd_schrijver', tekst: 'Een jaar lang zijn we door heel Noord gefietst. Veertien plekken die buren zelf hebben opgebouwd. Ik schreef hun verhalen op.' },
      { spreker: 'Fotograaf', portret: 'portret_nd_fotograaf', tekst: 'En ik fotografeerde ze. Een buurthuis, moestuinen, een muziekstudio, een kringloop, een markt met gratis eten.' },
      { spreker: 'Schrijver', portret: 'portret_nd_schrijver', tekst: 'Maar Noord groeit razendsnel. Grote projectontwikkelaars kopen de grond op, contracten lopen af. Die plekken moeten wijken.' },
      { spreker: 'Fotograaf', portret: 'portret_nd_fotograaf', tekst: 'Zelfs NoordOogst, waar buren samen hun eten telen. Daar willen ze sportvelden. En nu grijpt er ook nog iets de oogst weg.' },
      { spreker: 'Schrijver', portret: 'portret_nd_schrijver', tekst: 'Wat de buurt zelf bouwt, mag niet wijken. Daarom ben jij hier.' },
      { spreker: 'Fotograaf', portret: 'portret_nd_fotograaf', tekst: 'Kijk, daar staat de Voedselpionier. Hij heeft een missie voor je. Succes, {naam}!' },
    ],
    [ // 3 de voedselpionier: geeft de missie van Noord (praat je zelf aan). Likeness van een opdrachtgever (Q 30-11), geen naam in het spel.
      { spreker: 'Voedselpionier', portret: 'portret_nd_menno', tekst: 'Daar ben je! Ze hebben je al verteld wat er speelt, hè? Noord heeft je hulp nodig.' },
      { spreker: 'Voedselpionier', portret: 'portret_nd_menno', tekst: 'Aan de overkant telen buren samen hun eten: in moestuinen, op daken, bij NoordOogst. Ze koken samen en gooien niks weg.' },
      { spreker: 'Voedselpionier', portret: 'portret_nd_menno', tekst: 'Maar De Grote Grijpers pakken alles af. Ze grijpen de oogst en verkopen hem aan de grote ketens. De buurt houdt niks over.' },
      { spreker: 'Voedselpionier', portret: 'portret_nd_menno', tekst: 'Steek over met de pont, ga door Noord naar Het Groene Veld en laat hem alles teruggeven. Je schildstoot en je bliksem heb je nog. Gebruik ze!' },
      { spreker: 'Voedselpionier', portret: 'portret_nd_menno', tekst: 'Pas op voor de snoepautomaten op poten: ze schieten blikjes tot ze oververhit zijn. Dan zijn ze even kwetsbaar. Sla ze dan!' },
      { spreker: 'Voedselpionier', portret: 'portret_nd_menno', tekst: 'En aan de overkant scheuren de fatbikes over de stoep. Die stop je niet: spring opzij. Kijk ook naar boven, de meeuwen duiken op je eten.' },
    ],
    [ // 4 pontwachter (uitroepteken)
      { spreker: 'Pontwachter', portret: 'portret_nd_pont', tekst: 'Goeiemorgen! Jij moet naar Noord? De pont is gratis. Stap maar op het dek.' },
      { spreker: 'Pontwachter', portret: 'portret_nd_pont', tekst: 'Neem de trap naar het bovendek, daar heb je het mooiste uitzicht. Vanaf het dak van het stuurhuis zie je heel Noord!' },
      { spreker: 'Pontwachter', portret: 'portret_nd_pont', tekst: 'Aan de overkant begint Noord. Daar telen, koken en delen ze al jaren samen. Groeten aan de buren!' },
    ],
    [ // 5 bezoekster bij het EYE
      { spreker: 'Bezoekster', portret: 'portret_nd_eye', tekst: 'Mooi hè, het EYE? Een filmmuseum, net een witte vogel aan het water.' },
      { spreker: 'Bezoekster', portret: 'portret_nd_eye', tekst: 'Bij de A\'DAM Toren gaan de glazenwassers met een bakje langs de gevel omhoog. Spring erin, dan kom je over het bouwhek.' },
    ],
    [ // 6 buurvrouw op het plein
      { spreker: 'Buurvrouw', portret: 'portret_nd_scooter', tekst: 'Hoi! Hier op het plein eten we in de zomer samen, met groente uit de tuin.' },
      { spreker: 'Buurvrouw', portret: 'portret_nd_scooter', tekst: 'Tenminste, als er nog wat te oogsten valt.' },
    ],
    [ // 7 tuinier bij de moestuinbakken van de Tolhuistuin
      { spreker: 'Tuinier', portret: 'portret_nd_tuin', tekst: 'Welkom in de Tolhuistuin! Hier kweken buren samen sla, bonen en kruiden.' },
      { spreker: 'Tuinier', portret: 'portret_nd_tuin', tekst: 'Maar de laatste tijd verdwijnt onze oogst. Een enorme grijpmachine pakt alles, voor de grote ketens. Wij zien er niks meer van terug.' },
      { spreker: 'Tuinier', portret: 'portret_nd_tuin', tekst: 'Ze noemen ze De Grote Grijpers. Ze zitten bij Het Groene Veld, helemaal in het noorden. Bij NoordOogst weten ze meer.' },
    ],
    [ // 8 de Ceuvelmaker bij Café de Ceuvel (likeness, Q 1-12; geen naam in het spel)
      { spreker: 'Ceuvelmaker', portret: 'portret_nd_toon', tekst: 'Hé {naam}! Welkom op De Ceuvel. Hier stond vroeger een scheepswerf. De grond zat vol gif.' },
      { spreker: 'Ceuvelmaker', portret: 'portret_nd_toon', tekst: 'Wij hebben oude woonboten op het land gezet. Nu zijn het werkplaatsen en ateliers, met zonnepanelen en composttoiletten. En dit café.' },
      { spreker: 'Ceuvelmaker', portret: 'portret_nd_toon', tekst: 'Al die planten om de boten? Die maken de grond langzaam weer schoon. Alles hier hebben we zelf gebouwd, met afgedankt materiaal.' },
      { spreker: 'Ceuvelmaker', portret: 'portret_nd_toon', tekst: 'Maar ons contract loopt af. Dan moeten we weg en komen hier nieuwe woningen. Zie je die flat in de steigers? Zo gaat dat hier.' },
      { spreker: 'Ceuvelmaker', portret: 'portret_nd_toon', tekst: 'Met de buren maken we een plan om De Ceuvel te houden. Want wat de buurt zelf bouwt, mag niet wijken.' },
      { spreker: 'Ceuvelmaker', portret: 'portret_nd_toon', tekst: 'Wil je naar de sluis? De stoep langs de flat is dicht. Klim maar over de steiger, maar pas op voor die automaten.' },
    ],
  ],
};
