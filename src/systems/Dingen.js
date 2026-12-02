// Dingen uit de wijk waar je op kunt klimmen: een bushokje, een vrachtwagen, een steiger, balkons.
// Je loopt er gewoon langs (of eronder door) en springt er van onderaf op. Bovenop sta je stevig.
// Met omlaag + springen val je er weer doorheen.
//
// In het level: dingen: [{ soort: 'halte', x: 20 }]  (x = midden in tegels, onderkant op de straat;
// y mag ook, in tegels, voor iets dat hoger staat of in het water dobbert).
// Het plaatje heet ding_<soort> (in assets/<map>/lijst.json). Zonder plaatje: een grijs vlak.
import { TEGEL } from '../config.js';

// Per soort: maat van het plaatje (b x h) en de vlakken waar je op kunt staan:
// [van x, tot x, hoogte boven de onderkant], in pixels van het plaatje.
// klim: [x, hoogte boven, hoogte onder] = een ladder of paal die je op kunt klimmen.
export const DINGEN = {
  halte: { b: 109, h: 52, vlakken: [[0, 107, 51]] },
  bushokje: { b: 57, h: 46, vlakken: [[0, 56, 45]] },
  container: { b: 64, h: 43, vlakken: [[2, 61, 41]] },
  lamp: { b: 20, h: 102, vlakken: [[0, 19, 97]], klim: [[10, 97, 0]] },
  steiger: { b: 80, h: 139, vlakken: [[0, 79, 41], [0, 79, 79], [0, 79, 117]], klim: [[24, 117, 0]],
    // Leuning en kantbuizen per verdieping: alleen die van de vloer waar je op staat komt vóór je (Q).
    hekjesUitPlaatje: true, hekjes: [[0, 64, 135, 118], [0, 64, 86, 79], [0, 64, 49, 43]] },
  vrachtwagen: { b: 159, h: 84, vlakken: [[2, 117, 83], [118, 146, 67]] },
  flat: { b: 118, h: 131, vlakken: [[41, 73, 46], [33, 81, 59], [33, 81, 90], [0, 117, 125]] },
  kraam_rood: { b: 39, h: 45, vlakken: [[0, 38, 43]] },
  kraam_blauw: { b: 50, h: 47, vlakken: [[0, 49, 45]] },
  boot: { b: 71, h: 29, vlakken: [[2, 67, 24]] },
  // Ronde 7: Osdorpplein, de bouwcoöperatie en het Sloterpark. zak = zoveel pixels stoep onderaan het plaatje
  // (die zakt in de straat weg).
  winkelcentrum: { b: 256, h: 139, zak: 10, vlakken: [[9, 35, 79], [36, 70, 108], [71, 104, 116], [105, 138, 124], [139, 172, 132], [173, 226, 137], [227, 249, 130]] },
  // Eureka! in aanbouw: alleen decor (Q 30-11: je moet er NIET op kunnen klimmen of staan).
  bouwplaats: { b: 256, h: 137, zak: 9, vlakken: [] },
  meervaart: { b: 256, h: 151, zak: 9, vlakken: [[10, 38, 52], [39, 72, 136], [73, 111, 147], [112, 125, 141], [126, 156, 93], [157, 212, 99], [213, 230, 95]] },
  ylamp: { b: 31, h: 104, vlakken: [[0, 30, 101]], klim: [[15, 101, 0]] },
  // Ronde 8: bekende plekken en gemeenschapsplekken in Nieuw-West.
  glazenhuis: { b: 60, h: 50, zak: 2, vlakken: [[4, 59, 49]] },           // Glazen Huis, Plein '40-'45
  westerlicht: { b: 121, h: 97, zak: 3, vlakken: [[14, 108, 79], [63, 105, 45]], klim: [[42, 79, 3]] }, // energiecoöp: groen dak, zonnepanelen, ladder
  verfdoos: { b: 256, h: 137, zak: 4, vlakken: [[46, 68, 22], [46, 68, 42], [46, 68, 62], [46, 68, 82], [46, 68, 102], [92, 113, 22], [92, 113, 42], [92, 113, 62], [92, 113, 82], [92, 113, 102], [155, 177, 22], [155, 177, 42], [155, 177, 62], [155, 177, 82], [155, 177, 102], [202, 222, 22], [202, 222, 42], [202, 222, 62], [202, 222, 82], [202, 222, 102], [11, 242, 124]] }, // flat in Ongenae-kleuren
  bret: { b: 117, h: 99, zak: 1, vlakken: [[20, 92, 77], [75, 108, 42], [95, 113, 25], [3, 20, 41]], klim: [[12, 41, 1]] }, // BRET: containers met dakterras
  kaskantine: { b: 122, h: 91, zak: 12, vlakken: [[40, 80, 90], [82, 110, 66], [60, 96, 56]], klim: [[112, 66, 12]] },
  // Aanplakzuil met een poster (in het level: { soort: 'zuil', poster: 'cwb', x }). Bovenop kun je staan.
  zuil: { b: 60, h: 62, vlakken: [[1, 58, 61]] },
  // Kogelbarbecue van de buurman aan de Sloterplas (Q 30-11). Zonder plaatje tekent de code hem zelf (tekenBbq).
  bbq: { b: 32, h: 32, vlakken: [], teken: tekenBbq, rook: [16, 10] },
  iamsterdam: { b: 330, h: 57, vlakken: [[0, 23, 55], [44, 66, 36], [71, 113, 37], [124, 141, 37], [148, 160, 47], [161, 191, 38], [198, 234, 37], [240, 252, 55], [257, 276, 38], [284, 308, 37], [312, 325, 37]] },
  galerijflat: { b: 191, h: 143, zak: 3, vlakken: [[24, 166, 31], [24, 166, 61], [24, 166, 91], [24, 166, 121], [0, 190, 139]], klim: [[11, 139, 3]] }, // Osdorp: galerijflat, trappenhuis = ladder
  landschap: { b: 128, h: 110, vlakken: [[65, 118, 58], [38, 90, 76], [40, 73, 88], [15, 50, 103]] }, // Groot Landschap (Couzijn)

  // Oost deel 1: Weesperplein en de Plantage (ronde 2: gewone panden op de voorgrond om op te springen)
  lantaarn: { b: 26, h: 128, vlakken: [[3, 22, 95]], klim: [[13, 95, 0]] }, // Amsterdamse lantaarnpaal met kroon; staan op de onderrand van de lamp (Q)
  tramhokje: { b: 112, h: 72, zak: 5, vlakken: [[22, 98, 51]] },             // tramhalte Weesperplein: het dak
  woonboot_a: { b: 128, h: 48, vlakken: [[20, 97, 29]] },                 // woonboten: het platte dak
  woonboot_b: { b: 128, h: 48, vlakken: [[22, 100, 29]] },
  woonboot_c: { b: 128, h: 48, vlakken: [[10, 117, 30]] },
  // Roltrap (staat stil): trap = [van x, hoogte, tot x, hoogte], treetjes van 2 pixels. Voorkant: ding_roltrap_voor.
  roltrap: { b: 256, h: 216, randje: false, vlakken: [[0, 56, 16], [192, 254, 128]], trap: [56, 16, 192, 128] },
  gevel_wit: { b: 128, h: 208, zak: 16, vlakken: [[31, 97, 74], [31, 97, 117], [4, 124, 185]], hekjes: [[30, 98, 85, 75], [30, 98, 127, 118]] },          // twee balkons (achter het hek) en het dak
  gevel_wit_b: { b: 128, h: 208, zak: 16, vlakken: [[31, 97, 74], [31, 97, 117], [4, 124, 185]], hekjes: [[30, 98, 85, 75], [30, 98, 127, 118]] },
  gevel_rood: { b: 128, h: 208, zak: 11, vlakken: [[12, 116, 63], [25, 53, 112], [13, 115, 190]], hekjes: [[11, 117, 200, 191]] }, // lijst boven de winkel, dak van de erker, dakterras achter de balustrade
  gevel_cafe: { b: 128, h: 176, zak: 2, vlakken: [[9, 105, 48], [28, 50, 62], [79, 102, 62], [28, 50, 111], [79, 102, 111], [8, 116, 165]], hekjes: [[26, 52, 72, 63], [77, 104, 72, 63], [26, 52, 120, 112], [77, 104, 120, 112], [6, 118, 176, 166]] }, // luifel, vier balkons, dakterras
  gevel_gracht: { b: 112, h: 224, zak: 6, vlakken: [[9, 50, 35], [11, 44, 84], [9, 36, 177], [76, 104, 177], [46, 66, 216]], hekjes: [[8, 51, 50, 36]] }, // stoep (achter het hek), kroonlijst boven de deur, schouders en top van de gevel
  gevel_flat: { b: 176, h: 192, zak: 1, vlakken: [[1, 175, 40], [1, 175, 70], [1, 175, 100], [1, 175, 131], [1, 175, 162]], hekjes: [[0, 176, 48, 41], [0, 176, 78, 71], [0, 176, 108, 101], [0, 176, 140, 132], [0, 176, 177, 163]] }, // galerijen en dak, achter de borstweringen
  // Oost deel 4: Watergraafsmeer en Betondorp bij nacht (Q 30-11).
  betonhuis: { b: 176, h: 144, zak: 17, vlakken: [[44, 84, 54], [112, 150, 54], [5, 170, 100]] },   // Betondorp: luifels boven de deuren en het platte dak
  betonhuis_b: { b: 176, h: 144, zak: 17, vlakken: [[92, 132, 54], [26, 64, 54], [6, 171, 100]] },
  brink: { b: 192, h: 256, zak: 31, vlakken: [[2, 68, 84], [22, 50, 112], [50, 80, 116], [80, 124, 124], [156, 186, 118], [112, 156, 196], [114, 156, 228]] }, // De Brink: daken trapsgewijs omhoog, dan de klokkentoren
  eik: { b: 176, h: 224, zak: 30, vlakken: [[18, 80, 88], [100, 160, 116], [24, 88, 150], [84, 122, 196]] },   // Park Frankendael: oude eik, op de takken staan
  middenweg: { b: 144, h: 208, zak: 0, vlakken: [[12, 108, 54], [44, 100, 84], [44, 100, 140], [0, 143, 198]], hekjes: [[43, 102, 96, 85], [43, 102, 152, 141], [0, 145, 208, 199]] }, // winkelpand: luifel, twee balkons, dak
  frankendael: { b: 256, h: 160, zak: 6, vlakken: [] },                                                         // Huize Frankendael (achtergrond)
  nieuwemeent: { b: 256, h: 256, zak: 16, vlakken: [[0, 82, 52], [0, 254, 84], [0, 254, 116], [0, 254, 148], [0, 254, 180], [12, 250, 208]], hekjes: [[0, 84, 64, 53], [0, 256, 96, 85], [0, 256, 128, 117], [0, 256, 160, 149], [0, 256, 192, 181]] }, // De Nieuwe Meent: galerijen en daktuin
  // Oost deel 5: De Nieuwe Meent van binnen.
  keuken: { b: 192, h: 112, zak: 8, vlakken: [[34, 164, 32], [116, 142, 75]] },  // gemeenschappelijke keuken: op tafel en op de plank
  fietsen: { b: 176, h: 96, zak: 2, vlakken: [[2, 50, 74]] },                    // fietsenstalling: bovenop de kast
  trap: { b: 192, h: 128, randje: false, vlakken: [[160, 191, 90]], trap: [12, 0, 160, 90] }, // houten trap met bordes
  kas: { b: 192, h: 112, zak: 16, vlakken: [[6, 120, 99], [110, 190, 33]] },     // daktuin: kas en moestuinbakken
  pergola: { b: 48, h: 84, vlakken: [[0, 47, 82]] },                              // daktuin: pergola met klimplanten
  pakhuis: { b: 128, h: 224, zak: 12, vlakken: [[45, 80, 45], [45, 80, 95], [45, 80, 142], [4, 124, 208]] }, // laaddeuren in het midden en het dak
  pakhuis_b: { b: 128, h: 224, zak: 12, vlakken: [[48, 83, 45], [48, 83, 95], [48, 83, 142], [4, 124, 208]] },
  // Oost deel 2: de Dapperbuurt. Panden met balkons (achter het hek), marktkramen, de visbus, de OBA, bomen.
  pand_a: { b: 128, h: 208, zak: 9, vlakken: [[17, 90, 48], [10, 115, 65], [51, 74, 104], [54, 72, 142], [3, 122, 186]], hekjes: [[51, 75, 73, 64], [51, 75, 113, 104], [54, 73, 151, 142], [8, 103, 197, 187]] }, // luifel groenteboer, lijst, drie balkons, dak
  pand_a_b: { b: 128, h: 208, zak: 9, vlakken: [[37, 110, 48], [12, 117, 65], [53, 76, 104], [55, 73, 142], [5, 124, 186]], hekjes: [[53, 77, 73, 64], [53, 77, 113, 104], [55, 74, 151, 142], [25, 120, 197, 187]] },
  // Q 2-12: het Afvalpaleis (Dapperstraat 76-82, op de Dappermarkt): pand_a_b met de pui van het Afvalpaleis. Geen luifel/kratten meer, dus geen laag opstapje.
  afvalpaleis: { b: 128, h: 208, zak: 9, vlakken: [[37, 110, 48], [12, 117, 65], [53, 76, 104], [55, 73, 142]], hekjes: [[53, 77, 73, 64], [53, 77, 113, 104], [55, 74, 151, 142]] },
  pand_b: { b: 128, h: 192, zak: 2, vlakken: [[9, 102, 40], [29, 95, 82], [29, 51, 120], [78, 101, 120], [10, 122, 167]], hekjes: [[50, 79, 92, 83], [29, 52, 129, 120], [78, 102, 129, 120], [12, 116, 177, 168]] }, // luifel bakker, erker, balkons, dakterras
  pand_b_b: { b: 128, h: 192, zak: 2, vlakken: [[25, 118, 40], [32, 98, 82], [76, 98, 120], [26, 49, 120], [5, 117, 167]], hekjes: [[49, 78, 92, 83], [76, 99, 129, 120], [26, 50, 129, 120], [12, 116, 177, 168]] },
  kraam_0: { b: 96, h: 64, zak: 5, vlakken: [[13, 82, 56]] },
  kraam_1: { b: 96, h: 64, zak: 5, vlakken: [[13, 82, 56]] },
  kraam_2: { b: 96, h: 64, zak: 5, vlakken: [[13, 82, 56]] },
  kraam_3: { b: 96, h: 64, zak: 5, vlakken: [[13, 82, 56]] },
  visbus: { b: 112, h: 56, zak: 7, vlakken: [[27, 81, 46]] },
  oba: { b: 176, h: 176, zak: 14, vlakken: [[0, 175, 73], [11, 175, 105], [11, 175, 130], [0, 175, 163]] }, // OBA Linnaeusstraat: luifel, vensterbanken, dak
  boom: { b: 112, h: 176, zak: 3, vlakken: [[0, 30, 58], [66, 110, 78], [30, 85, 158]] }, // twee takken en de kruin
  // Oost deel 3: het Oostelijk Havengebied. trappen = meerdere trappen (zelfde als trap), bijv. een brug op en af.
  javahuis_a: { b: 112, h: 224, zak: 17, vlakken: [[44, 66, 72], [44, 66, 110], [44, 66, 148], [5, 102, 187]], hekjes: [[43, 68, 84, 73], [43, 68, 122, 111], [43, 68, 160, 149], [4, 104, 195, 188]] }, // balkons en daktuin (Q 1-12: geen platform meer onder de witte erker)
  javahuis_a_b: { b: 112, h: 224, zak: 17, vlakken: [[45, 67, 72], [45, 67, 110], [45, 67, 148], [9, 106, 187]], hekjes: [[44, 69, 84, 73], [44, 69, 122, 111], [44, 69, 160, 149], [8, 108, 195, 188]] },
  javahuis_b: { b: 112, h: 224, zak: 16, vlakken: [[16, 68, 74], [16, 68, 112], [16, 68, 150], [12, 98, 193], [62, 94, 209]], hekjes: [[15, 70, 84, 75], [15, 70, 122, 113], [15, 70, 160, 151], [11, 100, 204, 194]] }, // drie balkons, dakterras, opbouw
  javahuis_b_b: { b: 112, h: 224, zak: 16, vlakken: [[43, 95, 74], [43, 95, 112], [43, 95, 150], [13, 99, 193], [17, 49, 209]], hekjes: [[42, 97, 84, 75], [42, 97, 122, 113], [42, 97, 160, 151], [12, 101, 204, 194]] },
  eester: { b: 176, h: 144, vlakken: [[40, 133, 66], [22, 154, 114], [38, 72, 139]], hekjes: [[21, 156, 126, 115]] }, // buurtcoöperatie De Eester: bord, daklijst, torentje
  // Havenkraan: machinehuis, de giek als loopbrug, ladder langs de poot (Q: hier MOET je de hoogte in).
  kraan_a: { b: 288, h: 368, randje: false, vlakken: [[20, 130, 160], [0, 287, 192]], klim: [[60, 192, 0]] },
  kraan_b: { b: 288, h: 368, randje: false, vlakken: [[157, 267, 160], [0, 287, 192]], klim: [[227, 192, 0]] },
  kraan_c: { b: 288, h: 448, randje: false, vlakken: [[157, 267, 160], [0, 287, 272]], klim: [[227, 272, 0]] }, // de hoge kraan (Q 30-11)
  kraan_d: { b: 288, h: 528, randje: false, vlakken: [[157, 267, 160], [0, 287, 352]], klim: [[227, 352, 0]] }, // de hoogste kraan (Q 30-11)
  javabrug: { b: 112, h: 40, randje: false, vlakken: [[32, 80, 16]], trappen: [[0, 0, 32, 16], [80, 16, 111, 0]] },
  pythonbrug: { b: 320, h: 144, randje: false, vlakken: [[150, 170, 100]], trappen: [[0, 0, 150, 100], [170, 100, 319, 0]] }, // Sporenburg: de rode bult
};

// Zet alle dingen neer. Geeft de groep met stavlakken terug.
export function bouwDingen(scene, level, vloerY) {
  const vlakken = scene.physics.add.staticGroup();
  const ladders = [];
  scene.voorlagen = [];   // poorten waar je doorheen loopt (soort.voorlaag)
  const hekjes = [];  // balkonhekjes die voor of achter de held komen (zie scene.hekjes)
  // Een stavlak (alleen de bovenkant botst).
  const maakVlak = (x, y, b, alleenHeld = false, trede = false) => {
    const vlak = scene.add.zone(x + b / 2, y + 4, b, 8);
    vlak.trede = trede; // traptreetje: de held wordt er ook op gezet als hij iets te laag zit (steile trap op rennen of springen)
    vlak.alleenHeld = alleenHeld; // bijv. de trap van RuParé: bewoners en vijanden lopen er gewoon langs
    vlakken.add(vlak);
    vlak.body.checkCollision.down = false;
    vlak.body.checkCollision.left = false;
    vlak.body.checkCollision.right = false;
  };
  (level.dingen || []).forEach((d) => {
    const eigen = (level.eigenDingen && level.eigenDingen[d.soort]) || DINGEN[d.soort];
    if (eigen && eigen.teken && !scene.textures.exists(`ding_${d.soort}`)) eigen.teken(scene, `ding_${d.soort}`);
    // Een level mag eigen soorten meenemen (level.eigenDingen), dan blijft deze lijst kort.
    const soort = (level.eigenDingen && level.eigenDingen[d.soort]) || DINGEN[d.soort];
    if (!soort) return;
    const midden = d.x * TEGEL + TEGEL / 2;
    const onder = (d.y !== undefined ? d.y * TEGEL : vloerY) + (soort.zak || 0);
    const links = Math.round(midden - soort.b / 2);
    const naam = d.poster ? `ding_${d.soort}_${d.poster}` : `ding_${d.soort}`;
    const sleutel = scene.textures.exists(naam) ? naam : null;
    if (sleutel) {
      scene.add.image(links, onder, sleutel).setOrigin(0, 1).setDepth(d.diepte ?? (d.voor ? 25 : -2));   // diepte: bijv. een muur achter een deur
      // Een voorkant (bijv. de leuning van de roltrap) komt vóór de held: dan loop je er echt in.
      // Hekjes van balkons (soort.hekjes = [x0, x1, hoogte boven, hoogte onder]): alleen het hek van het balkon
      // waar je op staat (of boven bent) komt vóór je; hekjes van balkons boven je blijven achter je (Q).
      // soort.hekjesUitPlaatje: het hek zit al in het plaatje zelf (bijv. de steiger), dan knippen we het daaruit.
      const voorBeeld = scene.textures.exists(`${sleutel}_voor`) ? `${sleutel}_voor` : (soort.hekjesUitPlaatje ? sleutel : null);
      if (voorBeeld) {
        if (soort.hekjes && d.decor) {
          // Decor (geen balkons om op te staan): de hekjes horen gewoon bij de gevel, altijd achter iedereen.
          if (voorBeeld !== sleutel) scene.add.image(links, onder, voorBeeld).setOrigin(0, 1).setDepth(-1.5);
        } else if (soort.hekjes) {
          const h = scene.textures.get(voorBeeld).getSourceImage().height;
          soort.hekjes.forEach(([x0, x1, boven, onderkant]) => {
            const beeld = scene.add.image(links, onder, voorBeeld).setOrigin(0, 1).setDepth(-1.5)
              .setCrop(x0, h - boven, x1 - x0, boven - onderkant);
            hekjes.push({ beeld, vloerY: onder - (onderkant - 1), links: links + x0, rechts: links + x1, boven: onder - boven, onder: onder - onderkant });
          });
        } else scene.add.image(links, onder, voorBeeld).setOrigin(0, 1).setDepth(26);
      }
      // Q 2-12 (3e ronde): een poort waar je doorheen loopt. soort.voorlaag = { grens, stukken: [[x0, y0, x1, y1]] }
      // (pixels in het plaatje, y van boven). Zolang de held links van de grens is, staat alles achter hem. Is hij
      // erdoorheen, dan komen die stukken (het hek rechts en de palen, in hun hele hoogte) vóór hem: hij loopt dan
      // achter het hek het veld op. Een hele paal ligt in één laag, dus ook bij springen zie je geen naad.
      if (soort.voorlaag) {
        const vl = soort.voorlaag;
        const beelden = vl.stukken.map(([x0, y0, x1, y1]) => scene.add.image(links, onder, sleutel).setOrigin(0, 1)
          .setDepth(26).setCrop(x0, y0, x1 - x0, y1 - y0).setVisible(false));
        scene.voorlagen.push({ grens: links + vl.grens, beelden });
      }
    } else {
      // Grijs: een kader in de maat van het plaatje, en de vlakken iets lichter.
      scene.add.rectangle(links, onder, soort.b, soort.h, 0x4a4a4a, 0.6).setOrigin(0, 1).setDepth(-2);
    }
    // Een trap wordt een rij smalle treetjes van 2 pixels hoog: zo loop je er gewoon op.
    // d.decor: alleen het plaatje, geen vlakken (bijv. als het level zelf de tegels legt).
    const vlakkenHier = d.decor ? [] : [...soort.vlakken];
    [...(soort.trap && !d.decor ? [soort.trap] : []), ...(d.decor ? [] : soort.trappen || [])].forEach(([x0, h0, x1, h1]) => {
      const stappen = Math.round(Math.abs(h1 - h0) / 2);
      for (let i = 0; i < stappen; i++) {
        const van = Math.round(x0 + (x1 - x0) * i / stappen);
        const tot = Math.round(x0 + (x1 - x0) * (i + 1) / stappen);
        vlakkenHier.push([van, tot, Math.round(h0 + (h1 - h0) * (i + 1) / stappen), !!soort.trapAlleenHeld, true]);
      }
    });
    // Vlakken nooit breder dan wat er getekend is (Q 1-12): bij de randen alleen zover als het plaatje daar niet leeg is.
    const iH = sleutel ? scene.textures.get(sleutel).getSourceImage().height : 0;
    const vol = (px, hoog) => {
      for (let dy = -1; dy <= 3; dy++) {
        const a = scene.textures.getPixelAlpha(px, iH - hoog + dy, sleutel);
        if (a) return true;
      }
      return false;
    };
    vlakkenHier.forEach(([van0, tot0, hoog, alleenHeld, trede]) => {
      let van = van0; let tot = tot0;
      if (sleutel && soort.bijsnijden !== false) {
        while (van < tot && !vol(van, hoog)) van++;
        while (tot > van && !vol(tot, hoog)) tot--;
        if (tot - van < 4) { van = van0; tot = tot0; }
      }
      const x = links + van;
      const y = onder - hoog;
      const b = tot - van + 1;
      if (!sleutel) scene.add.rectangle(x, y, b, 4, 0x9a9a9a).setOrigin(0).setDepth(-1);
      else if (location.search.includes('vlakken')) scene.add.rectangle(x, y, b, 2, 0xff0000).setOrigin(0).setDepth(40);
      // Een zwart lijntje met korte randjes laat zien waar je kunt staan (Q: zwart en duidelijk, nooit breder dan het gebouw).
      // Dun en overal gelijk (Q 1-12): 1 pixel, met een randje van 3.
      // Q 2-12 (3e ronde): niet op trappen en hellingen: die treetjes gaven een zwarte zaagtand-lijn. De trap is getekend.
      if ((level.randjes || d.randjes) && sleutel && soort.randje !== false && !trede) {
        scene.add.rectangle(x, y, b, 1, 0x000000, 1).setOrigin(0).setDepth(-1);
        scene.add.rectangle(x, y + 1, b, 1, 0xfff4d8, 0.3).setOrigin(0).setDepth(-1);
        scene.add.rectangle(x, y, 1, 3, 0x000000, 1).setOrigin(0).setDepth(-1);
        scene.add.rectangle(x + b - 1, y, 1, 3, 0x000000, 1).setOrigin(0).setDepth(-1);
      }
      // Alleen de bovenkant telt: van onder of opzij ga je er gewoon langs.
      maakVlak(x, y, b, alleenHeld, trede);
    });
    // Rook die opstijgt (soort.rook = [x, hoogte] in het plaatje), bijv. boven de barbecue.
    if (soort.rook) rookPluim(scene, links + soort.rook[0], onder - soort.h + soort.rook[1]);
    (d.decor ? [] : soort.klim || []).forEach(([kx, boven, onderkant]) => {
      ladders.push({ x: links + kx, top: onder - boven, bottom: onder - onderkant });
    });
  });
  // Losse ladders (getekend), met bovenaan een vlak om op te staan.
  (level.ladders || []).forEach((l) => {
    const x = l.x * TEGEL + TEGEL / 2;
    const top = l.van * TEGEL;
    const bottom = l.tot * TEGEL;
    scene.add.tileSprite(x, top, 14, bottom - top, 'ladder').setOrigin(0.5, 0).setDepth(-1);
    maakVlak(x - 10, top, 20);
    ladders.push({ x, top, bottom });
  });
  scene.ladders = ladders;
  scene.hekjes = hekjes;
  return vlakken;
}

// Een simpele kogelbarbecue op drie pootjes met gloeiende kolen en worstjes (tot Art een plaatje levert).
function tekenBbq(scene, sleutel) {
  const g = scene.make.graphics({ x: 0, y: 0, add: false });
  const zwart = 0x1a1423;
  // Pootjes en wieltje
  g.fillStyle(zwart).fillRect(6, 17, 2, 13).fillRect(20, 17, 2, 13).fillRect(13, 18, 2, 10);
  g.fillStyle(0x3a3440).fillRect(4, 27, 4, 3).fillRect(20, 27, 4, 3);
  // Ketel (halve bol)
  g.fillStyle(zwart).fillEllipse(14, 11, 26, 16);
  g.fillStyle(0x2e2a38).fillEllipse(14, 11, 24, 14);
  g.fillStyle(0x4a4458).fillRect(5, 11, 3, 3).fillRect(4, 14, 3, 2);           // glans
  // Bovenkant: rooster met kolen
  g.fillStyle(zwart).fillRect(1, 7, 26, 4);
  g.fillStyle(0xd64045).fillRect(3, 8, 22, 2);
  g.fillStyle(0xf2b33d).fillRect(5, 8, 3, 1).fillRect(12, 9, 4, 1).fillRect(19, 8, 3, 1);
  g.fillStyle(0x9a96a3).fillRect(2, 7, 24, 1);                                   // rooster
  // Worstjes en een burger
  g.fillStyle(0x7a3a26).fillRect(4, 5, 7, 2).fillRect(16, 5, 7, 2);
  g.fillStyle(0xa8543f).fillRect(5, 5, 5, 1).fillRect(17, 5, 5, 1);
  g.fillStyle(0x5a3020).fillRect(11, 4, 5, 3);
  g.generateTexture(sleutel, 28, 30);
  g.destroy();
}

// Rookwolkjes die langzaam opstijgen en vervagen.
function rookPluim(scene, x, y) {
  scene.time.addEvent({ delay: 420, loop: true, callback: () => {
    const r = scene.add.circle(x + Phaser.Math.Between(-3, 3), y, Phaser.Math.Between(2, 4), 0xe8e4dc, 0.55).setDepth(-1);
    scene.tweens.add({ targets: r, y: y - 26, x: r.x + Phaser.Math.Between(-6, 6), scale: 2.2, alpha: 0, duration: 1800,
      ease: 'Sine.easeOut', onComplete: () => r.destroy() });
  } });
}
