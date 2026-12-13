// Samen spelen (Q 1-12), stap 1: je ziet de andere spelers lopen, springen en slaan, met hun naam erboven.
// Elke speler stuurt ongeveer 10 keer per seconde waar hij is en welk plaatje hij toont.
// Wij tekenen de anderen een klein beetje 'achter' (VERTRAGING), zodat we tussen twee berichtjes
// vloeiend kunnen schuiven. Zo zie je geen schokken, ook als er eens een berichtje laat is.
//
// Let op het gratis Supabase-plan: ongeveer 100 berichtjes per seconde voor alle kamers samen.
// Daarom niet vaker dan 10 keer per seconde, en maar 1 keer per seconde als je stilstaat.
import { kamer } from './Kamer.js';
import { koppelVechten } from './SamenVechten.js';
import { koppelBaas } from './SamenBaas.js';
import { koppelBaasSpel } from './BaasSamen.js';
import { meldWaar } from './Volgen.js';
import { bliksemVanVriend } from '../systems/Bliksemschot.js';

const ELKE_MS = 100;        // 10x per seconde als je beweegt
const STIL_MS = 1000;       // 1x per seconde als er niets verandert
const VERTRAGING = 150;     // zo ver 'achter' tekenen we de anderen

const r1 = (n) => Math.round(n * 10) / 10;
const r2 = (n) => Math.round(n * 100) / 100;

// Wat we van een plaatje (held of zijn slag) doorsturen.
function beeldVan(s) {
  return [s.texture.key, s.frame.name, Math.round(s.x), Math.round(s.y), Math.round(s.angle),
    s.flipX ? 1 : 0, s.flipY ? 1 : 0, r2(s.scaleX), r2(s.scaleY), r1(s.alpha), r2(s.originX), r2(s.originY)];
}
function zetBeeld(sprite, b) {
  const [tex, frame, , , hoek, fx, fy, sx, sy, al, ox, oy] = b;
  if (!sprite.scene.textures.exists(tex)) return false;
  if (sprite.texture.key !== tex || sprite.frame.name !== frame) sprite.setTexture(tex, frame);
  sprite.setAngle(hoek).setFlip(!!fx, !!fy).setScale(sx, sy).setAlpha(al * 0.92).setOrigin(ox, oy);
  return true;
}

export function koppelSamen(scene) {
  if (!kamer.aan) {
    // Nog geen kamer (je zit nog in het keuzescherm)? Dan koppelen zodra je in een kamer gaat.
    if (!new URLSearchParams(location.search).has('samen') && !document.getElementById('samenkeuze')) return;
    const uit = kamer.opWijziging(() => { if (kamer.aan) { uit(); koppelSamen(scene); } });
    scene.events.once('shutdown', uit);
    return;
  }
  // Samen kun je wel knock-out gaan (ook in de speeltuin), zodat een vriend je kan opknuffelen.
  if (scene.lvl) scene.lvl.oneindigLeven = false;
  koppelVechten(scene);
  koppelBaas(scene);   // bazen
  koppelBaasSpel(scene); // bazen doen bij iedereen hetzelfde (BaasSamen.js)
  // (regel hierboven): dezelfde levens, en samen naar het gevecht (SamenBaas.js)
  meldWaar(scene);   // als je de baas van de kamer bent: de anderen gaan mee naar dit deel
  const spoken = new Map();   // id -> { lijf, slag, naam }
  scene.samenSpoken = spoken;  // ook voor meekijken als geest (SamenVechten.js)
  let vorige = '';
  let vorigeTijd = 0;

  const maakSpook = (speler) => {
    const lijf = scene.add.sprite(0, 0, scene.held.texture.key).setDepth(9).setVisible(false);
    const slag = scene.add.sprite(0, 0, 'slag').setDepth(9).setVisible(false);
    const naam = scene.add.text(0, 0, speler.naam, {
      fontFamily: 'monospace', fontSize: '8px', color: kamer.kleurVan(speler.id), stroke: '#1a1423', strokeThickness: 3,
    }).setOrigin(0.5, 1).setDepth(31).setVisible(false);
    const spook = { lijf, slag, naam, schijven: [] };
    spoken.set(speler.id, spook);
    return spook;
  };
  const weg = (id) => {
    const s = spoken.get(id);
    if (!s) return;
    s.lijf.destroy(); s.slag.destroy(); s.naam.destroy();
    s.schijven.forEach((x) => x.destroy());
    spoken.delete(id);
  };

  // Mijn eigen stand doorsturen.
  const stuurMij = () => {
    const held = scene.held;
    if (!held || !held.active) return;
    // Bij een salto zonder eigen plaatjes is de held even onzichtbaar en draait een kopie (saltoBeeld).
    const lijf = held.visible ? held : (held.saltoBeeld && held.saltoBeeld.visible ? held.saltoBeeld : held);
    const slag = held.slagBeeld && held.slagBeeld.visible ? beeldVan(held.slagBeeld) : null;
    const b = beeldVan(lijf);
    const ko = scene.ko ? 1 : 0;
    // De zonneschijven van De Schutter (Q 13-12: die zag je vriend niet, ook niet in de PvP-arena).
    const sj = (scene.schijven || []).filter((x) => !x.klaar).map((x) => [Math.round(x.x), Math.round(x.y)]);
    // Mijn echte raakvlak (t.o.v. mijn plaatje): zo raakt een vriend in de PvP-arena precies mijn lijf (Q 13-12).
    const rk = held.raakVak;
    const rv = rk ? [Math.round(rk.x - held.x), Math.round(rk.y - held.y), Math.round(rk.width), Math.round(rk.height)] : null;
    const sleutel = JSON.stringify([scene.levelNaam, b, slag, ko, sj]);
    const nu = performance.now();
    if (sleutel === vorige && nu - vorigeTijd < STIL_MS) return;
    if (nu - vorigeTijd < ELKE_MS) return;
    vorige = sleutel; vorigeTijd = nu;
    const v = scene.vaardigheden || {};
    const kr = `${v.schildstoot ? 's' : ''}${v.bliksem ? 'b' : ''}${v.haak ? 'h' : ''}`;
    kamer.stuur('s', { id: kamer.ik.id, naam: kamer.ik.naam, sinds: kamer.ik.sinds, l: scene.levelNaam, b, sl: slag, ko, kr, sj, rv });
  };

  // De anderen tekenen, iets achter de werkelijkheid, vloeiend tussen twee berichtjes in.
  const tekenAnderen = () => {
    const tijd = performance.now() - VERTRAGING;
    kamer.spelers.forEach((speler, id) => {
      const snaps = speler.snaps;
      const laatste = snaps[snaps.length - 1];
      let spook = spoken.get(id);
      // In een ander deel van het spel? Dan zie je hem niet.
      if (!laatste || laatste.l !== scene.levelNaam) { if (spook) spook.lijf.setVisible(false), spook.slag.setVisible(false), spook.naam.setVisible(false), tekenSchijven(spook, []); return; }
      if (!spook) spook = maakSpook(speler);
      // Twee berichtjes rond 'tijd' zoeken.
      let a = snaps[0]; let b = laatste;
      for (let i = snaps.length - 1; i > 0; i--) {
        if (snaps[i - 1].ontvangen <= tijd) { a = snaps[i - 1]; b = snaps[i]; break; }
      }
      const t = b.ontvangen === a.ontvangen ? 1 : Phaser.Math.Clamp((tijd - a.ontvangen) / (b.ontvangen - a.ontvangen), 0, 1);
      // Grote sprong (deur, checkpoint, terug op de kant)? Niet schuiven maar meteen erheen.
      const ver = Math.abs(b.b[2] - a.b[2]) > 80 || Math.abs(b.b[3] - a.b[3]) > 80;
      const x = ver ? b.b[2] : a.b[2] + (b.b[2] - a.b[2]) * t;
      const y = ver ? b.b[3] : a.b[3] + (b.b[3] - a.b[3]) * t;
      const nu = t < 1 ? a : b;
      krachtenVan(laatste.kr);
      const zichtbaar = zetBeeld(spook.lijf, nu.b);
      spook.lijf.setPosition(x, y).setVisible(zichtbaar);
      spook.rv = laatste.rv ? [x + laatste.rv[0], y + laatste.rv[1], laatste.rv[2], laatste.rv[3]] : null;
      if (nu.sl && zetBeeld(spook.slag, nu.sl)) spook.slag.setPosition(nu.sl[2] + (x - nu.b[2]), nu.sl[3] + (y - nu.b[3])).setVisible(true);
      else spook.slag.setVisible(false);
      // Zijn schijven: tussen twee berichtjes in schuiven, net als hijzelf.
      const sa = a.sj || []; const sb = b.sj || [];
      tekenSchijven(spook, sb.map((p, i) => (sa[i] && !ver ? [sa[i][0] + (p[0] - sa[i][0]) * t, sa[i][1] + (p[1] - sa[i][1]) * t] : p)));
      // Ligt hij knock-out? Dan vraagt hij om een knuffel (omlaag bij hem drukken).
      const naamTekst = laatste.ko ? `${speler.naam}\nKnuffel mij!` : speler.naam;
      if (spook.naam.text !== naamTekst) spook.naam.setText(naamTekst).setAlign('center');
      spook.naam.setColor(laatste.ko ? '#ff8fc0' : kamer.kleurVan(id));
      spook.naam.setPosition(Math.round(x), Math.round(spook.lijf.getBounds().top) - 1).setVisible(zichtbaar);
    });
    spoken.forEach((s, id) => { if (!kamer.spelers.has(id)) weg(id); });
  };

  const tekenSchijven = (spook, lijst) => {
    const tex = scene.textures.exists('item_ver') ? 'item_ver' : 'munt';
    while (spook.schijven.length < lijst.length) spook.schijven.push(scene.add.image(0, 0, tex).setDepth(14));
    const tol = Math.abs(Math.cos(performance.now() / 45)) * 0.5 + 0.5;
    spook.schijven.forEach((img, i) => {
      if (i < lijst.length) img.setPosition(Math.round(lijst[i][0]), Math.round(lijst[i][1])).setScale(tol, 1).setVisible(true);
      else img.setVisible(false);
    });
  };

  // Samen (Q 13-12): heeft een vriend een kracht (schildstoot, bliksemworp, rankenhaak), dan kun jij hem hier ook gebruiken.
  const krachtenVan = (kr) => {
    if (!kr || !scene.vaardigheden || (scene.levelData && scene.levelData.zonderKrachten)) return;
    [['s', 'schildstoot'], ['b', 'bliksem'], ['h', 'haak']].forEach(([letter, naam]) => {
      if (!kr.includes(letter) || scene.vaardigheden[naam]) return;
      scene.vaardigheden[naam] = true;
      if (scene.held && scene.held.vaardig) scene.held.vaardig[naam] = true;
    });
  };

  // Mijn bliksem ook bij de anderen te zien (alleen het beeld; de klappen gaan via SamenVechten).
  const opWerp = (held, info) => { if (info) kamer.stuur('bw', { id: kamer.ik.id, l: scene.levelNaam, ...info }); };
  scene.events.on('bliksem-werp', opWerp);
  const uitBw = kamer.opBericht((soort, m) => {
    if (soort !== 'bw' || !m || m.l !== scene.levelNaam || m.id === kamer.ik.id) return;
    scene.time.delayedCall(VERTRAGING, () => bliksemVanVriend(scene, m));   // net als de vriend zelf: iets achter
  });

  const elkBeeld = () => { stuurMij(); tekenAnderen(); };
  scene.events.on('postupdate', elkBeeld);
  scene.events.once('shutdown', () => {
    scene.events.off('postupdate', elkBeeld);
    scene.events.off('bliksem-werp', opWerp);
    uitBw();
    [...spoken.keys()].forEach(weg);
  });
}
