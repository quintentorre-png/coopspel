// Maakt assets/algemeen/gameover_titel.png: GAME OVER in gouden pixelletters (Q 2-12, voorstel 1).
// Draaien: node tools/algemeen/maak_gameover_titel.js (tekenfuncties in gameover_titel.html, ontwerp art/gameover in de projectmap)
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }); const p = await b.newPage();
  await p.goto('file://' + __dirname + '/gameover_titel.html'); await p.evaluate(() => document.fonts.load('16px VT'));
  const url = await p.evaluate(() => {
    const [c, x] = nieuw(200, 60);
    const t = titel(x, 100, 30, 'GAME OVER', 30, [P.geel, P.goud, P.goud, P.oranje], P.inkt, 2, 1);
    const d = x.getImageData(0, 0, 200, 60).data; let a = 200, z = 0, o = 60, n = 0;
    for (let y = 0; y < 60; y++) for (let xx = 0; xx < 200; xx++) if (d[(y * 200 + xx) * 4 + 3]) { a = Math.min(a, xx); z = Math.max(z, xx); o = Math.min(o, y); n = Math.max(n, y); }
    const [c2, x2] = nieuw(z - a + 1, n - o + 1); x2.drawImage(c, -a, -o); return c2.toDataURL();
  });
  fs.writeFileSync(__dirname + '/../../assets/algemeen/gameover_titel.png', Buffer.from(url.split(',')[1], 'base64')); await b.close();
})();
