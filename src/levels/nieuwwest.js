// Level 1: Nieuw-West. Je loopt door je eigen wijk naar de buurtkamer
// en leert onderweg de besturing. Binnen krijg je de missie.
// Tekens: zie testlevel.js. Extra: p = Maatpakje, j = Folderjongen, k = Opkoopbrief,
// C = checkpoint, M = persoon met de missie (gesprek eindigt het level).

export const nieuwwest = {
  naam: 'Nieuw-West',
  kaart: [
    '#                                                                                                                                                                                             ##########',
    '#                                                                                                                                                                                             ##########',
    '#                                                                                                                                                                                             ##########',
    '#                                                                                                                                                                    ###################################',
    '#                                                                                                                                                                    #                       ###########',
    '#                                                                                                                                        oo                          #                       ###########',
    '#                                                                                                           o  o  o                     ####                         #                       ###########',
    '#                                                                                                                                                                    #   #######             ###########',
    '#                                                                     o                       oo                                   ###        ###                    #                       ###########',
    '#                              ooo                     B    B        ###                     ####           B  B  B                                                                          ###########',
    '#            o o o         #                           B    B                       #                                         ###                       k                                    ###########',
    '#  P     N          ##    ##        C       p     p    B oo B     k     k     C     #     j         j                  C N            E            p  j     C                          M     ###########',
    '###############################   ########################################################################           ###################################################################################',
    '###############################   ########################################################################           ###################################################################################',
  ],
  bordjes: [
    { x: 6, y: 8, tekst: 'jouw wijk in Nieuw-West' },
    { x: 24, y: 7, tekst: 'springen' },
    { x: 42, y: 7, tekst: 'slaan' },
    { x: 68, y: 5, tekst: 'raak ze in de lucht' },
    { x: 110, y: 5, tekst: 'omlaag in de lucht: stuiteren' },
    { x: 177, y: 2.6, tekst: 'de buurtkamer' },
  ],
  // Gesprekken met buurtbewoners, in volgorde van de N's in de kaart.
  gesprekken: [
    [
      { spreker: 'Buurtbewoner', tekst: 'Ga je naar de buurtkamer? Ze zochten je al.' },
      { spreker: 'Buurtbewoner', tekst: 'Pas op voor die types in pak. Ze lopen de hele dag rond met opkoopbrieven.' },
    ],
    [
      { spreker: 'Buurtbewoner', tekst: 'Mijn huis kregen ze niet. Een brief is nog geen koopcontract.' },
      { spreker: 'Buurtbewoner', tekst: 'De buurtkamer is daar, in de oude school. Doorlopen en dan naar binnen.' },
    ],
  ],
  // Het gesprek bij M. Na dit gesprek is het level klaar.
  missie: [
    { spreker: 'CWB-man', tekst: 'Daar ben je. Fijn dat je kon komen.' },
    { spreker: 'CWB-man', tekst: 'Het gaat goed met de coöps. Te goed, voor sommigen.' },
    { spreker: 'CWB-man', tekst: 'Een olie- en kolenreus koopt in Zuidoost de energiecoöps op. Hij wil de stroom weer in eigen hand.' },
    { spreker: 'CWB-man', tekst: 'Ga naar Zuidoost en help de buurt om de groene hub terug te krijgen.' },
    { spreker: 'Jij', tekst: 'Ik ga.' },
  ],
};
