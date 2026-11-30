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
  dingen: [
    { soort: 'adam', x: 7 },
    { soort: 'eye', x: 24 },
    { soort: 'cs_steiger', x: 160 },
  ],
  ladders: [],
  vijanden: [],
  vanzelfPraten: [1],
  praters: ['nd_pont', 'nd_visser', 'nd_metro'],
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
      { spreker: 'Reiziger', portret: 'portret_nd_metro', tekst: 'Wauw, je bent over het IJ geslingerd! Status Quo staat voor het station, zeggen ze.' },
    ],
  ],
};
