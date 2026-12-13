// Waar moet ik nu heen? (Q 13-12: na Nieuw-West moet het overduidelijk zijn dat Oost de volgende is.)
//  - maakWijzer: blijvend op de plek die aan de beurt is: een gouden lichtbundel, ringen die uit de speld
//    golven, glinsters, een bordje VOLGENDE en een wit handje dat op de speld tikt.
//  - speelOntgrendeling: het filmpje als je net een wereld gehaald hebt: vinkje stempelt op de oude plek,
//    het metrootje rijdt de route naar de nieuwe plek, het slotje schudt en springt open, het stadsdeel
//    flitst in kleur en een groot bord zegt OOST IS OPEN! Tik of toets slaat het over.
import { geluid } from '../geluid/Geluid.js';

const ZWART = 0x1a1423;
const GOUD = 0xf2b33d;
const LICHTGOUD = 0xffe14a;

// Handje dat naar links wijst (wit, zwarte rand, gouden manchet), in twee standen: wijzen en tikken.
const HAND = [
  '........kkkkkk....',
  '.kkkkkkkwwwwwwkkkk',
  'kwwwwwwwwwwwwwkyyk',
  'kggggggwwwwwwwkyok',
  '.kkkkkkkwwwwwwkyok',
  '.......kwwwwwgkyok',
  '......kwwwwwwgkyok',
  '.......kwwwwgkkyok',
  '......kwwwwwgkkyok',
  '.......kwwgggkkkkk',
  '........kkkkk.....',
];
const KLEUREN = { k: ZWART, w: 0xffffff, g: 0xb8b4c8, y: GOUD, o: 0xb06a1e };

// Glinster: vier groottes, voor een twinkel-animatie.
const GLINSTER = [
  ['...', '.w.', '...'],
  ['.y.', 'yWy', '.y.'],
  ['..y..', '..y..', 'yyWyy', '..y..', '..y..'],
  ['...y...', '...y...', '..yWy..', 'yyWWWyy', '..yWy..', '...y...', '...y...'],
];

function tekenRaster(scene, sleutel, rijen, kleuren) {
  if (scene.textures.exists(sleutel)) return;
  const h = rijen.length; const b = rijen[0].length;
  const g = scene.add.graphics();
  rijen.forEach((rij, y) => [...rij].forEach((c, x) => {
    if (kleuren[c] === undefined) return;
    g.fillStyle(kleuren[c]).fillRect(x, y, 1, 1);
  }));
  g.generateTexture(sleutel, b, h); g.destroy();
}

export function maakVolgendeArt(scene) {
  tekenRaster(scene, 'kaart_hand', HAND, KLEUREN);
  GLINSTER.forEach((r, i) => tekenRaster(scene, `kaart_glinster${i}`, r, { w: 0xffffff, W: 0xffffff, y: LICHTGOUD }));
  // Losse stukjes van het slotje (beugel en blok), om weg te laten springen.
  tekenRaster(scene, 'kaart_slot_beugel', ['.kkk.', 'kgggk', 'kgkgk', 'kgkgk'], { k: ZWART, g: 0x9a96a3 });
  tekenRaster(scene, 'kaart_slot_blok', ['kkkkkkk', 'kgggggk', 'kggkggk', 'kgggggk', 'kkkkkkk'], { k: ZWART, g: 0x9a96a3 });
  if (!scene.anims.exists('kaart_glinster')) {
    scene.anims.create({
      key: 'kaart_glinster', repeat: -1, repeatDelay: 500,
      frames: [0, 1, 2, 3, 2, 1, 0].map((i) => ({ key: `kaart_glinster${i}` })), frameRate: 14,
    });
  }
}

// De blijvende wijzer op plek (x, y). Geeft een object terug met zetHand(aan) en weg().
export function maakWijzer(scene, x, y, diepte = 52) {
  const delen = [];
  // Lichtbundel omhoog uit de speld, zacht pulserend (smal en fel in het midden, breed en zacht erbuiten).
  const bundel = scene.add.container(x, y).setDepth(diepte - 1);
  [[11, 0.14], [7, 0.22], [3, 0.42]].forEach(([b, a]) => {
    bundel.add(scene.add.rectangle(-Math.floor(b / 2), -44, b, 44, LICHTGOUD, a).setOrigin(0));
  });
  scene.tweens.add({ targets: bundel, alpha: 0.45, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  delen.push(bundel);

  // Golvende ringen: steeds twee tegelijk, pixelscherp opnieuw getekend (geen dikke geschaalde lijnen).
  const ringen = scene.add.graphics().setDepth(diepte - 1);
  let tijd = 0;
  const teken = (t, dt) => {
    tijd += dt;
    ringen.clear();
    for (let i = 0; i < 2; i++) {
      const f = ((tijd / 1100) + i / 2) % 1;
      const r = 5 + f * 15;
      ringen.lineStyle(2, ZWART, (1 - f) * 0.5).strokeCircle(x, y, r + 1);
      ringen.lineStyle(1, f < 0.5 ? LICHTGOUD : GOUD, 1 - f).strokeCircle(x, y, r);
    }
  };
  scene.events.on('update', teken);
  delen.push(ringen);

  // Glinsters rond de bundel, elk op een eigen moment.
  [[-9, -30, 0], [8, -18, 350], [-6, -10, 700], [7, -38, 1050]].forEach(([dx, dy, wacht]) => {
    const gl = scene.add.sprite(x + dx, y + dy, 'kaart_glinster0').setDepth(diepte + 1);
    scene.time.delayedCall(wacht, () => gl.active && gl.play('kaart_glinster'));
    delen.push(gl);
  });

  // Bordje VOLGENDE boven de bundel, wiebelt een beetje.
  const bord = scene.add.container(x, y - 50).setDepth(diepte + 2);
  const tekst = scene.add.text(0, 0, 'VOLGENDE!', {
    fontFamily: 'VT323', fontSize: '10px', color: '#1a1423',
  }).setOrigin(0.5);
  const bw = Math.ceil(tekst.width) + 8;
  bord.add(scene.add.rectangle(0, 1, bw + 2, 13, ZWART).setOrigin(0.5));
  bord.add(scene.add.rectangle(0, 0, bw, 11, LICHTGOUD).setOrigin(0.5).setStrokeStyle(1, ZWART));
  bord.add(scene.add.triangle(0, 8, -3, 0, 3, 0, 0, 4, LICHTGOUD).setStrokeStyle(1, ZWART));
  bord.add(tekst);
  scene.tweens.add({ targets: bord, y: y - 53, duration: 420, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  scene.tweens.add({ targets: bord, angle: { from: -4, to: 4 }, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  delen.push(bord);

  // Handje rechts van de speld dat erop tikt: twee tikjes, even rust.
  const hand = scene.add.image(x + 6, y - 1, 'kaart_hand').setOrigin(0, 0.3).setDepth(diepte + 3);
  const tikplof = scene.add.graphics().setDepth(diepte + 2);
  const tik = () => {
    if (!hand.active) return;
    scene.tweens.chain({
      targets: hand,
      tweens: [
        { x: x + 2, duration: 110, ease: 'Quad.easeIn', onComplete: () => plof() },
        { x: x + 6, duration: 160, ease: 'Quad.easeOut' },
        { x: x + 2, duration: 110, ease: 'Quad.easeIn', onComplete: () => plof() },
        { x: x + 6, duration: 160, ease: 'Quad.easeOut' },
      ],
    });
  };
  const plof = () => {
    if (!tikplof.active) return;
    let f = 0;
    const stap = () => {
      if (!tikplof.active) return;
      tikplof.clear();
      if (f > 4) return;
      [[-1, -1], [-1, 1], [1, -1], [1, 1], [0, -1.4], [0, 1.4]].forEach(([a, b]) => {
        tikplof.fillStyle(0xffffff).fillRect(Math.round(x + a * (3 + f * 2)), Math.round(y + b * (3 + f * 2)), 1, 1);
      });
      f++; scene.time.delayedCall(40, stap);
    };
    stap();
  };
  const tikker = scene.time.addEvent({ delay: 1500, loop: true, callback: tik });
  tik();
  delen.push(hand, tikplof);

  return {
    zetHand(aan) { hand.setVisible(aan); },
    weg() {
      scene.events.off('update', teken);
      tikker.remove();
      delen.forEach((d) => { scene.tweens.killTweensOf(d); d.destroy(); });
    },
  };
}

// Het filmpje na het halen van een wereld. van/naar: knoppen op de kaart (met x, y, speld, slot, p).
// tekenRoute(punten) geeft de schermpunten van de route. klaar() wordt aan het eind precies één keer aangeroepen.
export function speelOntgrendeling(scene, { van, naar, routePunten, blok, kleurBlok, klaar }) {
  const delen = [];
  const timers = [];
  let afgelopen = false;
  const later = (ms, f) => { const t = scene.time.delayedCall(ms, f); timers.push(t); return t; };

  const einde = () => {
    if (afgelopen) return;
    afgelopen = true;
    timers.forEach((t) => t.remove());
    scene.input.off('pointerdown', overslaan);
    scene.input.keyboard.off('keydown', overslaan);
    delen.forEach((d) => { if (d.active) { scene.tweens.killTweensOf(d); d.destroy(); } });
    kleurBlok();
    if (van.vinkje) { scene.tweens.killTweensOf(van.vinkje); van.vinkje.setScale(1).setAngle(0); }
    klaar();
  };
  const overslaan = () => later(0, einde);
  // Eerst even kijken, dan pas overslaan mogelijk (anders mis je het met een toets die nog vastzit).
  later(500, () => {
    scene.input.on('pointerdown', overslaan);
    scene.input.keyboard.on('keydown', overslaan);
  });

  // 1. Vinkje stempelt op de plek die je net gehaald hebt.
  if (van.vinkje) {
    van.vinkje.setScale(0);
    later(450, () => {
      geluid.effect('munt', { toon: 1.1 });
      scene.tweens.add({ targets: van.vinkje, scale: { from: 3, to: 1 }, angle: { from: -30, to: 0 }, duration: 260, ease: 'Back.easeOut' });
      stof(van.x, van.y, 0xcde07a);
    });
  }

  // 2. Het metrootje rijdt de route; achter zich verschijnt het stippelpad.
  const pad = scene.add.graphics().setDepth(42);
  delen.push(pad);
  const pt = routePunten;
  const stappen = [];
  for (let s = 1; s < pt.length; s++) {
    const a = pt[s - 1]; const b = pt[s];
    const n = Math.max(1, Math.round(Phaser.Math.Distance.Between(a.x, a.y, b.x, b.y)));
    for (let k = 0; k < n; k++) stappen.push({ x: Math.round(a.x + (b.x - a.x) * k / n), y: Math.round(a.y + (b.y - a.y) * k / n) });
  }
  stappen.push(pt[pt.length - 1]);
  const metro = scene.add.image(van.x, van.y, 'kaart_mini_metro').setDepth(58).setVisible(false);
  delen.push(metro);
  const RIJDEN = 1300;
  later(900, () => {
    metro.setVisible(true);
    let tel = 0;
    const rit = { f: 0 };
    scene.tweens.add({
      targets: rit, f: 1, duration: RIJDEN, ease: 'Sine.easeInOut',
      onUpdate: () => {
        const tot = Math.floor(rit.f * (stappen.length - 1));
        for (; tel <= tot; tel++) {
          if (tel % 5) continue;
          const { x, y } = stappen[tel];
          pad.fillStyle(ZWART).fillRect(x - 1, y - 1, 3, 3);
          pad.fillStyle(0xffffff).fillRect(x, y, 1, 1);
          if (tel % 25 === 0) geluid.effect('munt', { toon: 2 + (tel / stappen.length), volume: 0.15 });
        }
        const p = stappen[tot];
        const v = stappen[Math.min(stappen.length - 1, tot + 3)];
        metro.setPosition(p.x, p.y - 2).setFlipX(v.x < p.x);
      },
    });
  });

  // 3. Slotje schudt, springt open; het stadsdeel flitst in kleur.
  const AANKOMST = 900 + RIJDEN;
  later(AANKOMST, () => {
    metro.setVisible(false);
    if (naar.slot) scene.tweens.add({ targets: naar.slot, x: { from: -1, to: 1 }, duration: 45, yoyo: true, repeat: 4 });
    geluid.effect('geraakt', { volume: 0.25, toon: 1.6 });
  });
  later(AANKOMST + 450, () => {
    geluid.effect('zwaard', { toon: 0.8 });
    geluid.effect('dubbelsprong', { toon: 1.2 });
    if (naar.slot) {
      naar.slot.setVisible(false);
      const beugel = scene.add.image(naar.x, naar.y - 3, 'kaart_slot_beugel').setDepth(59);
      const blokje = scene.add.image(naar.x, naar.y + 1, 'kaart_slot_blok').setDepth(59);
      delen.push(beugel, blokje);
      scene.tweens.add({ targets: beugel, x: naar.x + 14, y: naar.y - 24, angle: 260, duration: 520, ease: 'Quad.easeOut' });
      scene.tweens.add({ targets: beugel, alpha: 0, delay: 380, duration: 200 });
      scene.tweens.add({ targets: blokje, x: naar.x - 12, duration: 620 });
      scene.tweens.add({ targets: blokje, y: { from: naar.y + 1, to: naar.y + 26 }, angle: -200, duration: 620, ease: 'Back.easeIn' });
      scene.tweens.add({ targets: blokje, alpha: 0, delay: 450, duration: 170 });
    }
    // Witte flits over het stadsdeel, dan in kleur.
    blok.setTintFill(0xffffff);
    later(90, () => { kleurBlok(); blok.setTintFill(0xffffff); });
    later(170, () => kleurBlok());
    schokgolf(naar.x, naar.y);
    stof(naar.x, naar.y, LICHTGOUD);
    scene.cameras.main.shake(180, 0.006);
  });

  // 4. Groot bord: OOST IS OPEN!
  later(AANKOMST + 700, () => {
    const midX = 150; const midY = 112;
    const bord = scene.add.container(midX, midY).setDepth(90).setScale(2.4).setAlpha(0);
    const kop = scene.add.text(0, -5, `${naar.p.naam.toUpperCase()} IS OPEN!`, {
      fontFamily: 'VT323', fontSize: '20px', color: '#ffe14a', stroke: '#1a1423', strokeThickness: 4,
    }).setOrigin(0.5);
    const onder = scene.add.text(0, 11, `Op naar ${naar.p.plek}!`, {
      fontFamily: 'VT323', fontSize: '10px', color: '#ffffff', stroke: '#1a1423', strokeThickness: 3,
    }).setOrigin(0.5);
    const b = Math.max(kop.width, onder.width) + 22;
    bord.add(scene.add.rectangle(2, 3, b, 38, 0x000000, 0.35));
    bord.add(scene.add.rectangle(0, 0, b, 38, ZWART).setStrokeStyle(2, GOUD));
    bord.add(scene.add.rectangle(0, 0, b - 6, 32, 0x2e2639).setStrokeStyle(1, 0x6e6a7c));
    bord.add([kop, onder]);
    // Sterretjes op de hoeken.
    [[-b / 2, -19], [b / 2, -19], [-b / 2, 19], [b / 2, 19]].forEach(([sx, sy], i) => {
      const gl = scene.add.sprite(sx, sy, 'kaart_glinster0');
      scene.time.delayedCall(i * 120, () => gl.active && gl.play('kaart_glinster'));
      bord.add(gl);
    });
    delen.push(bord);
    geluid.effect('munt', { toon: 1.5 });
    later(120, () => geluid.effect('munt', { toon: 2 }));
    scene.tweens.add({ targets: bord, scale: 1, alpha: 1, duration: 260, ease: 'Back.easeOut' });
    later(1900, () => scene.tweens.add({
      targets: bord, y: midY - 30, alpha: 0, duration: 300, ease: 'Quad.easeIn', onComplete: einde,
    }));
  });

  function schokgolf(x, y) {
    const g = scene.add.graphics().setDepth(57);
    delen.push(g);
    const r = { r: 3 };
    scene.tweens.add({
      targets: r, r: 34, duration: 480, ease: 'Quad.easeOut',
      onUpdate: (tw) => {
        g.clear();
        const a = 1 - tw.progress;
        g.lineStyle(3, 0xffffff, a).strokeCircle(x, y, r.r);
        g.lineStyle(1, GOUD, a).strokeCircle(x, y, r.r + 3);
      },
      onComplete: () => g.destroy(),
    });
  }

  function stof(x, y, kleur) {
    for (let i = 0; i < 10; i++) {
      const hoek = (i / 10) * Math.PI * 2;
      const s = scene.add.rectangle(x, y, 2, 2, i % 2 ? kleur : 0xffffff).setDepth(58);
      delen.push(s);
      scene.tweens.add({
        targets: s, x: x + Math.cos(hoek) * 16, y: y + Math.sin(hoek) * 16 - 4, alpha: 0,
        duration: 420, ease: 'Quad.easeOut', onComplete: () => s.destroy(),
      });
    }
  }

  return { overslaan: einde };
}
