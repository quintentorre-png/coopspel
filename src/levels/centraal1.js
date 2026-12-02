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
import { statusQuoScene } from '../systems/StatusQuoScene.js';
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
  randjes: false,   // Q 1-12: geen getekende lijntjes; je staat op balkons, luifels en daken zoals ze getekend zijn
  eigenDingen: CENTRAAL_DINGEN,
  kamers: [{ naam: 'buiten', vanX: 0, totX: 431 }],
  tegelsoorten: [
    { soort: 'vloer', vanX: 370, totX: 431, vanY: 32, totY: 34 },  // het dak van het station
    { soort: 'school', vanX: 370, totX: 431, vanY: 33 },             // trap en perron
  ],
  systemen: [
    // De opengebroken straat: donkere kuilen met rood-wit lint, zodat je er niet doorheen de lucht ziet.
    (scene) => {
      [[39, 43], [58, 67], [81, 126], [220, 223], [269, 299], [313, 315], [320, 322], [327, 329], [344, 349]].forEach(([a, b]) => {
        const x = a * 16, w = (b - a + 1) * 16;
        // Een echte bouwput (Q 1-12: geen kale rechte gaten): damwanden van staal langs de kanten, een stempel
        // ertussen, natte klei en grondwater onderin. (Q 2-12: de PixelLab-put was niet goed, terug naar dit ontwerp.)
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
      [[46, 57, 29, 31], [78, 80, 18, 31], [74, 76, 29, 29], [69, 72, 26, 26], [74, 76, 23, 23], [69, 72, 20, 20], [81, 88, 18, 18], [94, 100, 20, 20], [100, 123, 10, 10], [122, 126, 22, 22], [127, 142, 25, 31], [273, 275, 25, 25], [279, 296, 12, 12], [306, 332, 0, 27], [336, 338, 23, 31], [370, 393, 32, 47], [378, 431, 32, 33], [378, 431, 0, 31]].forEach(([x0, x1, y0, y1]) => scene.lvl.laag.forEachTile((t) => { t.alpha = 0; }, scene, x0, y0, x1 - x0 + 1, y1 - y0 + 1));
      // De stilstaande tram (Q 2-12: geen bakstenen blok): het dak is het platform, de wielen staan in de rails.
      scene.add.image(52 * 16, (32 - 3) * 16 - 12, 'ce_tram').setOrigin(0.5, 0).setDepth(-0.5);
      // Bouwsteigers (de tegels zijn onzichtbaar): planken met buizen tot de grond, torens met bouwdoek, een kraanarm.
      const gr = scene.add.graphics().setDepth(-1);
      const vast = (tx, ty) => { const t = scene.lvl.laag.getTileAt(tx, ty); return t && t.index > 0; };
      const buis = (x, y0, y1) => { gr.fillStyle(0x1a1423).fillRect(x - 2, y0, 5, y1 - y0); gr.fillStyle(0x9aa3b5).fillRect(x - 1, y0, 3, y1 - y0); gr.fillStyle(0xd8dde6).fillRect(x - 1, y0, 1, y1 - y0); };
      const paal = (x, y0, y1) => { gr.fillStyle(0x2e2639).fillRect(x - 1, y0, 4, y1 - y0); gr.fillStyle(0x8a93a5).fillRect(x, y0, 2, y1 - y0); gr.fillStyle(0xc8cfda).fillRect(x, y0, 1, y1 - y0); };
      const kruis = (xa, xb, y0, y1) => { gr.lineStyle(3, 0x2e2639).lineBetween(xa, y0, xb, y1); gr.lineStyle(1, 0x8a93a5).lineBetween(xa, y0, xb, y1); };
      const plankje = (x, y, w) => { gr.fillStyle(0x1a1423).fillRect(x, y, w, 8); gr.fillStyle(0xb07a45).fillRect(x + 1, y + 1, w - 2, 3); gr.fillStyle(0x7a4a2a).fillRect(x + 1, y + 4, w - 2, 3);
        for (let i = x + 12; i < x + w - 4; i += 24) gr.fillStyle(0x1a1423).fillRect(i, y + 1, 1, 6); };
      [['schutting', 78, 80, 18, 31], ['plank', 74, 76, 29, 29], ['plank', 69, 72, 26, 26], ['plank', 74, 76, 23, 23], ['plank', 69, 72, 20, 20], ['plank', 81, 88, 18, 18], ['plank', 94, 100, 20, 20], ['kraan', 100, 123, 10, 10], ['plank', 122, 126, 22, 22], ['plank', 273, 275, 25, 25], ['kraan', 279, 296, 12, 12], ['toren', 306, 332, 0, 27], ['schutting', 336, 338, 23, 31], ['toren', 378, 431, 0, 31]].forEach(([soort, x0, x1, y0, y1]) => {
        const L = x0 * 16, R = (x1 + 1) * 16, T = y0 * 16, B = (y1 + 1) * 16, w = R - L;
        if (soort === 'plank') {
          // Steigerplanken zijn van onderen en opzij door te springen, je landt er alleen bovenop (Q 1-12: de held
          // hangt niet meer aan lage richels, dus geen planken waar je je hoofd tegen stoot).
          scene.lvl.laag.forEachTile((t) => t.setCollision(false, false, true, false), scene, x0, y0, x1 - x0 + 1, y1 - y0 + 1);
          // Q 1-12 avond: getekende steigerloopplank (PixelLab) met leuning, de staanders lopen door tot de grond.
          const palen = []; for (let x = L + 2; x < R - 4; x += 30) palen.push(x); palen.push(R - 3);
          palen.forEach((x, i) => { let ty = y1 + 1; while (ty < 48 && !vast(Math.floor(x / 16), ty)) ty++;
            if (i % 2 === 0 || i === palen.length - 1) { paal(x, T + 20, ty * 16);
              if (i > 1) for (let y = T + 26; y + 30 <= ty * 16; y += 36) kruis(palen[i - 2], x, y, y + 30); } });
          scene.add.tileSprite(L, T - 8, w, 34, 'bouw_plank').setOrigin(0).setDepth(-1);
          paal(R - 3, T - 6, T + 22);
        } else if (soort === 'schutting') {
          // Q 1-12 avond: een echte houten bouwschutting (PixelLab): palen, rood-witte banden, gele pijlen naar boven.
          const sx = L + w / 2 - 32;
          scene.add.tileSprite(sx, T + 19, 64, B - T - 19 - 40, 'sch_romp').setOrigin(0).setDepth(-1);
          scene.add.image(sx, T - 10, 'sch_kop').setOrigin(0).setDepth(-1);
          scene.add.image(sx, B - 46, 'sch_voet').setOrigin(0).setDepth(-1);
          scene.add.image(sx + 42, B - 98, 'sch_sticker').setOrigin(0).setDepth(-1);
          const pg = scene.add.graphics().setDepth(-0.9);
          const pijl = (cx, cy) => { pg.fillStyle(0x1a1423).fillTriangle(cx, cy - 11, cx - 10, cy + 1, cx + 10, cy + 1).fillRect(cx - 5, cy, 10, 12);
            pg.fillStyle(0xf2d23d).fillTriangle(cx, cy - 8, cx - 7, cy, cx + 7, cy).fillRect(cx - 3, cy, 6, 10); };
          for (let y = B - 64; y > T + 40; y -= 52) pijl(L + w / 2 - 6, y);
          // Ook vóór de schutting, op de straat, een bordje met een pijl omhoog.
          const by = 32 * 16;
          if (B >= by - 2) { pg.fillStyle(0x1a1423).fillRect(L - 34, by - 40, 3, 40); pg.fillStyle(0x1a1423).fillRect(L - 44, by - 52, 24, 20);
            pg.fillStyle(0xf2d23d).fillRect(L - 42, by - 50, 20, 16); pg.fillStyle(0x1a1423).fillTriangle(L - 32, by - 48, L - 39, by - 40, L - 25, by - 40).fillRect(L - 34, by - 41, 5, 6); }
        } else if (soort === 'toren') {
          // Q 1-12 avond: een getekende bouwsteiger (PixelLab) met groen bouwnet, buizen, schoren en oranje planken.
          scene.add.tileSprite(L, T, w, B - T, 'bouw_steiger').setOrigin(0).setDepth(-1);
          // Q 2-12: geen kale afgesneden onderrand. Onderaan een dikke loopvloer van steigerplanken met een
          // gordingbuis, staanders tot op de grond (alleen waar grond is) en aan beide kanten een buis.
          const og = scene.add.graphics().setDepth(-0.95);
          const ond = (x, y, w2) => { og.fillStyle(0x1a1423).fillRect(x, y, w2, 12); og.fillStyle(0xd9853b).fillRect(x + 1, y + 1, w2 - 2, 4); og.fillStyle(0xa8543f).fillRect(x + 1, y + 5, w2 - 2, 4);
            og.fillStyle(0xf2b36d).fillRect(x + 1, y + 1, w2 - 2, 1); for (let i = x + 20; i < x + w2 - 4; i += 40) og.fillStyle(0x1a1423).fillRect(i, y + 1, 1, 8);
            og.fillStyle(0x6e6a7c).fillRect(x, y + 9, w2, 3); og.fillStyle(0x9aa3b5).fillRect(x, y + 9, w2, 1); };
          const grond = 32 * 16, rij = Math.floor(B / 16);
          if (B < grond - 8) {
            ond(L - 3, B - 6, w + 6);
            for (let x = L + 4; x < R; x += 48) { const xx = Math.min(x, R - 6); if (!vast(Math.floor(xx / 16), 32)) continue;
              buis(xx, B + 6, grond); og.fillStyle(0x1a1423).fillRect(xx - 5, grond - 3, 11, 3); og.fillStyle(0x6e6a7c).fillRect(xx - 4, grond - 3, 9, 2); }
          } else ond(L - 3, B - 10, w + 6);
          buis(L + 1, T, B); buis(R - 2, T, B);
          if (w >= 160) {
            // Het bouwbord van Status Quo: een wit bord met rood-witte rand, aan de steiger geschroefd.
            const mx = L + w / 2, my = B - 44;
            const bg = scene.add.graphics().setDepth(-0.9);
            bg.fillStyle(0x1a1423).fillRect(mx - 76, my - 20, 152, 40);
            for (let x = mx - 74; x < mx + 74; x += 8) bg.fillStyle(((x - mx) / 8) % 2 ? 0xd64045 : 0xf4efe4).fillRect(x, my - 18, Math.min(8, mx + 74 - x), 5);
            bg.fillStyle(0xf4efe4).fillRect(mx - 74, my - 12, 148, 30);
            bg.fillStyle(0x9a96a3).fillRect(mx - 72, my - 10, 2, 2).fillRect(mx + 70, my - 10, 2, 2).fillRect(mx - 72, my + 14, 2, 2).fillRect(mx + 70, my + 14, 2, 2);
            scene.add.text(mx, my + 3, 'HIER BOUWT\nSTATUS QUO B.V.', { fontFamily: 'monospace', fontSize: '8px', fontStyle: 'bold', color: '#2d4f7c', align: 'center' }).setOrigin(0.5).setDepth(-0.8);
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
      const mx = 370 * 16, my = 32 * 16, mw = (431 + 1 - 370) * 16, mh = (48 - 32) * 16;
      scene.add.rectangle(mx, my, mw, mh, 0x2e2639).setOrigin(0).setDepth(-6);
      // Hal (bovenste niveau): plafond met lampen, grijze tegelwand, poortjes.
      const hal = 39 * 16;
      // Het dak van de hal: de straat erboven als betonnen plaat (stoeprand bovenop, plafond met lichtbak eronder).
      const dx = (370 + 8) * 16, dw = mx + mw - dx;
      // Q 2-12: geen grijze plaat met streepjes als een weg. Bovenop de bakstenen stoep, dan de betonnen dakplaat
      // met bekistingsnaden en ankergaten, onderlangs een donkere lekrand. Links een afgeschuinde kop.
      const dg = scene.add.graphics().setDepth(-1);
      dg.fillStyle(0x1a1423).fillRect(dx - 2, my - 1, dw + 2, 34);
      dg.fillStyle(0xa8543f).fillRect(dx, my, dw, 5); dg.fillStyle(0xc87a52).fillRect(dx, my, dw, 1);
      for (let x = dx + 3; x < dx + dw; x += 8) dg.fillStyle(0x6b3f2a).fillRect(x, my + 1, 1, 4);
      dg.fillStyle(0x4a4458).fillRect(dx, my + 5, dw, 2);
      dg.fillStyle(0x8a8698).fillRect(dx, my + 7, dw, 19); dg.fillStyle(0xaaa6b6).fillRect(dx, my + 7, dw, 1);
      dg.fillStyle(0x7a7688).fillRect(dx, my + 20, dw, 6);
      for (let x = dx + 40; x < dx + dw; x += 48) { dg.fillStyle(0x6e6a7c).fillRect(x, my + 7, 1, 19); dg.fillStyle(0x9a96a8).fillRect(x + 1, my + 7, 1, 19); }
      for (let x = dx + 16; x < dx + dw; x += 24) { dg.fillStyle(0x4a4458).fillRect(x, my + 12, 2, 2); dg.fillStyle(0x5a5468).fillRect(x + 12, my + 19, 2, 2); }
      dg.fillStyle(0x3b3547).fillRect(dx, my + 26, dw, 6); dg.fillStyle(0x2e2639).fillRect(dx, my + 30, dw, 2);
      dg.fillStyle(0x1a1423).fillTriangle(dx - 2, my + 20, dx - 2, my + 33, dx + 11, my + 33);
      dg.fillStyle(0x9a96a8).fillRect(dx, my + 7, 2, 13);
      // Tegelwand van de hal tot op het perron (Q 1-12: geen zwart gat onder de roltrap en de hal).
      const per0 = 46 * 16;
      // Q 2-12: natuurstenen wand (PixelLab, zoals de lichte steen van het echte Rokin) in plaats van een vlakke grijze.
      scene.add.tileSprite(mx, my + 32, mw, per0 - my - 32, 'ce_wand').setOrigin(0).setDepth(-5).setTint(0xd8d0dc);
      for (let x = mx + 8; x < mx + mw; x += 48) {   // lichtbakken in het plafond
        scene.add.rectangle(x, my + 32, 28, 6, 0x3b3547).setOrigin(0).setDepth(-5);
        scene.add.rectangle(x + 2, my + 33, 24, 4, 0xf2e6b0).setOrigin(0).setDepth(-5);
      }
      scene.add.rectangle(mx, my + 32, mw, 2, 0x2e2639).setOrigin(0).setDepth(-5);
      scene.add.tileSprite(mx, per0 - 16, (370 + 12) * 16 - mx, 16, 'ce_plint').setOrigin(0).setDepth(-5);
      scene.add.rectangle(mx, per0, (370 + 23) * 16 - mx, 48 * 16 - per0, 0x6e6a7c).setOrigin(0).setDepth(-5);
      scene.add.rectangle(mx, per0, (370 + 23) * 16 - mx, 2, 0x9a96a3).setOrigin(0).setDepth(-5);
      // Q 2-12: links van de stationsbak zie je de grond in doorsnede (geen bakstenen blok): klei, zand, keien.
      const gx0 = 350 * 16, gy0 = (32 + 2) * 16, gg = scene.add.graphics().setDepth(0.3);
      gg.fillStyle(0x4a2f25).fillRect(gx0, gy0, mx - 5 - gx0, 48 * 16 - gy0);
      gg.fillStyle(0x5e3c2c).fillRect(gx0, gy0, mx - 5 - gx0, 3);
      for (let k = 0; k < 3; k++) { const yy = gy0 + 30 + k * 62;
        for (let x = gx0; x < mx - 5; x += 4) { const o = Math.round(Math.sin(x / 23 + k) * 3); gg.fillStyle(k === 1 ? 0x3b2a2a : 0x8a6a45).fillRect(x, yy + o, 4, k === 1 ? 14 : 7); } }
      for (let i = 0; i < 70; i++) { const px = gx0 + ((i * 53) % (mx - 5 - gx0)), py = gy0 + 8 + ((i * 37) % (48 * 16 - gy0 - 12));
        gg.fillStyle(0x2e2639).fillRect(px, py, 4, 3); gg.fillStyle(0x9a96a3).fillRect(px + 1, py, 2, 1); }
      // Betonnen rand van de stationsbak tegen de straat (geen kale snede door de bakstenen).
      scene.add.rectangle(mx - 5, my, 7, 48 * 16 - my, 0x6e6a7c).setOrigin(0).setDepth(0.5);
      scene.add.rectangle(mx - 5, my, 2, 48 * 16 - my, 0x9a96a3).setOrigin(0).setDepth(0.5);
      scene.add.rectangle(mx + 1, my, 1, 48 * 16 - my, 0x1a1423).setOrigin(0).setDepth(0.5);
      const pz = (370 + 10) * 16;
      for (let i = 0; i < 3; i++) {
        const px = pz + i * 20;
        scene.add.rectangle(px, hal, 6, 18, 0x9a96a3).setOrigin(0, 1).setDepth(-3).setStrokeStyle(1, 0x1a1423);
        scene.add.rectangle(px + 2, hal - 16, 2, 2, i === 1 ? 0x4e8a43 : 0xd64045).setOrigin(0).setDepth(-3);
        scene.add.rectangle(px + 6, hal - 13, 10, 3, 0xd64045).setOrigin(0).setDepth(-3);
      }
      // Q 2-12: het bord heet Rokin (geen lijnnummer dat buiten het bord valt). Blauw GVB-bord met een rode M.
      const bordT = scene.add.text(0, 0, 'Rokin', { fontFamily: 'monospace', fontSize: '10px', fontStyle: 'bold', color: '#ffffff' }).setDepth(-4.8);
      const bw2 = Math.ceil(bordT.width) + 30, bx = pz + 26 - bw2 / 2, by2 = hal - 58;
      const sg = scene.add.graphics().setDepth(-4.9);
      sg.fillStyle(0x1a1423).fillRect(bx + 8, by2 - 10, 2, 10).fillRect(bx + bw2 - 10, by2 - 10, 2, 10);
      sg.fillStyle(0x1a1423).fillRect(bx - 1, by2 - 1, bw2 + 2, 18);
      sg.fillStyle(0x1c2c4c).fillRect(bx, by2, bw2, 16); sg.fillStyle(0x2d4f7c).fillRect(bx, by2, bw2, 2);
      sg.fillStyle(0xd64045).fillRect(bx + 3, by2 + 3, 11, 10);
      sg.fillStyle(0xffffff).fillRect(bx + 5, by2 + 5, 1, 6).fillRect(bx + 11, by2 + 5, 1, 6).fillRect(bx + 6, by2 + 6, 1, 1).fillRect(bx + 10, by2 + 6, 1, 1).fillRect(bx + 7, by2 + 7, 1, 1).fillRect(bx + 9, by2 + 7, 1, 1).fillRect(bx + 8, by2 + 8, 1, 1);
      bordT.setPosition(bx + 18, by2 + 1);
      // Mezzanine-vloer (de hal) boven het perron.
      // De hal staat op een dikke betonnen wand die tot de vloer doorloopt, met lampjes en een plint.
      const hx = (370 + 9) * 16, hb = 6 * 16;
      // Q 2-12: geen vlak grijs blok. Bekleed met dezelfde steen (iets donkerder), een vloerrand met glazen
      // balustrade bovenop en een plint.
      scene.add.tileSprite(hx, hal + 8, hb, 48 * 16 - hal - 8, 'ce_wand').setOrigin(0).setDepth(-2).setTint(0xa8a0b4);
      const mg = scene.add.graphics().setDepth(-2);
      mg.fillStyle(0x1a1423).fillRect(hx - 1, hal - 1, hb + 2, 10);
      mg.fillStyle(0x9a96a3).fillRect(hx, hal, hb, 8); mg.fillStyle(0xc8c4c8).fillRect(hx, hal, hb, 2); mg.fillStyle(0x6e6a7c).fillRect(hx, hal + 6, hb, 2);
      mg.fillStyle(0x1a1423).fillRect(hx - 1, hal + 8, 2, 48 * 16 - hal - 8).fillRect(hx + hb - 1, hal + 8, 2, 48 * 16 - hal - 8);
      mg.fillStyle(0x2e2639, 0.5).fillRect(hx, hal + 8, hb, 4);
      // De perronrand: witte veiligheidslijn met ribbeltegels (vóór de tegels van het perron).
      const prg = scene.add.graphics().setDepth(0.5), prx = (370 + 23) * 16;
      prg.fillStyle(0xefeae0).fillRect(prx, per0 + 5, mx + mw - prx, 2);
      for (let x = prx + 2; x < mx + mw; x += 6) prg.fillStyle(0xc8c4c8).fillRect(x, per0 + 9, 3, 2);
      // Perronwand: de kunstwerken om en om, onderkant op het perron.
      const per = 46 * 16;
      ['ce_wand_snoek', 'ce_wand_klavier'].forEach((k, i) => {
        for (let x = (370 + 12) * 16 + i * 256; x < mx + mw; x += 512) scene.add.image(x, per, k).setOrigin(0, 1).setDepth(-4);
      });
      // Twee roltrappen: de traptegels zijn onzichtbaar, de art ligt over de treden.
      [[370, 32], [370 + 14, 39]].forEach(([tx, ty]) => scene.add.image(tx * 16 + RT_X, ty * 16 + RT_Y, 'ce_roltrap').setOrigin(0).setDepth(-3));
      let camH = null;
      return {
        bijwerken() {
          // Camera (Q: zoals Oost): op straat zie je maar een strookje grond; pas bij de trap mag hij mee naar beneden.
          const cam = scene.cameras.main;
          const doelH = scene.held.x < (370 + 2) * 16 ? (32 + 2) * 16 : 48 * 16;
          camH = camH === null ? doelH : camH + Math.max(-8, Math.min(8, doelH - camH));
          cam.setBounds(0, 0, (431 + 1) * 16, camH);
        },
      };
    },
    // Status Quo (Q 1-12): dezelfde korte cutscene als in Oost, Zuidoost en Noord. Hij verschijnt in rook, praat,
    // en dan blijkt het een kartonnen bord: hij valt plat om. Daarna komen de wolven.
    statusQuoScene({
      x: 30, vloer: 32, van: 130, karton: 'ce_karton',
      regels: [
        { tekst: 'Zo. Daar ben je dan, held. Helemaal uit Noord.' },
        { tekst: 'Dacht je echt dat ik hier op je zou wachten? Ik ben van karton, sukkel. Dit is een VAL.' },
        { tekst: 'Geldwolven! Pak hem! Alles moet blijven zoals het is!' },
      ],
    }),
    wolvenjacht({ vanX: 36, naKarton: true, totX: 370, snelheid: 100, maxAchter: 200 }),   // Q 1-12: non-stop, nooit wachten, tot de poortjes van de metro
    metroVertrek({ vanX: 398, totX: 426, vloer: 46 }),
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
    { soort: 'gevel_gracht', x: 205, y: 32 },
    { soort: 'tramhokje', x: 214, y: 32 },
    { soort: 'gevel_wit', x: 230, y: 32 },
    { soort: 'lantaarn', x: 237, y: 32 },
    { soort: 'rokin', x: 247, y: 32, decor: true },
    { soort: 'kraam_rood', x: 243, y: 32 },
    { soort: 'kraam_blauw', x: 250, y: 32 },
    { soort: 'kraam_rood', x: 256, y: 32 },
    { soort: 'gevel_cafe', x: 262, y: 32 },
    { soort: 'rokin', x: 282, y: 32, decor: true },
    { soort: 'gevel_wit', x: 304, y: 32, decor: true },
    { soort: 'rokin', x: 320, y: 32, decor: true },
    { soort: 'gevel_gracht', x: 340, y: 32 },
    { soort: 'gevel_cafe', x: 354, y: 32 },
    { soort: 'rokinpaviljoen', x: 366, y: 32, decor: true },
  ],
  haakpunten: [{ x: 106, y: 14, kabelTot: 10 }, { x: 115, y: 14, kabelTot: 10 }, { x: 281, y: 18, kabelTot: 12 }, { x: 293, y: 19, kabelTot: 12 }],
  haakStijl: 'kraanhaak',
  ladders: [],
  // Q 30-11 19:19: meer uitdaging. Een sloopkogel tussen de haakpunten (wachten en dan gaan), meeuwen boven de steigers,
  // (Q 2-12: geen ratten meer) rendementdenkers en opschalers, een slingerende container in de bouwput van het Rokin.
  vijanden: [
    { naam: 'Sloopkogel', x: 110.5, vloer: 19.5, gedrag: [slingeren({ lengte: 110, hoek: 38, tijd: 2.4 })] },
    { naam: 'Meeuw', x: 86, vloer: 18 },
    { naam: 'Meeuw', x: 97, vloer: 20 },
    { naam: 'Rendementdenker', x: 137, vloer: 25 },   // Q 2-12: geen ratten meer; een denker op het dak van de Beurs
    { naam: 'Meeuw', x: 192, vloer: 22 },
    { naam: 'Kraanlast', x: 286, vloer: 13, gedrag: [kraanSlinger({ lengte: 130, hoek: 34, tijd: 3.2 })] },
    { naam: 'Opschaler', x: 316, vloer: 32 },
    { naam: 'Opschaler', x: 320, vloer: 32 },
    { naam: 'Opschaler', x: 324, vloer: 32 },
    // Q 1-12: een paar speculanten en wat rustige vijanden op de Dam en het Rokin (geen wolven meer: lopen en vechten).
    { naam: 'Speculant', x: 168, vloer: 32 },
    { naam: 'Meeuw', x: 180, vloer: 24 },
    { naam: 'Speculant', x: 190, vloer: 32 },
    { naam: 'Opschaler', x: 206, vloer: 32 },
    { naam: 'Opschaler', x: 210, vloer: 32 },
    { naam: 'Speculant', x: 230, vloer: 32 },
    { naam: 'Meeuw', x: 240, vloer: 22 },
    { naam: 'Rendementdenker', x: 260, vloer: 32 },
    { naam: 'Rendementdenker', x: 340, vloer: 32 },
  ],
  uitroep: [1],
  praters: ['nd_pont', 'zo_sjaal', 'nd_markt'],  // bestaande buurtbewoners
  kaart: [
    "                                                                                                                                                                                                                                                                                                                  ###########################                                             ######################################################",
    "                                                                                                                                                                                                                                                                                                                  ###########################                                             ######################################################",
    "                                                                                                                                                                                                                                                                                                                  ###########################                                             ######################################################",
    "                                                                                                                                                                                                                                                                                                                  ###########################                                             ######################################################",
    "                                                                                                                                                                                                                                                                                                                  ###########################                                             ######################################################",
    "                                                                                                                                                                                                                                                                                                                  ###########################                                             ######################################################",
    "                                                                                                                                                                                                                                                                                                                  ###########################                                             ######################################################",
    "                                                                                                                                                                                                                                                                                                                  ###########################                                             ######################################################",
    "                                                                                                                                                                                                                                                                                                                  ###########################                                             ######################################################",
    "                                                                                                                                                                                                                                                                                                                  ###########################                                             ######################################################",
    "                                                                                                    ########################                                                                                                                                                                                      ###########################                                             ######################################################",
    "                                                                                                                                                                                                                                                                                                                  ###########################                                             ######################################################",
    "                                                                                                                                                                                                                                                                                       ##################         ###########################                                             ######################################################",
    "                                                                                                                                                                                                                                                                                                                  ###########################                                             ######################################################",
    "                                                                                                                                                                                                                                                                                                                  ###########################                                             ######################################################",
    "                                                                                                                                                                                                                                                                                                                  ###########################                                             ######################################################",
    "                                                                                                                                                                                                                                                                                                                  ###########################                                             ######################################################",
    "                                                                                                      o  o  o  o  o  o  o                                                                                                                                                                                         ###########################                                             ######################################################",
    "                                                                              ###########                                                                                                                                                                                                                         ###########################                                             ######################################################",
    "                                                                              ###              C                                                                                                                                                                                                                  ###########################                                             ######################################################",
    "                                                                     ####     ###             #######                                                                                                                                                                                                             ###########################                                             ######################################################",
    "                                                                              ###                                                                                                                                                                                                                                 ###########################                                             ######################################################",
    "                                                                              ###                                         #####                                                                                                                                                                                   ###########################                                             ######################################################",
    "                                                                          ### ###                                                                                                                                                                                                                                 ###########################   ###                                       ######################################################",
    "                                                                              ###                                                                                                                                                                                                                                 ###########################   ###                                       ######################################################",
    "                                                           o o o o            ###                                              ################                                                                                                                                  ###                              ###########################   ###                                       ######################################################",
    "                                                                     ####     ###                                              ################                                                                                                                                                                   ###########################   ###                                       ######################################################",
    "                                                                              ###                                              ################                                                                       o o o                                                                                       ###########################   ###                                       ######################################################",
    "                                                                              ###                                              ################                                                                                                                                                                                                 ###                                       ######################################################",
    "                                              ############                ### ###                                              ################                                                                                                                                                                                                 ###                                       ######################################################",
    "                                              ############                    ###                                              ################                 o   o   o   o   o   o   o   o   o                                                                                                                                               ###                                       ######################################################",
    "    P                               N        C############           C        ###                                              ################  C      N                                               C                                            C                                                       C N      o  o  o  o  o  o  o  o C  ###                           C           ######################################################",
    "#######################################     ##############          #############                                              #############################################################################################    #############################################                               #############   ####   ####   ##############      #####################       ######################################################",
    "#######################################     ##############          #############                                              #############################################################################################    #############################################                               #############   ####   ####   ##############      ######################      ######################################################",
    "#######################################     ##############          #############                                              #############################################################################################    #############################################                               #############   ####   ####   ##############      ########################                                                          ",
    "#######################################     ##############          #############                                              #############################################################################################    #############################################                               #############   ####   ####   ##############      #########################                                                         ",
    "#######################################     ##############          #############                                              #############################################################################################    #############################################                               #############   ####   ####   ##############      ##########################                                                        ",
    "#######################################     ##############          #############                                              #############################################################################################    #############################################                               #############   ####   ####   ##############      ############################                                                      ",
    "#######################################     ##############          #############                                              #############################################################################################    #############################################                               #############   ####   ####   ##############      #############################  C                                                  ",
    "#######################################     ##############          #############                                              #############################################################################################    #############################################                               #############   ####   ####   ##############      ###################################                                               ",
    "#######################################     ##############          #############                                              #############################################################################################    #############################################                               #############   ####   ####   ##############      ####################################                                              ",
    "#######################################     ##############          #############                                              #############################################################################################    #############################################                               #############   ####   ####   ##############      ######################################                                            ",
    "#######################################     ##############          #############                                              #############################################################################################    #############################################                               #############   ####   ####   ##############      #######################################                                           ",
    "#######################################     ##############          #############                                              #############################################################################################    #############################################                               #############   ####   ####   ##############      ########################################                                          ",
    "#######################################     ##############          #############                                              #############################################################################################    #############################################                               #############   ####   ####   ##############      ##########################################                                        ",
    "#######################################     ##############          #############                                              #############################################################################################    #############################################                               #############   ####   ####   ##############      ###########################################                                       ",
    "#######################################     ##############          #############                                              #############################################################################################    #############################################                               #############   ####   ####   ##############      ##################################################################################",
    "#######################################     ##############          #############                                              #############################################################################################    #############################################                               #############   ####   ####   ##############      ##################################################################################"
  ],
  bordjes: [
    { x: 6, y: 32 - 3, tekst: 'Amsterdam Centraal' },
    { x: 70, y: 32 - 3, tekst: 'Damrak' },
    { x: 150, y: 32 - 3, tekst: 'De Dam' },
    { x: 202, y: 32 - 3, tekst: 'Rokin' },
    { x: 367, y: 32 - 5, tekst: 'metro Rokin' },
  ],
  gesprekken: [
    [ // 2 conducteur (uitroep: rennen!)
      { spreker: 'Conducteur', portret: 'portret_nd_pont', tekst: 'Rennen! Die geldwolven stoppen nergens voor. Alleen bij de poortjes van de metro: ze hebben geen OV-kaart.' },
      { spreker: 'Conducteur', portret: 'portret_nd_pont', tekst: 'Het Damrak ligt helemaal open. Klim snel de steigers op. Die geldwolven wachten niet!' },
      { spreker: 'Conducteur', portret: 'portret_nd_pont', tekst: 'Onder de kraan hangt een sloopkogel. Wacht tot hij wegzwaait, dan je rankenhaak. Ga naar metro Rokin, en snel!' },
    ],
    [ // 3 op de Dam
      { spreker: 'Buurvrouw', portret: 'portret_zo_sjaal', tekst: 'Niet blijven staan, die geldwolven houden nooit op! En op het Rokin lopen ook nog speculanten.' },
      { spreker: 'Buurvrouw', portret: 'portret_zo_sjaal', tekst: 'Status Quo? Die zit niet hier. Die zit op de Zuidas, bij station Zuid, tussen de glazen torens.' },
      { spreker: 'Buurvrouw', portret: 'portret_zo_sjaal', tekst: 'Neem de metro bij het Rokin. Die gaat in één keer naar Zuid!' },
    ],
    [ // 4 bloemist op het Rokin
      { spreker: 'Bloemist', portret: 'portret_nd_markt', tekst: 'Daar is de metro! Naar beneden, de trap af. Ik hou die geldwolven wel bezig met mijn tulpen!' },
    ],
  ],
};
