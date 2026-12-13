// Alle vijandsoorten, elk gebouwd uit bouwstenen (zie gedrag/).
// Velden: naam, level, b en h (maat van het raakvlak in pixels; figuren zijn sinds ronde 2 ~1.3x groter), kleur (grijstint), vorm ('blok' of 'rond'),
// levens, schade, zwaartekracht (valt hij), botst (tegen muren en vloer),
// onkwetsbaar, vast (laat zich niet duwen), draagbaar (je kunt erop meerijden), hoogte (hoeveel pixels boven de vloer hij begint),
// gedrag (lijst bouwstenen).
import {
  lopen, achtervolgen, afstandHouden, golven, zwevenNaarHeld, rollen, hoppen, rails,
  zigzag, slingeren, bewaken, stormen, hangenBoven, duiken, meeuwDuik, verkeer, winkelwagen, snoekSprong, huisjeskoe, opvliegen, kraanSlinger, bubbel, steekDuik, stuiterBubbel } from './gedrag/beweging.js';
import { schimmelSporen, wurgen, horde, jaKnikken } from './gedrag/nacht.js';
import { graaien } from './gedrag/zuid.js';
import { twijfel, grijzeKopie, paniekzaaier, doemscroller, wantrouwen } from './gedrag/ceremonie.js';
import { supporterStroom, voetbalStroom, olievat, kreeft, netknoop, stroompje,
  datacentrale, lobbyVlucht, scooterStroom, rendementdenker, energieprijs, misterMoney, gierigaard } from './gedrag/zuidoost.js';
import { kiloknaller, rijdendeContainer, grondgrijper, snoepmech, gifspuit, miniSupermarkt, voedselverspillers, opschaler, pontVaart, pontDek, pontGanger, pompoen, dwarsligger, bonusfolder, fuutDuik, palingGlip, deelscooter, gondelLift, winkelwagentje, prikfles, prikBubbel,
  prijsballon, noppenfolie, rommelkist, slechtvalk, opgeklopt, spreeuwenzwerm, graaimachine } from './gedrag/noord.js';
import { gooienBoog, boemerang, sproeien, uitGrond, paalBoren } from './gedrag/aanval.js';
import {
  muntenStelen, schild, splitsen, donkerMaken, spook, duwen, duwAanval, asfaltSpoor, wegslaanbaar,
} from './gedrag/extra.js';

const LIJST = [
  // Algemeen (testlevel)
  { naam: 'Loper', level: 'algemeen', b: 21, h: 21, levens: 2, gedrag: [lopen()] },

  // Opening, Nieuw-West (Q, ronde 3): alleen ratten, zakenmensen en meeuwen, plus bewoners om te knuffelen.
  // knuffel: 'ko' = valt om na een knuffel, 'blij' = vindt het fijn en zegt iets.
  // Ratten (Q, ronde 7): klein (0,6x) en niet te knuffelen; spring eroverheen.
  { naam: 'Rat', level: 'Nieuw-West', b: 17, h: 8, kleur: 0x6a6a6a, levens: 1,
    gedrag: [lopen({ snelheid: 48 })] },
  { naam: 'Zakenman', level: 'Nieuw-West', b: 18, h: 41, kleur: 0x8c8c8c, levens: 2, schade: 0, knuffel: 'ko',
    // Alleen zakenmannen met een duw-animatie (Q 30-11: de eerste had er geen).
    art: ['vijand_Zakenman2', 'vijand_Zakenman3', 'vijand_Zakenman4', 'vijand_Zakenman5'],
    vervanger: 'vijand_Maatpakje', gedrag: [lopen({ snelheid: 32, bereik: 96 }), duwAanval()] }, // Q: lopen hun eigen pad, duwen wie in de weg staat
  { naam: 'Meeuw', level: 'Nieuw-West', b: 22, h: 13, kleur: 0xf0f0f0, levens: 1, knuffel: 'ko',
    zwaartekracht: false, botst: false, hoogte: 92, gedrag: [meeuwDuik()] },
  { naam: 'Bewoner', level: 'Nieuw-West', b: 18, h: 41, kleur: 0xc8c8c8, levens: 1, schade: 0, knuffel: 'blij',
    vriendelijk: true, pogoBaar: false, art: ['bewoner_1', 'bewoner_2', 'bewoner_3'],
    vervanger: ['persoon_1', 'persoon_2'], gedrag: [lopen({ snelheid: 16 })] },
  // Per deel van Nieuw-West eigen mensen (Q): forenzen bij Lelylaan, marktbezoekers op het Osdorpplein,
  // parkgangers in het Sloterpark. Zolang hun plaatjes er niet zijn: de gewone bewoners.
  { naam: 'Forens', level: 'Nieuw-West', b: 18, h: 41, kleur: 0xc8c8c8, levens: 1, schade: 0, knuffel: 'blij',
    vriendelijk: true, pogoBaar: false, art: ['forens_1', 'forens_2'],
    vervanger: ['bewoner_1', 'bewoner_3'], gedrag: [lopen({ snelheid: 26, bereik: 70 })] },
  { naam: 'Marktbezoeker', level: 'Nieuw-West', b: 18, h: 41, kleur: 0xc8c8c8, levens: 1, schade: 0, knuffel: 'blij',
    vriendelijk: true, pogoBaar: false, art: ['markt_1', 'markt_2'],
    vervanger: ['bewoner_2', 'bewoner_1'], gedrag: [lopen({ snelheid: 14, bereik: 60 })] },
  { naam: 'Parkganger', level: 'Nieuw-West', b: 18, h: 41, kleur: 0xc8c8c8, levens: 1, schade: 0, knuffel: 'blij',
    vriendelijk: true, pogoBaar: false, art: ['park_1', 'park_2'],
    vervanger: ['bewoner_3', 'bewoner_2'], gedrag: [lopen({ snelheid: 20, bereik: 90 })] },
  // Osdorpplein en Sloterpark (Q, ronde 7).
  { naam: 'Winkelwagen', level: 'Nieuw-West', b: 20, h: 18, kleur: 0xb0b0b0, levens: 1, knuffel: 'ko',
    gedrag: [winkelwagen()] }, // Q: van een bewoner, op hol als een zakenpersoon die opzij duwt
  // Fatbike (Q 30-11): niet te verslaan, je moet hem ontwijken. Slaan of erop stuiteren doet niets.
  { naam: 'Fatbike', level: 'Nieuw-West', b: 32, h: 22, kleur: 0x606060, levens: 1, onkwetsbaar: true,
    gedrag: [verkeer()] },
  { naam: 'Folderjongen', level: 'Nieuw-West', b: 18, h: 38, kleur: 0xa8a8a8, levens: 1,
    gedrag: [lopen({ snelheid: 22 }), gooienBoog({ pauze: 2800, kracht: 0.85, plaatje: 'folder' })] },
  { naam: 'Maatpakje', level: 'Nieuw-West', b: 18, h: 40, kleur: 0x8c8c8c, levens: 2, schade: 0,
    gedrag: [achtervolgen({ snelheid: 40 }), duwen()] },
  { naam: 'Opkoopbrief', level: 'Nieuw-West', b: 22, h: 14, kleur: 0xe0e0e0, levens: 1,
    zwaartekracht: false, botst: false, hoogte: 58, gedrag: [golven()] },

  // Energie, Zuidoost
  // Zuidoost deel 1, Bijlmer ArenA (Q 30-11): na de Ajaxwedstrijd. Supporters lopen tegen je in naar de metro
  // (duwen je opzij, geen schade; een knuffel mag), en overal stuiteren voetballen (spring erover of sla ze weg).
  { naam: 'Supporter', level: 'Zuidoost', b: 18, h: 40, kleur: 0xd64045, levens: 1, schade: 0, knuffel: 'blij', pogoBaar: false,
    art: ['vijand_Supporter1', 'vijand_Supporter2', 'vijand_Supporter3', 'vijand_Supporter4', 'vijand_Supporter5'],
    gedrag: [supporterStroom()] },
  { naam: 'Voetbal', level: 'Zuidoost', b: 11, h: 11, kleur: 0xffffff, vorm: 'rond', levens: 1, knuffel: false, pogoBaar: false,
    gedrag: [voetbalStroom()] },
  // Buurtbewoners in de Amsterdamse Poort (Q 30-11: levendig, mensen uit allerlei culturen). Lopen heen en weer, knuffel mag.
  { naam: 'Poortganger', level: 'Zuidoost', b: 18, h: 40, kleur: 0xc8c8c8, levens: 1, schade: 0, knuffel: 'blij',
    vriendelijk: true, pogoBaar: false, art: ['zo_mens1', 'zo_mens2', 'zo_mens3', 'zo_mens4', 'zo_mens5', 'zo_mens6', 'zo_mens7', 'zo_mens8'],
    vervanger: ['bewoner_1', 'bewoner_2'], gedrag: [lopen({ snelheid: 20, bereik: 110 })] },
  // Olievat, in het spel de olieslurper (Q 3-12: met een rietje erin). Idee van Q, vijandendoc: hupt rechtop rond, valt soms om en rolt dan hard op je af.
  // Raak hem als hij rechtop staat; tijdens het rollen spring je eroverheen.
  { naam: 'Olievat', level: 'Zuidoost', b: 18, h: 27, kleur: 0x7a4a2a, levens: 3, knuffel: 'ko', pogoBaar: true,
    gedrag: [olievat()] },
  // Stadsdieren van Zuidoost (vijandendoc, Q 30-11). Tot de art-thread ze tekent: een oud plaatje met een kleurtje.
  // Kauwen (deel 1): met z'n drieën op de patat, ze duiken vlak na elkaar (fase 0, 1, 2).
  { naam: 'Kauw', level: 'Zuidoost', b: 17, h: 11, kleur: 0x2a2a30, levens: 1, knuffel: 'ko',
    zwaartekracht: false, botst: false, hoogte: 84, vervanger: 'vijand_Meeuw',
    gedrag: [meeuwDuik({ wachtMs: 3000, bereik: 170, snelheid: 46 }), () => ({ start(v) {
      v.duikWacht = 900 + (v.soort.fase || 0) * 320;
      if (v.artSleutel === 'vijand_Meeuw') v.setTint(0x4a4a58);
    } })] },
  // Gierigaard (Q 3-12, ontwerp 'Nieuwe vijanden'): een gier met een portemonnee als lijf. Woordgrap: gier en gierig.
  // Zweeft boven een stuk straat of galerij en duikt op je af. Hij klemt een munt vast en laat die pas los
  // als je hem raakt (eerste klap: de munt valt, tweede klap: knock-out). Vervangt de kauwen en kraaien in deel 1 en 2.
  { naam: 'Gierigaard', level: 'Zuidoost', b: 22, h: 18, kleur: 0x5a3422, levens: 2, knuffel: 'ko', koOnderaan: true,
    zwaartekracht: false, botst: false, hoogte: 84,   // Q 3-12: iets hoger; duik op een rustig, goed te ontwijken tempo
    kreten: { geraakt: ['Mijn muntje!', 'Dat is van mij!'], ko: ['Mijn geld...', 'Krrr... blut.'] },
    gedrag: [meeuwDuik({ wachtMs: 2600, bereik: 140, snelheid: 40, patrouille: 56, duikMs: 1500, aanloopMs: 600 }), gierigaard()] },
  // Zwarte kraai (deel 2): zit op een flatrand of lantaarnpaal, krast KRA! en duikt dan. In de lucht laat hij walnoten vallen.
  { naam: 'Kraai', level: 'Zuidoost', b: 11, h: 8, kleur: 0x1c1c22, levens: 1, knuffel: 'ko',
    zwaartekracht: false, botst: false, hoogte: 10, vervanger: 'vijand_Meeuw',
    gedrag: [opvliegen({ dichtbij: 140, hoogte: 60, alleenHoog: 200 }), () => ({ start(v) { if (v.artSleutel === 'vijand_Meeuw') v.setTint(0x30303a); } })] },
  // Visdief (deel 3): hangt boven het water, mikt en stort zich pijlsnel omlaag.
  { naam: 'Visdief', level: 'Zuidoost', b: 23, h: 10, kleur: 0xf4f4f4, levens: 1, knuffel: 'ko', koOnderaan: true,
    zwaartekracht: false, botst: false, hoogte: 80, vervanger: 'vijand_Meeuw',
    gedrag: [steekDuik({ snelheid: 300, mikMs: 600, wachtMs: 1800 })] },
  // Brasem (deel 2, vijvers in de Bijlmer): plat en zilver, springt laag.
  { naam: 'Brasem', level: 'Zuidoost', b: 20, h: 20, kleur: 0xc8ccd0, levens: 1, knuffel: 'ko',
    zwaartekracht: false, botst: false, vast: true, vervanger: 'vijand_Snoek',
    gedrag: [snoekSprong({ pauze: 2200, kracht: 260, zwaarte: 640 }), () => ({ start(v) { if (v.artSleutel === 'vijand_Snoek') v.setTint(0xd8dde2); } })] },
  // Snoekbaars (deel 3, Gaasperplas): familie van de snoek, zelfde ritme maar sneller en hoger.
  { naam: 'Snoekbaars', level: 'Zuidoost', b: 34, h: 14, kleur: 0x8a9a7a, levens: 1, knuffel: 'ko',
    zwaartekracht: false, botst: false, vast: true, vervanger: 'vijand_Snoek',
    gedrag: [snoekSprong({ pauze: 1900, kracht: 400, zwaarte: 760, waarschuw: 650 }), () => ({ start(v) { if (v.artSleutel === 'vijand_Snoek') v.setTint(0xb8c8a0); } })] },
  // Rivierkreeft (deel 3, oevers): van voren knipt hij terug, er bovenop springen werkt wel.
  { naam: 'Rivierkreeft', level: 'Zuidoost', b: 23, h: 15, kleur: 0xb83a2a, levens: 1, knuffel: false, pogoBaar: true,
    vervanger: 'vijand_Rat', gedrag: [kreeft(), () => ({ start(v) { if (v.artSleutel === 'vijand_Rat') v.setTint(0xe0503a); } })] },
  // Veegwagen (deel 1): na afloop veegt hij de straat. Niet te verslaan; spring erover of rij mee op zijn dak.
  { naam: 'Veegwagen', level: 'Zuidoost', b: 76, h: 40, kleur: 0xe8e8e0, levens: 1, onkwetsbaar: true, vast: true, draagbaar: true,
    gedrag: [verkeer({ snelheid: 70, gebied: 480, bel: 'Piep piep!', scheldZinnen: ['Even vegen!', 'Opzij, schoonmaak!', 'Al die patatbakjes...', 'Wij vegen, jullie feesten!'] })] },
  // Netcongestie (vijandendoc, Q "ook leuk"): een boze kabelknoop met een kabel over straat. Overbelastingsgolf in vast
  // ritme (springen), stroompjes die op je af stuiteren. 4 klappen: de zonnepanelen van de coöp gaan aan en worden platforms.
  { naam: 'Netknoop', level: 'Zuidoost', b: 30, h: 28, kleur: 0x2a2a2e, levens: 4, knuffel: false, pogoBaar: true, vast: true,
    kreten: { ko: ['Ruimte op het net!'] }, gedrag: [netknoop()] },
  { naam: 'Stroompje', level: 'Zuidoost', b: 12, h: 12, kleur: 0xf2d23d, vorm: 'rond', levens: 1, knuffel: 'ko', pogoBaar: true,
    gedrag: [stroompje()] },
  // Energievijanden van Fossiel & Co (Q 1-12, ontwerpen gekozen 1-12).
  // Olievreter: een levende olievlek die op je af kruipt en af en toe een klodder olie ophoest.
  { naam: 'Olievreter', level: 'Zuidoost', b: 30, h: 22, kleur: 0x16130f, levens: 2, knuffel: 'ko', pogoBaar: true, koSmelten: true,
    kreten: { gooien: ['Kuch!', 'Bluh!', 'Hoest!'], ko: ['Blub...'] },
    gedrag: [achtervolgen({ snelheid: 22, bereik: 190 }), gooienBoog({ pauze: 2700, bereik: 160, kracht: 1.1, kleur: 0x16130f, spat: 0x16130f, loslaten: 380 })] },
  // Datacentrale: hoppende koelkast vol servers; laadt op en schiet bliksemtranen in een kring.
  { naam: 'Datacentrale', level: 'Zuidoost', b: 28, h: 34, kleur: 0x6a6e78, levens: 4, knuffel: 'ko', pogoBaar: true,
    kreten: { ko: ['Storing...', '404...'] }, gedrag: [datacentrale()] },
  // Fossiele lobby: vliegend bureau dat met zijn bladen klappert. Komen in groepen en zitten je achterna.
  { naam: 'Lobby', level: 'Zuidoost', b: 32, h: 18, kleur: 0x5a3a24, levens: 2, knuffel: 'ko', pogoBaar: true, koOnderaan: true,
    zwaartekracht: false, botst: false, hoogte: 44, gedrag: [lobbyVlucht()] },
  // Vieze scooter: rijdt tussen de supporters door, alleen te ontwijken. Drie verschillende.
  { naam: 'Scooter', level: 'Zuidoost', b: 34, h: 30, kleur: 0x6a3a2a, levens: 1, onkwetsbaar: true, pogoBaar: false, knuffel: false,
    art: ['vijand_Scooter1', 'vijand_Scooter2', 'vijand_Scooter3'], gedrag: [scooterStroom()] },
  // Rendementdenker: brein in een pak, laadt op en stuurt een zigzaggende groene grafiekpijl op je af.
  { naam: 'Rendementdenker', level: 'Zuidoost', b: 18, h: 34, kleur: 0xc43a6a, levens: 3, knuffel: 'ko', pogoBaar: true,
    kreten: { ko: ['Verlies...!', 'Dat stond niet in de spreadsheet!'] }, gedrag: [rendementdenker()] },
  // Mister Money: minibaas aan het eind van deel 1 (zie systems/MisterMoney.js).
  { naam: 'MisterMoney', level: 'Zuidoost', b: 34, h: 58, kleur: 0x4a8a4a, levens: 25, knuffel: false, pogoBaar: true, zwaar: true,
    kreten: { ko: ['Mijn geld...!'] }, gedrag: [misterMoney()] },
  // Stijgende energieprijs (deel 2): komt van onder het scherm en zweeft rustig omhoog. Doet geen pijn, zit alleen in de
  // weg (Q 1-12): je botst ertegen, kunt erop staan en meeliften, of erop stuiteren (omlaag slaan). Niet kapot te krijgen.
  { naam: 'Energieprijs', level: 'Zuidoost', b: 32, h: 22, kleur: 0x2a2228, levens: 1, schade: 0, knuffel: false, pogoBaar: true, stuiterKracht: 400,
    zwaartekracht: false, botst: false, draagbaar: true, blokkeert: true, vast: true, gedrag: [energieprijs()] },
  { naam: 'Roetwolk', level: 'Zuidoost', b: 29, h: 21, kleur: 0x505050, vorm: 'rond', levens: 1,
    zwaartekracht: false, botst: false, hoogte: 30, gedrag: [zwevenNaarHeld(), donkerMaken()] },
  { naam: 'Pijpleidingworm', level: 'Zuidoost', b: 16, h: 34, kleur: 0x7c7c7c, levens: 2,
    zwaartekracht: false, botst: false, vast: true, gedrag: [uitGrond()] },
  { naam: 'Meteropnemer', level: 'Zuidoost', b: 18, h: 34, kleur: 0xb4b4b4, levens: 2,
    gedrag: [achtervolgen({ snelheid: 75, bereik: 180 }), muntenStelen()] },
  { naam: 'Boorrobot', level: 'Zuidoost', b: 26, h: 29, kleur: 0x8a8a8a, levens: 3, vast: true,
    gedrag: [paalBoren()] },
  { naam: 'Kolenkarretje', level: 'Zuidoost', b: 36, h: 18, kleur: 0x606060, onkwetsbaar: true, vast: true, draagbaar: true,
    gedrag: [rails()] },

  // Wonen, Oost
  // Speculant (Q 1-12, was makelaar; plaatjes heten nog vijand_Makelaar; de eerste in het blauwe pak vond Q niet mooi, die doet niet meer mee): frisbeet TE KOOP-bordjes in 8 richtingen, niet precies gericht, die als boemerang terugkomen.
  { naam: 'Speculant', level: 'Oost', b: 14, h: 37, kleur: 0xc0c0c0, levens: 2, knuffel: 'ko',
    art: ['vijand_Makelaar2', 'vijand_Makelaar3', 'vijand_Makelaar4', 'vijand_Makelaar5'], vervanger: 'vijand_Zakenman',
    // Kreten uit het vijandendoc (Teksten): bij elke worp een willekeurige, en één als hij knock-out gaat.
    kreten: { gooien: ['Startbod acht ton!', 'Kopen, wachten, doorverkopen!', 'Over vijf jaar is dit het dubbele waard!', 'Leeg laten staan is ook rendement!',
      'Dit wordt allemaal appartementjes!', 'Woningen zijn het nieuwe goud!', 'Ik heb er al twaalf, waarom niet dertien?', 'Verkocht! Aan mezelf, met winst!'],
      geraakt: ['Hee, dat was mijn belegging!'], ko: ['...de markt... corrigeert...'] },
    gedrag: [afstandHouden({ thuis: 40 }), boemerang({ mikken: true, plaatje: (v) => `bordje_${v.artSleutel}`, reserveplaatje: 'bordje_tekoop', schaal: 0.9, pauze: 2400, bereik: 230, afstand: 170, snelheid: 160 })] },
  // Snoek (Q 30-11): springt in een vast ritme recht omhoog uit de gracht.
  { naam: 'Snoek', level: 'Oost', b: 30, h: 24, kleur: 0x6f8f5a, levens: 1, knuffel: 'ko',
    zwaartekracht: false, botst: false, vast: true, gedrag: [snoekSprong()] },
  // Halsbandparkiet (Q 30-11): de wijkvogel van Oost, duikt op je af zoals de meeuw. Zolang er geen plaatje is: een groene meeuw.
  { naam: 'Parkiet', level: 'Oost', b: 22, h: 13, kleur: 0x7ad04a, levens: 1, knuffel: 'ko',
    zwaartekracht: false, botst: false, hoogte: 92, vervanger: 'vijand_Meeuw',
    gedrag: [meeuwDuik(), () => ({ start(v) { if (v.artSleutel === 'vijand_Meeuw') v.setTint(0x8ee05a); } })] },
  // Oost deel 2, Dapperbuurt (vijandendoc). Plaatjes van de art-thread in assets/oost2/vijanden/.
  // Karper (vijver Oosterpark): dik en traag, springt minder hoog maar blijft langer boven.
  { naam: 'Karper', level: 'Oost', b: 30, h: 24, kleur: 0xc08a3a, levens: 1, knuffel: 'ko',
    zwaartekracht: false, botst: false, vast: true, vervanger: 'vijand_Snoek',
    gedrag: [snoekSprong({ pauze: 3000, kracht: 280, zwaarte: 520 })] },
  // Reiger (Dappermarkt): jat vis bij de kramen, lange duik met de snavel vooruit.
  { naam: 'Reiger', level: 'Oost', b: 26, h: 16, kleur: 0x9a9aa8, levens: 1, knuffel: 'ko',
    zwaartekracht: false, botst: false, hoogte: 96, vervanger: 'vijand_Meeuw',
    gedrag: [meeuwDuik()] },
  // Reiger op de markt (Q): zit eerst te lummelen, vliegt op als je dichtbij en in beeld bent, en duikt dan.
  { naam: 'Marktreiger', level: 'Oost', b: 26, h: 16, kleur: 0x9a9aa8, levens: 1, knuffel: 'ko',
    zwaartekracht: false, botst: false, hoogte: 10, art: 'vijand_Reiger', vervanger: 'vijand_Meeuw',
    gedrag: [opvliegen()] },
  // Huisjesmelkers (Q 30-11): twee vijanden die samenwerken.
  // De huisjeskoe: een huis op koeienpoten, rent op je af met veel vaart. Niet weg te slaan (zwaar: geen terugslag),
  // wel 8 klappen voor knock-out (Q 30-11). Net als de fatbike spring je er vooral overheen.
  // Raakvlakken van koe, makelaar en melker strakker (Q 30-11): alleen het lijf doet pijn.
  // Raakvlak (Q 30-11): strak om het huis en de poten, niet om de lucht en de staart ernaast.
  { naam: 'Huisjeskoe', level: 'Oost', b: 34, h: 44, kleur: 0xa8543f, levens: 8, zwaar: true, vast: true,
    gedrag: [huisjeskoe()] },
  // De melker: een dikke zakelijke stier die van boven (daken, bij de makelaars) melkflessen in een boogje gooit.
  // Melker: zijn melkflessen kun je kapot slaan (Q 30-11), maar niet terugslaan.
  { naam: 'Melker', level: 'Oost', b: 16, h: 38, kleur: 0x8c8c8c, levens: 4, knuffel: 'ko',
    vervanger: 'vijand_Zakenman', kreten: { gooien: ['Huuuur!', 'Servicekosten!', 'Indexatie!', 'Melken maar!'], ko: ['...mijn huisjes...'] },
    gedrag: [afstandHouden({ thuis: 32 }), gooienBoog({ pauze: 2000, bereik: 210, kracht: 1.1, plaatje: 'vijand_melkfles', schaal: 1, spat: 0xffffff })] },
  // Oost deel 3, Oostelijk Havengebied (Q 30-11). Plaatjes van de art-thread in assets/oost3/vijanden/.
  // Baars: springt uit de grachtjes van het Java-eiland, twee om en om.
  { naam: 'Baars', level: 'Oost', b: 34, h: 20, kleur: 0x4e8a43, levens: 1, knuffel: 'ko',
    zwaartekracht: false, botst: false, vast: true, vervanger: 'vijand_Snoek',
    gedrag: [snoekSprong({ pauze: 2600, kracht: 360, zwaarte: 650 })] },
  // Aalscholver: zit op een meerpaal zijn vleugels te drogen, vliegt op als je dichtbij en in beeld bent.
  // Dan mikt hij, duikt schuin recht op je af en blijft even met zijn snavel in de grond steken (Q 30-11).
  { naam: 'Aalscholver', level: 'Oost', b: 22, h: 11, kleur: 0x2e2639, levens: 1, knuffel: 'ko', koOnderaan: true,
    zwaartekracht: false, botst: false, vervanger: 'vijand_Meeuw',
    gedrag: [opvliegen({ paal: 'aalscholver_paal', dichtbij: 130, hoogte: 70, aanval: steekDuik })] },
  // Huizenbubbel (Q: veel in dit verticale level): zweeft naar je toe, groeit, knalt vanzelf als je hem niet doorprikt.
  { naam: 'Huizenbubbel', level: 'Oost', b: 30, h: 30, kleur: 0x7fb4d9, vorm: 'rond', levens: 1, knuffel: false, koOnderaan: true,
    zwaartekracht: false, botst: false, pogoBaar: true, gedrag: [bubbel()] },
  // Stuiterbubbel (Q 30-11): dobbert stil boven het water; erop stuiteren brengt je hoger (en geeft je dubbelsprong terug).
  { naam: 'Stuiterbubbel', level: 'Oost', b: 30, h: 30, kleur: 0x7fb4d9, vorm: 'rond', levens: 1, knuffel: false, schade: 0,
    zwaartekracht: false, botst: false, pogoBaar: true, stuiterKracht: 420, art: 'vijand_Huizenbubbel', gedrag: [stuiterBubbel()] },
  // Leegstandspook (KNSM, leeg pakhuis): kijk je ernaar dan verdwijnt hij, draai je je om dan komt hij.
  { naam: 'Leegstandspook', level: 'Oost', b: 22, h: 30, kleur: 0xeeeeee, levens: 2, knuffel: 'ko', koOnderaan: true,
    zwaartekracht: false, botst: false, gedrag: [spook()] },
  // Kraanlast: een container die aan een havenkraan slingert. Niet te verslaan; bovenop kun je meerijden.
  { naam: 'Kraanlast', level: 'Oost', b: 56, h: 34, kleur: 0xa8543f, onkwetsbaar: true, vast: true, draagbaar: true,
    zwaartekracht: false, botst: false, gedrag: [kraanSlinger()] },
  // Technocraat (Q 30-11): zweeft boven je en gooit beleidsrapporten. Komt pas in het spel als zijn plaatje er is.
  { naam: 'Technocraat', level: 'Oost', b: 26, h: 32, kleur: 0xc8c4c8, levens: 3, knuffel: 'ko', koOnderaan: true, alleenMetArt: true,
    zwaartekracht: false, botst: false,
    kreten: { gooien: ['Volgens het rapport...', 'Zie bijlage 7!', 'Eerst een haalbaarheidsstudie!', 'Data zegt nee.'], ko: ['...dit was niet gemodelleerd...'] },
    gedrag: [hangenBoven({ snelheid: 30, bereik: 240 }), gooienBoog({ pauze: 2300, bereik: 240, kracht: 0.95, plaatje: 'vijand_rapport', kleur: 0xffffff, loslaten: 300 })] },
  // ---- Oost deel 4: Watergraafsmeer en Betondorp, het enge nachtlevel (Q 30-11) ----
  // Schimmelwoning: waggelt heen en weer en laat sporenwolken achter (die kosten een hartje).
  { naam: 'Schimmelwoning', level: 'Oost', b: 30, h: 40, kleur: 0x4e8a43, levens: 3, knuffel: 'ko', zwaar: true,
    gedrag: [lopen({ snelheid: 20, bereik: 70 }), schimmelSporen()] },
  // Wurgcontract: zweeft deinend op je af en wikkelt zich om je heen (even vast, een hartje kwijt).
  { naam: 'Wurgcontract', level: 'Oost', b: 34, h: 22, kleur: 0xefeae0, levens: 1, knuffel: false, koOnderaan: true,
    zwaartekracht: false, botst: false, gedrag: [wurgen()] },
  // Eindwereld, Zuid (Q 30-11): zielloze geldgraaiers. Sissen en graaien; verslagen krijgen ze hun kleur terug.
  { naam: 'Geldgraaier', level: 'Zuid', b: 18, h: 40, kleur: 0xe8eef4, levens: 2, levensHoop: 1,   // Q 2-12: met Radicale Hoop maai je ze in één klap neer
    knuffel: 'ko',
    art: ['vijand_Geldgraaier1', 'vijand_Geldgraaier2', 'vijand_Geldgraaier3'], vervanger: 'vijand_Maatpakje', gedrag: [graaien()],
    kreten: { ko: ['Oh... hallo. Wie ben jij?', 'Ik had al jaren niemand gesproken...', 'Wat is het hier mooi, eigenlijk.', 'Zin in koffie? Samen?'] } },
  // Systeemverdedigers zijn ja-knikkers (Q 1-12, ontwerp C): een groot hoofd op een veer, blind en doof, knikt overal ja op.
  // Een klap laat het hoofd terugzwiepen (pas op!), een knuffel of tweede klap maakt ze wakker: dan schudden ze voor het eerst nee.
  { naam: 'Systeemverdediger', level: 'Oost', b: 18, h: 40, kleur: 0x9a96a3, levens: 2, knuffel: 'ko',
    art: 'vijand_Jaknikker', gedrag: [jaKnikken()],
    kreten: { mompel: ['Ja!', 'Jaja.', 'Tuurlijk!', 'Natuurlijk.', 'Akkoord!', 'Zo hoort het.', 'Prima zo.', 'Helemaal mee eens.', 'Zoals altijd.',
      'Regels zijn regels.', 'Altijd zo gedaan.', 'Ja hoor.', 'Ja, ja, ja!', 'Zeker weten.', 'Goedgekeurd!', 'Uiteraard.', 'Komt goed.', 'Geen bezwaar.'],
      ko: ['...nee? Wacht eens even...', 'Huh? Waar ben ik?', 'Wacht, het kan ook anders?'] } },
  // Horde: onzichtbaar; als je voorbij bent komen er systeemverdedigers van links achter je aan.
  { naam: 'Horde', level: 'Oost', b: 8, h: 8, levens: 1, onkwetsbaar: true, schade: 0, verborgen: true,
    zwaartekracht: false, botst: false, gedrag: [horde({ aantal: 4, elkeMs: 900 })] },   // Q 1-12: minder vijanden in Oost 4 (en later nog 0,7x)
  { naam: 'Huurverhoger', level: 'Oost', b: 18, h: 34, kleur: 0x989898, levens: 2,
    gedrag: [afstandHouden({ dichtbij: 100, ver: 180, snelheid: 25 }),
      gooienBoog({ pauze: 2200, bereik: 220, kracht: 1.1, steedsSneller: true, kleur: 0xffffff })] },
  { naam: 'Vakantiekoffer', level: 'Oost', b: 21, h: 23, kleur: 0x9c9c9c, levens: 2,
    gedrag: [stormen()] },
  { naam: 'Sloopkogel', level: 'Oost', b: 26, h: 26, kleur: 0x5a5a5a, vorm: 'rond', onkwetsbaar: true,
    zwaartekracht: false, botst: false, vast: true, gedrag: [slingeren()] },
  { naam: 'Antikraakhond', level: 'Oost', b: 26, h: 18, kleur: 0x8e8e8e, levens: 2,
    gedrag: [bewaken()] },
  { naam: 'Leegstandsspook', level: 'Oost', b: 21, h: 29, kleur: 0xeeeeee, levens: 2,
    zwaartekracht: false, botst: false, hoogte: 20, gedrag: [spook()] },

  // Voedsel, Noord (Q 30-11, vijandendoc ronde 2). Gedrag in gedrag/noord.js.
  // Deel 1, het IJ: de pont (vaart, je rijdt mee), futen (stapstenen die onderduiken), palingen uit de kademuur,
  // weggelopen deelscooters, en de glazenwassersbak aan de A'DAM Toren (lift).
  { naam: 'Pont', level: 'Noord', b: 740, h: 8, kleur: 0x2d5fa8, onkwetsbaar: true, vast: true, draagbaar: true, schade: 0,
    zwaartekracht: false, botst: false, hoogte: -8, loopvlak: 12, pogoBaar: false, knuffel: false, gedrag: [pontVaart()] },
  // Bovendek, stuurhuisdaken en trapbordessen van de pont (Q 1-12: de pont is groot, twee verdiepingen).
  { naam: 'Pontdek', level: 'Noord', b: 290, h: 6, onkwetsbaar: true, vast: true, draagbaar: true, schade: 0,
    zwaartekracht: false, botst: false, pogoBaar: false, knuffel: false, gedrag: [pontDek()] },
  // Mensen die meevaren op de pont (Q 1-12): toeristen en buurtbewoners. Geen vijanden.
  { naam: 'Pontganger', level: 'Noord', b: 18, h: 40, kleur: 0xc8c8c8, levens: 1, schade: 0, knuffel: 'blij', vriendelijk: true,
    zwaartekracht: false, botst: false, pogoBaar: false, art: ['nd_toerist_a', 'nd_toerist_b', 'nd_fietser', 'nd_vader'], gedrag: [pontGanger()],
    zinnen: ['Wat een uitzicht!', 'Is dit echt gratis?', 'Zwaai eens naar het EYE!', 'Ik ga elke dag zo naar mijn werk.', 'Kijk, de A\'DAM Toren!', 'Foto! Foto!'] },
  { naam: 'Fuut', level: 'Noord', b: 24, h: 10, kleur: 0x8a5a3a, onkwetsbaar: false, vast: true, draagbaar: true, schade: 0, levens: 99,
    zwaartekracht: false, botst: false, pogoBaar: true, knuffel: false, gedrag: [fuutDuik()] },
  { naam: 'Paling', level: 'Noord', b: 30, h: 10, kleur: 0x5a6a2a, levens: 99, knuffel: false, pogoBaar: true,
    zwaartekracht: false, botst: false, gedrag: [palingGlip()] },
  { naam: 'Deelscooter', level: 'Noord', b: 30, h: 22, kleur: 0x4ea84e, levens: 1, knuffel: 'ko', pogoBaar: true,
    gedrag: [deelscooter()] },
  { naam: 'Gondel', level: 'Noord', b: 46, h: 6, kleur: 0x9a96a3, onkwetsbaar: true, vast: true, draagbaar: true, schade: 0,
    zwaartekracht: false, botst: false, pogoBaar: false, knuffel: false, gedrag: [gondelLift()] },
  // Herontwerp deel 1 (Q 1-12): de schommel bovenop de A'DAM Toren slingert je over de bouwput van Overhoeks,
  // en de schutboot in de Willem I-sluis gaat met het water op en neer (een lift, net als de glazenwassersbak).
  { naam: 'Schommel', level: 'Noord', b: 40, h: 8, kleur: 0xd2122e, onkwetsbaar: true, vast: true, draagbaar: true, schade: 0,
    zwaartekracht: false, botst: false, pogoBaar: false, knuffel: false,
    gedrag: [kraanSlinger({ lengte: 72, hoek: 62, tijd: 3.6, haak: 14 })] },
  // Q 2-12: de schutboot gaat niet meer op en neer, hij ligt beneden in het water (stil: deint alleen een beetje).
  { naam: 'Sluisboot', level: 'Noord', b: 72, h: 8, kleur: 0x2f7a3a, onkwetsbaar: true, vast: true, draagbaar: true, schade: 0, stil: true,
    zwaartekracht: false, botst: false, pogoBaar: false, knuffel: false, gedrag: [gondelLift({ snelheid: 40, wachtMs: 1600, kabels: false })] },
  // Bonusfolder (Q 1-12, deel 3): reclamefolder die naar je toe fladdert. Eén klap. In teksten: de Verleidvlieger (Q 3-12).
  { naam: 'Bonusfolder', level: 'Noord', b: 22, h: 20, kleur: 0xf2c230, levens: 1, knuffel: 'ko', schade: 1, pogoBaar: true,
    zwaartekracht: false, botst: false, hoogte: 70, art: 'vijand_Bonusfolder', gedrag: [bonusfolder()] },
  // Reuzenpompoen (design-pass 1-12): stuiterkussen uit de moestuin. Land erop en je springt hoog.
  { naam: 'Pompoen', level: 'Noord', b: 32, h: 30, kleur: 0xe07a1a, onkwetsbaar: true, schade: 0, knuffel: false, pogoBaar: false,
    zwaartekracht: false, botst: false, vast: true, kracht: 620, gedrag: [pompoen()] },
  // De Dwarsligger (Q 3-12): houten biels dwars over het pad in Noord 3. Geen levens, geen schade, zit alleen in de weg.
  { naam: 'Dwarsligger', level: 'Noord', b: 40, h: 26, kleur: 0x5a3a22, onkwetsbaar: true, schade: 0, knuffel: false, pogoBaar: false,
    zwaartekracht: false, botst: false, vast: true, blokkeert: true, gedrag: [dwarsligger()] },
  // Gekozen vijanden van Noord (Q 1-12, vijandenthread ronde 3).
  // Kiloknallers A, B en C: stuiteren op je af met een brandend lontje en ontploffen (een hartje als je dichtbij bent).
  { naam: 'Kiloknaller', level: 'Noord', b: 22, h: 30, kleur: 0xd2122e, levens: 1, knuffel: 'ko', schade: 1,
    art: ['vijand_Kiloknaller_a', 'vijand_Kiloknaller_b', 'vijand_Kiloknaller_c'], gedrag: [kiloknaller()] },
  // Rijdende container B: rijdt heen en weer, valt niet aan, verliest eten dat blijft liggen. Je kunt erop meerijden.
  { naam: 'Container', level: 'Noord', b: 40, h: 42, kleur: 0x2f6a3a, onkwetsbaar: true, vast: true, draagbaar: true, schade: 0,
    knuffel: false, pogoBaar: true, gedrag: [rijdendeContainer()] },
  // De Grondgrijper A (deel 4): onverwoestbare reuzenbulldozer die je door het dorp achternazit. 2 hartjes.
  { naam: 'Grondgrijper', level: 'Noord', b: 136, h: 76, kleur: 0xd8a020, onkwetsbaar: true, vast: true, draagbaar: true, schade: 2,
    zwaartekracht: false, botst: false, knuffel: false, pogoBaar: true, gedrag: [grondgrijper()] },
  // In teksten: de Hongerhouder (Q 3-12). Snoepautomaat-mech A/B/C (deel 2 en 3): gatling met blikjes, lang salvo, dan afkoelen en kwetsbaar.
  { naam: 'Snoepmech', level: 'Noord', b: 34, h: 40, kleur: 0xb83a2a, levens: 5, knuffel: 'ko', schade: 1,
    art: ['vijand_Snoepmech_a', 'vijand_Snoepmech_b', 'vijand_Snoepmech_c'], gedrag: [snoepmech()] },
  // Landvergiftiger (Q 3-12; intern nog 'Gifspuit', deel 4 en Het Groene Veld): pompt zich op en spuit een boog gif die als plas blijft liggen.
  { naam: 'Gifspuit', level: 'Noord', b: 26, h: 38, kleur: 0xe8e4dc, levens: 2, knuffel: 'ko', schade: 1,
    art: ['vijand_Gifspuit'], gedrag: [gifspuit()] },
  // Mini-supermarkt A/B/C (voedselverspiller): smijt vers eten in een boog; alleen te raken met de deuren open.
  { naam: 'Supermarkt', level: 'Noord', b: 40, h: 46, kleur: 0x8a4a3a, levens: 4,   // Q 2-12: twee levens meer
    knuffel: 'ko', schade: 1, zwaar: true,
    art: ['vijand_Supermarkt_a', 'vijand_Supermarkt_b', 'vijand_Supermarkt_c'], gedrag: [miniSupermarkt()] },
  // De Voedselverspiller (Q 3-12, Q 7-12: enkelvoud, levens 30 -> 20): minibaas bij de Willem I-sluis, een reuzensupermarkt op de kade (systems/Voedselverspillers.js).
  { naam: 'Voedselverspillers', level: 'Noord', b: 88, h: 100, kleur: 0x8a4a3a, levens: 20, knuffel: false, schade: 1, zwaar: true, vast: true, vasteKant: true,
    pogoBaar: true, kreten: { ko: ['Gesloten...!', 'Uitverkocht...'] }, gedrag: [voedselverspillers()] },
  // Eindeloze opschalers A/B/C: klein en dronken-onhandig, in groepjes, struikelen. Eén klap.
  { naam: 'Opschaler', level: 'Noord', b: 18, h: 30, kleur: 0x5a5a6a, levens: 1, knuffel: 'ko', schade: 1,
    art: ['vijand_Opschaler_a', 'vijand_Opschaler_b', 'vijand_Opschaler_c'], gedrag: [opschaler()] },
  // Deel 2, Van der Pekbuurt en Mosplein: het winkelwagentje (rolt je achterna; spring erin en hij lanceert je tegen
  // het Amsterdammertje omhoog) en de reuzenfles frisdrank met prikbubbels (trampolines die opstijgen, drie stuiters en knap).
  { naam: 'Winkelwagentje', level: 'Noord', b: 28, h: 18, kleur: 0xb0b0b8, levens: 99, knuffel: false, pogoBaar: false,
    draagbaar: true, vast: true, gedrag: [winkelwagentje()] },
  { naam: 'Prikfles', level: 'Noord', b: 40, h: 118, kleur: 0x6ad04a, onkwetsbaar: false, levens: 99, vast: true, schade: 0,
    knuffel: false, pogoBaar: false, draagbaar: true, zwaartekracht: false, botst: false, gedrag: [prikfles()] },
  { naam: 'Prikbubbel', level: 'Noord', b: 26, h: 12, kleur: 0xc8f0a0, levens: 99, schade: 0, knuffel: false, pogoBaar: false,
    zwaartekracht: false, botst: false, gedrag: [prikBubbel()] },
  // Deel 3, NDSM-werf: prijsballon (lift die bovenin knapt; bliksem = eerder knappen en munten), noppenfolie
  // (brug die onder je wegknapt; schildstoot eroverheen), rommelkist (deksel = springplank), slechtvalk (duikt, zit daarna versuft).
  { naam: 'Prijsballon', level: 'Noord', b: 30, h: 8, kleur: 0xd2122e, levens: 99, schade: 0, knuffel: false, pogoBaar: false,
    draagbaar: true, vast: true, zwaartekracht: false, botst: false, gedrag: [prijsballon()] },
  { naam: 'Noppenfolie', level: 'Noord', b: 32, h: 8, kleur: 0xdfeef6, onkwetsbaar: true, schade: 0, knuffel: false, pogoBaar: false,
    draagbaar: true, vast: true, zwaartekracht: false, botst: false, gedrag: [noppenfolie()] },
  { naam: 'Rommelkist', level: 'Noord', b: 30, h: 22, kleur: 0x8c5a32, levens: 3, knuffel: false, pogoBaar: true, stuiterKracht: 420,
    kreten: { ko: ['Klap. Dicht.', 'Alles moet weg...'] }, gedrag: [rommelkist()] },
  { naam: 'Slechtvalk', level: 'Noord', b: 22, h: 16, kleur: 0x5a6070, levens: 2, knuffel: false, pogoBaar: true, stuiterKracht: 420,
    zwaartekracht: false, botst: false, gedrag: [slechtvalk()] },
  // Deel 4, Tuindorp Oostzaan en NoordOogst: opgeklopt (slagroomwolkjes die inzakken), spreeuwenzwerm (brug, dan pijl;
  // bliksem = uiteenstuiven) en de graaimachine (groot; grijper tilt je op de kast, daar sla je zijn knoppen).
  { naam: 'Opgeklopt', level: 'Noord', b: 40, h: 8, kleur: 0xfff8ec, onkwetsbaar: true, schade: 0, knuffel: false, pogoBaar: false,
    draagbaar: true, vast: true, zwaartekracht: false, botst: false, gedrag: [opgeklopt()] },
  { naam: 'Spreeuwenzwerm', level: 'Noord', b: 64, h: 6, kleur: 0x2a2438, levens: 99, knuffel: false, pogoBaar: false,
    draagbaar: true, vast: true, zwaartekracht: false, botst: false, art: 'vijand_Spreeuw', gedrag: [spreeuwenzwerm()] },
  { naam: 'Graaimachine', level: 'Noord', b: 72, h: 112, kleur: 0xd2122e, levens: 3, knuffel: false, pogoBaar: true, stuiterKracht: 360,
    draagbaar: true, vast: true, zwaar: true, schade: 0, kreten: { ko: ['Alles... terug...', 'TILT!'] }, gedrag: [graaimachine()] },
  // Noorderlingen: buren op straat (vriendelijk, knuffel mag). Zelfde mensen als in de Poort, tot Noord eigen lopers heeft.
  { naam: 'Noorderling', level: 'Noord', b: 18, h: 40, kleur: 0xc8c8c8, levens: 1, schade: 0, knuffel: 'blij',
    vriendelijk: true, pogoBaar: false, art: ['zo_mens3', 'zo_mens5', 'zo_mens1', 'zo_mens7', 'zo_mens2', 'zo_mens8', 'zo_mens4', 'zo_mens6'],
    vervanger: ['bewoner_1', 'bewoner_2'], gedrag: [lopen({ snelheid: 18, bereik: 90 })] },
  // Oude plekhouders (nog niet gebruikt):
  { naam: 'Graaimeeuw', level: 'Noord', b: 23, h: 13, kleur: 0xf0f0f0, levens: 1,
    zwaartekracht: false, botst: false, hoogte: 80, gedrag: [hangenBoven(), duiken(), muntenStelen()] },
  { naam: 'Winkelkar', level: 'Noord', b: 26, h: 21, kleur: 0xa0a0a0, levens: 1,
    gedrag: [lopen({ snelheid: 40 }), wegslaanbaar()] },
  { naam: 'Plastic bakje', level: 'Noord', b: 21, h: 16, kleur: 0xd0d0d0, levens: 1,
    gedrag: [hoppen(), splitsen()] },
  { naam: 'Klein bakje', level: 'Noord', b: 10, h: 8, kleur: 0xd0d0d0, levens: 1, verborgen: true,
    gedrag: [hoppen({ sprong: 120, snelheid: 60, pauze: 500 })] },
  { naam: 'Sproeidrone', level: 'Noord', b: 29, h: 10, kleur: 0xaaaaaa, levens: 2,
    zwaartekracht: false, botst: false, hoogte: 70, gedrag: [hangenBoven({ snelheid: 30 }), sproeien()] },
  { naam: 'Asfaltwals', level: 'Noord', b: 39, h: 26, kleur: 0x555555, levens: 4, vast: true,
    gedrag: [lopen({ snelheid: 18 }), asfaltSpoor()] },
  { naam: 'Mini-bulldozer', level: 'Noord', b: 34, h: 23, kleur: 0x7a7a7a, levens: 3, vast: true,
    gedrag: [achtervolgen({ snelheid: 22, bereik: 200 }), schild({ schildLevens: 0 })] },

  // Eindlevel, Amsterdam Centraal
  { naam: 'Lobbypak', level: 'Centraal', b: 18, h: 36, kleur: 0x6e6e6e, levens: 2,
    gedrag: [achtervolgen({ snelheid: 15, bereik: 200 }), schild({ schildLevens: 2 })] },
  { naam: 'Koerspijl', level: 'Centraal', b: 23, h: 8, kleur: 0xffffff, levens: 1,
    zwaartekracht: false, botst: false, hoogte: 50, gedrag: [zigzag()] },

  // De ceremonie in Ruigoord (Q 1-12): de void lekt de kerk in.
  { naam: 'Twijfel', level: 'Ruigoord', b: 22, h: 26, kleur: 0x8e8e8e, vorm: 'rond', levens: 1, knuffel: 'ko', schade: 0,
    zwaartekracht: false, botst: false, hoogte: 60, gedrag: [twijfel()] },
  // De Angst (Q 3-12): levende dingen met een woordgrap. Hij zaait paniek / hij doomscrollt.
  { naam: 'Paniekzaaier', level: 'Ruigoord', b: 20, h: 40, kleur: 0xc0662a, levens: 2, knuffel: 'ko', schade: 1, pogoBaar: true,
    kreten: { ko: ['Oei... het valt eigenlijk wel mee.', 'Toch genoeg voor iedereen?'] }, gedrag: [paniekzaaier()] },
  { naam: 'Doemscroller', level: 'Ruigoord', b: 22, h: 40, kleur: 0xd8402a, levens: 2, knuffel: 'ko', schade: 1, pogoBaar: true,
    kreten: { ko: ['Batterij... leeg.', 'Even offline. Lekker.'] }, gedrag: [doemscroller()] },
  // Het Wantrouwen (Q 3-12): verstopt zich als je kijkt, sluipt achter je als je je omdraait.
  { naam: 'Wantrouwen', level: 'Ruigoord', b: 20, h: 38, kleur: 0x4a3a2e, levens: 2, knuffel: 'ko', schade: 1, pogoBaar: true,
    zwaartekracht: false, botst: false, hoogte: 40,
    kreten: { ko: ['Oké... misschien ben je wel te vertrouwen.', 'Sorry dat ik je zo bekeek.'] }, gedrag: [wantrouwen()] },
  { naam: 'GrijzeKopie', level: 'Ruigoord', b: 14, h: 34, kleur: 0x6a6a6a, levens: 1, knuffel: false, schade: 1,
    zwaartekracht: false, botst: false, pogoBaar: false, gedrag: [grijzeKopie()] },
];

export const SOORTEN = Object.fromEntries(LIJST.map((s) => [s.naam, s]));

// Voor het keuzemenu in de testomgeving: per level, zonder verborgen hulpsoorten.
export const SOORTEN_PER_LEVEL = LIJST.filter((s) => !s.verborgen).reduce((uit, s) => {
  (uit[s.level] = uit[s.level] || []).push(s.naam);
  return uit;
}, {});
