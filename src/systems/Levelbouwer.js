// Leest een level uit tekst (zie src/levels/) en zet alles in de scène.
import { TEGEL } from '../config.js';
import { Persoon } from '../objects/Persoon.js';
import { speel } from './Art.js';
import { GROTE_MUNTEN } from '../levels/grote_munten.js';

// Letters in de kaart die een vijandsoort neerzetten.
const VIJAND_LETTERS = {
  E: 'Loper', p: 'Maatpakje', j: 'Folderjongen', k: 'Opkoopbrief', r: 'Rat', z: 'Zakenman', m: 'Meeuw', b: 'Bewoner',
  w: 'Winkelwagen', f: 'Fatbike', a: 'Forens', q: 'Marktbezoeker', y: 'Parkganger',
};

const TEGELSOORTEN = { straat: 1, platform: 3, school: 5, vloer: 7, markt: 8, park: 10 };

// Eerste regel in level.tegelsoorten die past, anders straat.
// Regel: { soort, vanX, totX, vanY, totY } (in tegels, grenzen doen mee).
function tegelsoort(level, x, y) {
  const regel = (level.tegelsoorten || []).find((r) => x >= (r.vanX ?? 0) && x <= (r.totX ?? Infinity)
    && y >= (r.vanY ?? 0) && y <= (r.totY ?? Infinity));
  return regel ? regel.soort : 'straat';
}

export function bouwLevel(scene, level) {
  const rijen = level.kaart;
  const hoogte = rijen.length;
  const breedte = Math.max(...rijen.map((r) => r.length));

  // Vaste grond als tilemap. Elke soort heeft twee tegels: binnenin en bovenkant
  // (straat 1-2, platform 3-4, school 5-6, vloer 7). Welke soort waar: level.tegelsoorten.
  const data = rijen.map((rij, y) => Array.from({ length: breedte }, (_, x) => {
    // Leeg = -1 (niet 0): anders geeft Phaser ook voor lege vakjes een tegel terug,
    // en denken vijanden en folders dat er overal grond of muur is.
    if (rij[x] !== '#') return -1;
    const soort = tegelsoort(level, x, y);
    if (soort === 'vloer') return 7;
    // Bovenkant als er niks boven zit, of iets van een andere soort (een paaltje op de stoep).
    const bedekt = y > 0 && rijen[y - 1][x] === '#' && tegelsoort(level, x, y - 1) === soort;
    return TEGELSOORTEN[soort] + (bedekt ? 0 : 1);
  }));
  const kaart = scene.make.tilemap({ data, tileWidth: TEGEL, tileHeight: TEGEL });
  const set = kaart.addTilesetImage('tegels_alle', 'tegels_alle', TEGEL, TEGEL, 0, 0, 0);
  const laag = kaart.createLayer(0, set, 0, 0);
  laag.setCollision([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
  // Tegels die er wel zijn om op te staan, maar niet te zien (de getekende tussenverdieping in Ru Paré).
  (level.onzichtbaar || []).forEach(({ vanX, totX, y }) => {
    for (let x = vanX; x <= totX; x++) { const t = laag.getTileAt(x, y); if (t) t.setVisible(false); }
  });

  // Water in de gaten van de vloer (alleen als er art voor is).
  const waterKolommen = new Set(); // waar water ligt (voor verdrinken, zie Verdrinken.js)
  if (scene.textures.exists('water')) {
    for (let x = 0; x < breedte; x++) {
      if (rijen[hoogte - 2][x] === '#' || rijen[hoogte - 1][x] === '#') continue;
      waterKolommen.add(x);
      const w = scene.add.sprite(x * TEGEL, (hoogte - 2) * TEGEL, 'water').setOrigin(0).setDepth(12);
      if (scene.anims.exists('water_golf')) w.play({ key: 'water_golf', startFrame: x % 2 });
      // Vervuild water (Zuidoost deel 3, Q 1-12): level.olie = [[van x, tot x], ...] in tegels. Donker met een oliewaas.
      if ((level.olie || []).some(([a, b]) => x >= a && x <= b)) w.setTint(0x3a2e3e, 0x4a3a52, 0x1a1418, 0x221a20);
    }
  }

  const uit = {
    laag,
    water: waterKolommen,
    waterBoven: (hoogte - 2) * TEGEL,
    breedte: breedte * TEGEL,
    hoogte: hoogte * TEGEL,
    start: { x: 2 * TEGEL, y: (hoogte - 2) * TEGEL },
    blokken: scene.physics.add.staticGroup(),
    munten: scene.physics.add.group({ allowGravity: false, immovable: true }),
    vijanden: [],
    vijandPlekken: [],
    checkpoints: [],   // de scène zet ze neer zodra de held er is
    personen: [],
    deuren: [],        // twee aan twee: deur 0 <-> deur 1, deur 2 <-> deur 3
    kamers: (level.kamers || [{ vanX: 0, totX: breedte - 1 }]).map((k) => ({
      ...k, links: k.vanX * TEGEL, rechts: (k.totX + 1) * TEGEL,
    })),
    vlag: null,
    oneindigLeven: !!level.oneindigLeven,
    veiligX: level.veiligVanaf ? level.veiligVanaf * TEGEL : Infinity, // vijanden komen hier niet voorbij
    veiligTotX: level.veiligTot ? level.veiligTot * TEGEL : Infinity,  // ...tot hier (daarna weer wel)
  };

  let gesprekNr = 0;
  rijen.forEach((rij, ty) => {
    [...rij].forEach((teken, tx) => {
      const x = tx * TEGEL + TEGEL / 2;
      const onder = (ty + 1) * TEGEL;
      switch (teken) {
        case 'P': uit.start = { x, y: onder }; break;
        case 'B': uit.blokken.create(x, ty * TEGEL + TEGEL / 2, 'breekbaar'); break;
        case 'o': uit.munten.create(x, ty * TEGEL + TEGEL / 2, 'munt'); break;
        // O = grote munt (Q 1-12): 10 munten waard, de geheime beloning op lastige plekken of na een groep vijanden.
        case 'O': maakGroteMunt(scene, uit.munten, x, ty * TEGEL + TEGEL / 2); break;
        case 'C': {
          const paal = scene.textures.exists('checkpoint')
            ? scene.add.sprite(x, onder, 'checkpoint').setOrigin(0.5, 1).setDepth(2)
            : scene.add.rectangle(x, onder, 2, 24, 0x999999).setOrigin(0.5, 1).setDepth(2);
          uit.checkpoints.push({ x, y: onder, paal });
          break;
        }
        case 'D': {
          // level.deurPlaatje: een eigen deur (bijv. 'deur_groot', op de maat van de held).
          const deurSleutel = level.deurPlaatje && scene.textures.exists(level.deurPlaatje) ? level.deurPlaatje : 'deur';
          const beeld = scene.add.image(x, onder, deurSleutel).setOrigin(0.5, 1).setDepth(-3);
          const pijlY = onder - Math.max(50, beeld.height + 8);
          const pijl = scene.add.image(x, pijlY, 'pijlOmhoog').setVisible(false).setDepth(20);
          scene.tweens.add({ targets: pijl, y: pijlY - 4, yoyo: true, repeat: -1, duration: 400 });
          uit.deuren.push({ x, y: onder, beeld, pijl });
          break;
        }
        case 'M': {
          const p = new Persoon(scene, x, onder, level.missie, level.missieFiguur || 'persoon_missie');
          p.eindigtLevel = true;
          uit.personen.push(p);
          // Iemand die naast de coöperatieman staat en meepraat (Nieuw-West: de Ru Paré-vrouw, Q 1-12).
          const naast = level.missieNaast;
          if (naast && scene.textures.exists(naast.figuur)) {
            const q = new Persoon(scene, x + naast.dx * TEGEL, onder, level.missie, naast.figuur);
            q.setFlipX(naast.dx < 0);   // de figuur kijkt naar rechts; links van hem kijkt ze naar de deur waar je binnenkomt
            q.eindigtLevel = true;
            uit.personen.push(q);
          }
          break;
        }
        case 'N': {
          const gesprek = level.gesprekken[gesprekNr % level.gesprekken.length];
          gesprekNr += 1;
          // level.praters: welk figuur er staat (bijv. 'markt_1'); anders persoon_1, persoon_2, ...
          const wie = (level.praters || [])[gesprekNr - 1];
          // level.npcVloer: { nr: y in pixels } voor wie niet op een tegel staat (bijv. op het perrondek, Zuidoost 1).
          const py = (level.npcVloer || {})[gesprekNr] ?? onder;
          const persoon = new Persoon(scene, x, py, gesprek, wie && scene.textures.exists(wie) ? wie : `persoon_${gesprekNr}`);
          // level.vanzelfPraten: nummers (vanaf 1) van mensen die je zelf aanspreken als je langsloopt.
          persoon.vanzelf = (level.vanzelfPraten || []).includes(gesprekNr);
          // level.uitroep: mensen met een groot uitroepteken boven het hoofd (ze waarschuwen je ergens voor).
          if ((level.uitroep || []).includes(gesprekNr)) {
            persoon.uitroep = scene.add.text(x, py - 58, '!', {
              fontFamily: 'monospace', fontSize: '16px', fontStyle: 'bold', color: '#d64045', stroke: '#1a1423', strokeThickness: 3,
            }).setOrigin(0.5, 1).setDepth(20);
            scene.tweens.add({ targets: persoon.uitroep, y: py - 62, yoyo: true, repeat: -1, duration: 300 });
          }
          uit.personen.push(persoon);
          // level.praterNaast: { nr: { figuur, dx } }: iemand die naast deze prater staat en hetzelfde gesprek voert
          // (bijv. een tweetal dat je samen opwacht, Noord 1). dx in tegels.
          const maat = (level.praterNaast || {})[gesprekNr];
          if (maat && scene.textures.exists(maat.figuur)) {
            const q = new Persoon(scene, x + maat.dx * TEGEL, py, gesprek, maat.figuur);
            if (maat.spiegel) q.setFlipX(true);
            uit.personen.push(q);
          }
          break;
        }
        case 'F': {
          uit.vlag = scene.physics.add.staticImage(x, onder, 'vlag').setOrigin(0.5, 1);
          uit.vlag.refreshBody();
          break;
        }
        default:
          if (VIJAND_LETTERS[teken]) uit.vijandPlekken.push({ naam: VIJAND_LETTERS[teken], x, y: onder });
          break;
      }
    });
  });

  // Munten die hoger liggen dan de kaart (boven het scherm).
  (level.extraMunten || []).forEach((m) => {
    uit.munten.create(m.x * TEGEL + TEGEL / 2, m.y * TEGEL + TEGEL / 2, 'munt');
  });

  // Vijanden die los in het level staan (x in tegels, op de vloer van rij 12).
  (level.vijanden || []).forEach((v) => {
    // fase (0-1): waar in zijn ritme hij begint, bijv. twee snoeken die om en om springen.
    // Andere velden (bijv. afstand of plekken, Noord) gaan ook mee naar de vijand (v.soort).
    const { naam, x, vloer, ...rest } = v;
    uit.vijandPlekken.push({ naam, x: x * TEGEL + TEGEL / 2, y: (vloer ?? hoogte - 2) * TEGEL, extra: Object.keys(rest).length ? rest : null });
  });
  // Grote munten die niet in de kaart staan (x, y in tegels; mag een halve tegel zijn).
  (level.groteMunten || GROTE_MUNTEN[scene.levelNaam] || []).forEach((g) => maakGroteMunt(scene, uit.munten, g.x * TEGEL + TEGEL / 2, g.y * TEGEL + TEGEL / 2));
  uit.arenaX = (level.arenaX ?? breedte - 40) * TEGEL;

  // Geesten: stille plekhouders waar later misschien een vijand komt (Q, 30-11: nog geen vijanden).
  // Ze doen niks: geen klap, geen botsing. x in tegels, vloer = rij waar ze op staan.
  uit.geesten = (level.geesten || []).map((g) => {
    const x = g.x * TEGEL + TEGEL / 2;
    const y = (g.vloer ?? hoogte - 2) * TEGEL;
    const beeld = scene.textures.exists('geest')
      ? scene.add.image(x, y - 2, 'geest').setOrigin(0.5, 1)
      : scene.add.ellipse(x, y - 12, 18, 22, 0xffffff).setOrigin(0.5, 0.5);
    beeld.setAlpha(0.6).setDepth(4);
    scene.tweens.add({ targets: beeld, y: beeld.y - 4, yoyo: true, repeat: -1, duration: 900 + (g.x % 5) * 70, ease: 'Sine.easeInOut' });
    return beeld;
  });

  // Deuren koppelen: elke deur weet waar hij uitkomt.
  uit.deuren.forEach((d, i) => { d.naar = uit.deuren[i % 2 === 0 ? i + 1 : i - 1]; });
  // Brede deuren (level.deurBreedte: { nr: [van x, tot x] } in pixels): overal in dat vlak kun je erdoor (Q).
  Object.entries(level.deurBreedte || {}).forEach(([i, [van, tot]]) => {
    const d = uit.deuren[i];
    if (d) { d.van = van; d.tot = tot; d.pijl.x = (van + tot) / 2; }
  });
  // Deuren naar een ander level (level.deurNaarLevel: { nr: 'oost5' }), bijv. naar binnen bij De Nieuwe Meent (Q 30-11).
  Object.entries(level.deurNaarLevel || {}).forEach(([i, naam]) => {
    const d = uit.deuren[i];
    if (d) { d.naarLevel = naam; d.naar = d; }
  });
  // Deuren op slot tot je het zwaard hebt (level.slotDeuren: nummers; de tweeling gaat mee).
  (level.slotDeuren || []).forEach((i) => {
    const d = uit.deuren[i];
    if (d) { d.naZwaard = true; if (d.naar) d.naar.naZwaard = true; }
  });

  const art = scene.registry.get('art');
  // Een deur die al in een getekende gevel zit, hoeft niet nog eens getekend.
  ((art && art.verbergDeuren) || []).forEach((i) => uit.deuren[i] && uit.deuren[i].beeld.setVisible(false));
  // Tegels die je niet ziet maar wel voelt (er staat een getekend gebouw voor).
  ((art && art.onzichtbaar) || []).forEach((v) => {
    laag.forEachTile((t) => { t.alpha = 0; }, scene, v.vanX, v.vanY, v.totX - v.vanX + 1, v.totY - v.vanY + 1);
  });

  // Tijdelijke gevel (tot er een getekende gevel is): een vlak achter de deur.
  if (level.gevel && !(art && art.gevelArt)) {
    const g = level.gevel;
    const x0 = g.vanX * TEGEL;
    const y0 = g.vanY * TEGEL;
    const b = (g.totX - g.vanX + 1) * TEGEL;
    const h = (hoogte - 2) * TEGEL - y0;
    scene.add.rectangle(x0, y0, b, h, art ? 0x9a5a44 : 0x585858).setOrigin(0).setDepth(-4);
    scene.add.rectangle(x0 - 4, y0 - 6, b + 8, 6, art ? 0x6b3a2c : 0x777777).setOrigin(0).setDepth(-4);
    for (let wx = x0 + 12; wx < x0 + b - 20; wx += 40) {
      scene.add.rectangle(wx, y0 + 16, 20, 26, art ? 0xcfe3ef : 0x3c3c3c).setOrigin(0).setDepth(-4);
    }
  }

  // Losse decorplaatjes uit de art-lijst (huizen, bomen, de buurtkamer).
  ((art && art.decor) || []).forEach((d, i) => {
    if (!scene.textures.exists(`art_decor_${i}`)) return;
    // x/y = onderkant midden van tegel x, of met linksboven: true de linkerbovenhoek.
    const img = d.linksboven
      ? scene.add.image(d.x * TEGEL, d.y * TEGEL, `art_decor_${i}`).setOrigin(0)
      : scene.add.image(d.x * TEGEL + TEGEL / 2, d.y * TEGEL, `art_decor_${i}`).setOrigin(0.5, 1);
    img.setDepth(d.voor ? 25 : (d.diepte ?? -5));
    (uit.decorBeelden = uit.decorBeelden || []).push(img);   // de camera kijkt of er boven je iets te zien is
    // Niet over de rand van de kamer heen tekenen (de gevel mag niet binnen te zien zijn).
    const kamer = uit.kamers.find((k) => img.x >= k.links && img.x < k.rechts);
    if (kamer && uit.kamers.length > 1) {
      const links = img.x - img.displayOriginX;
      const van = Math.max(0, kamer.links - links);
      const tot = Math.min(img.width, kamer.rechts - links);
      if (van > 0 || tot < img.width) img.setCrop(van, 0, tot - van, img.height);
    }
  });

  // Omstanders (Q 2-12: "in het echt is het daar heel druk"): gewone mensen zonder nummer, dus de gesprekken en
  // vanzelfPraten van de N's in de kaart schuiven niet op. level.omstanders = [{ x, vloer, figuur, spiegel, zegt, wie }]
  // (x en vloer in tegels). Je kunt ze knuffelen, en met omhoog zeggen ze één zinnetje.
  (level.omstanders || []).forEach((o) => {
    if (!scene.textures.exists(o.figuur)) return;
    const regel = { spreker: o.wie || 'Reiziger', tekst: o.zegt || 'Druk hè? Hier is het altijd druk.' };
    if (scene.textures.exists(`portret_${o.figuur}`)) regel.portret = `portret_${o.figuur}`;
    const q = new Persoon(scene, o.x * TEGEL + TEGEL / 2, o.vloer * TEGEL, [regel], o.figuur);
    if (o.spiegel) q.setFlipX(true);
    q.omstander = true;
    // Niet in de maat zwaaien (Q 2-12): stilstaan op het eerste beeld, en elk op eigen tempo iets doen.
    q.anims.stop(); q.setFrame(0);
    const rnd = () => Phaser.Math.Between(1800, 5200);
    const bezig = o.bezig;
    if (bezig === 'telefoon' || bezig === 'krant') {
      // Een schermpje of krant bij de hand; af en toe kijkt hij op (draait even om).
      const kant = () => (q.flipX ? -1 : 1);
      const ding = bezig === 'telefoon'
        ? scene.add.rectangle(0, 0, 3, 4, 0x9fe3ff).setDepth(q.depth + 0.1)
        : scene.add.rectangle(0, 0, 8, 6, 0xefeae0).setStrokeStyle(1, 0x8a8478).setDepth(q.depth + 0.1);
      const zet = () => ding.setPosition(q.x + kant() * 5, q.y - q.displayHeight * 0.52);
      zet();
      if (bezig === 'telefoon') scene.tweens.add({ targets: ding, alpha: 0.55, yoyo: true, repeat: -1, duration: Phaser.Math.Between(500, 900) });
      const opkijken = () => {
        if (!q.active) return;
        q.setFlipX(!q.flipX); zet();
        scene.time.delayedCall(Phaser.Math.Between(700, 1400), () => { if (q.active) { q.setFlipX(!q.flipX); zet(); } });
        scene.time.delayedCall(rnd() + 1500, opkijken);
      };
      scene.time.delayedCall(rnd(), opkijken);
    } else if (bezig === 'vegen') {
      // Echt vegen (Q 2-12): de figuur heeft zelf een bezem en een veeg-animatie; hij schuifelt langzaam heen en weer.
      speel(q, o.figuur, 'stil');
      const x0 = q.x;
      scene.tweens.add({ targets: q, x: x0 + 16, duration: 5200, yoyo: true, repeat: -1, ease: 'Sine.inOut', delay: Phaser.Math.Between(0, 900),
        onYoyo: () => q.setFlipX(true), onRepeat: () => q.setFlipX(false) });
    } else if (bezig === 'sloffen') {
      // Q 3-12 (Westpoort): sloffen. Langzaam heen en weer met de loopanimatie op halve snelheid, af en toe stilstaan
      // (benen bij elkaar) en dan weer verder. Elk op eigen tempo, nooit in de maat.
      const x0 = q.x; const ruimte = (o.ruimte ?? 1.5) * TEGEL; const snel = 12 + Math.random() * 8;
      let doel = x0 + (Math.random() < 0.5 ? -ruimte : ruimte);
      const loop = () => {
        if (!q.active) return;
        const kant = doel > q.x ? 1 : -1;
        q.setFlipX(kant < 0);
        q.play({ key: `${o.figuur}_stil`, timeScale: 0.5 + Math.random() * 0.15 });
        scene.tweens.add({ targets: q, x: doel, duration: (Math.abs(doel - q.x) / snel) * 1000, onComplete: () => {
          if (!q.active) return;
          q.anims.stop(); q.setFrame(4);
          doel = doel > x0 ? x0 - ruimte * (0.4 + Math.random() * 0.6) : x0 + ruimte * (0.4 + Math.random() * 0.6);
          scene.time.delayedCall(rnd() * 0.6, loop);
        } });
      };
      q.setFrame(4);
      scene.time.delayedCall(Phaser.Math.Between(0, 2500), loop);
    } else if (bezig === 'eigen') {
      // Eigen bezigheid uit de eigen animatie (bijv. een slokje koffie), af en toe en niet in de maat met anderen.
      const doe = () => {
        if (!q.active) return;
        q.play(`${o.figuur}_stil`);
        q.once('animationcomplete', () => { if (q.active) { q.anims.stop(); q.setFrame(0); } });
        scene.time.delayedCall(rnd() + 1200, doe);
      };
      scene.time.delayedCall(rnd(), doe);
    } else {
      const draai = () => { if (!q.active) return; q.setFlipX(!q.flipX); scene.time.delayedCall(rnd(), draai); };
      scene.time.delayedCall(rnd(), draai);
    }
    uit.personen.push(q);
  });

  return uit;
}

// Grote munt: draait, glinstert af en toe, en is 10 gewone munten waard (zie LevelScene.pakMunt).
// Ook te gebruiken vanuit level-code: level.groteMunten = [{ x, y }] in tegels.
export function maakGroteMunt(scene, groep, x, y) {
  if (!scene.textures.exists('munt_groot')) return groep.create(x, y, 'munt');
  if (!scene.anims.exists('munt_groot_draai')) {
    scene.anims.create({ key: 'munt_groot_draai', frames: scene.anims.generateFrameNumbers('munt_groot', { start: 0, end: 3 }), frameRate: 6, repeat: -1, repeatDelay: 900 });
  }
  const m = groep.create(x, y, 'munt_groot');
  m.waarde = 10;
  m.setDepth(3);
  m.play('munt_groot_draai');
  scene.tweens.add({ targets: m, y: y - 2, yoyo: true, repeat: -1, duration: 700, ease: 'Sine.easeInOut' });
  const glans = scene.time.addEvent({ delay: 1400, loop: true, callback: () => {
    if (!m.active) { glans.remove(); return; }
    const g = scene.add.rectangle(m.x + Phaser.Math.Between(-6, 6), m.y + Phaser.Math.Between(-6, 6), 2, 2, 0xfff4d8).setDepth(4);
    scene.tweens.add({ targets: g, alpha: 0, scale: 2, duration: 450, onComplete: () => g.destroy() });
  } });
  return m;
}
