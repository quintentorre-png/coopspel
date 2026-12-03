// De metro van de eindwereld (Q 30-11): Noord/Zuidlijn van Rokin naar Amsterdam Zuid.
//   metroVertrek  (deel 1) de metro staat klaar op het perron van Rokin. Stap in: de deuren gaan dicht en hij vertrekt.
//   metroRit      (deel 2) je bent ín de rijdende metro, van buiten gezien: door de ramen zie je je held maar half.
//                 De tunnel raast voorbij; hoe verder je naar voren komt, hoe dichter bij Zuid. Voorin gaan de deuren open.
//   metroAankomst (deel 3) je stapt uit op Zuid; de deuren gaan dicht en de metro rijdt verder, met de wolven erin.
import { TEGEL, HOOGTE, BREEDTE } from '../config.js';
import { geluid } from '../geluid/Geluid.js';
import { gaNaar } from './Wissel.js';
import { heeftHoop } from './Hoop.js';

const T = TEGEL;
const KLEUR = { romp: 0xc8c4c8, rand: 0x4a4458, raam: 0x1c2c4c, deur: 0xd64045, binnen: 0xefeae0, vloer: 0x6e6a7c };

// Een metrostel tekenen (Q 2-12: op heldenmaat, PixelLab, zie project-map art/centraal/stijlgids/metromaak.py).
// x0..x1 in pixels, vloer = y van de vloer van de metro (gelijk met het perron). Wagens van 427 breed achter elkaar.
// open: de deuren staan open (deurgat met de binnenkant erachter, vleugels opzij geschoven).
// Geeft { delen (alles om mee te schuiven), deuren: [{ x, L, R }] } terug; x = linkerkant van het deurgat.
const WAGEN = { breed: 427, deuren: [58, 193, 332], gat: 37, boven: 20, vloerRij: 79 };
function tekenStel(scene, x0, x1, vloer, diepte, open = false) {
  const delen = []; const deuren = [];
  if (!scene.textures.exists('metro_wagen')) {
    delen.push(scene.add.rectangle(x0, vloer + 6, x1 - x0, 58, KLEUR.romp).setOrigin(0, 1).setStrokeStyle(2, KLEUR.rand).setDepth(diepte));
    return { delen, deuren };
  }
  const top = vloer - WAGEN.vloerRij;
  for (let x = x0; x < x1; x += WAGEN.breed + 3) {
    delen.push(scene.add.image(x, top, open ? 'metro_wagen_open' : 'metro_wagen').setOrigin(0).setDepth(diepte));
    // De koppeling tussen twee wagens: een rubberen balg.
    delen.push(scene.add.rectangle(x + WAGEN.breed - 1, top + 18, 5, 62, 0x2e2639).setOrigin(0).setDepth(diepte - 0.05));
    if (!open) continue;
    WAGEN.deuren.forEach((d) => {
      const dx = x + d;
      delen.push(scene.add.image(dx, top + WAGEN.boven, 'metro_deurgat').setOrigin(0).setDepth(diepte - 0.2));
      const L = scene.add.image(dx - 17, top + WAGEN.boven - 1, 'metro_deur_l').setOrigin(0).setDepth(diepte + 0.1);
      const R = scene.add.image(dx + 18 + 17, top + WAGEN.boven - 1, 'metro_deur_r').setOrigin(0).setDepth(diepte + 0.1);
      delen.push(L, R); deuren.push({ x: dx, L, R });
    });
  }
  return { delen, deuren };
}

// ---------------------------------------------------------------- deel 1: instappen op Rokin
// Q 2-12: de deuren staan al open. Loop je een deur in, dan volgt een korte cutscene: je stapt naar binnen, de deuren
// schuiven dicht en de metro rijdt weg (geen doorzichtige held meer die door de metro heen clipt).
export const metroVertrek = (o = {}) => (scene) => {
  const vloer = (o.vloer ?? 46) * T;
  const van = (o.vanX ?? 0) * T;
  const tot = (o.totX ?? 0) * T;
  const stel = tekenStel(scene, van - 2 * T, tot + 8 * T, vloer, -2.4, true);
  let weg = false;
  return {
    bijwerken() {
      const held = scene.held;
      if (weg || !held.opGrond || Math.abs(held.body.bottom - vloer) > 4) return;
      const deur = stel.deuren.find((d) => Math.abs(held.x - (d.x + WAGEN.gat / 2)) < 12);
      if (!deur) return;
      weg = true;
      scene.doorDeur = true;
      scene.physics.pause();
      held.setVelocity(0, 0);
      geluid.effect('munt', { toon: 0.6 });
      scene.zegIets && scene.zegIets(held, 'Net op tijd!');
      // 1. naar binnen stappen: de held staat nu ín de deuropening, achter de romp.
      held.setDepth(-2.5);
      scene.tweens.add({ targets: held, x: deur.x + WAGEN.gat / 2, duration: 220 });
      // 2. de deuren schuiven dicht (alle deuren tegelijk, zoals bij de echte metro).
      scene.time.delayedCall(550, () => {
        geluid.effect('dash', { toon: 0.4 });
        stel.deuren.forEach((d) => {
          scene.tweens.add({ targets: d.L, x: d.x, duration: 380, ease: 'Sine.inOut' });
          scene.tweens.add({ targets: d.R, x: d.x + 18, duration: 380, ease: 'Sine.inOut' });
        });
      });
      // 3. de metro rijdt weg.
      scene.time.delayedCall(1150, () => {
        scene.cameras.main.stopFollow();
        scene.tweens.add({ targets: [...stel.delen, held], x: `+=${BREEDTE * 1.5}`, duration: 1800, ease: 'Quad.easeIn' });
        scene.time.delayedCall(1300, () => {
          scene.cameras.main.fadeOut(500, 0, 0, 0);
          scene.cameras.main.once('camerafadeoutcomplete', () => {
            // Q 1-12: altijd eerst het gevecht in de rijdende metro (deel 2). Pas daarna is Centrum af (zie metroRit).
            scene.metUitslag(() => { gaNaar(scene.game, scene.linkNaar(scene.levelData.volgende)); });
          });
        });
      });
    },
  };
};

// ---------------------------------------------------------------- deel 2: de rit
// o.vloer: rij van de metrovloer. o.voorX: hier is de voorste deur (tegels). o.stations: namen onderweg.
export const metroRit = (o = {}) => (scene, level) => {
  const vloer = (o.vloer ?? 11) * T;
  const plafond = (o.plafond ?? 4) * T;
  const breed = scene.lvl.breedte;
  const voorX = (o.voorX ?? level.kaart[0].length - 6) * T;
  const stations = o.stations || ['Vijzelgracht', 'De Pijp', 'Europaplein'];
  const cam = scene.cameras.main;

  // De tunnel: donker, met lampen die voorbijflitsen (staat los van de wereld, rijdt zelf).
  const tunnelSleutel = scene.textures.exists('metro_tunnel') ? 'metro_tunnel' : null;
  let tunnel;
  if (tunnelSleutel) tunnel = scene.add.tileSprite(0, 0, BREEDTE, HOOGTE, tunnelSleutel).setOrigin(0).setScrollFactor(0).setDepth(-95);
  else {
    const g = scene.make.graphics({ add: false });
    g.fillStyle(0x1a1423).fillRect(0, 0, 128, HOOGTE);
    g.fillStyle(0x2e2639).fillRect(0, 150, 128, 74);
    g.fillStyle(0x4a4458).fillRect(0, 196, 128, 4);
    g.fillStyle(0xf2b33d).fillRect(8, 40, 10, 3);
    g.fillStyle(0x6e6a7c).fillRect(0, 60, 128, 2).fillRect(0, 170, 128, 2);
    g.generateTexture('metro_tunnel_grijs', 128, HOOGTE);
    tunnel = scene.add.tileSprite(0, 0, BREEDTE, HOOGTE, 'metro_tunnel_grijs').setOrigin(0).setScrollFactor(0).setDepth(-95);
  }
  // Boven het dak van de metro zie je de tunnel, niet de tegels van het dak (die houden je wel tegen).
  scene.lvl.laag.forEachTile((t) => { if (t.y * T < plafond - 10) t.setAlpha(0); });
  // Kop en staart (Q 1-12: geen kale bakstenen rand): de tegels zijn onzichtbaar, je ziet de kopwand van de wagen.
  const wb = scene.lvl.laag.layer.width;
  scene.lvl.laag.forEachTile((t) => { if (t.x === 0 || t.x === wb - 1) t.setAlpha(0); });
  [[0, false], [(wb - 1) * T, true]].forEach(([x, spiegel]) => {
    if (scene.textures.exists('metro_kop')) scene.add.image(x, plafond - 10, 'metro_kop').setOrigin(0).setDepth(25.5).setFlipX(spiegel);
    else {
      scene.add.rectangle(x, plafond - 10, T, vloer - plafond + 10, KLEUR.romp).setOrigin(0).setDepth(24).setStrokeStyle(2, KLEUR.rand);
      scene.add.rectangle(x + 3, plafond + 14, T - 6, 40, KLEUR.raam).setOrigin(0).setDepth(24);
    }
  });
  // Daglicht aan het eind: Zuid ligt boven de grond.
  const dag = scene.add.rectangle(0, 0, BREEDTE, HOOGTE, 0xbfe0f0, 1).setOrigin(0).setScrollFactor(0).setDepth(-94).setAlpha(0);

  // De binnenkant van de metro (achter de held).
  if (!scene.textures.exists('metro_binnen')) {
    scene.add.rectangle(0, plafond, breed, vloer - plafond, KLEUR.binnen).setOrigin(0).setDepth(-60);
    for (let x = 24; x < breed; x += 96) scene.add.rectangle(x, plafond + 18, 56, 30, 0x2e2639).setOrigin(0).setDepth(-59);
  } else scene.add.tileSprite(0, vloer, breed, scene.textures.get('metro_binnen').getSourceImage().height, 'metro_binnen').setOrigin(0, 1).setDepth(-60);

  // De buitenkant (vóór de held): dak, onderkant met wielen, en de stijlen tussen de ramen.
  // Zo zie je de held door de ramen, maar niet helemaal (Q).
  // Q 2-12: getekende buitenkant (project-map art/centraal/stijlgids/buitenmaak.py): dak met airco, ramen met rubberen
  // lijst (glas doorzichtig), romp met rode bies en GVB-logo, schort, onderstel met draaistellen.
  if (scene.textures.exists('metro_buiten')) {
    const bh = scene.textures.get('metro_buiten').getSourceImage().height;
    scene.add.tileSprite(0, plafond - 10, breed, bh, 'metro_buiten').setOrigin(0).setDepth(25);
  } else {
    scene.add.rectangle(0, plafond - 10, breed, 22, KLEUR.romp).setOrigin(0).setDepth(25).setStrokeStyle(1, KLEUR.rand);
    scene.add.rectangle(0, vloer - 22, breed, 22 + T, KLEUR.romp).setOrigin(0).setDepth(25).setStrokeStyle(1, KLEUR.rand);
    scene.add.rectangle(0, vloer - 14, breed, 4, KLEUR.deur).setOrigin(0).setDepth(25);
    for (let x = 0; x < breed; x += 112) scene.add.rectangle(x, plafond + 10, 14, vloer - plafond - 32, KLEUR.romp).setOrigin(0).setDepth(25).setStrokeStyle(1, KLEUR.rand);
  }
  // Het spoor in de tunnel: donkere bedding, een glimmende rail en bielzen die voorbij razen.
  scene.add.rectangle(0, vloer + T, breed, 4 * T, 0x1a1423).setOrigin(0).setDepth(24);
  scene.add.rectangle(0, vloer + T + 28, breed, 2, 0x9a96a3).setOrigin(0).setDepth(25.5);
  scene.add.rectangle(0, vloer + T + 28, breed, 1, 0xd8dde6).setOrigin(0).setDepth(25.5);
  const bielzen = [];
  for (let x = 0; x < breed + 40; x += 20) bielzen.push(scene.add.rectangle(x, vloer + T + 30, 12, 4, 0x6b3f2a).setOrigin(0).setDepth(24.5));
  const rijden = (_t, d) => bielzen.forEach((b) => { b.x -= d * 0.9; if (b.x < -20) b.x += breed + 40; });
  scene.events.on('update', rijden);
  scene.events.once('shutdown', () => scene.events.off('update', rijden));
  // De voorste deur: daar stap je uit.
  // Twee schuifdeuren zoals bij de echte metro (Q 1-12: geen kaal rood blok): rood, met een raampje en een rubberen naad.
  const dh = vloer - plafond - 14;
  // Q 2-12: de deur zit in een eigen deurstijl van de romp (geen rood blok dat over het raam heen hangt).
  const st = scene.add.graphics().setDepth(25.8);
  st.fillStyle(0x1a1423).fillRect(voorX - 26, plafond + 11, 52, dh + 4);
  st.fillStyle(0xd6d4dc).fillRect(voorX - 25, plafond + 12, 50, dh + 2);
  st.fillStyle(0xecEAf0).fillRect(voorX - 25, plafond + 12, 1, dh + 2);
  st.fillStyle(0x2e2a3a).fillRect(voorX - 16, vloer - dh - 2, 32, dh + 2);         // deuropening (rubber)
  st.fillStyle(0x1c2c4c).fillRect(voorX - 14, vloer - dh, 28, dh);                 // achter de deur: het licht van Zuid
  st.fillStyle(0xbfe0f0).fillRect(voorX - 13, vloer - dh + 1, 26, dh - 8);
  st.fillStyle(0x9a96a3).fillRect(voorX - 14, vloer - 3, 28, 3);                   // drempel
  st.fillStyle(0xf2b33d).fillRect(voorX - 22, plafond + 16, 6, 4);                 // deurlampje
  const vleugel = (kant) => {
    const v = scene.add.container(voorX + kant * 7, vloer).setDepth(26);
    const g = scene.add.graphics(); v.add(g);
    g.fillStyle(0x1a1423).fillRect(-7, -dh, 14, dh);
    g.fillStyle(0xd93d42).fillRect(-6, -dh + 1, 12, dh - 2);
    g.fillStyle(0xe8686a).fillRect(-6, -dh + 1, 1, dh - 2);
    g.fillStyle(0xa02834).fillRect(5, -dh + 1, 1, dh - 2).fillRect(-6, -4, 12, 3);
    g.fillStyle(0x1a1423).fillRect(-4, -dh + 7, 8, Math.round(dh * 0.45));
    g.fillStyle(0x2d4f7c).fillRect(-3, -dh + 8, 6, Math.round(dh * 0.45) - 2);
    g.fillStyle(0x4b7fb3).fillRect(-3, -dh + 8, 6, 1).fillRect(-2, -dh + 10, 1, 6);
    g.fillStyle(0x9a96a3).fillRect(kant > 0 ? -6 : 3, -Math.round(dh * 0.42), 3, 10);   // handgreep
    g.fillStyle(0x2e2639).fillRect(kant > 0 ? -7 : 5, -dh, 2, dh);                     // rubberen naad
    return v;
  };
  const vleugels = [vleugel(-1), vleugel(1)];

  // Omroep bovenin beeld.
  const omroep = scene.add.text(BREEDTE / 2, 30, '', {
    fontFamily: 'monospace', fontSize: '9px', color: '#f2b33d', wordWrap: { width: 360 }, align: 'center', backgroundColor: 'rgba(26,20,35,0.85)', padding: { x: 5, y: 2 },
  }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(45);
  const zeg = (t) => { omroep.setText(t).setAlpha(1); scene.tweens.killTweensOf(omroep); scene.tweens.add({ targets: omroep, alpha: 0, delay: 2600, duration: 500 }); };
  zeg('Metro 52: rijdt door tot ZUID!');

  // Een perron dat voorbijflitst (in de achtergrond).
  const perronVoorbij = (naam) => {
    const p = scene.add.container(BREEDTE + 20, 0).setScrollFactor(0).setDepth(-93);
    p.add(scene.add.rectangle(0, 150, 520, 74, 0x9a96a3).setOrigin(0));
    p.add(scene.add.rectangle(0, 146, 520, 6, 0xf2b33d).setOrigin(0));
    p.add(scene.add.rectangle(200, 70, 120, 18, 0x1c2c4c).setOrigin(0));
    p.add(scene.add.text(260, 79, naam, { fontFamily: 'monospace', fontSize: '10px', color: '#ffffff' }).setOrigin(0.5));
    scene.tweens.add({ targets: p, x: -560, duration: 900, onComplete: () => p.destroy() });
    zeg(`${naam}... rijdt door!`);
  };

  let t = 0;
  let gehad = 0;
  let uit = false;
  return {
    bijwerken(dt) {
      t += dt;
      const held = scene.held;
      const deel = Phaser.Math.Clamp(held.x / voorX, 0, 1);
      // De tunnel raast voorbij (en schuift ook mee met de camera, zodat lopen klopt).
      tunnel.tilePositionX = cam.scrollX * 0.4 + t * 900;
      tunnel.y = Math.sin(t * 31) * 0.6;
      // Stations onderweg, steeds een stukje verder naar voren.
      const volgende = (gehad + 1) / (stations.length + 1);
      if (gehad < stations.length && deel > volgende) { perronVoorbij(stations[gehad]); gehad += 1; }
      // Het laatste stuk: de metro komt boven de grond, het wordt licht.
      dag.setAlpha(Phaser.Math.Clamp((deel - 0.82) / 0.15, 0, 1));
      if (deel > 0.9 && !this.zuidGezegd) { this.zuidGezegd = true; zeg('Halte Zuid: uitstappen voorin!'); }
      // Bij de voorste deur: de deur gaat open, je springt eruit.
      if (!uit && held.x > voorX - 10) {
        uit = true;
        scene.doorDeur = true;
        scene.physics.pause();
        vleugels.forEach((v, i) => scene.tweens.add({ targets: v, x: v.x + (i ? 12 : -12), duration: 250 }));
        geluid.effect('munt', { toon: 0.7 });
        scene.time.delayedCall(300, () => {
          scene.tweens.add({ targets: held, x: held.x + 40, y: held.y - 10, alpha: 0, duration: 400 });
          scene.time.delayedCall(450, () => {
            cam.fadeOut(400, 255, 255, 255);
            cam.once('camerafadeoutcomplete', () => {
              // Via de kaart vanuit Centrum (Q 1-12): na het metrogevecht is Centrum af, terug naar de kaart.
              // Op de kaart begint Zuid daarna bij het uitstappen (centraal3).
              if (scene.vanKaart === 'ij') { cam.fadeIn(500, 255, 255, 255); scene.doorDeur = false; scene.levelKlaar(scene.levelData.klaarTekst || 'Gehaald!'); return; }
              scene.metUitslag(() => { gaNaar(scene.game, scene.linkNaar(scene.levelData.volgende)); });
            });
          });
        });
      }
    },
  };
};

// ---------------------------------------------------------------- deel 3: aankomst op Zuid
// Aan het begin van het level staat de metro er nog; na een paar tellen gaan de deuren dicht en rijdt hij weg.
export const metroAankomst = (o = {}) => (scene) => {
  const vloer = (o.vloer ?? 20) * T;
  const van = (o.vanX ?? 0) * T;
  const tot = (o.totX ?? 30) * T;
  // Q 3-12: de laatste wagen eindigt precies waar het perron ophoudt (niet verder de lucht in); de rest steekt links het beeld uit.
  const stap = WAGEN.breed + 3, n = Math.ceil((tot - van) / stap);
  const stel = tekenStel(scene, tot - n * stap + 3, tot, vloer, -3);   // dicht: de wolven zitten erin (je ziet ze door de ramen)
  // Wolven achter de ramen: ze zitten nog in de metro. Q 2-12: met Radicale Hoop (na Ruigoord) is de metro leeg.
  const hoop = heeftHoop();
  const wolven = [];
  for (let x = van + 40; !hoop && x < tot - 30; x += 70) {
    const w = scene.textures.exists('vijand_Geldwolf')
      ? scene.add.sprite(x, vloer - 34, 'vijand_Geldwolf').setScale(0.6)
      : scene.add.ellipse(x, vloer - 30, 20, 10, 0x6e6a7c);
    // Achter het glas: alleen het bovenlijf (tot de onderrand van het raam), blauwig getint.
    if (w.setCrop && w.frame) w.setCrop(0, 0, w.frame.width, w.frame.height * 0.55).setTint(0x9fb4d8);
    w.setDepth(-2.95); wolven.push(w);
  }
  let t = 0; let weg = false;
  return {
    bijwerken(dt) {
      t += dt;
      wolven.forEach((w, i) => { w.y = vloer - 34 + Math.abs(Math.sin(t * 8 + i)) * -4; });
      if (!weg && t > (o.naSec ?? 2.2)) {
        weg = true;
        scene.tweens.add({ targets: [...stel.delen, ...wolven], x: `-=${BREEDTE * 3}`, duration: 2600, ease: 'Quad.easeIn' });
        if (!hoop && scene.zegIets && scene.held) scene.zegIets(scene.held, 'Dag geldwolven! Goede reis!');
      }
    },
  };
};
