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

// Een metrostel tekenen (grijs tot er art is): x0..x1 in pixels, vloer = y van de vloer van de metro.
function tekenStel(scene, x0, x1, vloer, diepte) {
  const c = scene.add.container(0, 0).setDepth(diepte);
  const h = 58;
  if (scene.textures.exists('metro_stel')) {
    const img = scene.add.tileSprite(x0, vloer + 6, x1 - x0, scene.textures.get('metro_stel').getSourceImage().height, 'metro_stel').setOrigin(0, 1);
    c.add(img);
    return { c, deuren: [] };
  }
  c.add(scene.add.rectangle(x0, vloer + 6, x1 - x0, h, KLEUR.romp).setOrigin(0, 1).setStrokeStyle(2, KLEUR.rand));
  const deuren = [];
  for (let x = x0 + 16; x < x1 - 40; x += 64) {
    c.add(scene.add.rectangle(x, vloer - 30, 30, 18, KLEUR.raam).setOrigin(0, 0.5));
    const d = scene.add.rectangle(x + 40, vloer + 4, 18, 46, KLEUR.deur).setOrigin(0, 1);
    c.add(d); deuren.push(d);
  }
  return { c, deuren };
}

// ---------------------------------------------------------------- deel 1: instappen op Rokin
export const metroVertrek = (o = {}) => (scene) => {
  const vloer = (o.vloer ?? 46) * T;
  const van = (o.vanX ?? 0) * T;
  const tot = (o.totX ?? 0) * T;
  const stel = tekenStel(scene, van - 2 * T, tot + 6 * T, vloer, -2);
  let weg = false;
  return {
    bijwerken() {
      const held = scene.held;
      if (weg || !held.opGrond || held.x < van + 2 * T || held.x > tot) return;
      if (Math.abs(held.body.bottom - vloer) > 4) return;
      weg = true;
      // Instappen: de held gaat achter de deuren staan, de deuren gaan dicht, de metro rijdt weg.
      scene.doorDeur = true;
      scene.physics.pause();
      held.setVelocity(0, 0);
      geluid.effect('munt', { toon: 0.6 });
      scene.zegIets && scene.zegIets(held, 'Net op tijd!');
      scene.time.delayedCall(500, () => {
        held.setDepth(-3).setAlpha(0.6);
        scene.tweens.add({ targets: [stel.c, held], x: `+=${BREEDTE * 1.5}`, duration: 1800, ease: 'Quad.easeIn', delay: 350 });
        scene.cameras.main.stopFollow();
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
  // Kop en staart (Q 1-12: geen kale bakstenen rand): de tegels zijn onzichtbaar, je ziet de wand van de cabine.
  const wb = scene.lvl.laag.layer.width;
  scene.lvl.laag.forEachTile((t) => { if (t.x === 0 || t.x === wb - 1) t.setAlpha(0); });
  [[0, T], [(wb - 1) * T, T]].forEach(([x, w]) => {
    scene.add.rectangle(x, plafond - 10, w, vloer - plafond + 10, KLEUR.romp).setOrigin(0).setDepth(24).setStrokeStyle(2, KLEUR.rand);
    scene.add.rectangle(x + 3, plafond + 14, w - 6, 40, KLEUR.raam).setOrigin(0).setDepth(24);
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
  if (scene.textures.exists('metro_buiten')) {
    scene.add.tileSprite(0, vloer + 3 * T, breed, scene.textures.get('metro_buiten').getSourceImage().height, 'metro_buiten').setOrigin(0, 1).setDepth(25);
  } else {
    scene.add.rectangle(0, plafond - 10, breed, 22, KLEUR.romp).setOrigin(0).setDepth(25).setStrokeStyle(1, KLEUR.rand);
    // Romp tot net onder de vloer, daaronder de draaistellen met wielen en het spoor in de tunnel (Q: geen lege onderkant).
    scene.add.rectangle(0, vloer - 22, breed, 22 + T, KLEUR.romp).setOrigin(0).setDepth(25).setStrokeStyle(1, KLEUR.rand);
    scene.add.rectangle(0, vloer - 14, breed, 4, KLEUR.deur).setOrigin(0).setDepth(25);
    scene.add.rectangle(0, vloer + T, breed, 4 * T, 0x1a1423).setOrigin(0).setDepth(24);
    scene.add.rectangle(0, vloer + T + 22, breed, 3, 0x9a96a3).setOrigin(0).setDepth(26);
    for (let x = 0; x < breed; x += 112) {
      scene.add.rectangle(x, plafond + 10, 14, vloer - plafond - 32, KLEUR.romp).setOrigin(0).setDepth(25).setStrokeStyle(1, KLEUR.rand);
      scene.add.rectangle(x + 18, vloer + T, 76, 8, 0x4a4458).setOrigin(0).setDepth(25);
      [30, 82].forEach((dx) => {
        scene.add.circle(x + dx, vloer + T + 13, 9, 0x2e2639).setDepth(25).setStrokeStyle(2, 0x6e6a7c);
        scene.add.circle(x + dx, vloer + T + 13, 3, 0x9a96a3).setDepth(25);
      });
    }
    // Bielzen die voorbij razen.
    const bielzen = [];
    for (let x = 0; x < breed + 40; x += 20) bielzen.push(scene.add.rectangle(x, vloer + T + 25, 12, 5, 0x6b3f2a).setOrigin(0).setDepth(24.5));
    const rijden = (_t, d) => bielzen.forEach((b) => { b.x -= d * 0.9; if (b.x < -20) b.x += breed + 40; });
    scene.events.on('update', rijden);
    scene.events.once('shutdown', () => scene.events.off('update', rijden));
  }
  // De voorste deur: daar stap je uit.
  // Twee schuifdeuren zoals bij de echte metro (Q 1-12: geen kaal rood blok): rood, met een raampje en een rubberen naad.
  const dh = vloer - plafond - 8;
  const vleugel = (kant) => {
    const v = scene.add.container(voorX + kant * 6, vloer).setDepth(26);
    v.add(scene.add.rectangle(0, 0, 12, dh, KLEUR.deur).setOrigin(0.5, 1).setStrokeStyle(1, 0x1a1423));
    v.add(scene.add.rectangle(0, -dh + 8, 7, Math.round(dh * 0.4), KLEUR.raam).setOrigin(0.5, 0).setStrokeStyle(1, 0x4a4458));
    v.add(scene.add.rectangle(-2, -dh + 10, 1, 6, 0xefeae0, 0.8).setOrigin(0));
    v.add(scene.add.rectangle(kant * -5, -dh, 2, dh, 0x2e2639).setOrigin(0.5, 0));
    return v;
  };
  const vleugels = [vleugel(-1), vleugel(1)];
  scene.add.rectangle(voorX, vloer - dh - 3, 30, 4, 0x4a4458).setOrigin(0.5, 0).setDepth(26);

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
        vleugels.forEach((v, i) => scene.tweens.add({ targets: v, x: v.x + (i ? 11 : -11), duration: 250 }));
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
  const stel = tekenStel(scene, van, tot, vloer, -3);
  // Wolven achter de ramen: ze zitten nog in de metro. Q 2-12: met Radicale Hoop (na Ruigoord) is de metro leeg.
  const hoop = heeftHoop();
  const wolven = [];
  for (let x = van + 40; !hoop && x < tot - 30; x += 70) {
    const w = scene.textures.exists('vijand_Geldwolf')
      ? scene.add.sprite(x, vloer - 22, 'vijand_Geldwolf').setScale(0.6)
      : scene.add.ellipse(x, vloer - 30, 20, 10, 0x6e6a7c);
    w.setDepth(-3.5); wolven.push(w);
  }
  let t = 0; let weg = false;
  return {
    bijwerken(dt) {
      t += dt;
      wolven.forEach((w, i) => { w.y = vloer - 30 + Math.abs(Math.sin(t * 8 + i)) * -4; });
      if (!weg && t > (o.naSec ?? 2.2)) {
        weg = true;
        scene.tweens.add({ targets: [stel.c, ...wolven], x: `-=${BREEDTE * 3}`, duration: 2600, ease: 'Quad.easeIn' });
        if (!hoop && scene.zegIets && scene.held) scene.zegIets(scene.held, 'Dag geldwolven! Goede reis!');
      }
    },
  };
};
