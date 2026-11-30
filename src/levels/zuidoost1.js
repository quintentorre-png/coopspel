// Zuidoost, deel 1: Bijlmer ArenA. Net na een Ajaxwedstrijd (Q 30-11).
// Gemaakt met project-map art/zuidoost1/stijlgids/level.py (pas dat script aan en draai het opnieuw).
//   0-37     Metrostation Bijlmer ArenA: je stapt uit op het hoge perron (onder het witte golfdak) en MOET de trap af.
//   38-100   ArenA Boulevard: supporters lopen je tegemoet naar de metro, voetballen stuiteren je kant op.
//   100-124  Pathé en AFAS Live: de boulevard is dicht met hekken (supportersroute). Over de bios en de balkons.
//   124-196  Ziggo Dome: kraampjes, een LED-bord en nog meer ballen.
//   196-243  Johan Cruijff ArenA: het stadion staat op een podium boven de weg. De trap op, en rechts het scherm uit.
// Nog geen vijanden (Q kiest ze eerst): stille geesten waar er later een kan komen.
//
// Tekens: # grond, P start, N bewoner om mee te praten, C checkpoint, o munt.
import { ZUIDOOST_DINGEN } from './zuidoost_dingen.js';

export const zuidoost1 = {
  naam: 'Zuidoost 1: Bijlmer ArenA',
  art: 'zuidoost1', // plaatjes in assets/zuidoost1/ (erft van oost1 -> Nieuw-West: held, munten, geest)
  vaardigheden: { zwaard: true },
  uitgangOpen: true,  // rechts het scherm uit = op naar het Kraaiennest (deel 2)
  klaarTekst: 'Bijlmer ArenA gehaald!',
  randjes: true,
  eigenDingen: ZUIDOOST_DINGEN,
  kamers: [{ naam: 'straat', vanX: 0, totX: 243 }],
  tegelsoorten: [
    { soort: 'platform', vanX: 1, totX: 30, vanY: 20, totY: 21 },  // het perron
    { soort: 'school', vanX: 0, totX: 0 },                                    // eindmuur van het station
    { soort: 'school', vanX: 121, totX: 123, totY: 33 },                 // de hekken
    { soort: 'school', vanX: 210, totY: 33 },                              // het podium van de ArenA
  ],
  dingen: [
    { soort: 'trap_station', x: 38 },
    { soort: 'kraam', x: 54 },
    { soort: 'zuil', poster: 'cwb', x: 65 },
    { soort: 'kantoor_kleur', x: 72 },
    { soort: 'vlag', x: 79 },
    { soort: 'snack', x: 85 },
    { soort: 'kantoor_kleur_b', x: 93 },
    { soort: 'pathe', x: 106 },
    { soort: 'kantoor_grijs', x: 116 },
    { soort: 'zuil', poster: 'groenehub', x: 131 },
    { soort: 'kraam_b', x: 138 },
    { soort: 'ledbord', x: 146 },
    { soort: 'kantoor_kleur', x: 156 },
    { soort: 'vlag', x: 163 },
    { soort: 'snack_b', x: 170 },
    { soort: 'kantoor_grijs_b', x: 180 },
    { soort: 'zuil', poster: 'meentcoop', x: 188 },
    { soort: 'vlag', x: 196 },
    { soort: 'podiumtrap', x: 203.5 },
    { soort: 'vlag', x: 218, y: 28 },
    { soort: 'vlag', x: 238, y: 28 },
  ],
  ladders: [],
  // Supporters en voetballen komen rechts het beeld in (zie gedrag/zuidoost.js). x = midden van hun stuk straat.
  vijanden: [
    { naam: 'Supporter', x: 62, vloer: 34 }, { naam: 'Supporter', x: 70, vloer: 34 }, { naam: 'Supporter', x: 88, vloer: 34 },
    { naam: 'Voetbal', x: 66, vloer: 34 }, { naam: 'Voetbal', x: 92, vloer: 34 },
    { naam: 'Supporter', x: 140, vloer: 34 }, { naam: 'Supporter', x: 150, vloer: 34 }, { naam: 'Supporter', x: 168, vloer: 34 },
    { naam: 'Supporter', x: 184, vloer: 34 },
    { naam: 'Voetbal', x: 136, vloer: 34 }, { naam: 'Voetbal', x: 152, vloer: 34 }, { naam: 'Voetbal', x: 176, vloer: 34 },
    { naam: 'Voetbal', x: 190, vloer: 34 },
    { naam: 'Supporter', x: 226, vloer: 28 }, { naam: 'Voetbal', x: 232, vloer: 28 },
  ],
  // Stille geesten (Q): hier kan later een vijand komen.
  geesten: [
    { x: 18, vloer: 20 }, { x: 74, vloer: 22.6 }, { x: 117, vloer: 21.7 }, { x: 160, vloer: 22.6 },
    { x: 180, vloer: 34 }, { x: 232, vloer: 28 },
  ],
  vanzelfPraten: [1],
  uitroep: [1],
  praters: ['zo_steward', 'zo_bewoonster', 'zo_sjaal', 'zo_buurman'],
  knuffelZinnen: { Supporter: ['Haha, jij bent ook blij!', 'Een knuffel van een held!', 'Wat een dag, hè?'] },
  kaart: [
    "#                                                                                                                                                                                                                                                   ",
    "#                                                                                                                                                                                                                                                   ",
    "#                                                                                                                                                                                                                                                   ",
    "#                                                                                                                                                                                                                                                   ",
    "#                                                                                                                                                                                                                                                   ",
    "#                                                                                                                                                                                                                                                   ",
    "#                                                                                                                                                                                                                                                   ",
    "#                                                                                                                                                                                                                                                   ",
    "#                                                                                                                                                                                                                                                   ",
    "#                                                                                                                                                                                                                                                   ",
    "#                                                                                                                                                                                                                                                   ",
    "#                                                                                                                                                                                                                                                   ",
    "#                                                                                                                                                                                                                                                   ",
    "#                                                                                                                                                                                                                                                   ",
    "#                                                                                                                                                                                                                                                   ",
    "#                                                                                                                                                                                                                                                   ",
    "#                                                                                                                                                                                                                                                   ",
    "#                                                                                                                                                                                                                                                   ",
    "#          o o o o o                                                                                                                                                                                                                                ",
    "#     P                 N        o                                                                                                                                                                                                                  ",
    "###############################                                                                                  o o o o                                                                                                                            ",
    "###############################    o                                                                                      o                             o o o o                                                                                     ",
    "#                                                                     o o o                                                                                                                                                                         ",
    "#                                    o                                                                                   ###                                                                                                                        ",
    "#                                                                                                                        ###                                                                                                                        ",
    "#                                      o                                                                                 ###                                                                                                                        ",
    "#                                                                                                                        ###                    o o o                                                                             o o o o o         ",
    "#                                        o                                                                               ###                                                                                          C       N                     ",
    "#                                                                                                                        ###                                                                                     o##################################",
    "#                                                                                                                        ###                                                                                  o   ##################################",
    "#                                                                                                                        ###                                                                               o      ##################################",
    "#            o  o  o  o  o                                                                                               ###                                                                            o         ##################################",
    "#                                                                                                                        ###                                                                                      ##################################",
    "#                                              C            N                                      CN                    ###   C                                                                C                 ##################################",
    "####################################################################################################################################################################################################################################################",
    "####################################################################################################################################################################################################################################################"
  ],
  bordjes: [
    { x: 4, y: 16, tekst: 'metro Bijlmer ArenA' },
    { x: 50, y: 29, tekst: 'ArenA Boulevard' },
    { x: 103, y: 29, tekst: 'Pathé ArenA' },
    { x: 130, y: 29, tekst: 'Ziggo Dome' },
    { x: 199, y: 29, tekst: 'Johan Cruijff ArenA' },
    { x: 237, y: 24, tekst: 'naar het Kraaiennest  >>' },
  ],
  gesprekken: [
    [ // 1 stewardess op het perron (praat zelf, uitroepteken)
      { spreker: 'Stewardess', portret: 'portret_zo_steward', tekst: 'Welkom in Zuidoost! Je komt precies na de wedstrijd. Ajax heeft gewonnen, dus het is hier één groot feest.' },
      { spreker: 'Stewardess', portret: 'portret_zo_steward', tekst: 'Pas op beneden: overal rollen voetballen. Spring eroverheen, of schiet ze weg met je zwaard.' },
      { spreker: 'Stewardess', portret: 'portret_zo_steward', tekst: 'En alle supporters lopen naar de metro. Ze bedoelen het goed, maar ze duwen je zo opzij.' },
    ],
    [ // 2 buurtbewoonster op het podium van de ArenA
      { spreker: 'Buurtbewoonster', portret: 'portret_zo_bewoonster', tekst: 'Mooi hè, de ArenA. Maar Zuidoost is veel meer dan het stadion. Hier wonen bijna 90.000 mensen.' },
      { spreker: 'Buurtbewoonster', portret: 'portret_zo_bewoonster', tekst: 'Fossiel & Co probeert onze energiecoöperaties over te nemen. Zonnepanelen op ónze daken, en de winst naar hen.' },
      { spreker: 'Buurtbewoonster', portret: 'portret_zo_bewoonster', tekst: 'Ga via het Kraaiennest naar de flats. Daar weten ze meer. En dan door naar De Groene Hub!' },
    ],
    [ // 3 sjaalverkoopster bij de kraam
      { spreker: 'Sjaalverkoopster', portret: 'portret_zo_sjaal', tekst: 'Sjaals! Shirts! Alles moet weg, nu iedereen blij is!' },
      { spreker: 'Sjaalverkoopster', portret: 'portret_zo_sjaal', tekst: 'Vroeger stond ik hier alleen. Nu kopen we met een paar kraampjes samen in. Dat scheelt de helft.' },
    ],
    [ // 4 buurman voor de hekken
      { spreker: 'Buurman', portret: 'portret_zo_buurman', tekst: 'De boulevard is dichtgezet met hekken. Alle supporters moeten via de route naar de metro.' },
      { spreker: 'Buurman', portret: 'portret_zo_buurman', tekst: 'Wil je erlangs? Dan moet je over de gebouwen. Via de luifel van de bios, en dan de balkons op.' },
    ],
  ],
};
