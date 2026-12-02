// Oost, deel 3: het Oostelijk Havengebied. Eerste versie (Q, 30-11).
// Gemaakt met project-map art/oost3/stijlgids/level3.py (pas dat script aan en draai het opnieuw).
// Review Q 30-11: begin korter, stuk voor De Eester korter, geen Technocraten.
//   0-25     Oostelijke Handelskade: pakhuis om op te klimmen, het Lloyd Hotel op de achtergrond.
//   26-79    Java-eiland: smalle grachtenhuizen, een ijzeren brugje en een grachtje zonder brug (baarzen).
//   80-104   De Eester: de buurtcoöperatie (echt pand), met iemand ervoor die uitlegt wat het is. Aalscholvers in het haventje.
//   105-148  De kranen: het havenbekken is te breed. Klim de kraan op, over de giek, spring naar de andere kraan.
//            Op elke giek slingert een container: hij duwt je weg; bukken, eroverheen springen of erop meerijden.
//            Daarna stuiter je over huizenbubbels boven het water naar de hoge kraan C (Q 30-11), en daal je af.
//   149-205  KNSM: alleen land onder de voet van kraan C, dan een tweede bubbeltrap omhoog naar de hoogste kraan D (Q 30-11).
//   203-269  Sporenburg: de rode Pythonbrug, trap op en af, en verder naar Watergraafsmeer.
// Vijanden (Q 30-11): veel huizenbubbels (verticaal level), aalscholvers, baarzen, slingerende containers.
//
// Tekens: # grond, P start, N bewoner om mee te praten, C checkpoint, o munt.

export const oost3 = {
  naam: 'Oost 3: het Oostelijk Havengebied',
  art: 'oost3', // plaatjes in assets/oost3/ (erft van oost2 -> oost1 -> Nieuw-West)
  vaardigheden: { zwaard: true },
  uitgangOpen: true,   // rechts het scherm uit = naar deel 4
  volgende: 'oost4',
  klaarTekst: 'Het Oostelijk Havengebied gehaald!',
  randjes: true,
  kamers: [{ naam: 'straat', vanX: 0, totX: 269 }],
  tegelsoorten: [],
  dingen: [
    // Oostelijke Handelskade
    { soort: 'pakhuis', x: 8 },
    { soort: 'zuil', poster: 'bubbel', x: 18 },
    // Java-eiland
    { soort: 'javabrug', x: 30 },
    { soort: 'javahuis_a', x: 38 },
    { soort: 'javahuis_b', x: 45 },
    { soort: 'javahuis_b_b', x: 63 },
    { soort: 'javahuis_a_b', x: 70 },
    // De Eester
    { soort: 'zuil', poster: 'eester', x: 77 },
    { soort: 'eester', x: 90 },
    // De kranen
    { soort: 'kraan_a', x: 113 },
    { soort: 'kraan_c', x: 147.5 },   // de hoge kraan (Q 30-11: hoger gaan)
    { soort: 'kraan_d', x: 185 },   // nog hoger (Q 30-11): na een derde stuk bubbels
    { soort: 'lantaarn', x: 198 },
    // Sporenburg
    { soort: 'pythonbrug', x: 212 },
    { soort: 'javahuis_b', x: 232 },
    { soort: 'javahuis_a', x: 239 },
    { soort: 'lantaarn', x: 260 },
  ],
  ladders: [],
  vijanden: [
    // Huizenbubbels (Q: veel, het is een verticaal level). Ze zweven naar je toe en worden steeds dikker; prik ze door.
    { naam: 'Huizenbubbel', x: 16, vloer: 27 },
    { naam: 'Huizenbubbel', x: 42, vloer: 22 },
    { naam: 'Huizenbubbel', x: 48, vloer: 25 },
    { naam: 'Huizenbubbel', x: 83, vloer: 23 },
    { naam: 'Huizenbubbel', x: 155, vloer: 14 },
    // Stuiterbubbels boven het water (Q 30-11): hier MOET je over stuiteren (omlaag in de lucht). Ze knappen en komen terug.
    { naam: 'Stuiterbubbel', x: 125, vloer: 25.1 },
    { naam: 'Stuiterbubbel', x: 129, vloer: 22.5 },
    { naam: 'Stuiterbubbel', x: 133, vloer: 20 },
    { naam: 'Stuiterbubbel', x: 137, vloer: 17.5 },
    // Tweede bubbeltrap (Q 30-11): van kraan C omhoog naar kraan D, met een dikke huizenbubbel erboven
    { naam: 'Stuiterbubbel', x: 160, vloer: 19.5 },
    { naam: 'Stuiterbubbel', x: 164, vloer: 17.2 },
    { naam: 'Stuiterbubbel', x: 168, vloer: 14.8 },
    { naam: 'Stuiterbubbel', x: 172, vloer: 12.4 },
    { naam: 'Huizenbubbel', x: 166, vloer: 8 },
    { naam: 'Huizenbubbel', x: 230, vloer: 25 },
    { naam: 'Huizenbubbel', x: 242, vloer: 21 },
    // Baarzen in de grachtjes (om en om)
    { naam: 'Baars', x: 30, vloer: 35.5, fase: 0 },
    { naam: 'Baars', x: 53, vloer: 35.5, fase: 0 },
    { naam: 'Baars', x: 56, vloer: 35.5, fase: 0.5 },
    { naam: 'Baars', x: 209, vloer: 35.5, fase: 0.25 },
    { naam: 'Baars', x: 215, vloer: 35.5, fase: 0.75 },
    // Aalscholvers op meerpalen: zitten hun vleugels te drogen, vliegen op als je dichtbij en in beeld bent
    { naam: 'Aalscholver', x: 100, vloer: 32.938 },
    { naam: 'Aalscholver', x: 103, vloer: 32.938 },
    { naam: 'Aalscholver', x: 248, vloer: 32.938 },
    { naam: 'Aalscholver', x: 251, vloer: 32.938 },
    // Slingerende containers aan de ligger van de kranen (niet te verslaan; bovenop kun je staan)
    { naam: 'Kraanlast', x: 116.5, vloer: 13.0, fase: 0 },
    { naam: 'Kraanlast', x: 143.938, vloer: 8.0, fase: 0.5 },
    { naam: 'Kraanlast', x: 151, vloer: 8.0, fase: 0 },
    { naam: 'Kraanlast', x: 181.438, vloer: 3.0, fase: 0.25 },
    { naam: 'Kraanlast', x: 188.5, vloer: 3.0, fase: 0.75 },
  ],
  // De econoom spreekt je zelf aan (uitroepteken); bij De Eester praat je zelf (omhoog).
  vanzelfPraten: [1],
  uitroep: [1],
  praters: ['oost3_econ', 'oost3_eester'],
  kaart: [
    "                                                                                                                                                                                                                                                                              ",
    "                                                                                                                                                                                                                                                                              ",
    "                                                                                                                                                                                                                                                                              ",
    "                                                                                                                                                                                                                                                                              ",
    "                                                                                                                                                                                                                                                                              ",
    "                                                                                                                                                                                                                                                                              ",
    "                                                                                                                                                                                                                                                                              ",
    "                                                                                                                                                                                                                                                                              ",
    "                                                                                                                                                                            o                                                                                                 ",
    "                                                                                                                                                                                                                                                                              ",
    "                                                                                                                                                                        o         o o o o o o o                                                                               ",
    "                                                                                                                                                                                                                                                                              ",
    "                                                                                                                                                                                                                                                                              ",
    "                                                                                                                                                                    o                                                                                                         ",
    "                                                                                                                                         o                                                                                                                                    ",
    "                                                                                                                                            o o o o o o o o     o                                                                                                             ",
    "                                                                                                                                     o                                                                                                                                        ",
    "                                                                                                                                                                                                                                                                              ",
    "                                                                                                                                                                                                                                                                              ",
    "                                                                                                                                 o                                                                                                                                            ",
    "                                                                                                            o o o o o o o                                                                                                                                                     ",
    "                                                                                                                             o                                                                                                                                                ",
    "o o o                              o  o  o  o  o            o  o  o  o  o                                                                                                                                                                                                     ",
    "                                                                                                                                                                                                                                                                              ",
    "                                                                                                                                                                                                                                                                              ",
    "                                                                                      o o o o o                                                                                                                                                                               ",
    "                                                                                                                                                                                                              o  o  o  o  o                                                   ",
    "                                                                                                                                                                                                                                                                              ",
    "                                                                                                                                                                                                                                                                              ",
    "                                                    o o o o                                                                                                                                                                                                                   ",
    "                           o  o  o                                                                                                                                                                                                                                            ",
    "                                                                                                                                                                                                                                                                              ",
    "                                                                                                                                                                                                                                                                              ",
    "   P     N              C                                                       C       N                 C                                               C                                       C                               C                                           ",
    "############################     ##################        ########################################      ############                                 ########                            ###################               ###########################      #################",
    "############################     ##################        ########################################      ############                                 ########                            ###################               ###########################      #################"
  ],
  bordjes: [
    { x: 4, y: 29, tekst: 'Oostelijke Handelskade' },
    { x: 34, y: 29, tekst: 'Java-eiland' },
    { x: 78, y: 29, tekst: 'De Eester' },
    { x: 151, y: 29, tekst: 'KNSM-eiland' },
    { x: 196, y: 29, tekst: 'Sporenburg' },
    { x: 265, y: 29, tekst: 'naar Watergraafsmeer  >>' },
  ],
  // Gesprekken, in volgorde van de N's in de kaart (allemaal op straat, dus van links naar rechts).
  gesprekken: [
    [ // 1 econoom (praat zelf, uitroepteken): waarschuwt voor de huizenbubbel
      { spreker: 'Econoom', portret: 'portret_oost3_econ', tekst: 'Kijk uit, daar zweven huizenbubbels! Hoe hoger de prijzen, hoe dikker ze worden.' },
      { spreker: 'Econoom', portret: 'portret_oost3_econ', tekst: 'Prik ze door voor ze knappen. Als zo een bubbel knalt, wil je er niet naast staan.' },
      { spreker: 'Econoom', portret: 'portret_oost3_econ', tekst: 'O, en kijk: je twee buren zijn je achterna gekomen. Vanaf hier kunnen jullie weer van plek wisselen.' },
      { spreker: 'Econoom', portret: 'portret_oost3_econ', tekst: 'Loop naar een van hen toe en druk omhoog: high five, en dan speel jij verder als die buur. Aan het begin van elk deel staan ze weer klaar.' },
    ],
    [ // 2 De Eester: een vrijwilliger voor de deur legt uit wat de buurtcoöperatie is
      { spreker: 'Vrijwilliger', portret: 'portret_oost3_eester', tekst: 'Welkom bij De Eester! Dit is ons buurthuis, en het is van de buurt zelf: wij zijn een buurtcoöperatie.' },
      { spreker: 'Vrijwilliger', portret: 'portret_oost3_eester', tekst: 'Bewoners zijn lid en beslissen samen. We wilden dit pand zelf kopen, zodat het nooit meer van een belegger wordt.' },
      { spreker: 'Vrijwilliger', portret: 'portret_oost3_eester', tekst: 'Er gebeurt van alles: samen eten, upcycle-workshops, en een buurtbusje voor wie slecht ter been is.' },
      { spreker: 'Vrijwilliger', portret: 'portret_oost3_eester', tekst: 'Alles door buren, voor buren. Kom gerust eens binnen! Maar eerst: die kranen over, jongen.' },
    ],
  ],
};
