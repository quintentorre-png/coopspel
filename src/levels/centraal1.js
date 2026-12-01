// Eindwereld, deel 1: de val bij Centraal en de wolvenjacht naar metrostation Rokin (Q 30-11).
// Gemaakt met project-map art/centraal/stijlgids/level1.py (pas dat script aan en draai het opnieuw).
//   0-35     Stationsplein voor Centraal Station. Status Quo staat er... maar het is een kartonnen bord. Een val!
//   35-68    De geldwolven komen uit het station: rennen! Tramhokjes, lantaarns (haakpunten), een opengebroken straat.
//   68-145   Het Damrak: grachtenpanden met balkons en hijsbalken, de Beurs van Berlage met zijn toren.
//   146-200  De Dam: het Nationaal Monument, het Paleis op de achtergrond, De Bijenkorf.
//   200-299  Het Rokin: grachtenpanden, bouwhekken, het paviljoen van metrostation Rokin.
//   300-361  De trap af, metrostation Rokin in. De wolven komen niet door de poortjes. Stap in de metro: hij vertrekt.
//
// Tekens: # grond, P start, N iemand om mee te praten, C checkpoint, o munt.
import { wolvenjacht } from '../systems/Wolvenjacht.js';
import { metroVertrek } from '../systems/Metrorit.js';
import { CENTRAAL_DINGEN } from './centraal_dingen.js';
import { kraanSlinger, slingeren } from '../objects/vijanden/gedrag/beweging.js';

export const centraal1 = {
  naam: 'Centraal 1: de val en de wolvenjacht',
  art: 'centraal1',
  // De laatste wereld: alle krachten (zwaard, schildstoot, bliksemschot, rankenhaak).
  vaardigheden: { zwaard: true, schildstoot: true, bliksem: true, haak: true },
  volgende: 'centraal2',
  klaarTekst: 'De metro vertrekt!',
  randjes: true,
  eigenDingen: CENTRAAL_DINGEN,
  kamers: [{ naam: 'buiten', vanX: 0, totX: 361 }],
  tegelsoorten: [
    { soort: 'vloer', vanX: 300, totX: 361, vanY: 32, totY: 34 },  // het dak van het station
    { soort: 'school', vanX: 300, totX: 361, vanY: 33 },             // trap en perron
  ],
  systemen: [
    // De opengebroken straat: donkere kuilen met rood-wit lint, zodat je er niet doorheen de lucht ziet.
    (scene) => {
      [[39, 43], [58, 67], [81, 126], [150, 156], [166, 171], [199, 229], [243, 245], [250, 252], [257, 259], [274, 279]].forEach(([a, b]) => {
        const x = a * 16, w = (b - a + 1) * 16;
        // Een echte bouwput (Q 1-12: geen kale rechte gaten): damwanden van staal langs de kanten, een stempel
        // ertussen, natte klei en grondwater onderin.
        const y = 32 * 16, d = (48 - 32) * 16, pg = scene.add.graphics().setDepth(-3);
        pg.fillStyle(0x2e2639).fillRect(x, y, w, d);
        for (let i = 0; i < w; i += 8) pg.fillStyle(i % 16 ? 0x3b3547 : 0x4a4458).fillRect(x + i, y, 8, d);   // damwand achterin
        pg.fillStyle(0x6b3f2a).fillRect(x, y + 104, w, d);   // klei
        pg.fillStyle(0x4a2a2a).fillRect(x, y + 104, w, 3);
        pg.fillStyle(0x2d4f7c).fillRect(x, y + 120, w, d); pg.fillStyle(0x4b7fb3).fillRect(x, y + 120, w, 2);   // grondwater
        [x, x + w - 10].forEach((wx) => { pg.fillStyle(0x1a1423).fillRect(wx, y, 10, d); for (let j = 0; j < 10; j += 4) pg.fillStyle(0x6e6a7c).fillRect(wx + j + 1, y, 2, d); });
        if (w >= 64) for (let sy = y + 36; sy < y + 100; sy += 48) { pg.fillStyle(0x1a1423).fillRect(x, sy, w, 8); pg.fillStyle(0xf2b33d).fillRect(x + 1, sy + 1, w - 2, 3); pg.fillStyle(0xa8543f).fillRect(x + 1, sy + 4, w - 2, 3); }
        pg.fillStyle(0x4a2a2a).fillRect(x, y, w, 4);
        for (let i = 0; i < w; i += 8) scene.add.rectangle(x + i, 32 * 16 - 10, 4, 3, i % 16 ? 0xffffff : 0xd64045).setOrigin(0).setDepth(-2);
      });
      // Massieve stukken achter een getekend gebouw: de tegels zie je niet, het gebouw wel.
      [[78, 80, 18, 31], [74, 76, 29, 29], [69, 72, 26, 26], [74, 76, 23, 23], [69, 72, 20, 20], [81, 88, 18, 18], [94, 100, 20, 20], [100, 123, 10, 10], [122, 126, 22, 22], [127, 142, 25, 31], [157, 165, 29, 31], [160, 162, 25, 31], [180, 183, 29, 31], [184, 186, 26, 31], [187, 198, 22, 31], [203, 205, 25, 25], [209, 226, 12, 12], [236, 262, 0, 27], [266, 268, 23, 31], [300, 323, 32, 47], [308, 361, 32, 33], [308, 361, 0, 31]].forEach(([x0, x1, y0, y1]) => scene.lvl.laag.forEachTile((t) => { t.alpha = 0; }, scene, x0, y0, x1 - x0 + 1, y1 - y0 + 1));
      // Bouwsteigers (de tegels zijn onzichtbaar): planken met buizen tot de grond, torens met bouwdoek, een kraanarm.
      const gr = scene.add.graphics().setDepth(-1);
      const vast = (tx, ty) => { const t = scene.lvl.laag.getTileAt(tx, ty); return t && t.index > 0; };
      const buis = (x, y0, y1) => { gr.fillStyle(0x1a1423).fillRect(x - 2, y0, 5, y1 - y0); gr.fillStyle(0x9aa3b5).fillRect(x - 1, y0, 3, y1 - y0); gr.fillStyle(0xd8dde6).fillRect(x - 1, y0, 1, y1 - y0); };
      const kruis = (xa, xb, y0, y1) => { gr.lineStyle(3, 0x1a1423).lineBetween(xa, y0, xb, y1); gr.lineStyle(1, 0x9aa3b5).lineBetween(xa, y0, xb, y1); };
      const plankje = (x, y, w) => { gr.fillStyle(0x1a1423).fillRect(x, y, w, 8); gr.fillStyle(0xb07a45).fillRect(x + 1, y + 1, w - 2, 3); gr.fillStyle(0x7a4a2a).fillRect(x + 1, y + 4, w - 2, 3);
        for (let i = x + 12; i < x + w - 4; i += 24) gr.fillStyle(0x1a1423).fillRect(i, y + 1, 1, 6); };
      [['toren', 78, 80, 18, 31], ['plank', 74, 76, 29, 29], ['plank', 69, 72, 26, 26], ['plank', 74, 76, 23, 23], ['plank', 69, 72, 20, 20], ['plank', 81, 88, 18, 18], ['plank', 94, 100, 20, 20], ['kraan', 100, 123, 10, 10], ['plank', 122, 126, 22, 22], ['plank', 203, 205, 25, 25], ['kraan', 209, 226, 12, 12], ['toren', 236, 262, 0, 27], ['toren', 266, 268, 23, 31], ['toren', 308, 361, 0, 31]].forEach(([soort, x0, x1, y0, y1]) => {
        const L = x0 * 16, R = (x1 + 1) * 16, T = y0 * 16, B = (y1 + 1) * 16, w = R - L;
        if (soort === 'plank') {
          // Steigerplanken zijn van onderen en opzij door te springen, je landt er alleen bovenop (Q 1-12: de held
          // hangt niet meer aan lage richels, dus geen planken waar je je hoofd tegen stoot).
          scene.lvl.laag.forEachTile((t) => t.setCollision(false, false, true, false), scene, x0, y0, x1 - x0 + 1, y1 - y0 + 1);
          // Buizen tot de eerste vaste grond eronder (of de bodem van de kuil).
          const palen = [L + 3]; for (let x = L + 48; x < R - 12; x += 48) palen.push(x); palen.push(R - 4);
          palen.forEach((x, i) => { let ty = y1 + 1; while (ty < 48 && !vast(Math.floor(x / 16), ty)) ty++; buis(x, T + 4, ty * 16);
            if (i > 0) for (let y = T + 8; y + 32 <= ty * 16; y += 40) kruis(palen[i - 1], x, y, y + 32); });
          plankje(L, T, w);
          gr.fillStyle(0x1a1423).fillRect(L, T - 10, w, 2); gr.fillStyle(0xd64045).fillRect(L + 1, T - 10, w - 2, 1); // leuning
          buis(L + 3, T - 12, T); buis(R - 4, T - 12, T);
        } else if (soort === 'toren') {
          // Bouwdoek met een opdruk, buizen en planken per verdieping.
          // Bouwnet (Q 1-12: geen dichte grijze plaat): je ziet de gevels er half doorheen, zo hoort de steiger bij de straat.
          gr.fillStyle(0x7d8aa0, 0.42).fillRect(L, T, w, B - T);
          for (let y = T + 6; y < B - 4; y += 6) gr.fillStyle(0x4a4458, 0.25).fillRect(L, y, w, 2);
          for (let x = L + 3; x <= R - 3; x += Math.max(24, Math.floor((w - 6) / Math.max(1, Math.round((w - 6) / 48))))) buis(x, T, B);
          buis(R - 3, T, B);
          for (let y = T; y < B - 6; y += 48) plankje(L, y, w);
          plankje(L, B - 8, w);
          if (w >= 160) {
            const mx = L + w / 2, my = B - 40;
            gr.fillStyle(0x1a1423).fillRect(mx - 74, my - 14, 148, 30); gr.fillStyle(0xf4efe4).fillRect(mx - 72, my - 12, 144, 26);
            scene.add.text(mx, my + 1, 'HIER BOUWT\nSTATUS QUO B.V.', { fontFamily: 'monospace', fontSize: '7px', fontStyle: 'bold', color: '#2d4f7c', align: 'center', lineSpacing: -3 }).setOrigin(0.5).setDepth(-1);
          }
        } else {
          // De arm van een gele bouwkraan: vakwerk.
          gr.fillStyle(0x1a1423).fillRect(L - 4, T - 4, w + 8, 20);
          gr.fillStyle(0xf2b33d).fillRect(L - 2, T - 2, w + 4, 3).fillRect(L - 2, T + 11, w + 4, 3);
          gr.lineStyle(2, 0xf2b33d);
          for (let x = L; x < R; x += 16) { gr.lineBetween(x, T + 1, x + 8, T + 11); gr.lineBetween(x + 8, T + 11, x + 16, T + 1); }
        }
      });
      // Metrostation Rokin (Q 30-11, naar de foto's): donkere stenen wanden met de echte kunstwerken (het snoekskelet,
      // het klavier en de vitrine met bodemvondsten), twee roltrappen: straat -> hal met poortjes -> perron.
      const RT_X = -44, RT_Y = -74;   // waar de treden in roltrap.png beginnen
      const mx = 300 * 16, my = 32 * 16, mw = (361 + 1 - 300) * 16, mh = (48 - 32) * 16;
      scene.add.rectangle(mx, my, mw, mh, 0x2e2639).setOrigin(0).setDepth(-6);
      // Hal (bovenste niveau): plafond met lampen, grijze tegelwand, poortjes.
      const hal = 39 * 16;
      // Het dak van de hal: de straat erboven als betonnen plaat (stoeprand bovenop, plafond met lichtbak eronder).
      const dx = (300 + 8) * 16, dw = mx + mw - dx;
      scene.add.rectangle(dx, my, dw, 32, 0x6e6a7c).setOrigin(0).setDepth(-1);
      scene.add.rectangle(dx, my, dw, 4, 0x9a96a3).setOrigin(0).setDepth(-1);
      scene.add.rectangle(dx, my + 26, dw, 6, 0x2e2639).setOrigin(0).setDepth(-1);
      scene.add.rectangle(dx, my, 3, 32, 0x1a1423).setOrigin(0).setDepth(-1);
      for (let x = dx + 6; x < dx + dw; x += 32) scene.add.rectangle(x, my + 10, 20, 2, 0x4a4458).setOrigin(0).setDepth(-1);
      // Tegelwand van de hal tot op het perron (Q 1-12: geen zwart gat onder de roltrap en de hal).
      const per0 = 46 * 16;
      scene.add.rectangle(mx, my + 32, mw, per0 - my - 32, 0x4a4458).setOrigin(0).setDepth(-5);
      for (let x = mx + 8; x < mx + mw; x += 48) {   // lichtbakken in het plafond (geen streepjes als op een weg)
        scene.add.rectangle(x, my + 32, 28, 6, 0x3b3547).setOrigin(0).setDepth(-5);
        scene.add.rectangle(x + 2, my + 33, 24, 4, 0xf2e6b0).setOrigin(0).setDepth(-5);
      }
      for (let x = mx; x < mx + mw; x += 16) scene.add.rectangle(x, my + 40, 1, per0 - my - 40, 0x3b3547).setOrigin(0).setDepth(-5);
      for (let y = hal + 40; y < per0; y += 16) scene.add.rectangle(mx, y, (300 + 12) * 16 - mx, 1, 0x3b3547).setOrigin(0).setDepth(-5);
      scene.add.rectangle(mx, per0 - 10, (300 + 12) * 16 - mx, 10, 0x2e2639).setOrigin(0).setDepth(-5);   // plint
      scene.add.rectangle(mx, per0, (300 + 23) * 16 - mx, 48 * 16 - per0, 0x6e6a7c).setOrigin(0).setDepth(-5);
      scene.add.rectangle(mx, per0, (300 + 23) * 16 - mx, 2, 0x9a96a3).setOrigin(0).setDepth(-5);
      // Betonnen rand van de stationsbak tegen de straat (geen kale snede door de bakstenen).
      scene.add.rectangle(mx - 5, my, 7, 48 * 16 - my, 0x6e6a7c).setOrigin(0).setDepth(0.5);
      scene.add.rectangle(mx - 5, my, 2, 48 * 16 - my, 0x9a96a3).setOrigin(0).setDepth(0.5);
      scene.add.rectangle(mx + 1, my, 1, 48 * 16 - my, 0x1a1423).setOrigin(0).setDepth(0.5);
      const pz = (300 + 10) * 16;
      for (let i = 0; i < 3; i++) {
        const px = pz + i * 20;
        scene.add.rectangle(px, hal, 6, 18, 0x9a96a3).setOrigin(0, 1).setDepth(-3).setStrokeStyle(1, 0x1a1423);
        scene.add.rectangle(px + 2, hal - 16, 2, 2, i === 1 ? 0x4e8a43 : 0xd64045).setOrigin(0).setDepth(-3);
        scene.add.rectangle(px + 6, hal - 13, 10, 3, 0xd64045).setOrigin(0).setDepth(-3);
      }
      // Bordje zo breed als de tekst (het lettertype is breder dan het oude).
      const m52 = scene.add.text(pz + 2, hal - 53, 'M52  Noord / Zuid', { fontFamily: 'monospace', fontSize: '7px', color: '#ffffff' }).setDepth(-4.8);
      scene.add.rectangle(pz - 4, hal - 53, m52.width + 12, m52.height + 1, 0x1c2c4c).setOrigin(0).setDepth(-4.9).setStrokeStyle(1, 0xefeae0);
      // Mezzanine-vloer (de hal) boven het perron.
      // De hal staat op een dikke betonnen wand die tot de vloer doorloopt, met lampjes en een plint.
      const hx = (300 + 9) * 16, hb = 6 * 16;
      scene.add.rectangle(hx, hal + 8, hb, 48 * 16 - hal - 8, 0x5a5468).setOrigin(0).setDepth(-2);
      for (let y = hal + 24; y < 48 * 16; y += 16) scene.add.rectangle(hx, y, hb, 1, 0x4a4458).setOrigin(0).setDepth(-2);
      scene.add.rectangle(hx, hal, hb, 8, 0x9a96a3).setOrigin(0).setDepth(-2);
      scene.add.rectangle(hx, hal, hb, 2, 0xc8c4c8).setOrigin(0).setDepth(-2);
      scene.add.rectangle(hx, hal + 8, 2, 48 * 16 - hal - 8, 0x3b3547).setOrigin(0).setDepth(-2);
      // Perronwand: de kunstwerken om en om, onderkant op het perron.
      const per = 46 * 16;
      ['ce_wand_snoek', 'ce_wand_klavier'].forEach((k, i) => {
        for (let x = (300 + 12) * 16 + i * 256; x < mx + mw; x += 512) scene.add.image(x, per, k).setOrigin(0, 1).setDepth(-4);
      });
      // Twee roltrappen: de traptegels zijn onzichtbaar, de art ligt over de treden.
      [[300, 32], [300 + 14, 39]].forEach(([tx, ty]) => scene.add.image(tx * 16 + RT_X, ty * 16 + RT_Y, 'ce_roltrap').setOrigin(0).setDepth(-3));
      // De kartonnen Status Quo (Q 30-11): na zijn praatje valt hij om, plat als karton.
      let karton = null, camH = null;
      return {
        bijwerken() {
          // Camera (Q: zoals Oost): op straat zie je maar een strookje grond; pas bij de trap mag hij mee naar beneden.
          const cam = scene.cameras.main;
          const doelH = scene.held.x < (300 + 2) * 16 ? (32 + 2) * 16 : 48 * 16;
          camH = camH === null ? doelH : camH + Math.max(-8, Math.min(8, doelH - camH));
          cam.setBounds(0, 0, (361 + 1) * 16, camH);
          if (!karton) karton = scene.lvl.personen.find((p) => p.texture.key === 'ce_karton') || 'geen';
          if (karton === 'geen' || karton.om) return;
          if (!karton.alGesproken || scene.inGesprek) return;
          karton.om = true;
          scene.lvl.personen.splice(scene.lvl.personen.indexOf(karton), 1);
          karton.toonWolkje(false);
          karton.anims && karton.anims.stop();
          const kant = scene.held.x < karton.x ? 1 : -1;  // valt van je af
          scene.tweens.add({ targets: karton, angle: 90 * kant, y: karton.y - 14, duration: 520, ease: 'Quad.easeIn', onComplete: () => {
            scene.cameras.main.shake(90, 0.003);
            for (let i = 0; i < 10; i++) {
              const c = scene.add.circle(karton.x + kant * Phaser.Math.Between(4, 60), karton.y - 3, Phaser.Math.Between(3, 6), 0xd8c8a8, 0.9).setDepth(6);
              scene.tweens.add({ targets: c, y: c.y - Phaser.Math.Between(6, 18), x: c.x + Phaser.Math.Between(-10, 10), alpha: 0, scale: 1.6, duration: 600, onComplete: () => c.destroy() });
            }
            scene.tweens.add({ targets: karton, angle: 86 * kant, duration: 90, yoyo: true, repeat: 1 });   // wiebelt na, plat karton
          } });
        },
      };
    },
    wolvenjacht({ vanX: 36, totX: 300, snelheid: 110, maxAchter: 200, drempels: [[66, 81]] }),
    metroVertrek({ vanX: 328, totX: 356, vloer: 46 }),
  ],
  dingen: [
    { soort: 'cs', x: 18, y: 32, decor: true },
    { soort: 'lantaarn', x: 34, y: 32 },
    { soort: 'tramhokje', x: 50, y: 32, decor: true },
    { soort: 'damrak', x: 77, y: 32, decor: true },
    { soort: 'damrak', x: 93, y: 32, decor: true },
    { soort: 'damrak', x: 112, y: 32, decor: true },
    { soort: 'beurs', x: 134, y: 32, decor: true },
    { soort: 'lantaarn', x: 145, y: 32, decor: true },
    { soort: 'monument', x: 161, y: 32, decor: true },
    { soort: 'lantaarn', x: 175, y: 32, decor: true },
    { soort: 'bijenkorf', x: 191, y: 32, decor: true },
    { soort: 'rokin', x: 212, y: 32, decor: true },
    { soort: 'gevel_wit', x: 234, y: 32, decor: true },
    { soort: 'rokin', x: 250, y: 32, decor: true },
    { soort: 'gevel_gracht', x: 270, y: 32, decor: true },
    { soort: 'gevel_cafe', x: 284, y: 32, decor: true },
    { soort: 'rokinpaviljoen', x: 296, y: 32, decor: true },
  ],
  haakpunten: [{ x: 106, y: 14 }, { x: 115, y: 14 }, { x: 211, y: 18 }, { x: 223, y: 19 }],
  ladders: [],
  // Q 30-11 19:19: meer uitdaging. Een sloopkogel tussen de haakpunten (wachten en dan gaan), meeuwen boven de steigers,
  // ratten op het dak van de Beurs en in de steigertunnel, een slingerende container in de bouwput van het Rokin.
  vijanden: [
    { naam: 'Sloopkogel', x: 110.5, vloer: 19.5, gedrag: [slingeren({ lengte: 110, hoek: 38, tijd: 2.4 })] },
    { naam: 'Meeuw', x: 86, vloer: 18 },
    { naam: 'Meeuw', x: 97, vloer: 20 },
    { naam: 'Rat', x: 137, vloer: 25 },
    { naam: 'Meeuw', x: 192, vloer: 22 },
    { naam: 'Kraanlast', x: 216, vloer: 13, gedrag: [kraanSlinger({ lengte: 130, hoek: 34, tijd: 3.2 })] },
    { naam: 'Rat', x: 247, vloer: 32 },
    { naam: 'Rat', x: 254, vloer: 32 },
  ],
  vanzelfPraten: [1],
  uitroep: [2],
  praters: ['ce_karton', 'nd_pont', 'zo_sjaal', 'nd_markt'],  // bestaande buurtbewoners
  kaart: [
    "                                                                                                                                                                                                                                            ###########################                                             ######################################################",
    "                                                                                                                                                                                                                                            ###########################                                             ######################################################",
    "                                                                                                                                                                                                                                            ###########################                                             ######################################################",
    "                                                                                                                                                                                                                                            ###########################                                             ######################################################",
    "                                                                                                                                                                                                                                            ###########################                                             ######################################################",
    "                                                                                                                                                                                                                                            ###########################                                             ######################################################",
    "                                                                                                                                                                                                                                            ###########################                                             ######################################################",
    "                                                                                                                                                                                                                                            ###########################                                             ######################################################",
    "                                                                                                                                                                                                                                            ###########################                                             ######################################################",
    "                                                                                                                                                                                                                                            ###########################                                             ######################################################",
    "                                                                                                    ########################                                                                                                                ###########################                                             ######################################################",
    "                                                                                                                                                                                                                                            ###########################                                             ######################################################",
    "                                                                                                                                                                                                                 ##################         ###########################                                             ######################################################",
    "                                                                                                                                                                                                                                            ###########################                                             ######################################################",
    "                                                                                                                                                                                                                                            ###########################                                             ######################################################",
    "                                                                                                                                                                                                                                            ###########################                                             ######################################################",
    "                                                                                                                                                                                                                                            ###########################                                             ######################################################",
    "                                                                                                      o  o  o  o  o  o  o                                                                                                                   ###########################                                             ######################################################",
    "                                                                              ###########                                                                                                                                                   ###########################                                             ######################################################",
    "                                                                              ###              C                                                                                                                                            ###########################                                             ######################################################",
    "                                                                     ####     ###             #######                                                                                     o o o o o o                                       ###########################                                             ######################################################",
    "                                                                              ###                                                                                                                                                           ###########################                                             ######################################################",
    "                                                                              ###                                         #####                                                            ############                                     ###########################                                             ######################################################",
    "                                                                          ### ###                                                                                                          ############                                     ###########################   ###                                       ######################################################",
    "                                                                              ###                                                                                                          ############                                     ###########################   ###                                       ######################################################",
    "                                                           o o o o            ###                                              ################                 ###                        ############    ###                              ###########################   ###                                       ######################################################",
    "                                                                     ####     ###                                              ################                 ###                     ###############                                     ###########################   ###                                       ######################################################",
    "                                                                              ###                                              ################                 ###                     ###############                                     ###########################   ###                                       ######################################################",
    "                                                                              ###                                              ################                 ###                     ###############                                                                   ###                                       ######################################################",
    "                                              ############                ### ###                                              ################              #########              ###################                                                                   ###                                       ######################################################",
    "                                              ############                    ###                                              ################              #########              ###################                                                                   ###                                       ######################################################",
    "    P                         N     N        C############           C        ###                                              ################  C N         #########         C    ###################                                C N      o  o  o  o  o  o  o  o C  ###                           C           ######################################################",
    "#######################################     ##############          #############                                              #######################       #########      ###########################                               #############   ####   ####   ##############      #####################       ######################################################",
    "#######################################     ##############          #############                                              #######################       #########      ###########################                               #############   ####   ####   ##############      ######################      ######################################################",
    "#######################################     ##############          #############                                              #######################       #########      ###########################                               #############   ####   ####   ##############      ########################                                                          ",
    "#######################################     ##############          #############                                              #######################       #########      ###########################                               #############   ####   ####   ##############      #########################                                                         ",
    "#######################################     ##############          #############                                              #######################       #########      ###########################                               #############   ####   ####   ##############      ##########################                                                        ",
    "#######################################     ##############          #############                                              #######################       #########      ###########################                               #############   ####   ####   ##############      ############################                                                      ",
    "#######################################     ##############          #############                                              #######################       #########      ###########################                               #############   ####   ####   ##############      #############################  C                                                  ",
    "#######################################     ##############          #############                                              #######################       #########      ###########################                               #############   ####   ####   ##############      ###################################                                               ",
    "#######################################     ##############          #############                                              #######################       #########      ###########################                               #############   ####   ####   ##############      ####################################                                              ",
    "#######################################     ##############          #############                                              #######################       #########      ###########################                               #############   ####   ####   ##############      ######################################                                            ",
    "#######################################     ##############          #############                                              #######################       #########      ###########################                               #############   ####   ####   ##############      #######################################                                           ",
    "#######################################     ##############          #############                                              #######################       #########      ###########################                               #############   ####   ####   ##############      ########################################                                          ",
    "#######################################     ##############          #############                                              #######################       #########      ###########################                               #############   ####   ####   ##############      ##########################################                                        ",
    "#######################################     ##############          #############                                              #######################       #########      ###########################                               #############   ####   ####   ##############      ###########################################                                       ",
    "#######################################     ##############          #############                                              #######################       #########      ###########################                               #############   ####   ####   ##############      ##################################################################################",
    "#######################################     ##############          #############                                              #######################       #########      ###########################                               #############   ####   ####   ##############      ##################################################################################"
  ],
  bordjes: [
    { x: 6, y: 32 - 3, tekst: 'Amsterdam Centraal' },
    { x: 70, y: 32 - 3, tekst: 'Damrak' },
    { x: 150, y: 32 - 3, tekst: 'De Dam' },
    { x: 202, y: 32 - 3, tekst: 'Rokin' },
    { x: 297, y: 32 - 5, tekst: 'metro Rokin  M52' },
  ],
  gesprekken: [
    [ // 1 Status Quo... van karton (praat zelf)
      { spreker: 'Status Quo', portret: 'portret_status_quo', tekst: 'Zo. Daar ben je dan, held. Helemaal uit Noord.' },
      { spreker: 'Status Quo', portret: 'portret_status_quo', tekst: 'Dacht je echt dat ik hier op je zou wachten? Ik ben van karton, sukkel. Dit is een VAL.' },
      { spreker: 'Status Quo', portret: 'portret_status_quo', tekst: 'Wolven! Pak hem! Alles moet blijven zoals het is!' },
    ],
    [ // 2 conducteur (uitroep: rennen!)
      { spreker: 'Conducteur', portret: 'portret_nd_pont', tekst: 'Rennen! Die geldwolven stoppen nergens voor. Alleen bij de poortjes van de metro: ze hebben geen OV-kaart.' },
      { spreker: 'Conducteur', portret: 'portret_nd_pont', tekst: 'Het Damrak ligt helemaal open. Klim de steigers op: wolven kunnen niet klimmen!' },
      { spreker: 'Conducteur', portret: 'portret_nd_pont', tekst: 'Onder de kraan hangt een sloopkogel. Wacht tot hij wegzwaait, dan je rankenhaak. Ga naar metro Rokin, en snel!' },
    ],
    [ // 3 op de Dam
      { spreker: 'Buurvrouw', portret: 'portret_zo_sjaal', tekst: 'Status Quo? Die zit niet hier. Die zit op de Zuidas, bij station Zuid, tussen de glazen torens.' },
      { spreker: 'Buurvrouw', portret: 'portret_zo_sjaal', tekst: 'Neem de metro bij het Rokin. Die gaat in één keer naar Zuid!' },
    ],
    [ // 4 bloemist op het Rokin
      { spreker: 'Bloemist', portret: 'portret_nd_markt', tekst: 'Daar is de metro! Naar beneden, de trap af. Ik hou die wolven wel bezig met mijn tulpen!' },
    ],
  ],
};
