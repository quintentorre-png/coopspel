// Score (Q 1-12): elke vijand die je verslaat geeft punten (zwaardere vijanden meer, een baas veel), munten tellen
// mee, en aan het eind van een deel krijg je een tijdbonus: hoe sneller, hoe meer. Na elk deel een korte uitslag
// (vijanden, munten, tijd, totaal). De beste score per deel bewaren we in deze browser.
const SLEUTEL = 'coopfighter_beste_';

export const PUNTEN = {
  vijand: (v) => 50 + 50 * Math.max(1, (v.soort && v.soort.levens) ?? 2),   // 1 leven: 100, 2: 150, 3: 200 ...
  baas: 2500,
  munt: 10,
};

export function nieuweScore(scene) {
  scene.score = { vijanden: 0, vijandPunten: 0, baas: 0, tijd: 0 };
}

// Elke frame aanroepen: de klok loopt alleen als je echt speelt (niet in gesprekken of filmpjes).
export function telTijd(scene, dt) {
  if (!scene.score || scene.klaar || scene.inGesprek || scene.doorDeur || scene.ko) return;
  scene.score.tijd += dt;
}

export function totaal(scene) {
  const s = scene.score; if (!s) return 0;
  return s.vijandPunten + s.baas + (scene.munten || 0) * PUNTEN.munt;
}

// Punten erbij, met een klein "+100" dat omhoog zweeft.
export function geefPunten(scene, punten, x, y) {
  if (!scene.score || !punten) return;
  if (x !== undefined) {
    const t = scene.add.text(x, y, `+${punten}`, {
      fontFamily: 'monospace', fontSize: '6px', color: '#ffe14a', stroke: '#1a1423', strokeThickness: 3,
    }).setOrigin(0.5, 1).setDepth(45);
    scene.tweens.add({ targets: t, y: y - 18, alpha: { from: 1, to: 0 }, duration: 900, ease: 'Sine.easeOut', onComplete: () => t.destroy() });
  }
  if (scene.hud && scene.hud.werkBij) scene.hud.werkBij();
}

export function vijandVerslagen(scene, v) {
  if (!scene.score || v.scoreGeteld) return;
  v.scoreGeteld = true;
  const p = PUNTEN.vijand(v);
  scene.score.vijanden += 1;
  scene.score.vijandPunten += p;
  geefPunten(scene, p, v.x, (v.body ? v.body.top : v.y) - 4);
}

export function baasVerslagen(scene) {
  if (!scene.score || scene.score.baas) return;
  scene.score.baas = PUNTEN.baas;
  geefPunten(scene);
}

// Tijdbonus: een "goede tijd" hangt af van hoe lang het deel is (ongeveer 0,9 sec per tegel breed).
export function tijdBonus(scene) {
  const tegels = (scene.lvl && scene.lvl.breedte ? scene.lvl.breedte / 16 : 200);
  const goed = Math.max(60, tegels * 0.9);
  const over = goed - scene.score.tijd;
  return Math.max(0, Math.round(over * 20 / 10) * 10);
}

const lees = (naam) => { try { return parseInt(localStorage.getItem(SLEUTEL + naam), 10) || 0; } catch (e) { return 0; } };
const schrijf = (naam, n) => { try { localStorage.setItem(SLEUTEL + naam, String(n)); } catch (e) { /* geen opslag */ } };
export const besteScore = (naam) => lees(naam);

// De uitslag van dit deel: rekent de tijdbonus mee en bewaart een nieuwe beste score.
export function uitslag(scene) {
  if (!scene.score) return null;
  if (scene.score.uitslag) return scene.score.uitslag;
  const bonus = tijdBonus(scene);
  const som = totaal(scene) + bonus;
  const oud = lees(scene.levelNaam);
  if (som > oud) schrijf(scene.levelNaam, som);
  const tijd = Math.round(scene.score.tijd);
  scene.score.uitslag = {
    vijanden: scene.score.vijanden, vijandPunten: scene.score.vijandPunten + scene.score.baas,
    munten: scene.munten || 0, muntPunten: (scene.munten || 0) * PUNTEN.munt,
    tijd: `${Math.floor(tijd / 60)}:${String(tijd % 60).padStart(2, '0')}`, bonus, totaal: som, beste: Math.max(oud, som), nieuw: som > oud,
  };
  return scene.score.uitslag;
}

export function uitslagTekst(u) {
  if (!u) return '';
  const r = (a, b) => `${a.padEnd(15)}${String(b).padStart(6)}`;
  return [
    r(`vijanden x${u.vijanden}`, u.vijandPunten),
    r(`munten x${u.munten}`, u.muntPunten),
    r(`tijd ${u.tijd}`, `+${u.bonus}`),
    '---------------------',
    r('TOTAAL', u.totaal),
    u.nieuw ? 'nieuwe beste score!' : r('beste', u.beste),
  ].join('\n');
}
