// Door de deur naar buiten, als filmpje (Q 13-12): na het gesprek in Ru Paré hoef je de achterdeur niet zelf te
// zoeken. Filmbalken, je loopt naar de deur, hij zwaait open (daglicht valt naar binnen), je stapt erdoor en de twee
// anderen lopen achter je aan. Buiten gaat de deur open, jullie stappen naar buiten, de deur valt achter je dicht en
// de twee anderen rennen alvast vooruit naar het oefenplein.
// Gebruik: level.deurFilm = { deur: 2 } (nummer van de deur binnen; zijn tweeling is de deur buiten).
// LevelScene.krijgZwaard roept deurFilm(scene, klaar) aan na het laatste gesprekje.
import { geluid } from '../geluid/Geluid.js';
import { kiesAnim } from './Figuren.js';
import { voeten } from './Drietal.js';

const LOOP = 90;   // looptempo in het filmpje (pixels per seconde)

function looptijd(van, naar) { return Math.max(250, Math.abs(naar - van) / LOOP * 1000); }

// Speel een animatie op de held (zelfde sleutels als de held zelf gebruikt: met of zonder wapen).
function heldAnim(s, staat) {
  const h = s.held;
  const zw = h.zwaard || (s.vaardigheden && s.vaardigheden.zwaard);
  const k = [zw ? `heldz_${staat}` : null, `held_${staat}`].find((x) => x && s.anims.exists(x));
  if (k && (!h.anims.currentAnim || h.anims.currentAnim.key !== k)) h.play(k, true);
}

function maatjeAnim(s, a, staat) {
  const k = kiesAnim(s, a.fig, staat, true);
  if (k && (!a.anims.currentAnim || a.anims.currentAnim.key !== k)) { a.play(k); voeten(a); }
}

// Een deur die open kan: een donker (binnen) of licht (buiten) gat erachter, het deurblad draait om het scharnier.
// licht: de kleur van wat je door de open deur ziet.
function maakOpenbaar(s, deur, licht) {
  const b = deur.beeld;
  const w = b.displayWidth; const hgt = b.displayHeight;
  const links = b.x - w / 2; const boven = b.y - hgt;
  const gat = s.add.container(0, 0).setDepth(b.depth - 0.2).setAlpha(0);
  // De opening in het kozijn (binnen de lijst van 4 px).
  const og = s.add.rectangle(links + 4, boven + 4, w - 8, hgt - 4, 0x1a1423).setOrigin(0);
  // Wat erachter is: daglicht met een streep lucht en gras, of het warme licht van de gymzaal.
  const verf = s.add.graphics();
  verf.fillStyle(licht.lucht).fillRect(links + 5, boven + 5, w - 10, hgt - 6);
  verf.fillStyle(licht.ver).fillRect(links + 5, boven + hgt * 0.55, w - 10, hgt * 0.2);
  verf.fillStyle(licht.grond).fillRect(links + 5, boven + hgt * 0.75, w - 10, hgt * 0.25 - 1);
  verf.fillStyle(0xffffff, 0.35).fillRect(links + 5, boven + 5, 3, hgt - 6);
  gat.add([og, verf]);
  // Een bundel licht die over de vloer naar binnen valt.
  const bundel = s.add.triangle(0, 0, b.x - w / 2 + 4, b.y, b.x + w / 2 - 4, b.y, b.x + w / 2 + 26, b.y + 1,
    licht.bundel, 0).setOrigin(0).setDepth(b.depth + 0.1);
  return {
    gat, bundel,
    open(ms = 380) {
      // Het deurblad draait om het linker scharnier: smaller worden, met de kant naar je toe iets donkerder.
      b.setOrigin(0, 1); b.x = links;
      s.tweens.add({ targets: gat, alpha: 1, duration: 120 });
      s.tweens.add({ targets: b, scaleX: -0.28, duration: ms, ease: 'Back.out' });
      s.tweens.add({ targets: bundel, fillAlpha: 0.35, duration: ms });
      b.setTint(0xd8c8b8);
      geluid.effect('dash', { toon: 0.35, volume: 0.5 });
    },
    dicht(ms = 260) {
      s.tweens.add({ targets: b, scaleX: 1, duration: ms, ease: 'Quad.in', onComplete: () => {
        b.clearTint(); b.setOrigin(0.5, 1); b.x = links + w / 2;
        gat.destroy(); bundel.destroy();
        // Klap! Een beetje stof bij de drempel en de camera schudt even.
        geluid.effect('geraakt', { toon: 0.5, volume: 0.4 });
        s.cameras.main.shake(120, 0.004);
        for (let i = 0; i < 6; i++) {
          const st = s.add.rectangle(b.x + (i - 2.5) * 6, b.y - 2, 3, 3, 0xd8c8a8).setDepth(b.depth + 0.2);
          s.tweens.add({ targets: st, x: st.x + (i - 2.5) * 4, y: st.y - 6 - Math.random() * 6, alpha: 0, duration: 450, onComplete: () => st.destroy() });
        }
      } });
    },
  };
}

export function deurFilm(s, klaar) {
  const nr = s.levelData.deurFilm && s.levelData.deurFilm.deur;
  const binnen = s.lvl.deuren[nr];
  const buiten = binnen && binnen.naar;
  if (!binnen || !buiten) { klaar(); return; }
  const held = s.held; const cam = s.cameras.main;
  s.inGesprek = true; s.filmBezig = true; s.doorDeur = true;
  s.physics.pause(); held.setVelocity(0, 0);
  held.omhoogHouden = false; if (held.naloop) held.naloop();
  s.lvl.deuren.forEach((d) => d.pijl.setVisible(false));

  // Filmbalken (zoals bij binnenkomst, Drietal.js).
  const hud = s.hud && s.hud.add ? s.hud : s;
  const balken = [0, 1].map((i) => hud.add.rectangle(0, i ? 224 : 0, 400, 20, 0x000000).setOrigin(0, i ? 0 : 1)
    .setScrollFactor(0).setDepth(44));
  hud.tweens.add({ targets: balken[0], y: 20, duration: 400, ease: 'Sine.out' });
  hud.tweens.add({ targets: balken[1], y: 204, duration: 400, ease: 'Sine.out' });

  // De twee anderen (die net hun spullen kregen) lopen mee.
  const maatjes = ((s.maatjes && s.maatjes.lijst) || []).filter((a) => a.active);
  maatjes.forEach((a) => { if (a.pijl) a.pijl.setVisible(false); a.inFilm = true; });
  const dagLicht = { lucht: 0xbfe3f2, ver: 0x7fae6a, grond: 0x9a8a72, bundel: 0xfff2c4 };
  const zaalLicht = { lucht: 0x6b4a3a, ver: 0x8a5a3c, grond: 0x5a3a2a, bundel: 0xffd9a0 };
  const deurIn = maakOpenbaar(s, binnen, dagLicht);

  // 1. Naar de deur lopen.
  const t1 = looptijd(held.x, binnen.x);
  held.setFlipX(binnen.x < held.x); held.kijkt = binnen.x < held.x ? -1 : 1;
  heldAnim(s, 'lopen');
  s.tweens.add({ targets: held, x: binnen.x, duration: t1, onComplete: () => heldAnim(s, 'stil') });
  maatjes.forEach((a, i) => {
    const doel = binnen.x - 26 - i * 22;
    a.setFlipX(doel < a.x); maatjeAnim(s, a, 'lopen');
    s.tweens.add({ targets: a, x: doel, duration: looptijd(a.x, doel), delay: 150 + i * 200,
      onComplete: () => { a.setFlipX(false); maatjeAnim(s, a, 'stil'); } });
  });
  const wachtMaatjes = maatjes.reduce((m, a, i) => Math.max(m, 150 + i * 200 + looptijd(a.x, binnen.x - 26 - i * 22)), 0);
  const t2 = Math.max(t1, wachtMaatjes) + 200;

  // 2. De deur zwaait open, licht valt naar binnen.
  s.time.delayedCall(t2, () => deurIn.open());

  // 3. Erdoorheen: de held stapt het licht in en verdwijnt, de anderen erachteraan.
  const t3 = t2 + 550;
  s.time.delayedCall(t3, () => {
    held.setDepth(binnen.beeld.depth - 0.1);
    heldAnim(s, 'lopen');
    s.tweens.add({ targets: held, alpha: 0, scale: held.scale * 0.92, y: held.y - 2, duration: 420 });
    maatjes.forEach((a, i) => {
      s.time.delayedCall(250 + i * 280, () => {
        maatjeAnim(s, a, 'lopen');
        s.tweens.add({ targets: a, x: binnen.x, duration: looptijd(a.x, binnen.x), onComplete: () => {
          a.setDepth(binnen.beeld.depth - 0.1);
          s.tweens.add({ targets: a, alpha: 0, duration: 300 });
        } });
      });
    });
  });
  const t4 = t3 + maatjes.reduce((m, a, i) => Math.max(m, 250 + i * 280 + looptijd(binnen.x - 26 - i * 22, binnen.x) + 300), 420) + 150;

  // 4. Naar zwart, en buiten weer open.
  s.time.delayedCall(t4, () => {
    cam.fadeOut(250, 0, 0, 0);
    cam.once('camerafadeoutcomplete', () => {
      deurIn.gat.destroy(); deurIn.bundel.destroy();
      binnen.beeld.setScale(1).clearTint().setOrigin(0.5, 1); binnen.beeld.x = binnen.x;
      const sch = held.scale / 0.92;
      held.setScale(sch);
      held.setPosition(buiten.x, buiten.y);
      held.body.reset(buiten.x, buiten.y);
      s.zetKamer(buiten.x);
      cam.centerOn(buiten.x + 60, buiten.y);
      s.checkpoint = { x: buiten.x, y: buiten.y };
      const deurUit = maakOpenbaar(s, buiten, zaalLicht);
      deurUit.gat.setAlpha(1);
      buiten.beeld.setOrigin(0, 1); buiten.beeld.x = buiten.x - buiten.beeld.displayWidth / 2; buiten.beeld.setScale(-0.28, 1).setTint(0xd8c8b8);
      deurUit.bundel.fillAlpha = 0.25;
      held.setDepth(buiten.beeld.depth - 0.1).setAlpha(0);
      maatjes.forEach((a) => { a.x = buiten.x; a.y = buiten.y; a.setAlpha(0).setDepth(buiten.beeld.depth - 0.1); });
      cam.fadeIn(300, 0, 0, 0);

      // 5. Naar buiten stappen, met z'n drieën.
      const stap = 46;
      held.setFlipX(false); held.kijkt = 1;
      heldAnim(s, 'lopen');
      s.time.delayedCall(250, () => {
        s.tweens.add({ targets: held, alpha: 1, duration: 200, onComplete: () => held.setDepth(10) });
        s.tweens.add({ targets: held, x: buiten.x + stap, duration: looptijd(0, stap), onComplete: () => heldAnim(s, 'stil') });
      });
      maatjes.forEach((a, i) => {
        s.time.delayedCall(550 + i * 300, () => {
          a.setFlipX(false); maatjeAnim(s, a, 'lopen');
          s.tweens.add({ targets: a, alpha: 1, duration: 200, onComplete: () => a.setDepth(8) });
          s.tweens.add({ targets: a, x: buiten.x + 20 - i * 6, duration: looptijd(0, 20), onComplete: () => maatjeAnim(s, a, 'stil') });
        });
      });
      const dichtNa = 550 + maatjes.length * 300 + 350;
      // 6. De deur valt dicht. De twee anderen rennen alvast vooruit naar het oefenplein.
      s.time.delayedCall(dichtNa, () => deurUit.dicht());
      s.time.delayedCall(dichtNa + 450, () => {
        maatjes.forEach((a, i) => {
          if (i === 0 && s.zegIets) s.zegIets(a, 'We gaan alvast!');
          s.time.delayedCall(200 + i * 200, () => {
            maatjeAnim(s, a, 'rennen'); a.setFlipX(false);
            s.tweens.add({ targets: a, x: a.x + 420, duration: 1500, ease: 'Sine.in' });
          });
        });
      });
      // 7. Klaar: balken weg, jij mag weer.
      s.time.delayedCall(dichtNa + 450 + (maatjes.length ? 2000 : 300), () => {
        balken.forEach((b, i) => hud.tweens.add({ targets: b, y: i ? 224 : 0, duration: 300, onComplete: () => b.destroy() }));
        maatjes.forEach((a) => { s.tweens.killTweensOf(a); a.inFilm = false; a.setAlpha(1); });
        // Zij staan nu klaar op het oefenplein (Maatjes.verhuis zet ze op level.maatjesPlek).
        if (s.maatjes && s.maatjes.verhuis && s.levelData.maatjesPlek) s.maatjes.verhuis();
        s.inGesprek = false; s.filmBezig = false; s.doorDeur = false;
        s.physics.resume();
        klaar();
      });
    });
  });
}
