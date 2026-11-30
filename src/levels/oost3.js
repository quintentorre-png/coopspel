// Oost, deel 3: het Oostelijk Havengebied. Eerste versie (Q, 30-11).
// Gemaakt met project-map art/oost3/stijlgids/level3.py (pas dat script aan en draai het opnieuw).
//   0-35     Oostelijke Handelskade: pakhuis om op te klimmen, het Lloyd Hotel op de achtergrond.
//   36-92    Java-eiland: smalle grachtenhuizen, een ijzeren brugje en een grachtje zonder brug (baarzen).
//   93-124   De Eester: de buurtcoöperatie (echt pand), met iemand ervoor die uitlegt wat het is. Aalscholvers in het haventje.
//   125-168  De kranen: het havenbekken is te breed. Klim de kraan op, over de giek, spring naar de andere kraan.
//            Op elke giek slingert een container: bukken, glijden, eroverheen springen of erop meerijden.
//   169-222  KNSM-eiland: het lege pakhuis (TE HUUR, leegstandspook) en een containermuur waar je overheen MOET.
//   223-289  Sporenburg: de rode Pythonbrug, trap op en af, en verder naar Watergraafsmeer.
// Vijanden (Q 30-11): veel huizenbubbels (verticaal level), aalscholvers, baarzen, leegstandspoken, slingerende containers,
// en de Technocraat (alleen als zijn plaatje er is).
//
// Tekens: # grond, P start, N bewoner om mee te praten, C checkpoint, o munt.

export const oost3 = {
  naam: 'Oost 3: het Oostelijk Havengebied',
  art: 'oost3', // plaatjes in assets/oost3/ (erft van oost2 -> oost1 -> Nieuw-West)
  vaardigheden: { zwaard: true },
  uitgangOpen: true,   // rechts het scherm uit = naar deel 4 (komt nog)
  klaarTekst: 'Het Oostelijk Havengebied gehaald!',
  randjes: true,
  kamers: [{ naam: 'straat', vanX: 0, totX: 289 }],
  tegelsoorten: [
    { soort: 'platform', vanX: 199, totX: 201, vanY: 24, totY: 33 },   // containermuur
  ],
  dingen: [
    // Oostelijke Handelskade
    { soort: 'pakhuis', x: 18 },
    { soort: 'zuil', poster: 'bubbel', x: 28 },
    // Java-eiland
    { soort: 'javabrug', x: 40 },
    { soort: 'javahuis_a', x: 48 },
    { soort: 'javahuis_b', x: 55 },
    { soort: 'javahuis_b_b', x: 73 },
    { soort: 'javahuis_a_b', x: 80 },
    // De Eester
    { soort: 'zuil', poster: 'eester', x: 97 },
    { soort: 'eester', x: 110 },
    // De kranen
    { soort: 'kraan_a', x: 133 },
    { soort: 'kraan_b', x: 159 },
    // KNSM-eiland
    { soort: 'pakhuis', x: 182 },
    { soort: 'pakhuis_b', x: 194 },
    { soort: 'lantaarn', x: 210 },
    // Sporenburg
    { soort: 'pythonbrug', x: 232 },
    { soort: 'javahuis_b', x: 252 },
    { soort: 'javahuis_a', x: 259 },
    { soort: 'lantaarn', x: 280 },
  ],
  ladders: [],
  vijanden: [
    // Huizenbubbels (Q: veel, het is een verticaal level). Ze zweven naar je toe en worden steeds dikker; prik ze door.
    { naam: 'Huizenbubbel', x: 26, vloer: 27 },
    { naam: 'Huizenbubbel', x: 52, vloer: 22 },
    { naam: 'Huizenbubbel', x: 58, vloer: 25 },
    { naam: 'Huizenbubbel', x: 90, vloer: 30 },
    { naam: 'Huizenbubbel', x: 96, vloer: 26 },
    { naam: 'Huizenbubbel', x: 103, vloer: 23 },
    { naam: 'Huizenbubbel', x: 146, vloer: 18 },      // tussen de kranen, hoog boven het water
    { naam: 'Huizenbubbel', x: 151, vloer: 16 },
    { naam: 'Huizenbubbel', x: 188, vloer: 24 },
    { naam: 'Huizenbubbel', x: 205, vloer: 22 },
    { naam: 'Huizenbubbel', x: 250, vloer: 25 },
    { naam: 'Huizenbubbel', x: 262, vloer: 21 },
    // Baarzen in de grachtjes (om en om)
    { naam: 'Baars', x: 40, vloer: 35.5, fase: 0 },
    { naam: 'Baars', x: 63, vloer: 35.5, fase: 0 },
    { naam: 'Baars', x: 66, vloer: 35.5, fase: 0.5 },
    { naam: 'Baars', x: 229, vloer: 35.5, fase: 0.25 },
    { naam: 'Baars', x: 235, vloer: 35.5, fase: 0.75 },
    // Aalscholvers op meerpalen: zitten hun vleugels te drogen, vliegen op als je dichtbij en in beeld bent
    { naam: 'Aalscholver', x: 120, vloer: 32.688 },
    { naam: 'Aalscholver', x: 123, vloer: 32.688 },
    { naam: 'Aalscholver', x: 268, vloer: 32.688 },
    { naam: 'Aalscholver', x: 271, vloer: 32.688 },
    // Slingerende containers aan de ligger van de kranen (niet te verslaan; bovenop kun je staan)
    { naam: 'Kraanlast', x: 136.5, vloer: 13.0, fase: 0 },
    { naam: 'Kraanlast', x: 155.4375, vloer: 13.0, fase: 0.5 },
    // KNSM: het lege pakhuis
    { naam: 'Leegstandspook', x: 192, vloer: 30 },
    { naam: 'Leegstandspook', x: 207, vloer: 28 },
    // Technocraat (Q 30-11): gooit beleidsrapporten uit de lucht. Verschijnt pas als zijn plaatje er is.
    { naam: 'Technocraat', x: 78, vloer: 25 },
    { naam: 'Technocraat', x: 186, vloer: 24 },
    { naam: 'Technocraat', x: 256, vloer: 24 },
  ],
  // De econoom en de kunstenaar spreken je zelf aan (uitroepteken); bij De Eester praat je zelf (omhoog).
  vanzelfPraten: [1, 3],
  uitroep: [1, 3],
  praters: ['oost3_econ', 'oost3_eester', 'oost3_kunst'],
  kaart: [
    "                                                                                                                                                                                                                                                                                                  ",
    "                                                                                                                                                                                                                                                                                                  ",
    "                                                                                                                                                                                                                                                                                                  ",
    "                                                                                                                                                                                                                                                                                                  ",
    "                                                                                                                                                                                                                                                                                                  ",
    "                                                                                                                                                                                                                                                                                                  ",
    "                                                                                                                                                                                                                                                                                                  ",
    "                                                                                                                                                                                                                                                                                                  ",
    "                                                                                                                                                                                                                                                                                                  ",
    "                                                                                                                                                                                                                                                                                                  ",
    "                                                                                                                                                                                                                                                                                                  ",
    "                                                                                                                                                                                                                                                                                                  ",
    "                                                                                                                                                                                                                                                                                                  ",
    "                                                                                                                                                                                                                                                                                                  ",
    "                                                                                                                                                                                                                                                                                                  ",
    "                                                                                                                                                                                                                                                                                                  ",
    "                                                                                                                                                                                                                                                                                                  ",
    "                                                                                                                                                                                                                                                                                                  ",
    "                                                                                                                                                                                                                                                                                                  ",
    "                                                                                                                                                 o o o o                                                                                                                                          ",
    "                                                                                                                                o o o o o o o             o o o o o o                           o o o                                                                                             ",
    "                                                                                                                                                                                                                                                                                                  ",
    "        o o o o                              o  o  o  o  o            o  o  o  o  o                                                                                                                                                                                                               ",
    "                                                                                                                                                                                                                                                                                                  ",
    "                                                                                                                                                                                                       ###                                                                                        ",
    "                                                                                                          o o o o o                                                                                    ###                                                                                        ",
    "                                                                                                                                                                                                       ###                        o  o  o  o  o                                                   ",
    "                                                                                                                                                                                                       ###                                                                                        ",
    "                                                                                                                                                                                                       ###                                                                                        ",
    "                                                              o o o o                                                                                                                                  ###                                                                                        ",
    "                                     o  o  o                                                                                                                                                           ###                                                                                        ",
    "                                                                                                                                                                                                       ###                                                                                        ",
    "                                                                                                                                                                                                       ###                                                                                        ",
    "   P                              C                                                   N             C       N                 C                                           C   N                        ###            C                               C                                           ",
    "######################################     ##################        ##################################################      ############                   #####################################################################               ###########################      #################",
    "######################################     ##################        ##################################################      ############                   #####################################################################               ###########################      #################"
  ],
  bordjes: [
    { x: 4, y: 29, tekst: 'Oostelijke Handelskade' },
    { x: 44, y: 29, tekst: 'Java-eiland' },
    { x: 95, y: 29, tekst: 'De Eester' },
    { x: 176, y: 29, tekst: 'KNSM-eiland' },
    { x: 216, y: 29, tekst: 'Sporenburg' },
    { x: 285, y: 29, tekst: 'naar Watergraafsmeer  >>' },
  ],
  // Gesprekken, in volgorde van de N's in de kaart (allemaal op straat, dus van links naar rechts).
  gesprekken: [
    [ // 1 econoom (praat zelf, uitroepteken): waarschuwt voor de huizenbubbel
      { spreker: 'Econoom', portret: 'portret_oost3_econ', tekst: 'Kijk uit, daar zweven huizenbubbels! Hoe hoger de prijzen, hoe dikker ze worden.' },
      { spreker: 'Econoom', portret: 'portret_oost3_econ', tekst: 'Prik ze door voor ze knappen. Als zo een bubbel knalt, wil je er niet naast staan.' },
    ],
    [ // 2 De Eester: een vrijwilliger voor de deur legt uit wat de buurtcoöperatie is
      { spreker: 'Vrijwilliger', portret: 'portret_oost3_eester', tekst: 'Welkom bij De Eester! Dit is ons buurthuis, en het is van de buurt zelf: wij zijn een buurtcoöperatie.' },
      { spreker: 'Vrijwilliger', portret: 'portret_oost3_eester', tekst: 'Bewoners zijn lid en beslissen samen. We wilden dit pand zelf kopen, zodat het nooit meer van een belegger wordt.' },
      { spreker: 'Vrijwilliger', portret: 'portret_oost3_eester', tekst: 'Er gebeurt van alles: samen eten, upcycle-workshops, en een buurtbusje voor wie slecht ter been is.' },
      { spreker: 'Vrijwilliger', portret: 'portret_oost3_eester', tekst: 'Alles door buren, voor buren. Kom gerust eens binnen! Maar eerst: die kranen over, jongen.' },
    ],
    [ // 3 kunstenaar bij het lege pakhuis (praat zelf, uitroepteken)
      { spreker: 'Kunstenaar', portret: 'portret_oost3_kunst', tekst: 'Dat pakhuis staat al tien jaar leeg. Wij zoeken een atelier, maar er woont alleen een spook.' },
      { spreker: 'Kunstenaar', portret: 'portret_oost3_kunst', tekst: 'Kijk je ernaar, dan verdwijnt het. Draai je om, dan komt het. Jaag het weg!' },
    ],
  ],
};
