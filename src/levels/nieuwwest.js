// Level 1: Nieuw-West. Je loopt door je eigen wijk naar de buurtkamer (RuParé)
// en leert onderweg de besturing. Binnen legt de coöperatieman uit waar het om gaat
// en krijg je het coöperatiezwaard.
//
// Q, ronde 3: platformen zijn echte dingen uit de wijk (tramhalte, container, lantaarnpaal,
// verhuiswagen, portiekflat met balkons, steiger, marktkramen, bootje). Je loopt erlangs of springt erop.
// Nog geen wapen: je aanval is een knuffel (je pakt ze echt vast). Vijanden: ratten, zakenmensen
// (vallen om na een knuffel) en meeuwen die af en toe duiken (bukken!). Bewoners knuffel je ook,
// die zeggen iets aardigs terug.
//
// Tekens: # grond, P start, N bewoner om mee te praten, C checkpoint, o munt, D deur,
// M de coöperatieman (gesprek eindigt het level), r Rat, z Zakenman, m Meeuw, b Bewoner.

export const nieuwwest = {
  naam: 'Nieuw-West',
  art: 'nieuwwest', // plaatjes in assets/nieuwwest/ (met ?grijs in de link: grijze blokjes)
  vaardigheden: { zwaard: false }, // dubbelsprong mag wel (Q, ronde 5)
  zwaardNaGesprek: true,
  // Vanaf deze tegel ben je veilig: vijanden en wat ze gooien komen niet bij de deur van de buurtkamer.
  veiligVanaf: 156,
  // Twee kamers: de straat en de buurtkamer. De camera blijft binnen de kamer waar je bent.
  kamers: [
    { naam: 'straat', vanX: 0, totX: 164 },
    { naam: 'buurtkamer', vanX: 165, totX: 199 },
  ],
  gevel: { vanX: 150, totX: 164, vanY: 4 },
  tegelsoorten: [
    { soort: 'vloer', vanX: 167, totX: 189, vanY: 12, totY: 12 },
    { soort: 'school', vanX: 165 },
    { soort: 'platform', totY: 11 },
  ],
  // Dingen om op te klimmen (zie src/systems/Dingen.js): x = midden in tegels.
  dingen: [
    { soort: 'halte', x: 23 },
    { soort: 'container', x: 52 },
    { soort: 'lamp', x: 56 },
    { soort: 'container', x: 74 },
    { soort: 'vrachtwagen', x: 83 },
    { soort: 'flat', x: 99 },
    { soort: 'boot', x: 109, y: 12.95 },
    { soort: 'steiger', x: 122 },
    { soort: 'kraam_rood', x: 130 },
    { soort: 'kraam_blauw', x: 135 },
    { soort: 'kraam_rood', x: 140 },
    { soort: 'lamp', x: 146 },
  ],
  kaart: [
    '#                                                                                                                                                                    ##                       ##########',
    '#                                                                                                                                                                    ##                       ##########',
    '#                                                                                                                                                                    ##                       ##########',
    '#                                                                                                ooooo                  ooooo                                        ###################################',
    '#                                                                                                                                                                    ##                      ###########',
    '#                                                       o                                          o                                              o                  ##                      ###########',
    '#                                                                              oooooo                                                                                ##                      ###########',
    '#                                                                                     o            o                                                                 ##  #######             ###########',
    '#                    ooooo                                                                                                        o    o    o                        ##                      ###########',
    '#                                                                                                                                                                    ##                      ###########',
    '#                                                                                                                                                                    ##                      ###########',
    '#  P      N                         C    b     z           r      m   r                     b C     z        m      C r              b m  z    r      C         D    ##  D             M     ###########',
    '###############################   ######################################################################           #####################################################################################',
    '###############################   ######################################################################           #####################################################################################',
  ],
  bordjes: [
    { x: 6, y: 8, tekst: 'jouw wijk in Nieuw-West' },
    { x: 18, y: 9, tekst: 'spring op het dak' },
    { x: 38, y: 9, tekst: 'X = knuffelen' },
    { x: 62, y: 9, tekst: 'omlaag = bukken' },
    { x: 70, y: 8, tekst: 'omlaag + springen: eraf' },
    { x: 177, y: 2.6, tekst: 'de buurtkamer' },
  ],
  // Gesprekken met buurtbewoners, in volgorde van de N's in de kaart.
  gesprekken: [
    [
      { spreker: 'Buurtbewoner', portret: 'portret_buurtbewoner_1', tekst: 'Ga je naar de buurtkamer? Ze zochten je al.' },
      { spreker: 'Buurtbewoner', portret: 'portret_buurtbewoner_1', tekst: 'Pas op voor die types in pak. En voor de meeuwen: bukken als ze duiken!' },
    ],
  ],
  // Wat iemand zegt na een knuffel (teksten van het Verhaal-spoor).
  knuffelZinnen: {
    Bewoner: [
      'Zo, die had ik nodig vandaag.',
      'Haha, jij ook een fijne dag!',
      'Doe de groeten aan je moeder!',
      'Eindelijk iemand die gedag zegt hier.',
      'Rustig, mijn boodschappen!',
      'Kom je straks ook naar de buurtkamer?',
      'Ken ik jou? Maakt niet uit, dankjewel.',
      'Wollah, wat een knuffel.',
      'Mijn huur gaat weer omhoog. Dit helpt even.',
      'Jij bent toch die jongen van de sportschool?',
    ],
    Zakenman: [
      'Dit... staat niet in mijn agenda.',
      'Is dit... warmte? Ik voel me raar.',
      'Knuffels hebben geen rendement!',
      'Mijn bonus voelt ineens zo leeg.',
      'Ik bel mijn advocaat. Straks. Eerst even liggen.',
      'Nee! Niet zwak worden!',
      'Ik denk... dat ik mijn moeder ga bellen.',
      'Dit gaat ten koste van de kwartaalcijfers.',
    ],
  },
  // Het gesprek bij M (teksten van het Verhaal-spoor). Daarna krijg je het zwaard en is het level klaar.
  missie: [
    { spreker: 'Jij', tekst: 'Ze zeiden dat ik me hier moest melden. Bij de man van CWB?' },
    { spreker: 'Coöperatieman', portret: 'portret_cwb-man', tekst: 'Kom binnen. Je hebt de wijk vandaag gezien.' },
    { spreker: 'Coöperatieman', portret: 'portret_cwb-man', tekst: 'Ratten in de goot. Pakken die je wegduwen. Meeuwen die alles pikken.' },
    { spreker: 'Coöperatieman', portret: 'portret_cwb-man', tekst: 'Elke euro die hier verdiend wordt, vliegt de wijk uit.' },
    { spreker: 'Coöperatieman', portret: 'portret_cwb-man', tekst: 'Naar mensen die hier nog nooit op een bushokje hebben gewacht.' },
    { spreker: 'Jij', tekst: 'Zo gaat het toch altijd?' },
    { spreker: 'Coöperatieman', portret: 'portret_cwb-man', tekst: 'Zo gaat het al heel lang. Niet altijd. Laat me je een verhaal vertellen.' },
    { spreker: 'Coöperatieman', portret: 'portret_cwb-man', tekst: 'Engeland, 1844. Achtentwintig arbeiders, geen geld, geen macht.' },
    { spreker: 'Coöperatieman', portret: 'portret_cwb-man', tekst: 'Ze legden hun laatste muntjes bij elkaar en openden één winkeltje.' },
    { spreker: 'Coöperatieman', portret: 'portret_cwb-man', tekst: 'Niet van een baas. Van henzelf. Dat was het begin van de coöperatie.' },
    { spreker: 'Coöperatieman', portret: 'portret_cwb-man', tekst: 'Nu zijn er wereldwijd miljoenen. Banken, boerderijen, energie, huizen.' },
    { spreker: 'Coöperatieman', portret: 'portret_cwb-man', tekst: 'Het idee is simpel. Wie meedoet, is eigenaar.' },
    { spreker: 'Coöperatieman', portret: 'portret_cwb-man', tekst: 'Eén lid, één stem. Niet wie het meeste geld heeft, beslist. Iedereen beslist.' },
    { spreker: 'Coöperatieman', portret: 'portret_cwb-man', tekst: 'Wat je samen verdient, blijft bij de leden. En dus in de wijk.' },
    { spreker: 'Coöperatieman', portret: 'portret_cwb-man', tekst: 'Iedereen mag erbij. En coöps helpen elkaar, in plaats van elkaar op te eten.' },
    { spreker: 'Coöperatieman', portret: 'portret_cwb-man', tekst: 'Dat noemen we Community Wealth Building. De rijkdom van de buurt, in handen van de buurt.' },
    { spreker: 'Coöperatieman', portret: 'portret_cwb-man', tekst: 'Stroom van je eigen dak. Huizen die niet te koop staan. Eten van om de hoek.' },
    { spreker: 'Coöperatieman', portret: 'portret_cwb-man', tekst: 'Het gaat goed met de coöps in deze stad. Te goed, voor sommigen.' },
    { spreker: 'Coöperatieman', portret: 'portret_cwb-man', tekst: 'In Zuidoost kopen ze de energiecoöps op. Fossiel & Co wil de zon weer uitzetten.' },
    { spreker: 'Coöperatieman', portret: 'portret_cwb-man', tekst: 'Zij hebben geld. Wij hebben elkaar. En dat is sterker, als we het slim spelen.' },
    { spreker: 'Coöperatieman', portret: 'portret_cwb-man', tekst: 'Daarom krijg je dit. Het coöperatiezwaard.' },
    { spreker: 'Coöperatieman', portret: 'portret_cwb-man', tekst: 'Het is niet van mij en niet van jou. Het is van iedereen die meedoet.' },
    { spreker: 'Coöperatieman', portret: 'portret_cwb-man', tekst: 'Wie het alleen voor zichzelf gebruikt, merkt dat het zwaar wordt.' },
    { spreker: 'Coöperatieman', portret: 'portret_cwb-man', tekst: 'Ga naar Zuidoost. Daar wacht iemand op je die alles weet van de zon.' },
    { spreker: 'Jij', tekst: 'Een zwaard van iedereen. Dan moet ik er maar goed op passen.' },
    { spreker: 'Coöperatieman', portret: 'portret_cwb-man', tekst: 'Niet oppassen. Gebruiken. Samen.' },
  ],
};
