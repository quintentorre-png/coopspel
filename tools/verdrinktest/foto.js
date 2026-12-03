// Fotoverslag: verdrink op veel plekken (eerst over de grond ervoor gelopen, checkpoint zoals in het echt)
// en maak een foto vlak na het terugkomen. node tools/verdrinktest/foto.js noord1,ij [uitmap] [basis-url]
const { chromium } = require('playwright'); const serve = require('./serve');
const fs = require('fs');
const LEVELS = (process.argv[2] || 'nieuwwest,oost1,oost2,oost3,oost4,zuidoost2,zuidoost3,noord1,noord2,noord3,noord5,ij,centraal1').split(',');
const UIT = process.argv[3] || 'verdrinkfotos';
const BASIS = process.argv[4] || 'http://spel.test/';
fs.mkdirSync(UIT, { recursive: true });
(async () => {
  const b = await chromium.launch();
  const regels = [];
  for (const lv of LEVELS) {
    const p = await b.newPage({ viewport: { width: 800, height: 448 } });
    if (BASIS.startsWith('http://spel.test')) await serve(p);
    await p.goto(`${BASIS}?level=${lv}&geenopslag`);
    await p.waitForFunction(() => window.spel && window.spel.scene.getScenes(true).some((s) => s.held && s.lvl), null, { timeout: 90000 }).catch(() => {});
    await p.waitForTimeout(1500);
    const seg = await p.evaluate(() => {
      const L = window.spel.scene.getScenes(true).find((s) => s.held && s.lvl); window.__L = L;
      const w = [...L.lvl.water].sort((a, b) => a - b);
      const seg = []; for (const x of w) { const l = seg[seg.length - 1]; if (l && l[1] === x - 1) l[1] = x; else seg.push([x, x]); }
      return seg;
    });
    const proef = [];
    for (const [a, z] of seg) { for (let x = a + 1; x < z; x += 8) proef.push(x); if (z - a < 3) proef.push(a); }
    for (const tx of proef) {
      const r = await p.evaluate(async (tx) => {
        const L = window.__L; const h = L.held;
        // gesprekken en filmpjes aan het begin van een level pauzeren de wereld: die zetten we steeds weer aan
        const wacht = async (ms) => { await new Promise((r) => setTimeout(r, ms)); if (L.physics.world.isPaused && !L.verdrinkt) { L.inGesprek = false; L.physics.resume(); } };
        L.physics.resume();
        L.inGesprek = false; if (L.dialoog && L.dialoog.sluit) try { L.dialoog.sluit(); } catch (e) {}
        const x = tx * 16 + 8;
        const cps = L.lvl.checkpoints.filter((c) => c.x < x);
        L.checkpoint = cps.length ? { x: cps.at(-1).x, y: cps.at(-1).y } : { x: L.lvl.start.x, y: L.lvl.start.y };
        L.veiligePlek = null; h.levens = 99;
        // eerst over de laatste vaste grond links van dit water lopen
        const laag = L.lvl.laag; let gx = null, gy = null;
        for (let k = tx - 1; k > 0 && gx === null; k--) {
          if ([-4,-3,-2,-1,0,1,2,3,4].some((d) => L.lvl.water.has(k + d))) continue;
          for (let rr = 0; rr < laag.layer.height; rr++) { const t = laag.getTileAt(k, rr); if (t && t.collides) { gx = k; gy = rr; break; } }
        }
        if (gx !== null) { h.body.reset(gx * 16 + 8, gy * 16 - 2); await wacht(400); }
        const vp = L.veiligePlek && { ...L.veiligePlek };
        h.body.reset(x, L.lvl.waterBoven + 8); h.setVelocity(0, 100);
        let t = 0; while (!L.verdrinkt && t < 1500) { await wacht(30); t += 30; }
        if (!L.verdrinkt) return { tx, geen: true };
        while (L.verdrinkt) await wacht(30);
        await wacht(350);
        const terug = { x: Math.round(h.x), y: Math.round(h.y), kol: Math.floor(h.x / 16) };
        return { tx, terug, vp, cp: L.checkpoint, opGrond: h.opGrond, water: L.lvl.water.has(terug.kol) };
      }, tx);
      if (r.geen) continue;
      const naam = `${lv}_${tx}.png`;
      await p.screenshot({ path: `${UIT}/${naam}` });
      const r2 = await p.evaluate(async () => { const L = window.__L; const w = (ms) => new Promise((r) => setTimeout(r, ms)); let o = false; for (let i = 0; i < 60; i++) { await w(50); if (L.verdrinkt) { o = true; break; } } return o; });
      regels.push(`${naam} ${JSON.stringify(r)} opnieuw=${r2}`);
      console.log(regels.at(-1));
    }
    await p.close();
  }
  fs.writeFileSync(`${UIT}/verslag.txt`, regels.join('\n'));
  await b.close();
})();
