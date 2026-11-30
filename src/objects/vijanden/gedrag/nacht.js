// Bouwstenen voor Oost deel 4: het enge nachtlevel in Watergraafsmeer en Betondorp (Q 30-11).
// Schimmelwoning (laat sporenwolken achter), Wurgcontract (wikkelt zich om je heen),
// Systeemverdedigers (zombies die massaal achter je aan komen) en een horde die ze stuurt.

const raakt = Phaser.Geom.Intersects.RectangleToRectangle;

// Schimmelwoning: laat om de zoveel tijd een sporenwolk achter. Die blijft even hangen,
// vervaagt langzaam en kost een hartje als je erdoor loopt.
export const schimmelSporen = ({ elkeMs = 2600, blijftMs = 3200, straal = 12 } = {}) => () => ({
  start(v) { v.sporenT = elkeMs * Math.random(); },
  bijwerken(v, dt) {
    const s = v.scene;
    if (!s.sporen) s.sporen = [];
    v.sporenT += dt * 1000;
    if (v.sporenT >= elkeMs && v.verdoofd <= 0 && Math.abs(v.x - v.held.x) < 260) {
      v.sporenT = 0;
      const x = v.x - v.richting * 10; const y = v.body.top + 4;
      const wolk = s.textures.exists('sporenwolk')
        ? s.add.sprite(x, y, 'sporenwolk').play('sporenwolk_stil')
        : s.add.circle(x, y, straal, 0x8bbd5a, 0.6);
      wolk.setDepth(6).setAlpha(0);
      wolk.vlak = new Phaser.Geom.Rectangle(x - straal, y - straal, straal * 2, straal * 2);
      s.sporen.push(wolk);
      s.tweens.add({ targets: wolk, alpha: 0.95, duration: 250 });
      s.tweens.add({ targets: wolk, y: y - 10, duration: blijftMs, ease: 'Sine.out' });
      s.tweens.add({
        targets: wolk, alpha: 0, delay: blijftMs - 900, duration: 900,
        onComplete: () => { s.sporen = s.sporen.filter((w) => w !== wolk); wolk.destroy(); },
      });
    }
    // Raakt een wolk de held? (Ook wolken van een andere schimmelwoning: de eerste die dit doet, telt.)
    if (s.sporenFrame === s.game.loop.frame) return;
    s.sporenFrame = s.game.loop.frame;
    s.sporen.forEach((w) => {
      w.vlak.setPosition(w.x - straal, w.y - straal);
      if (w.alpha > 0.4 && raakt(w.vlak, v.held.raakVak) && v.held.raak(w.x)) s.hud.werkBij();
    });
  },
});

// Wurgcontract: zweeft deinend naar je toe. Raakt hij je, dan wikkelt hij zich om je heen:
// je zit even vast en verliest een hartje. Snel op springen drukken maakt je eerder los.
// Een geslagen contract blijft niet liggen (Q 30-11): na herrijsMs trilt het, kleurt paars en zweeft weer op.
export const wurgen = ({ snelheid = 40, bereik = 230, deinen = 7, wikkelMs = 1500, rustMs = 2600, herrijsMs = 3200 } = {}) => () => ({
  start(v) { v.t = Math.random() * 6; v.rust = 0; v.wikkelt = 0; },
  bijwerken(v, dt) {
    v.t += dt;
    const held = v.held;
    if (v.wikkelt > 0) {
      v.wikkelt -= dt * 1000;
      // Om de held heen draaien.
      v.setPosition(held.x + Math.sin(v.t * 9) * 6, held.body.bottom - 14);
      v.setAngle(Math.sin(v.t * 9) * 20);
      v.body.setVelocity(0, 0);
      if (v.wikkelt <= 0 || !held.gewikkeld) {
        v.wikkelt = 0; held.gewikkeld = 0;
        v.rust = rustMs; v.setAngle(0);
        v.body.setVelocity(-held.kijkt * 90, -110);
      }
      return;
    }
    if (v.rust > 0) {
      v.rust -= dt * 1000;
      v.body.velocity.scale(0.97);
      return;
    }
    v.setAlpha(1);
    if (v.verdoofd > 0) { v.body.setVelocity(0, 0); return; }
    if (v.afstandTotHeld() > bereik) { v.body.setVelocity(0, Math.cos(v.t * 2) * deinen); return; }
    const hoek = Phaser.Math.Angle.Between(v.x, v.y, held.x, held.body.center.y + 10);
    v.body.setVelocity(Math.cos(hoek) * snelheid, Math.sin(hoek) * snelheid + Math.cos(v.t * 2.4) * deinen * 2);
    v.richting = v.richtingNaarHeld();
  },
  bijAanraking(v, held) {
    if (v.rust > 0 || v.wikkelt > 0) return true;
    if (held.onkwetsbaar > 0) return true;
    held.levens -= 1;
    held.onkwetsbaar = wikkelMs + 900;
    held.wikkel(wikkelMs);
    v.wikkelt = wikkelMs;
    v.setDepth(held.depth + 1);
    v.scene.hud.werkBij();
    v.scene.cameras.main.shake(120, 0.004);
    return true;
  },
  bijRaak(v) {
    // Slaan terwijl hij om je heen zit: dan laat hij los (en is hij geraakt).
    if (v.wikkelt > 0) { v.wikkelt = 1; v.held.gewikkeld = 0; }
  },
  bijDood(v) {
    if (v.wikkelt > 0) v.held.gewikkeld = 0;
    v.wikkelt = 0;
    if (!herrijsMs) return;
    // Onthouden hoe hij hing, dan na een tijdje weer opstaan.
    const s = v.scene;
    const oud = { ox: v.originX, oy: v.originY, y: v.y, sx: v.scaleX, sy: v.scaleY };
    s.time.delayedCall(herrijsMs - 900, () => {
      if (!v.active || !v.ko) return;
      v.setTint(0xb58ad5);
      s.tweens.add({ targets: v, x: v.x + 2, duration: 50, yoyo: true, repeat: 8 });
    });
    s.time.delayedCall(herrijsMs, () => {
      if (!v.active || !v.ko) return;
      const vloerY = v.y;
      v.setOrigin(oud.ox, oud.oy).setAngle(0).setAlpha(1);
      v.y = vloerY - v.displayHeight * (1 - oud.oy);
      for (let i = 0; i < 9; i++) {   // een paarse wolk: hier komt hij weer tot leven
        const c = s.add.circle(v.x, v.y, 3 + Math.random() * 4, 0x8a5ab5, 0.8).setDepth(7);
        const hoek = Math.random() * Math.PI * 2;
        s.tweens.add({ targets: c, x: v.x + Math.cos(hoek) * 22, y: v.y + Math.sin(hoek) * 14, alpha: 0, duration: 500, onComplete: () => c.destroy() });
      }
      if (s.zegIets) s.zegIets(v, Phaser.Utils.Array.GetRandom(['Stilzwijgend verlengd!', 'Lees de kleine lettertjes!', 'Opzegtermijn: nooit!']));
      s.tweens.add({ targets: v, y: oud.y, duration: 450, ease: 'Sine.out', onComplete: () => {
        if (!v.active) return;
        v.clearTint();
        v.ko = false; v.levens = v.soort.levens; v.verdoofd = 0; v.rust = 700;
        v.body.enable = true;
        v.body.reset(v.x, v.y);
      } });
    });
  },
});

// Systeemverdediger: schuifelt als een zombie op je af, ziet en hoort niks (blinddoek en oordoppen).
// Iedereen een net iets andere snelheid, zodat een groep uit elkaar valt. Loopt gewoon van randen af.
export const schuifelen = ({ snelheid = 28, bereik = 340 } = {}) => () => ({
  start(v) { v.eigen = snelheid * (0.8 + Math.random() * 0.45); },
  bijwerken(v) {
    if (v.verdoofd > 0) return;
    if (Math.abs(v.held.x - v.x) > bereik) { v.setVelocityX(0); return; }
    if (Math.abs(v.held.x - v.x) > 6) v.richting = v.richtingNaarHeld();
    v.setVelocityX(v.richting * v.eigen);
  },
});

// Horde: onzichtbaar. Zodra de held voorbij is, komen er van links (buiten beeld) systeemverdedigers achter hem aan.
export const horde = ({ naam = 'Systeemverdediger', aantal = 8, elkeMs = 650, kant = -1 } = {}) => () => ({
  start(v) { v.setVisible(false); v.body.enable = false; v.gestart = false; v.over = aantal; v.hordeT = 0; },
  bijwerken(v, dt) {
    if (!v.gestart) { if (v.held.x > v.x) v.gestart = true; else return; }
    if (v.over <= 0) return;
    v.hordeT -= dt * 1000;
    if (v.hordeT > 0) return;
    v.hordeT = elkeMs * (0.7 + Math.random() * 0.6);
    const cam = v.scene.cameras.main.worldView;
    const x = kant < 0 ? cam.x - 14 : cam.right + 14;
    const z = v.scene.zetVijandNeer(naam, x, v.thuis.y);
    if (z) { z.richting = -kant; v.over -= 1; }
  },
});
