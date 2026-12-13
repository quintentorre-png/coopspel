// Aankomst (Q 2-12, Nieuw-West): je stapt uit de metro en de Coöperatievrouw loopt meteen naar je toe en spreekt je aan.
// Een kort filmpje dat je niet kunt missen of overslaan: jij staat stil, filmbalken, zij komt over het perron aanlopen,
// en dan begint het gesprek. Daarna speel je gewoon verder.
// In een level: systemen: [maakAankomst] en aankomst: { prater, afstand, wacht }
//   prater = nummer van de N (vanaf 1), afstand = waar ze stopt (pixels vóór de held), wacht = ms voor ze gaat lopen.
// Q 3-12: zo begint elke wereld (Louisa, Pauline, Menno, Gonca en Ian, de collega in Westpoort). Staat iemand ver
// weg, dan komt die net buiten beeld aanlopen, zodat het filmpje kort blijft. Wie naast de prater staat
// (praterNaast) loopt mee.
export function maakAankomst(scene, levelData) {
  const a = levelData.aankomst;
  if (!a) return {};
  const gesprek = levelData.gesprekken[(a.prater || 1) - 1];
  const allen = scene.lvl.personen.filter((p) => p.gesprek === gesprek);
  const wie = allen[0];
  if (!wie) return {};
  // Niet nog een keer vanzelf aanspreken, en het rode uitroepteken weg: dat bleef anders in het filmpje
  // achter op de oude plek hangen (Q 3-12, Zuidoost 1).
  allen.forEach((p) => { p.alGesproken = true; if (p.uitroep) { scene.tweens.killTweensOf(p.uitroep); p.uitroep.destroy(); p.uitroep = null; } });
  const held = scene.held;
  // Begin je verderop (testlink &cp=N), dan geen filmpje.
  // Q 7-12: ook niet met &baas (dan sta je meteen bij de baas of minibaas).
  const zoekA = new URLSearchParams(location.search);
  if (parseInt(zoekA.get('cp'), 10) > 0 || zoekA.has('baas')) return {};
  // Eén tel wachten tot de held echt staat (zijn eerste beeld krijgt hij pas in de eerste frames), dan alles stil.
  scene.filmBezig = true;
  scene.time.delayedCall(120, () => { scene.inGesprek = true; scene.physics.pause(); held.setVelocity(0, 0); });
  // De besturing even weg: die zou het filmpje bedekken. Na het gesprek komt hij terug.
  // (De HUD bestaat pas na de systemen: daarom één tel later.)
  let uitleg = null; let uitlegAan = false;
  scene.time.delayedCall(1, () => {
    uitleg = scene.hud && scene.hud.uitleg;
    uitlegAan = !!(uitleg && uitleg.tekst.visible);
    if (uitlegAan) uitleg.tekst.setVisible(false);
  });
  const hud = scene.hud && scene.hud.add ? scene.hud : scene;
  const balken = [0, 1].map((i) => hud.add.rectangle(0, i ? 224 : 0, 400, 20, 0x000000).setOrigin(0, i ? 0 : 1)
    .setScrollFactor(0).setDepth(44));
  hud.tweens.add({ targets: balken[0], y: 20, duration: 400, ease: 'Sine.out' });
  hud.tweens.add({ targets: balken[1], y: 204, duration: 400, ease: 'Sine.out' });
  const kant = wie.x > held.x ? 1 : -1;
  const doelX = held.x + kant * (a.afstand || 34);
  // Ver weg? Dan eerst (onzichtbaar) naar net buiten beeld, en van daar komen ze aanlopen.
  const max = a.max ?? 210;
  if (Math.abs(wie.x - held.x) > max) {
    const sprong = held.x + kant * max - wie.x;
    allen.forEach((p) => { p.x += sprong; if (p.wolkje) p.wolkje.x = p.x; if (p.uitroep) p.uitroep.x = p.x; });
  }
  const vloer = wie.y;
  const thuisX = wie.x;   // a.terug: na het gesprek loopt ze terug naar hier (Q 13-12: de collega stond anders op je computer)
  const duur = Math.max(600, Math.abs(wie.x - doelX) * 14);
  // Wie meeloopt houdt dezelfde afstand tot de prater; iedereen kijkt naar de held.
  const mee = allen.slice(1).map((p) => ({ p, dx: p.x - wie.x, y: p.y, flip: p.flipX }));
  allen.forEach((p) => { p.setFlipX(held.x < p.x); p.setDepth(Math.max(p.depth, 8.5)); });   // vóór de maatjes (diepte 8)
  // Lopen: met haar eigen loopanimatie (sleutel_lopen), anders een klein huppeltje per stap.
  const sleutel = wie.texture.key;
  const kan = (n) => scene.anims.exists(`${sleutel}_${n}`);
  const stap = kan('lopen') ? null
    : scene.tweens.add({ targets: wie, y: vloer - 1.5, duration: 140, yoyo: true, repeat: -1, delay: a.wacht ?? 900 });
  const stappen = mee.map(({ p, y }) => {
    const k = `${p.texture.key}_lopen`;
    if (scene.anims.exists(k)) { scene.time.delayedCall(a.wacht ?? 900, () => p.play(k)); return null; }
    return scene.tweens.add({ targets: p, y: y - 1.5, duration: 140, yoyo: true, repeat: -1, delay: (a.wacht ?? 900) + 70 });
  });
  if (kan('lopen')) scene.time.delayedCall(a.wacht ?? 900, () => wie.play(`${sleutel}_lopen`));
  scene.tweens.add({
    targets: wie, x: doelX, delay: a.wacht ?? 900, duration: duur, ease: 'Sine.inOut',
    onUpdate: () => {
      if (wie.wolkje) wie.wolkje.x = wie.x;
      mee.forEach(({ p, dx }) => { p.x = wie.x + dx; if (p.wolkje) p.wolkje.x = p.x; });
    },
    onComplete: () => {
      if (stap) stap.stop();
      wie.y = vloer;
      if (wie.wolkje) wie.wolkje.x = wie.x;
      stappen.forEach((t) => t && t.stop());
      mee.forEach(({ p, y, flip }) => {
        p.y = y; p.setFlipX(flip);   // de maat staat weer zoals getekend (Ian naast Gonca)
        const k = `${p.texture.key}_stil`;
        if (scene.anims.exists(k)) p.play(k);
      });
      // Aangekomen: haar taunt (hand in de zij, zwaaien), dan pas praten.
      let wachtTaunt = 250;
      if (kan('taunt')) {
        wie.play(`${sleutel}_taunt`);
        wachtTaunt = Math.round(1000 * scene.anims.get(`${sleutel}_taunt`).frames.length / scene.anims.get(`${sleutel}_taunt`).frameRate) + 100;
        wie.once('animationcomplete', () => { if (kan('stil')) wie.play(`${sleutel}_stil`); });
      } else if (kan('stil')) wie.play(`${sleutel}_stil`);
      scene.time.delayedCall(wachtTaunt, () => {
        scene.inGesprek = false; scene.filmBezig = false;   // nu wel: de knoppen gaan door het gesprek
        scene.startGesprek(gesprek, false, () => {
          balken.forEach((b, i) => hud.tweens.add({ targets: b, y: i ? 224 : 0, duration: 300, onComplete: () => b.destroy() }));
          if (uitlegAan && !uitleg.zelfDicht) uitleg.tekst.setVisible(true);
          if (a.terug && wie.active) {
            wie.setFlipX(thuisX < wie.x);
            if (kan('lopen')) wie.play(`${sleutel}_lopen`);
            scene.tweens.add({ targets: wie, x: thuisX, duration: Math.max(500, Math.abs(wie.x - thuisX) * 14), ease: 'Sine.inOut',
              onUpdate: () => { if (wie.wolkje) wie.wolkje.x = wie.x; },
              onComplete: () => { wie.setFlipX(held.x < wie.x); if (kan('stil')) wie.play(`${sleutel}_stil`); } });
          }
        });
      });
    },
  });
  return {};
}
