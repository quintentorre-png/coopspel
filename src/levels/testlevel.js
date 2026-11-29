// Testlevel voor fase 1. Elk teken is één tegel van 16x16.
//   #  grond          B  breekbaar blok (slaan of erop stuiteren)
//   P  startplek      E  vijand die heen en weer loopt
//   N  persoon om mee te praten (druk op praten als je ervoor staat)
//   o  munt           F  einde van het level
// Het level is 14 tegels hoog (224 pixels), net zo hoog als het scherm.

export const testlevel = {
  naam: 'Testlevel',
  kaart: [
  '                                                                                                              ',
  '                                                                                                              ',
  '                                                                                                              ',
  '                                                                                                              ',
  '                                                                                                              ',
  '                                                        oo                                                    ',
  '                                                       ####                                                   ',
  '                                                                                                              ',
  '                                        B          ###                                                        ',
  '                               oo       B                   ##     ##                                         ',
  '              o o o    #       ##       B      ###              B        BBBBBB     BBB         ###           ',
  '   P      N           ##   E            B   E         E                  BBooBB  N          E           F     ',
  '##############################    ############################     #################   #######################',
  '##############################    ############################     #################   #######################',
  ],
  // Testgesprekken met plekhouders. Echte teksten komen uit het spoor Verhaal.
  gesprekken: [
    [
      { spreker: 'Buurtbewoner', tekst: 'Hoi! Dit is een testgesprek. Hier komt straks het echte verhaal.' },
      { spreker: 'Buurtbewoner', tekst: 'Links in dit paneel staat later het hoofd van wie er praat, 64 bij 64 pixels.' },
      { spreker: 'Held', tekst: 'Duidelijk. Ik ga verder.' },
    ],
    [
      { spreker: 'Winkelier', tekst: 'Probeer eens op een vijand te springen terwijl je omlaag drukt. Dan stuiter je terug.' },
    ],
  ],
};
