// Test (Q 3-12): De Snelle slaat een vijand van heel dichtbij. Tijdens de stoot mag aanraken geen hartje kosten.
// Ter controle: zonder slaan kost dezelfde aanraking wel een hartje.
//   node tools/slagtest/slag.js oost1,zuidoost1
const { chromium } = require('playwright'); const serve = require('../verdrinktest/serve');
const LEVELS = (process.argv[2] || 'oost1,zuidoost1,noord1').split(',');
(async () => {
  const b = await chromium.launch();
  for (const lv of LEVELS) {
    const p = await b.newPage({ viewport: { width: 800, height: 448 } }); await serve(p);
    p.on('pageerror', (e) => console.log(lv, 'ERR', e.message));
    await p.goto(`http://spel.test/?level=${lv}&figuur=${process.env.FIG || "snel"}`);
    await p.waitForFunction(() => window.spel && window.spel.scene.getScenes(true).some((s) => s.held && s.lvl), null, { timeout: 90000 }).catch(() => {});
    await p.waitForTimeout(1500);
    const res = await p.evaluate(async () => {
      const L = window.spel.scene.getScenes(true).find((s) => s.held && s.lvl);
      const h = L.held; const wacht = (ms) => new Promise((r) => setTimeout(r, ms));
      const bron = L.lvl.vijanden; const lijst = (Array.isArray(bron) ? bron : bron.getChildren()).filter((v) => v.active && v.schade > 0 && v.body && v.body.enable && !v.soort.vriendelijk);
      const log = []; const oud = h.raak.bind(h); h.raak = (x) => { const r = oud(x); if (r) log.push({ slaat: h.slaat, slagT: Math.round(h.slagTijd), schild: h.slagSchild, st: new Error().stack.split('\n').slice(2, 4).map((l) => l.trim().replace(/http:\/\/spel.test\//, '')).join(' < ') }); return r; };
      const uit = { log, fig: h.fig.id, aantal: lijst.length, metSlag: 0, zonderSlag: 0, proeven: 0, namen: [] };
      for (const v of lijst.slice(0, 8)) {
        for (const slaan of [true, false]) {
          L.inGesprek = false;
          h.levens = 20; h.onkwetsbaar = 0; h.slagPauze = 0; h.slagTijd = 0;
          // vlak naast de vijand, kijkend naar hem
          const kant = -1; h.kijkt = 1;
          h.body.reset(v.body.left - 4, v.body.bottom - h.body.height / 2 - 2); h.setVelocity(0, 0);
          if (slaan) h.probeerSlag();
          // een paar frames lang bovenop de vijand blijven staan (aanraking)
          let tijd = 0;
          while (tijd < (slaan ? 150 : 150)) { h.body.reset(v.body.center.x - 2, v.body.bottom - h.body.height / 2 - 2); h.setVelocity(0, 0); if (slaan && !h.slaat) h.probeerSlag(); await wacht(16); tijd += 16; }
          if (h.levens < 20) { if (slaan) uit.metSlag++; else uit.zonderSlag++; }
        }
        uit.proeven++; uit.namen.push(v.naam || v.soort.naam);
      }
      return uit;
    });
    console.log(lv, JSON.stringify(res));
    await p.close();
  }
  await b.close();
})();
