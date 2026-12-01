// De Rankenhaak (beloning na De Grote Grijper, Noord deel 5, Q 30-11): een bonenrank als grijphaak.
// Eigen knop (D; telefoon: knop R). Niet priegelig mikken: hij pakt vanzelf het dichtstbijzijnde
// haakpunt binnen bereik (het punt dat oplicht). Knop vasthouden = slingeren, links/rechts = vaart maken,
// loslaten of springen = wegvliegen met je vaart (en je mag daarna nog een dubbelsprong).
//
// Aan: vaardigheden.haak (bewaard in de registry en in de browser). Testen: ?haak in de link.
// Geven na de baas: geefHaak(scene). Werkt hetzelfde als het bliksemschot (Bliksemschot.js).
//
// Haakpunten in een level:
//   - lijst:  level.haakpunten = [{ x: 40, y: 20 }, ...]   (in tegels; y = rij, het punt komt midden in die tegel)
//   - kaart:  het teken '@' in level.kaart
// Elk punt is een knoop van bonenrank met blaadjes. Werkt in elk level waar je de haak hebt.

const SLEUTEL = 'coopspel_haak';
export const HAAK = {
  BEREIK: 170,      // zo ver (pixels) kan een haakpunt zijn
  MIN_TOUW: 44,     // korter wordt het touw niet
  INHALEN: 70,      // zoveel pixels per seconde trekt de rank je naar het punt (geeft lift)
  DUW: 620,         // zo hard maak je vaart met links/rechts
  MAX_VAART: 300,   // hoogste slingersnelheid (Q 1-12: was 560, toen 430, nu 0,7x daarvan)
  ZET: 150,         // aanhaken zonder vaart: een zetje in de richting waar je kijkt
  LOS_BONUS: 1.12,  // loslaten: een beetje extra vaart
};

export function heeftHaak(scene) {
  if (scene.registry.get('haak')) return true;
  if (new URLSearchParams(location.search).has('haak')) return true;
  try { return localStorage.getItem(SLEUTEL) === '1'; } catch (e) { return false; }
}

export function geefHaak(scene) {
  scene.registry.set('haak', true);
  if (scene.vaardigheden) scene.vaardigheden.haak = true;
  try { localStorage.setItem(SLEUTEL, '1'); } catch (e) { /* alleen deze sessie */ }
}

// Haakpunten neerzetten (vanuit LevelScene, na het bouwen van het level).
export function maakHaakpunten(scene, level) {
  const T = 16;
  const punten = (level.haakpunten || []).map((p) => ({ x: p.x * T + T / 2, y: p.y * T + T / 2, stijl: p.stijl, boven: p.kabelTot != null ? p.kabelTot * T + 14 : null }));
  (level.kaart || []).forEach((rij, y) => {
    for (let x = 0; x < rij.length; x++) if (rij[x] === '@') punten.push({ x: x * T + T / 2, y: y * T + T / 2 });
  });
  scene.haakpunten = punten.map((p) => ({ ...p, beeld: tekenPunt(scene, p, p.stijl || level.haakStijl || 'kraanhaak') }));
  tekenKabelbaan(scene, scene.haakpunten.filter((p) => (p.stijl || level.haakStijl) === 'gondel'));
  scene.haakRank = scene.add.graphics().setDepth(9);
  scene.haakDoel = scene.add.graphics().setDepth(9);
}

// Q 1-12: geen groene bolletjes meer, maar iets dat in de omgeving hoort (level.haakStijl, of per punt 'stijl'):
//   'lamp'      moderne hanglamp aan een staalkabel (plein bij Zuid)
//   'kraanhaak' gele haak van een bouw- of havenkraan aan een ketting (IJ, bouwput op het Rokin; ook de standaard)
//   'lus'       een handgreep aan de stang in de metro
//   'gondel'    een cabine van de kabelbaan over het IJ (de IJbaan); de kabel loopt van cabine naar cabine
// kabelTot (tegels, per punt) = waar de kabel/ketting ophoudt, bijv. onder de kraanarm. Anders loopt hij het beeld uit.
function tekenPunt(scene, p, stijl) {
  const g = scene.add.graphics().setDepth(2);
  const top = p.boven ?? p.y - 420;
  if (stijl === 'kraanhaak') {
    for (let y = top; y < p.y - 16; y += 6) {   // ketting: om en om een staande en een liggende schakel
      const staand = Math.round((y - top) / 6) % 2 === 0;
      g.fillStyle(0x1a1423).fillRect(p.x - (staand ? 2 : 3), y, staand ? 4 : 6, 6);
      g.fillStyle(0x9a96a3).fillRect(p.x - (staand ? 1 : 2), y + 1, staand ? 2 : 4, 4);
    }
    // het haakblok: geel met zwarte strepen
    g.fillStyle(0x1a1423).fillRect(p.x - 7, p.y - 17, 14, 11);
    g.fillStyle(0xf2b33d).fillRect(p.x - 6, p.y - 16, 12, 9);
    g.fillStyle(0x1a1423).fillRect(p.x - 4, p.y - 16, 2, 9).fillRect(p.x + 2, p.y - 16, 2, 9);
    g.fillStyle(0x6e6a7c).fillRect(p.x - 1, p.y - 7, 3, 3);
    // de haak zelf
    g.lineStyle(4, 0x1a1423).beginPath().arc(p.x + 1, p.y + 1, 4, Math.PI * 1.1, Math.PI * 0.75, false).strokePath();
    g.lineStyle(2, 0xc8cfda).beginPath().arc(p.x + 1, p.y + 1, 4, Math.PI * 1.1, Math.PI * 0.75, false).strokePath();
    return g;
  }
  if (stijl === 'lus') {
    // handgreep in de metro: stang aan het plafond, een riem en een driehoekige greep
    const st = p.boven ?? p.y - 20;
    g.fillStyle(0x1a1423).fillRect(p.x - 10, st - 3, 20, 5); g.fillStyle(0xc8cfda).fillRect(p.x - 10, st - 2, 20, 2);
    g.fillStyle(0x1a1423).fillRect(p.x - 2, st, 4, p.y - st - 4); g.fillStyle(0xf2b33d).fillRect(p.x - 1, st, 2, p.y - st - 4);
    g.lineStyle(3, 0x1a1423).strokeTriangle(p.x, p.y - 5, p.x - 5, p.y + 4, p.x + 5, p.y + 4);
    g.lineStyle(1, 0xefeae0).strokeTriangle(p.x, p.y - 5, p.x - 5, p.y + 4, p.x + 5, p.y + 4);
    return g;
  }
  if (stijl === 'lamp') {
    // Zuid (Q 1-12): een moderne hanglamp aan een staalkabel boven het plein; je haakt aan de ring eronder.
    g.lineStyle(3, 0x1a1423).lineBetween(p.x, top, p.x, p.y - 12);
    g.lineStyle(1, 0x9a96a3).lineBetween(p.x, top, p.x, p.y - 12);
    g.fillStyle(0x1a1423).fillRect(p.x - 10, p.y - 13, 20, 8);
    g.fillStyle(0x4a4458).fillRect(p.x - 9, p.y - 12, 18, 5); g.fillStyle(0x6e6a7c).fillRect(p.x - 9, p.y - 12, 18, 1);
    g.fillStyle(0xfff4b0).fillRect(p.x - 8, p.y - 7, 16, 2);
    g.fillStyle(0xfff4b0, 0.18).fillTriangle(p.x - 8, p.y - 6, p.x + 8, p.y - 6, p.x + 16, p.y + 16).fillTriangle(p.x - 8, p.y - 6, p.x - 16, p.y + 16, p.x + 16, p.y + 16);
    g.lineStyle(3, 0x1a1423).strokeCircle(p.x, p.y, 4);
    g.lineStyle(1, 0xf2b33d).strokeCircle(p.x, p.y, 4);
    return g;
  }
  if (stijl === 'gondel') {
    // IJ: een rode kabelbaancabine; de hanger loopt naar de kabel (zie tekenKabelbaan), je haakt aan de beugel eronder.
    g.fillStyle(0x1a1423).fillRect(p.x - 2, p.y - 24, 4, 9).fillRect(p.x - 6, p.y - 26, 12, 4);
    g.fillStyle(0x9a96a3).fillRect(p.x - 1, p.y - 24, 2, 9).fillRect(p.x - 5, p.y - 25, 10, 2);
    g.fillStyle(0x1a1423).fillRect(p.x - 9, p.y - 16, 18, 13);
    g.fillStyle(0xc8423a).fillRect(p.x - 8, p.y - 15, 16, 11);
    g.fillStyle(0xe2685a).fillRect(p.x - 8, p.y - 15, 16, 1);
    g.fillStyle(0x9fd3e6).fillRect(p.x - 6, p.y - 13, 5, 4).fillRect(p.x + 1, p.y - 13, 5, 4);
    g.fillStyle(0xefeae0).fillRect(p.x - 6, p.y - 13, 1, 1).fillRect(p.x + 1, p.y - 13, 1, 1);
    g.fillStyle(0x8c2a2a).fillRect(p.x - 8, p.y - 6, 16, 2);
    g.lineStyle(3, 0x1a1423).beginPath().arc(p.x, p.y - 2, 4, 0, Math.PI, false).strokePath();
    g.lineStyle(1, 0xf2b33d).beginPath().arc(p.x, p.y - 2, 4, 0, Math.PI, false).strokePath();
    return g;
  }
  g.destroy();
  return tekenPunt(scene, p, 'kraanhaak');
}

// De kabel van de kabelbaan: van cabine naar cabine (buren binnen 16 tegels en 3 rijen), aan de uiteinden schuin omhoog naar een mast buiten beeld.
function tekenKabelbaan(scene, punten) {
  if (!punten.length) return;
  const g = scene.add.graphics().setDepth(1.9);
  const ps = [...punten].sort((a, b) => a.x - b.x);
  const buur = (p, kant) => ps.filter((q) => q !== p && Math.sign(q.x - p.x) === kant && Math.abs(q.x - p.x) <= 256 && Math.abs(q.y - p.y) <= 48)
    .sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0];
  const lijn = (x1, y1, x2, y2) => {
    // een beetje doorhangen (parabool)
    const zak = Math.min(12, Math.abs(x2 - x1) / 16); const N = 10;
    const pt = (i) => { const t = i / N; return [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t + zak * 4 * t * (1 - t)]; };
    [[3, 0x1a1423], [1, 0x9a96a3]].forEach(([d, k]) => { g.lineStyle(d, k); for (let i = 0; i < N; i++) { const a = pt(i); const b = pt(i + 1); g.lineBetween(a[0], a[1], b[0], b[1]); } });
  };
  ps.forEach((p) => {
    const r = buur(p, 1); const l = buur(p, -1);
    if (r) lijn(p.x, p.y - 25, r.x, r.y - 25);
    if (!r) lijn(p.x, p.y - 25, p.x + 220, p.y - 260);
    if (!l) lijn(p.x - 220, p.y - 260, p.x, p.y - 25);
  });
  return g;
}

// Het punt dat de haak zou pakken: dichtbij, liefst boven je en de kant op die je kijkt.
export function zoekHaakpunt(scene) {
  const h = scene.held; if (!scene.haakpunten || !scene.haakpunten.length) return null;
  const cy = h.body.center.y;
  let beste = null; let score = Infinity;
  scene.haakpunten.forEach((p) => {
    if (p === scene.haakVorige && scene.time.now < scene.haakVorigeTot) return; // net losgelaten: liever de volgende
    const d = Phaser.Math.Distance.Between(h.x, cy, p.x, p.y);
    if (d > HAAK.BEREIK || p.y > cy + 24) return;
    let s = d;
    if (Math.sign(p.x - h.x) === h.kijkt) s -= 40;   // liever vooruit
    if (p.y < cy - 20) s -= 20;                       // liever boven je
    if (s < score) { score = s; beste = p; }
  });
  return beste;
}

// Elke frame vanuit LevelScene.
export function werkHaakBij(scene, dt) {
  const h = scene.held; const b = scene.besturing;
  if (!scene.haakpunten) return;
  const aan = scene.vaardigheden && scene.vaardigheden.haak;
  const doel = aan && !h.aanHaak ? zoekHaakpunt(scene) : null;
  tekenDoel(scene, doel);
  if (!aan) return;
  if (!h.aanHaak) {
    if (b.net('haak') && doel && !h.knuffelt && !h.klimt && !(h.opstaan > 0)) haakAan(scene, doel);
  } else if (!b.vast('haak') || b.net('spring') || h.opstaan > 0 || !h.active) {
    laatLos(scene, b.net('spring'));
  } else {
    slinger(scene, dt, b);
  }
  tekenRank(scene);
}

function haakAan(scene, p) {
  const h = scene.held;
  const dx = h.x - p.x; const dy = h.body.center.y - p.y;
  const L = Math.max(HAAK.MIN_TOUW, Math.hypot(dx, dy));
  const th = Math.atan2(dx, dy);
  // Vaart langs de cirkel overnemen; heb je bijna geen vaart, dan krijg je een zetje.
  const tx = Math.cos(th); const ty = -Math.sin(th);
  let v = h.body.velocity.x * tx + h.body.velocity.y * ty;
  if (Math.abs(v) < HAAK.ZET) v = (Math.sign(v) || (Math.sign(p.x - h.x) * Math.sign(tx)) || h.kijkt) * HAAK.ZET;
  h.aanHaak = { p, L, w: v / L };
  h.body.setAllowGravity(false);
  h.dashKlaar = true;
  if (scene.anims.exists('held_springen')) h.play('held_springen', true);
}

function slinger(scene, dt, b) {
  const h = scene.held; const a = h.aanHaak; const p = a.p;
  const dx = h.x - p.x; const dy = h.body.center.y - p.y;
  const d = Math.max(1, Math.hypot(dx, dy));
  const th = Math.atan2(dx, dy);
  const g = 900;
  const stuur = (b.vast('rechts') ? 1 : 0) - (b.vast('links') ? 1 : 0);
  // Slingeren: zwaartekracht langs de cirkel, plus duwen met links/rechts (in de richting waar je heen wilt).
  a.w += (-(g / a.L) * Math.sin(th) + stuur * HAAK.DUW * Math.cos(th) / a.L) * dt;
  a.w *= 1 - 0.12 * dt;
  a.w = Phaser.Math.Clamp(a.w, -HAAK.MAX_VAART / a.L, HAAK.MAX_VAART / a.L);
  a.L = Math.max(HAAK.MIN_TOUW, a.L - HAAK.INHALEN * dt);
  // Tegen een muur of de grond: vaart grotendeels kwijt.
  if (h.body.blocked.left || h.body.blocked.right || h.body.blocked.down) a.w *= 0.6;
  const vt = a.L * a.w;
  const tx = Math.cos(th); const ty = -Math.sin(th);
  const terug = (a.L - d) * 10; // op de cirkel blijven
  h.setVelocity(vt * tx + terug * dx / d, vt * ty + terug * dy / d);
  if (Math.abs(vt) > 20) h.kijkt = Math.sign(vt * tx) || h.kijkt;
  h.setFlipX(h.kijkt < 0);
}

function laatLos(scene, metSprong) {
  const h = scene.held;
  scene.haakVorige = h.aanHaak.p; scene.haakVorigeTot = scene.time.now + 500;
  h.aanHaak = null;
  if (!h.body) return;
  h.body.setAllowGravity(true);
  let vx = h.body.velocity.x * HAAK.LOS_BONUS; let vy = h.body.velocity.y * HAAK.LOS_BONUS;
  if (metSprong) vy = Math.min(vy, 0) - 160; // springen bij loslaten: extra omhoog
  if (vy < 0) h.lanceerMax = Math.max(-vy, h.lanceerMax || 0);
  h.body.setMaxVelocityY(Math.max(420, -vy));
  h.setVelocity(vx, vy);
  h.luchtVaart = Math.abs(vx);
  h.luchtSprongen = h.vaardig && h.vaardig.dubbelsprong ? 1 : 0;
  h.dashKlaar = true;
  if (scene.haakRank) scene.haakRank.clear();
}

function tekenRank(scene) {
  const g = scene.haakRank; const h = scene.held; g.clear();
  if (!h.aanHaak) return;
  const p = h.aanHaak.p; const hx = h.x + h.kijkt * 4; const hy = h.body.top + 10;
  g.lineStyle(3, 0x1a1423, 1).lineBetween(hx, hy, p.x, p.y);
  g.lineStyle(1, 0x5fa04a, 1).lineBetween(hx, hy, p.x, p.y);
  const n = Math.floor(Math.hypot(p.x - hx, p.y - hy) / 14);
  for (let i = 1; i < n; i++) {
    const x = hx + (p.x - hx) * i / n; const y = hy + (p.y - hy) * i / n;
    g.fillStyle(0x77b35a).fillEllipse(x + (i % 2 ? 3 : -3), y, 5, 3);
  }
}

function tekenDoel(scene, p) {
  const g = scene.haakDoel; g.clear();
  if (!p) return;
  const t = scene.time.now / 120;
  g.lineStyle(1, 0xfff4b0, 0.6 + Math.sin(t) * 0.4).strokeCircle(p.x, p.y, 10 + Math.sin(t) * 1.5);
}
