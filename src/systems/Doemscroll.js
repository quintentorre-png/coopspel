// Ruigoord (Q 3-12): doemscrollen op weg naar het dorp.
//   1. Bij telefoonX gaat je telefoon af: ding-wolkjes en een uitroepteken boven je hoofd. Een voorbijganger zegt dat je
//      echt moet kijken, het is heel belangrijk.
//   2. Je telefoon: een fotoapp (verzonnen, "Kiekje") vol nare posts met pixelart-foto's. Je swipet naar rechts
//      (pijl rechts, spatie, of vegen/tikken), maar elke post blijft minstens kijkTijd seconde staan.
//   3. De voorbijganger zegt iets over doemscrollers, en er komen er een paar (aantal) op je af. Zonder zwaard kun je ze
//      alleen ontwijken.
//   4. Zie je de ceremoniemeester, dan begint vanzelf een filmpje: hij schiet de doemscrollers kapot met een vuurbal
//      uit zijn staf, zegt dat er in Ruigoord geen ruimte is voor doemscrollen, en daarna het gewone missiegesprek.
import { TEGEL } from '../config.js';
import { geluid } from '../geluid/Geluid.js';
import { schaalVan, speel } from './Art.js';

const T = TEGEL;

// De posts in de app. beeld = het grote woord in de "foto"; kleur = de grijstint van de foto.
const POSTS = [
  { wie: '@perfect.ochtend', beeld: '04:30', kleur: 0x8a8a8a, tekst: 'Om half vijf op, ijsbad, twaalf serums. Jij bent te laat. #nofilter', likes: '48.211' },
  { wie: 'NIEUWS NU', beeld: 'ALLES SLECHT', kleur: 0x5a5a5a, tekst: 'Alles gaat slechter. Ook dingen waar je nooit van gehoord had.', likes: '9.004' },
  { wie: '@zon.zee.ik', beeld: 'IK > JIJ', kleur: 0xb0b0b0, tekst: 'Mijn vakantie. Jouw dinsdag. Gewoon even ter vergelijking.', likes: '132.870' },
  { wie: '@echte.expert', beeld: 'GEEN HOOP', kleur: 0x4a4a4a, tekst: 'Experts zijn het eens: er is geen hoop. Bron: ik, gisteravond om drie uur.', likes: '77.777' },
  { wie: '@vandaag.mooier', beeld: 'VOOR | NA', kleur: 0x9a9a9a, tekst: 'Zo zie je er uit. Zo zou je er uit moeten zien. Kies maar.', likes: '310.442' },
  { wie: '@status.quo', beeld: 'NORMAAL', kleur: 0x3a3a3a, tekst: 'Coöperatie? Haha. Ieder voor zich. Dat is gewoon normaal.', likes: '1.000.000' },
  { wie: 'Kiekje', beeld: '3 UUR', kleur: 0x808080, tekst: 'Je bent al drie uur aan het scrollen. Nog vijf minuutjes?', likes: '' },
];

export const doemscroll = ({ telefoonX = 14, aantal = 2, kijkTijd = 1.3 } = {}) => (scene) => {
  const s = scene;
  let fase = 'begin';
  let voorbij = null;   // de voorbijganger
  let uitroep = null;

  const stilzetten = () => { s.inGesprek = true; s.filmBezig = true; s.physics.pause(); if (s.held) s.held.setVelocity(0, 0); };
  const losLaten = () => { s.inGesprek = false; s.filmBezig = false; s.gesprekPauze = 600; s.physics.resume(); };
  const vloer = () => s.held.body.bottom;

  // 1. Ding ding ding.
  const meldingen = () => {
    fase = 'ding';
    stilzetten();
    const h = s.held;
    const woorden = ['ding!', 'bing!', 'ping!', '+12', 'ding!'];
    woorden.forEach((w, i) => s.time.delayedCall(i * 260, () => {
      geluid.effect('munt', { toon: 1.7 + (i % 3) * 0.15, volume: 0.3 });
      const x = h.x + (i % 2 ? 18 : -18) + (Math.random() - 0.5) * 10; const y = h.y - 40 - (i % 3) * 8;
      const t = s.add.text(0, 0, w, { fontFamily: 'monospace', fontSize: '8px', color: '#111111', fontStyle: 'bold' }).setOrigin(0.5);
      const r = s.add.rectangle(0, 0, t.width + 8, t.height + 4, 0xffffff).setStrokeStyle(1, 0x111111);
      const c = s.add.container(x, y, [r, t]).setDepth(30).setScale(0.3);
      s.tweens.add({ targets: c, scale: 1, duration: 140, ease: 'Back.out' });
      s.tweens.add({ targets: c, y: y - 22, alpha: 0, delay: 650, duration: 600, onComplete: () => c.destroy() });
    }));
    s.time.delayedCall(woorden.length * 260 + 150, () => {
      uitroep = s.add.text(h.x, h.y - 40, '!', {
        fontFamily: 'monospace', fontSize: '16px', fontStyle: 'bold', color: '#d64045', stroke: '#1a1423', strokeThickness: 3,
      }).setOrigin(0.5, 1).setDepth(30);
      s.tweens.add({ targets: uitroep, y: h.y - 44, yoyo: true, repeat: -1, duration: 300 });
      // De voorbijganger komt aanlopen, met zijn eigen telefoon.
      const sleutel = s.textures.exists('wp_stagiair') ? 'wp_stagiair' : 'persoon';
      voorbij = s.add.sprite(h.x + 230, vloer(), sleutel).setOrigin(0.5, 1).setDepth(4).setFlipX(true)
        .setScale(schaalVan(s, sleutel));
      speel(voorbij, sleutel, 'lopen');
      s.tweens.add({ targets: voorbij, x: h.x + 46, duration: 1300, onComplete: () => {
        speel(voorbij, sleutel, 'stil');
        losLaten();
        s.startGesprek([
          { spreker: 'Voorbijganger', portret: 'portret_wp_stagiair', tekst: 'Wauw, heb je het al gezien? Je moet echt kijken. Het is heel belangrijk!' },
          { spreker: 'Voorbijganger', portret: 'portret_wp_stagiair', tekst: 'Iedereen heeft het erover. Als je het mist, hoor je er niet meer bij.' },
        ], false, () => telefoon());
      } });
    });
  };

  // 2. De app (Q 3-12: als een echte fotoapp): één post per scherm, met een pixelart-foto, en je swipet naar rechts
  //    naar de volgende. Elke post blijft minstens kijkTijd seconde staan: sneller kun je er niet doorheen.
  const telefoon = () => {
    fase = 'telefoon';
    stilzetten();
    const hudZien = (aan) => { try { if (s.hud && s.hud.scene) s.hud.scene.setVisible(aan); } catch (e) { /* geen hud */ } };
    hudZien(false);
    const X0 = 140; const B = 120; const Y0 = 4; const H = 216;
    const sx = X0 + 6; const sb = B - 12; const sy = Y0 + 20; const sh = H - 36;   // het scherm
    const alles = [];
    const voeg = (o, diepte = 201) => { o.setScrollFactor(0).setDepth(diepte); alles.push(o); return o; };
    voeg(s.add.rectangle(0, 0, 400, 224, 0x000000, 0.55).setOrigin(0), 200);
    voeg(s.add.rectangle(X0, Y0, B, H, 0x161616).setOrigin(0).setStrokeStyle(2, 0xd8d8d8), 200);
    voeg(s.add.rectangle(sx, sy, sb, sh, 0xf4f4f4).setOrigin(0), 200);
    // Alleen binnen het scherm zichtbaar (masker).
    const vorm = s.make.graphics({ x: 0, y: 0, add: false }).setScrollFactor(0);
    vorm.fillStyle(0xffffff).fillRect(sx, sy, sb, sh);
    const masker = vorm.createGeometryMask();
    // Eén kaart per post: naam, foto, likes, tekst.
    const maakKaart = (p, i) => {
      const c = s.add.container(0, 0).setScrollFactor(0).setDepth(201);
      c.add(s.add.circle(sx + 9, sy + 9, 5, 0x9a9a9a).setStrokeStyle(1, 0x222222));
      c.add(s.add.text(sx + 18, sy + 5, p.wie, { fontFamily: 'monospace', fontSize: '7px', color: '#111111', fontStyle: 'bold' }));
      const sleutel = `kiekje_${i}`;
      const F = 84;   // de foto (vierkant), met daaronder ruimte voor de hele tekst
      if (s.textures.exists(sleutel)) c.add(s.add.image(sx + sb / 2, sy + 19, sleutel).setOrigin(0.5, 0).setDisplaySize(F, F));
      else {
        c.add(s.add.rectangle(sx + sb / 2, sy + 19, F, F, p.kleur).setOrigin(0.5, 0));
        c.add(s.add.text(sx + sb / 2, sy + 19 + F / 2, p.beeld, { fontFamily: 'monospace', fontSize: '12px', color: '#ffffff', fontStyle: 'bold', stroke: '#111111', strokeThickness: 3 }).setOrigin(0.5));
      }
      const fy = sy + 19 + F + 3;
      if (p.likes) c.add(s.add.text(sx + 3, fy, `<3 ${p.likes}`, { fontFamily: 'monospace', fontSize: '7px', color: '#111111', fontStyle: 'bold' }));
      c.add(s.add.text(sx + 3, fy + (p.likes ? 10 : 0), p.tekst, { fontFamily: 'monospace', fontSize: '7px', color: '#222222', wordWrap: { width: sb - 6 }, lineSpacing: -2 }));
      c.setMask(masker);
      alles.push(c);
      return c;
    };
    const kaarten = POSTS.map(maakKaart);
    const eind = s.add.container(0, 0).setScrollFactor(0).setDepth(201);
    eind.add(s.add.text(sx + sb / 2, sy + sh / 2, 'Je bent helemaal bij!\n\n...\n\nOf toch niet?\nEr is altijd meer.', { fontFamily: 'monospace', fontSize: '7px', color: '#555555', align: 'center' }).setOrigin(0.5));
    eind.setMask(masker); alles.push(eind); kaarten.push(eind);
    kaarten.forEach((k, i) => k.setX(i === 0 ? 0 : sb + 10));
    // De rand, de kop en de bolletjes onderaan.
    voeg(s.add.text(sx + 3, Y0 + 7, 'Kiekje', { fontFamily: 'monospace', fontSize: '8px', color: '#f4f4f4', fontStyle: 'bold' }), 203);
    const meld = voeg(s.add.text(sx + sb - 3, Y0 + 7, '99+', { fontFamily: 'monospace', fontSize: '7px', color: '#f4f4f4' }).setOrigin(1, 0), 203);
    const bollen = kaarten.map((k, i) => voeg(s.add.circle(X0 + B / 2 + (i - (kaarten.length - 1) / 2) * 6, sy + sh + 7, 1.5, 0x777777), 203));
    const pijl = voeg(s.add.text(sx + sb - 4, sy + 19 + 42, '>', { fontFamily: 'monospace', fontSize: '12px', color: '#ffffff', fontStyle: 'bold', stroke: '#111111', strokeThickness: 3 }).setOrigin(1, 0.5), 203);
    s.tweens.add({ targets: pijl, x: sx + sb - 1, yoyo: true, repeat: -1, duration: 300 });

    let nu = 0; let wacht = kijkTijd; let schuift = false; let klaarT = -1; let veegX = null;
    const kleurBollen = () => bollen.forEach((b, i) => b.setFillStyle(i === nu ? 0xf4f4f4 : 0x777777));
    kleurBollen();
    const volgende = () => {
      if (schuift || wacht > 0 || nu >= kaarten.length - 1) return;
      schuift = true;
      const oud = kaarten[nu]; const nieuw = kaarten[nu + 1];
      geluid.effect('munt', { toon: 2, volume: 0.15 });
      meld.setText(`${99 + Math.floor(Math.random() * 900)}+`);
      s.tweens.add({ targets: oud, x: -(sb + 10), duration: 260, ease: 'Quad.out' });
      s.tweens.add({ targets: nieuw, x: 0, duration: 260, ease: 'Quad.out', onComplete: () => {
        schuift = false; nu++; wacht = kijkTijd; kleurBollen();
        if (nu === kaarten.length - 1) { pijl.setVisible(false); klaarT = 2.2; }
      } });
    };
    const omlaag = (p) => { veegX = p.x; };
    const los = (p) => { if (veegX != null && veegX - p.x > 12) volgende(); else if (veegX != null && Math.abs(veegX - p.x) <= 12 && p.x > X0 && p.x < X0 + B) volgende(); veegX = null; };
    s.input.on('pointerdown', omlaag); s.input.on('pointerup', los);
    const b = s.besturing;
    const stap = (tijd, deltaMs) => {
      const dt = Math.min(deltaMs / 1000, 1 / 20);
      if (wacht > 0) wacht -= dt;
      pijl.setAlpha(wacht > 0 ? 0.35 : 1);
      if (b.vast('rechts') || b.vast('spring') || b.vast('sla')) volgende();
      if (klaarT > 0) {
        klaarT -= dt;
        if (klaarT <= 0) {
          s.events.off('postupdate', stap);
          s.input.off('pointerdown', omlaag); s.input.off('pointerup', los);
          alles.forEach((o) => o.destroy());
          vorm.destroy();
          hudZien(true);
          if (uitroep) { uitroep.destroy(); uitroep = null; }
          losLaten();
          naTelefoon();
        }
      }
    };
    s.events.on('postupdate', stap);
  };

  // 3. De doemscrollers komen.
  const komen = () => {
    fase = 'jagen';
    const h = s.held; const vy = s.lvl ? vloer() : h.y;
    for (let i = 0; i < aantal; i++) {
      s.time.delayedCall(300 + i * 700, () => {
        // Eén van achter en één van voren. Is er achter je geen ruimte (net begonnen), dan komen ze allebei van voren.
        const links = h.x - 210;
        const x = (i % 2 || links < 40) ? h.x + 230 + i * 60 : links;
        s.vijanden && s.vijanden.zetNeer('Doemscroller', x, vy);
      });
    }
  };
  const naTelefoon = () => {
    s.startGesprek([
      { spreker: 'Voorbijganger', portret: 'portret_wp_stagiair', tekst: 'Oei. Zo lang scrollen, dat ruiken de doemscrollers van ver. Daar komen ze al!' },
    ], false, () => {
      komen();
      if (voorbij) {
        const v = voorbij; speel(v, v.texture.key, 'lopen'); v.setFlipX(true);
        s.tweens.add({ targets: v, x: v.x - 300, duration: 4000, onComplete: () => v.destroy() });
      }
    });
  };

  // 4. De ceremoniemeester.
  const meesterFilm = (m) => {
    fase = 'klaar';
    stilzetten();
    const h = s.held;
    m.setFlipX(h.x < m.x);   // naar je toe kijken (het plaatje kijkt naar rechts)
    const tipX = () => m.x + (m.flipX ? -12 : 12); const tipY = m.y - 40;
    const doelen = s.vijanden.lijst.filter((v) => v.active && !v.ko && v.soort.naam === 'Doemscroller');
    if (!s.textures.exists('vuurbal')) {
      const g = s.make.graphics({ x: 0, y: 0, add: false });
      g.fillStyle(0xff7a1a, 0.5).fillCircle(7, 7, 7);
      g.fillStyle(0xffb21a).fillCircle(7, 7, 5);
      g.fillStyle(0xfff2b0).fillCircle(7, 7, 2.5);
      g.generateTexture('vuurbal', 14, 14); g.destroy();
    }
    // Q 3-12: eerst rennen de doemscrollers je achterna het beeld in, pas dan schiet hij. Jij blijft staan waar je staat.
    const zicht = s.cameras.main.worldView;
    let inloop = 0;
    doelen.forEach((v, i) => {
      const naar = Phaser.Math.Clamp(v.x, zicht.x + 40 + i * 26, zicht.right - 40 - i * 26);
      const ms = Math.abs(naar - v.x) / 0.16;
      if (ms < 60) return;
      inloop = Math.max(inloop, ms);
      v.setFlipX(naar < v.x);
      const loop = v.artSleutel && `${v.artSleutel}_lopen`;
      if (loop && s.anims.exists(loop)) v.play(loop, true); else if (v.anims) v.anims.resume();
      s.tweens.add({ targets: v, x: naar, duration: ms, onComplete: () => {
        const stil = v.artSleutel && `${v.artSleutel}_stil`;
        if (v.active && stil && s.anims.exists(stil)) v.play(stil, true);
        if (v.active) v.setFlipX(h.x < v.x);
      } });
    });
    doelen.forEach((v, i) => s.time.delayedCall(inloop + 450 + i * 650, () => {
      const bal = s.add.image(tipX(), tipY, 'vuurbal').setDepth(30);
      const afstand = Phaser.Math.Distance.Between(bal.x, bal.y, v.x, v.y - 18);
      geluid.effect('zwaard', { toon: 0.6, volume: 0.5 });
      s.tweens.add({ targets: bal, x: v.x, y: v.y - 18, duration: Phaser.Math.Clamp(afstand / 0.45, 250, 700), ease: 'Quad.in',
        onUpdate: () => bal.setAngle(bal.angle + 25),
        onComplete: () => {
          bal.destroy();
          for (let k = 0; k < 8; k++) {
            const vonk = s.add.circle(v.x, v.y - 18, 2 + Math.random() * 2, k % 2 ? 0xffb21a : 0xff7a1a).setDepth(30);
            s.tweens.add({ targets: vonk, x: v.x + (Math.random() - 0.5) * 50, y: v.y - 18 + (Math.random() - 0.7) * 40, alpha: 0, duration: 450, onComplete: () => vonk.destroy() });
          }
          s.cameras.main.shake(120, 0.004);
          if (v.active && !v.ko) { v.levens = 0; v.sterf(); }
        } });
    }));
    s.time.delayedCall(inloop + 450 + doelen.length * 650 + (doelen.length ? 900 : 200), () => {
      m.alGesproken = true;
      losLaten();
      const eerst = doelen.length ? [
        { spreker: 'Ceremoniemeester', tekst: 'Zo. Weg ermee.' },
        { spreker: 'Ceremoniemeester', tekst: 'Doemscrollen doen we hier niet. Daar is in Ruigoord geen ruimte voor.' },
      ] : [];
      s.startGesprek([...eerst, ...(s.levelData.missie || [])], true);
    });
  };

  return {
    bijwerken() {
      const h = s.held; if (!h || !s.lvl) return;
      if (fase === 'begin') {
        // Terug na een checkpoint voorbij de telefoon: meteen de doemscrollers, zonder telefoon.
        fase = h.x > (telefoonX + 6) * T ? 'na' : 'wacht';
        if (fase === 'na') komen();
      }
      if (fase === 'wacht' && h.x > telefoonX * T && h.body.blocked.down) { meldingen(); return; }
      if (uitroep) uitroep.x = h.x;
      if (fase === 'jagen' || fase === 'wacht') {
        const m = s.lvl.personen.find((p) => p.eindigtLevel);
        const zicht = s.cameras.main.worldView;
        if (m && !m.alGesproken && zicht.contains(m.x + 30, m.y - 20) && m.x - h.x < 190) meesterFilm(m);
      }
    },
  };
};
