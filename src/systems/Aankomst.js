// Aankomst (Q 2-12, Nieuw-West): je stapt uit de metro en de Coöperatievrouw loopt meteen naar je toe en spreekt je aan.
// Een kort filmpje dat je niet kunt missen of overslaan: jij staat stil, filmbalken, zij komt over het perron aanlopen,
// en dan begint het gesprek. Daarna speel je gewoon verder.
// In een level: systemen: [maakAankomst] en aankomst: { prater, afstand, wacht }
//   prater = nummer van de N (vanaf 1), afstand = waar ze stopt (pixels vóór de held), wacht = ms voor ze gaat lopen.
export function maakAankomst(scene, levelData) {
  const a = levelData.aankomst;
  if (!a) return {};
  const gesprek = levelData.gesprekken[(a.prater || 1) - 1];
  const wie = scene.lvl.personen.find((p) => p.gesprek === gesprek);
  if (!wie) return {};
  wie.alGesproken = true;   // niet nog een keer vanzelf aanspreken
  const held = scene.held;
  // Begin je verderop (testlink &cp=N), dan geen filmpje.
  if (parseInt(new URLSearchParams(location.search).get('cp'), 10) > 0) return {};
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
  const doelX = held.x + (wie.x > held.x ? 1 : -1) * (a.afstand || 34);
  wie.setFlipX(held.x < wie.x);
  const vloer = wie.y;
  const duur = Math.max(600, Math.abs(wie.x - doelX) * 14);
  // Lopen: met haar eigen loopanimatie (sleutel_lopen), anders een klein huppeltje per stap.
  const sleutel = wie.texture.key;
  const kan = (n) => scene.anims.exists(`${sleutel}_${n}`);
  const stap = kan('lopen') ? null
    : scene.tweens.add({ targets: wie, y: vloer - 1.5, duration: 140, yoyo: true, repeat: -1, delay: a.wacht ?? 900 });
  if (kan('lopen')) scene.time.delayedCall(a.wacht ?? 900, () => wie.play(`${sleutel}_lopen`));
  scene.tweens.add({
    targets: wie, x: doelX, delay: a.wacht ?? 900, duration: duur, ease: 'Sine.inOut',
    onUpdate: () => { if (wie.wolkje) wie.wolkje.x = wie.x; },
    onComplete: () => {
      if (stap) stap.stop();
      wie.y = vloer;
      if (wie.wolkje) wie.wolkje.x = wie.x;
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
        });
      });
    },
  });
  return {};
}
