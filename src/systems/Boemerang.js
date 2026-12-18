// De zonneschijven van De Schutter (Q 1-12): twee boemerangs. Slaan = een schijf gooien; hij vliegt een stuk
// vooruit (of omhoog, of laag over de grond als je bukt), keert om en komt terug naar je hand.
// Onderweg, heen én terug, raakt hij vijanden, projectielen, dozen en bazen. Pas als er een terug is kun
// je weer gooien (je hebt er twee).
import { geluid } from '../geluid/Geluid.js';

const HEEN = { SNELHEID: 330, AFSTAND: 120, OMHOOG: 95 };
const TERUG = { SNELHEID: 360, PAK: 12, MAX_MS: 2600 };
const WACHT_MS = 70;
export const PVP_SNEL = 0.65;   // Q 13-12: in de PvP-arena vliegt de schijf langzamer   // de arm zwaait eerst, dan pas los

export function maakBoemerang(scene) {
  scene.schijven = [];
  // Q 2-12: De Schutter had soms maar één schijf. Oorzaak: bij elke herstart (dood, checkpoint, volgend deel) kwam er
  // nóg een luisteraar bij, zodat één worp als twee telde. Nu gaat de luisteraar bij het afsluiten weer weg.
  const opGooi = (held) => {
    held.schijvenUit = (held.schijvenUit || 0) + 1;
    const ronde = held.schijfRonde || 0;
    scene.time.delayedCall(WACHT_MS / ((held.fig && held.fig.worp) || 1), () => gooi(scene, held, ronde));
  };
  scene.events.on('gooi-schijf', opGooi);
  scene.events.once('shutdown', () => scene.events.off('gooi-schijf', opGooi));
}

function gooi(scene, held, ronde) {
  // Ging de worp toch niet door (held weg, of alle schijven net teruggehaald)? Dan telt hij ook niet mee.
  if ((held.schijfRonde || 0) !== ronde) return;   // teller is al op nul gezet
  if (!held.active) { held.schijvenUit = Math.max(0, (held.schijvenUit || 0) - 1); return; }
  const omhoog = held.omhoogSlag; const laag = held.bukSlag;
  const kant = held.kijkt;
  const b = held.body;
  const x = held.x + (omhoog ? kant * 4 : kant * 14);
  const y = omhoog ? b.top - 6 : laag ? b.bottom - 8 : b.top + 12;
  const beeld = scene.add.image(x, y, scene.textures.exists('item_ver') ? 'item_ver' : 'munt').setDepth(14);
  const s = {
    beeld, x, y, rx: omhoog ? 0 : kant, ry: omhoog ? -1 : 0, weg: 0, max: omhoog ? HEEN.OMHOOG : HEEN.AFSTAND,
    held, terug: false, tijd: 0, vlak: new Phaser.Geom.Rectangle(0, 0, 18, 12), kracht: 1,
    snel: ((held.fig && held.fig.worp) || 1) * (scene.levelData && scene.levelData.pvp ? PVP_SNEL : 1),   // De Schutter: 0,8x zo snel (Q 2-12), in de PvP-arena nog langzamer (Q 13-12)
  };
  scene.schijven.push(s);
  geluid.effect('dash', { toon: 1.6, volume: 0.5 });
}

// Elke frame vanuit LevelScene.
export function werkBoemerangBij(scene, dt) {
  if (!scene.schijven || !scene.schijven.length) return;
  scene.schijven.forEach((s) => {
    const held = s.held && s.held.active ? s.held : scene.held;   // twee spelers: de schijf gaat terug naar wie hem gooide
    s.tijd += dt * 1000;
    if (!s.terug) {
      // Heen: snel weg, op het eind even afremmen.
      const rest = 1 - s.weg / s.max;
      const stap = HEEN.SNELHEID * s.snel * (0.35 + 0.65 * rest) * dt;
      s.x += s.rx * stap; s.y += s.ry * stap; s.weg += stap;
      const t = scene.lvl && scene.lvl.laag && scene.lvl.laag.getTileAtWorldXY(s.x + s.rx * 6, s.y + s.ry * 6);
      if (s.weg >= s.max || (t && t.collides)) s.terug = true;
    } else {
      // Terug: recht naar de hand van de held, steeds sneller.
      const dx = held.x - s.x; const dy = (held.body.top + 14) - s.y; const d = Math.hypot(dx, dy) || 1;
      const stap = TERUG.SNELHEID * s.snel * Math.min(1.6, 0.6 + s.tijd * s.snel / 900) * dt;
      if (d <= Math.max(TERUG.PAK, stap) || s.tijd > TERUG.MAX_MS / s.snel) { vang(scene, held, s); return; }
      s.x += (dx / d) * stap; s.y += (dy / d) * stap;
    }
    s.beeld.setPosition(Math.round(s.x), Math.round(s.y));
    // Draaien: een platte schijf die tolt (breed, smal, breed).
    s.beeld.setScale(Math.abs(Math.cos(s.tijd / 45)) * 0.5 + 0.5, 1);
    if (Math.random() < 0.6) spoor(scene, s);
    s.vlak.setPosition(s.x - s.vlak.width / 2, s.y - s.vlak.height / 2);
    const vanX = s.x - (s.rx || (s.terug ? -1 : 1)) * 40;
    scene.vijanden.controleerSlag(s.vlak, vanX, s.kracht);
    // Onverwoestbare dingen (een fatbike, Q 1-12) kaatsen de schijf meteen terug.
    if (!s.terug && scene.vijanden.lijst.some((v) => v.active && v.visible && v.body.enable && v.soort.onkwetsbaar && !v.soort.vriendelijk
      && !v.soort.draagbaar && Phaser.Geom.Intersects.RectangleToRectangle(s.vlak, v.getBounds()))) {
      s.terug = true; s.tijd = Math.max(s.tijd, 400);
      const k = scene.add.circle(s.x, s.y, 4, 0xffffff).setDepth(20);
      scene.tweens.add({ targets: k, alpha: 0, scale: 2.2, duration: 160, onComplete: () => k.destroy() });
    }
    if (scene.baas) scene.baas.raakSlag(s.vlak);
    scene.lvl.blokken.getChildren().forEach((blok) => {
      if (blok.active && Phaser.Geom.Intersects.RectangleToRectangle(s.vlak, blok.getBounds())) scene.breekBlok(blok);
    });
  });
  scene.schijven = scene.schijven.filter((s) => !s.klaar);
}

function vang(scene, held, s) {
  s.klaar = true;
  s.beeld.destroy();
  held.schijvenUit = Math.max(0, (held.schijvenUit || 0) - 1);
  geluid.effect('munt', { toon: 1.8, volume: 0.2 });
}

function spoor(scene, s) {
  const p = scene.add.rectangle(s.x + Phaser.Math.Between(-4, 4), s.y + Phaser.Math.Between(-2, 2), 2, 2,
    Phaser.Math.RND.pick([0x9ee6ff, 0x3aa0ff, 0xffffff])).setDepth(13);
  scene.tweens.add({ targets: p, alpha: 0, duration: 220, onComplete: () => p.destroy() });
}

// Bij wisselen of opnieuw beginnen: alle schijven meteen terug.
export function haalSchijvenTerug(scene) {
  (scene.schijven || []).forEach((s) => { if (!s.klaar) { s.klaar = true; s.beeld.destroy(); } });
  scene.schijven = [];
  [scene.held, scene.speler2 && scene.speler2.held].forEach((h) => {
    if (h) { h.schijvenUit = 0; h.schijfRonde = (h.schijfRonde || 0) + 1; }
  });
}
