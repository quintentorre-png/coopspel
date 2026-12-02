// Over het IJ met de rankenhaak (Q 30-11, groot gemaakt Q 1-12): de pont ligt stil, dus slinger je naar Centraal.
// Komt na Noord 5, daarna de eindwereld (centraal1). Lang, met veel haken en het mooie Amsterdam rond het IJ.
// Gemaakt met project-map art/centraal/stijlgids/levelij.py (art: maakij.py). Pas die scripts aan en draai ze opnieuw.
//   Q 2-12: 0,7x zo lang (drie stukken eruit geknipt), even moeilijk als eerst.
//   0-34     Kade in Noord: de A'DAM Toren en het EYE. De pontwachter vertelt dat de pont stilligt.
//   35-130   Meerpalen, een platbodem met een haak in de mast, haken boven het water.
//   131-200  Woonboten (zoals aan het Westerdok): over de daken.
//   200-270  Een haakketting, meerpalen, een platbodem en de stilgelegde pont (rustpunt).
//   270-310  Het moeilijkste stuk: lang, op en neer.
//   310-380  Meerpalen, een platbodem en drie haken naar de steiger.
//   381-429  De steiger achter Centraal Station, onder het glazen busdak. Rechts het station in: naar de eindwereld.
// Achter je: de verre stad (0.08), de oevers met de Silodam, het Muziekgebouw en Centraal (0.2) en schepen (0.45).
//
// Tekens: # grond, P start, N bewoner, C checkpoint, o munt, @ haakpunt.
import { NOORD1_DINGEN } from './noord1_dingen.js';
import { IJ_DINGEN } from './ij_dingen.js';

export const ij = {
  naam: 'Over het IJ',
  art: 'ij',
  vaardigheden: { zwaard: true, schildstoot: true, bliksem: true, haak: true },
  uitgangOpen: true,
  volgende: 'centraal1',
  klaarTekst: 'Over het IJ!',
  randjes: true,
  eigenDingen: { ...NOORD1_DINGEN, ...IJ_DINGEN },
  kamers: [{ naam: 'buiten', vanX: 0, totX: 429 }],
  tegelsoorten: [
    { soort: 'school', vanX: 0, totX: 34, vanY: 34 },
    { soort: 'school', vanX: 381, totX: 429, vanY: 34 },
  ],
  dingen: [
    {soort: 'adam', x: 7},
    {soort: 'eye', x: 24},
    {soort: 'dukdalf_a', x: 39, y: 38.6},
    {soort: 'dukdalf_b', x: 46, y: 38.6},
    {soort: 'dukdalf_c', x: 53, y: 38.6},
    {soort: 'platbodem', x: 84, y: 34.4},
    {soort: 'dukdalf_b', x: 112, y: 38.6},
    {soort: 'woonark', x: 140, y: 34.4},
    {soort: 'woonboot', x: 157, y: 34.4},
    {soort: 'woonark', x: 174, y: 34.4},
    {soort: 'dukdalf_c', x: 185, y: 38.6},
    {soort: 'dukdalf_a', x: 235, y: 38.6},
    {soort: 'dukdalf_b', x: 241, y: 38.6},
    {soort: 'platbodem', x: 252, y: 34.4},
    {soort: 'pont', x: 270, y: 34.4},
    {soort: 'dukdalf_b', x: 328, y: 38.6},
    {soort: 'dukdalf_c', x: 334, y: 38.6},
    {soort: 'platbodem', x: 346, y: 34.4},
    {soort: 'cs_ij_b', x: 398},
    {soort: 'cs_ij', x: 414},
    {soort: 'busdak', x: 385.6},
    {soort: 'busdak', x: 395.85},
    {soort: 'busdak', x: 406.1},
    {soort: 'busdak', x: 416.35},
    {soort: 'busdak', x: 426.6},
    {soort: 'busdak_kop', x: 379.7563}
  ],
  ladders: [],
  vijanden: [],
  vanzelfPraten: [1],
  praters: ['nd_pont', 'nd_visser', 'nd_scooter'],
  haakpunten: [{ x: 82, y: 22, stijl: 'mast' }, { x: 250, y: 22, stijl: 'mast' }, { x: 344, y: 22, stijl: 'mast' }],
  haakStijl: 'gondel',   // Q 1-12: geen groene bollen; cabines van de kabelbaan over het IJ
  kaart: [
    "                                                                                                                                                                                                                                                                                                                                                                                                                                              ",
    "                                                                                                                                                                                                                                                                                                                                                                                                                                              ",
    "                                                                                                                                                                                                                                                                                                                                                                                                                                              ",
    "                                                                                                                                                                                                                                                                                                                                                                                                                                              ",
    "                                                                                                                                                                                                                                                                                                                                                                                                                                              ",
    "                                                                                                                                                                                                                                                                                                                                                                                                                                              ",
    "                                                                                                                                                                                                                                                                                                                                                                                                                                              ",
    "                                                                                                                                                                                                                                                                                                                                                                                                                                              ",
    "                                                                                                                                                                                                                                                                                                                                                                                                                                              ",
    "                                                                                                                                                                                                                                                                                                                     o                                                                                                                        ",
    "                                                                                                                                                                                                                                                                                                                                                                                                                                              ",
    "                                                                                                                                                                                                                                                                                                                                                                                                                                              ",
    "                                                                                                                                                                                                                      o                                                                                              @                                                                                                                        ",
    "                                                                                                                                                                                                                                                                                                                                                                                                                                              ",
    "                                                                                                                                                                                                                                                                                                                                                                                                                                              ",
    "                                                                                                                                                                                                                      @                                                                                                                                                                                                                       ",
    "                                                                                                                                                                                                                                                                                                                                                                                                                                              ",
    "                                                                                                                                                                                                                                                                                                                                                                                                                                              ",
    "                                                                                                                                                                                                                                                                                                                                                                                                                                              ",
    "                                                                                                                                                                                                                                                                                                                         @                                                                                                                    ",
    "                                                                                                                                                                                                                                    @                                                                  @                                                                                                                                      ",
    "                                                                                                                                                                                                                  @                                                                                                                                                          @                                                                ",
    "                                                                                                           @                   @                                                                 @                                                                                                              @                 @                                 @                                                                         ",
    "                                                                     @                             @                   @                                                                                 @                 @                                                                   @                                                                                      @                                                       ",
    "                                                             @                                                                                                                                                                                                                                                                                                                                                                                ",
    "                                                                                                                                                                                                                                                                                                                                                                                                                                              ",
    "                                                                                                                                                                                                                                                                                                                                                                                                                                              ",
    "                                                               o  o  o                               o  o  o  o  o  o  o  o  o                                                                             o  o  o  o  o  o  o  o  o                                                             o  o  o  o  o  o  o  o  o  o  o  o                                   o  o  o  o  o  o                                                        ",
    "                                                                                                                                             C                                                                                                                                                                                                                                                                                                ",
    "                                                                                                                                                                                                                                                                                                                                                                                                                                              ",
    "                                                                                                                                                                                                                                                                             C                                                                                                                                                                ",
    "                                                                                                                                                                                                                                                                          N                                                                                                                                                                   ",
    "                                                                                                                                                                                                                                                                                                                                                                                                                                              ",
    "   P          N                                                                                                                                                                                                                                                                                                                                                                                  C       N                                    ",
    "###################################                                                                                                                                                                                                                                                                                                                                                          #################################################",
    "###################################                                                                                                                                                                                                                                                                                                                                                          #################################################"
  ],
  bordjes: [],
  gesprekken: [
    [ // 1 pontwachter (praat zelf)
      { spreker: 'Pontwachter', portret: 'portret_nd_pont', tekst: 'De pont vaart niet. Status Quo heeft hem stilgelegd. "Te duur", zegt hij.' },
      { spreker: 'Pontwachter', portret: 'portret_nd_pont', tekst: 'Maar jij hebt die rankenhaak! Haak je aan de kabelbaan en de masten boven het water en slinger naar Centraal.' },
      { spreker: 'Pontwachter', portret: 'portret_nd_pont', tekst: 'Spring over de meerpalen en de woonboten. Niet in het water vallen, het is koud.' },
    ],
    [ // 2 schipper op de pont
      { spreker: 'Schipper', portret: 'portret_nd_visser', tekst: 'Zo, even zitten. Halverwege! Ik lig hier al de hele dag stil.' },
      { spreker: 'Schipper', portret: 'portret_nd_visser', tekst: 'Kijk eens om je heen. Het IJ is toch het mooiste stuk water van de stad? Daar laten we Status Quo niet aankomen.' },
    ],
    [ // 3 op de steiger
      { spreker: 'Reiziger', portret: 'portret_nd_scooter', tekst: 'Wauw, je bent over het hele IJ geslingerd! Maar pas op daarbinnen: het station zit vol geldwolven.' },
      { spreker: 'Reiziger', portret: 'portret_nd_scooter', tekst: 'En de Status Quo heerst op de Zuidas. Overal lopen geldgraaiers. Pas op!' },
      { spreker: 'Reiziger', portret: 'portret_nd_scooter', tekst: 'Ze lijken misschien eng, maar eigenlijk hebben ze gewoon liefde nodig.' },
    ],
  ],
};
