// Level 1: Nieuw-West. Je loopt door je eigen wijk naar de buurtkamer
// en leert onderweg de besturing. Binnen krijg je de missie.
// Tekens: zie testlevel.js. Extra: p = Maatpakje, j = Folderjongen, k = Opkoopbrief,
// C = checkpoint, M = persoon met de missie (gesprek eindigt het level),
// D = deur (pijl omhoog: naar de andere deur).

export const nieuwwest = {
  naam: 'Nieuw-West',
  art: 'nieuwwest', // plaatjes in assets/nieuwwest/ (met ?grijs in de link: grijze blokjes)
  // Vanaf deze tegel ben je veilig: vijanden en wat ze gooien komen niet bij de deur van de buurtkamer.
  veiligVanaf: 156,
  // Twee kamers: de straat en de buurtkamer. De camera blijft binnen de kamer waar je bent.
  // Je gaat naar binnen door de deur (D) met pijl omhoog. Twee D's horen bij elkaar.
  kamers: [
    { naam: 'straat', vanX: 0, totX: 164 },
    { naam: 'buurtkamer', vanX: 165, totX: 199 },
  ],
  // Zolang er nog geen echte gevel is: een grijze gevel achter de deur (tegels).
  gevel: { vanX: 150, totX: 164, vanY: 4 },
  // Welke tegels waar (alleen te zien met art): de buurtkamer is een oude school met houten vloer,
  // losse blokken boven de straat zijn betonnen galerijplaten.
  tegelsoorten: [
    { soort: 'vloer', vanX: 167, totX: 189, vanY: 12, totY: 12 },
    { soort: 'school', vanX: 165 },
    { soort: 'platform', totY: 11 },
  ],
  kaart: [
    '#                                                                                                                                                                    ##                       ##########',
    '#                                                                                                                                                                    ##                       ##########',
    '#                                                                                                                                                                    ##                       ##########',
    '#                                                                                                                                                                    ###################################',
    '#                                                                                                                                                                    ##                      ###########',
    '#                                                                                                                                        oo                          ##                      ###########',
    '#                                                                                                           o  o  o                     ####                         ##                      ###########',
    '#                                                                     o                       oo                                                                     ##  #######             ###########',
    '#                                                                     ###                     ####                                 ###        ###                    ##                      ###########',
    '#                              ooo                     B    B        #                       #              B  B  B                                                  ##                      ###########',
    '#            o o o         #                           B    B                       #                                         ###                       k            ##                      ###########',
    '#      P    N       ##    ##        C       p     p    B oo B     k     k     C     #     j         j                  C N            p            p  j     C   D    ##  D             M     ###########',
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
      { spreker: 'Buurtbewoner', portret: 'portret_buurtbewoner_1', tekst: 'Ga je naar de buurtkamer? Ze zochten je al.' },
      { spreker: 'Buurtbewoner', portret: 'portret_buurtbewoner_1', tekst: 'Pas op voor die types in pak. Ze lopen de hele dag rond met opkoopbrieven.' },
    ],
    [
      { spreker: 'Buurtbewoner', portret: 'portret_buurtbewoner_2', tekst: 'Mijn huis kregen ze niet. Een brief is nog geen koopcontract.' },
      { spreker: 'Buurtbewoner', portret: 'portret_buurtbewoner_2', tekst: 'De buurtkamer is daar, in de oude school. Doorlopen en dan naar binnen.' },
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
