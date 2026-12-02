// Meet per deel wat er echt in zit (vijanden, munten, breedte, baas). Draai met een lokale server op poort 8765:
//   python3 -m http.server 8765  en dan  node tools/ranglijst/bots/meet.cjs nieuwwest oost1 ... > levels.json
const { chromium } = require('playwright');
const levels = process.argv.slice(2);
(async () => {
  const b = await chromium.launch();
  const uit = {};
  for (const n of levels) {
    const p = await b.newPage({ viewport: { width: 800, height: 448 } });
    await p.goto(`http://localhost:8765/?level=${n}&grijs`);
    try {
      await p.waitForFunction(() => { const s = window.spel && window.spel.scene.getScene('level'); return s && s.lvl && s.vijanden; }, null, { timeout: 30000 });
      await p.waitForTimeout(1500);
      uit[n] = await p.evaluate(() => {
        const s = window.spel.scene.getScene('level');
        const v = s.lvl.vijanden.map((x) => ({ naam: x.soort && x.soort.naam, levens: x.soort && x.soort.levens }));
        const munten = s.lvl.munten.getChildren().reduce((a, m) => a + (m.waarde || 1), 0);
        return { breedte: s.lvl.breedte, vijanden: v.length, vijandPunten: v.reduce((a, x) => a + 50 + 50 * Math.max(1, x.levens ?? 2), 0), munten, baas: !!s.baas || !!(s.levelData && s.levelData.baas) };
      });
    } catch (e) { uit[n] = { fout: String(e).slice(0, 100) }; }
    await p.close();
  }
  console.log(JSON.stringify(uit, null, 1));
  await b.close();
})();
