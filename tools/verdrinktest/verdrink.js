// Test: val in het water op veel plekken, met en zonder checkpoint, en kijk of je na het terugkomen stevig staat
// en niet meteen weer verdrinkt.
const { chromium } = require('playwright'); const serve = require('./serve');
const LEVELS = (process.argv[2] || 'nieuwwest,oost1,oost2,oost3,oost4,oost5,zuidoost1,zuidoost2,zuidoost3,zuidoost4,noord1,noord2,noord3,noord5,ij,centraal1,centraal2,centraal3').split(',');
(async () => {
  const b = await chromium.launch();
  let fout = 0, totaal = 0;
  for (const lv of LEVELS) {
    const p = await b.newPage({ viewport: { width: 800, height: 448 } }); await serve(p);
    p.on('pageerror', (e) => console.log(lv, 'ERR', e.message));
    await p.addInitScript((m) => { window.__MODUS = m; }, process.env.MODUS || ''); await p.goto(`http://spel.test/?level=${lv}`);
    await p.waitForFunction(() => window.spel && window.spel.scene.getScenes(true).some((s) => s.held && s.lvl), null, { timeout: 90000 }).catch(() => {});
    await p.waitForTimeout(1500);
    const info = await p.evaluate(() => {
      const L = window.spel.scene.getScenes(true).find((s) => s.held && s.lvl);
      if (!L) return null;
      window.__L = L;
      L.inGesprek = false;
      const w = [...L.lvl.water].sort((a, b) => a - b);
      const seg = []; for (const x of w) { const l = seg[seg.length - 1]; if (l && l[1] === x - 1) l[1] = x; else seg.push([x, x]); }
      return { seg, cps: L.lvl.checkpoints.map((c) => ({ x: c.x, y: c.y })), breedte: L.lvl.breedte };
    });
    if (!info || !info.seg.length) { console.log(lv, info ? 'geen water' : 'geen level'); await p.close(); continue; }
    console.log(lv, 'water', JSON.stringify(info.seg));
    // Proefplekken: per stuk water begin, midden, eind (en bij lange stukken elke 12 tegels).
    const proef = [];
    for (const [a, z] of info.seg) {
      const xs = new Set([a, Math.floor((a + z) / 2), z]);
      for (let x = a; x <= z; x += 12) xs.add(x);
      xs.forEach((x) => proef.push(x));
    }
    for (const tx of proef) {
      const res = await p.evaluate(async (tx) => {
        const L = window.__L; const h = L.held;
        const wacht = (ms) => new Promise((r) => setTimeout(r, ms));
        // Gesprekken weg, onkwetsbaar tegen vijanden niet nodig: we kijken alleen naar het water.
        L.inGesprek = false; L.ko = false;
        // Natuurlijk spel: het laatste checkpoint links van dit water geldt, en de veilige plek is wat het spel onthield
        // toen je daar liep. We zetten checkpoint zoals in het echt (laatste paal vóór x).
        const x = tx * 16 + 8;
        const cps = L.lvl.checkpoints.filter((c) => c.x < x);
        L.checkpoint = cps.length ? { x: cps[cps.length - 1].x, y: cps[cps.length - 1].y } : { x: L.lvl.start.x, y: L.lvl.start.y };
        L.veiligePlek = null;
        h.levens = 99; h.onkwetsbaar = 0;
        if (window.__MODUS === 'loop') {
          // eerst op de dichtstbijzijnde grond links van dit water staan, zodat het spel een veilige plek onthoudt
          const laag = L.lvl.laag; let gx = null, gy = null;
          for (let k = tx - 1; k > 0 && gx === null; k--) {
            if (L.lvl.water.has(k)) continue;
            for (let r = 0; r < laag.layer.height; r++) { const t = laag.getTileAt(k, r); if (t && t.collides) { gx = k; gy = r; break; } }
          }
          if (gx !== null) { h.body.reset(gx * 16 + 8, gy * 16 - 2); h.setVelocity(0, 0); await wacht(500); }
        }
        h.body.reset(x, L.lvl.waterBoven - 30); h.setVelocity(0, 50);
        // wachten tot hij verdrinkt
        let t = 0; while (!L.verdrinkt && t < 3000) { await wacht(50); t += 50; }
        if (!L.verdrinkt) return { tx, geenVerdrinken: true, y: h.y, opGrond: h.opGrond };
        while (L.verdrinkt && t < 8000) { await wacht(50); t += 50; }
        const terug = { x: Math.round(h.x), y: Math.round(h.y) };
        // 2,5 seconde blijven staan: verdrinkt hij weer, of valt hij?
        let opnieuw = false; let t2 = 0;
        while (t2 < 5000) { await wacht(50); t2 += 50; if (L.verdrinkt) { opnieuw = true; break; } }
        const kol = Math.floor(h.x / 16);
        return { tx, terug, nu: { x: Math.round(h.x), y: Math.round(h.y) }, opGrond: h.opGrond, opnieuw, boveWater: L.lvl.water.has(Math.floor(terug.x / 16)), nuBovenWater: L.lvl.water.has(kol) };
      }, tx);
      totaal++;
      const slecht = res.opnieuw || (!res.geenVerdrinken && !res.opGrond);
      if (slecht) fout++;
      console.log(`  ${slecht ? 'FOUT' : 'ok  '} ${JSON.stringify(res)}`);
    }
    await p.close();
  }
  console.log(`klaar: ${fout} fout van ${totaal}`);
  await b.close();
})();
