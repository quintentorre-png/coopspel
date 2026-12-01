// Over het IJ met de rankenhaak (Q 30-11): de pont ligt stil, dus slinger je terug naar Centraal.
// De eerste proef of je de haak beheerst. Komt na Noord 5, daarna de eindwereld (centraal1).
// Gemaakt met project-map art/centraal/stijlgids/levelij.py (pas dat script aan en draai het opnieuw).
//   0-34     Kade in Noord: de A'DAM Toren en het EYE. De pontwachter vertelt dat de pont stilligt.
//   35-90    Het IJ: eerst meerpalen om op te springen, dan haakpunten aan masten en kraanarmen.
//   91-100   De stilgelegde pont: even uitrusten (checkpoint).
//   101-149  Langere rij haakpunten zonder palen. Hoog erboven: munten voor wie durft.
//   150-171  De steiger achter Centraal Station. Rechts eruit: naar de eindwereld.
//
// Tekens: # grond, P start, N bewoner, C checkpoint, o munt, @ haakpunt.
import { NOORD1_DINGEN } from './noord1_dingen.js';

export const ij = {
  naam: 'Over het IJ',
  art: 'ij', // achtergrond van Noord 1 gespiegeld (Centraal rechts), plaatjes van Noord 1
  vaardigheden: { zwaard: true, schildstoot: true, bliksem: true, haak: true },
  uitgangOpen: true,
  volgende: 'centraal1',
  klaarTekst: 'Over het IJ!',
  randjes: true,
  eigenDingen: NOORD1_DINGEN,
  kamers: [{ naam: 'buiten', vanX: 0, totX: 171 }],
  tegelsoorten: [
    { soort: 'school', vanX: 0, totX: 34, vanY: 34 },
    { soort: 'school', vanX: 150, totX: 171, vanY: 34 },
  ],
  systemen: [(scene) => {
    // Meerpalen (Q 1-12: geen rechte bakstenen kolommen uit het water): een dukdalf van drie houten palen met een ijzeren band.
    const gr = scene.add.graphics().setDepth(-1);
    [[39, 32], [44, 32], [50, 31], [62, 31], [85, 31], [128, 32]].forEach(([x, top]) => {
      scene.lvl.laag.forEachTile((t) => { t.alpha = 0; }, scene, x, top, 1, 36 - top);
      const L = x * 16, T = top * 16, B = 36 * 16;
      [[L - 1, T + 2], [L + 5, T - 2], [L + 11, T + 2]].forEach(([px, py]) => {
        gr.fillStyle(0x1a1423).fillRect(px - 1, py - 1, 8, B - py + 1);
        gr.fillStyle(0x6b3f2a).fillRect(px, py, 6, B - py); gr.fillStyle(0xa06a48).fillRect(px + 1, py, 2, B - py);
        gr.fillStyle(0x3b2219).fillRect(px, py, 6, 2);
      });
      gr.fillStyle(0x1a1423).fillRect(L - 3, T + 7, 22, 5); gr.fillStyle(0x6e6a7c).fillRect(L - 2, T + 8, 20, 3);   // ijzeren band
      gr.fillStyle(0x2f5d3a).fillRect(L - 1, 34 * 16 - 3, 18, 3);   // wier op de waterlijn
    });
    return { bijwerken() {} };
  }],
  dingen: [
    { soort: 'adam', x: 7 },
    { soort: 'eye', x: 24 },
    { soort: 'cs_steiger', x: 160 },
  ],
  ladders: [],
  vijanden: [],
  vanzelfPraten: [1],
  praters: ['nd_pont', 'nd_visser', 'nd_scooter'],
  kaart: [
    "                                                                                                                                                                            ",
    "                                                                                                                                                                            ",
    "                                                                                                                                                                            ",
    "                                                                                                                                                                            ",
    "                                                                                                                                                                            ",
    "                                                                                                                                                                            ",
    "                                                                                                                                                                            ",
    "                                                                                                                                                                            ",
    "                                                                                                                                                                            ",
    "                                                                                                                                                                            ",
    "                                                                                                                                                                            ",
    "                                                                                                                                                                            ",
    "                                                                                                                                                                            ",
    "                                                                                                o                     o                                                     ",
    "                                                                                                                                                                            ",
    "                                                                                                                                                                            ",
    "                                                                                                                      @                                                     ",
    "                                                                                                @                                                                           ",
    "                                                                                                                                                                            ",
    "                                                                                                                                                                            ",
    "                                                                                                                                                                            ",
    "                                                                                                                                                                            ",
    "                                                                                                                  @                           @                             ",
    "                                                                             @                                                        @                                     ",
    "                                                        @            @                                    @               @                                                 ",
    "                                                                                                                                                                            ",
    "                                                                                                                                                                            ",
    "                                                         o  o  o  o  o  o  o                               o  o  o  o  o                                                    ",
    "                                                                                                                                                                            ",
    "                                                                                                                                                                            ",
    "                                                                                                                                                                            ",
    "                                                  #           #                      #                                                                                      ",
    "                                       #    #     #           #                      #        CN                                #                                           ",
    "   P          N                        #    #     #           #                      #     ##########                           #                       C       N           ",
    "###################################    #    #     #           #                      #     ##########                           #                     ######################",
    "###################################    #    #     #           #                      #     ##########                           #                     ######################"
  ],
  bordjes: [],
  gesprekken: [
    [ // 1 pontwachter (praat zelf)
      { spreker: 'Pontwachter', portret: 'portret_nd_pont', tekst: 'De pont vaart niet. Status Quo heeft hem stilgelegd. "Te duur", zegt hij.' },
      { spreker: 'Pontwachter', portret: 'portret_nd_pont', tekst: 'Maar jij hebt die rankenhaak! Haak je aan de knopen boven het water en slinger naar Centraal.' },
      { spreker: 'Pontwachter', portret: 'portret_nd_pont', tekst: 'Vasthouden om te slingeren, loslaten om te vliegen. Niet in het water vallen, het is koud.' },
    ],
    [ // 2 schipper op de pont
      { spreker: 'Schipper', portret: 'portret_nd_visser', tekst: 'Zo, even zitten. Halverwege! Ik lig hier al de hele dag stil.' },
      { spreker: 'Schipper', portret: 'portret_nd_visser', tekst: 'Daarboven hangen nog munten. Als je durft.' },
    ],
    [ // 3 op de steiger
      { spreker: 'Reiziger', portret: 'portret_nd_scooter', tekst: 'Wauw, je bent over het IJ geslingerd! Status Quo staat voor het station, zeggen ze.' },
    ],
  ],
};
