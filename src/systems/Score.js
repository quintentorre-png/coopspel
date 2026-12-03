// Score (Q 1-12): elke vijand die je verslaat geeft punten (zwaardere vijanden meer, een baas veel), munten tellen
// mee, en aan het eind van een deel krijg je een tijdbonus: hoe sneller, hoe meer. Na elk deel een korte uitslag
// (vijanden, munten, tijd, totaal). De beste score per deel bewaren we in deze browser.
const SLEUTEL = 'coopfighter_beste_';

export const PUNTEN = {
  vijand: (v) => 50 + 50 * Math.max(1, (v.soort && v.soort.levens) ?? 2),   // 1 leven: 100, 2: 150, 3: 200 ...
  baas: 2500,
  munt: 10,
  grooteMuntKeer: 10,  // Q 3-12: een grote munt (van 10) telt 10x zo zwaar mee voor de punten
};

export function nieuweScore(scene) {
  scene.score = { vijanden: 0, vijandPunten: 0, baas: 0, tijd: 0, muntExtra: 0 };
}

// Elke frame aanroepen: de klok loopt alleen als je echt speelt (niet in gesprekken of filmpjes).
export function telTijd(scene, dt) {
  if (!scene.score || scene.klaar || scene.inGesprek || scene.doorDeur || scene.ko) return;
  scene.score.tijd += dt;
}

export function totaal(scene) {
  const s = scene.score; if (!s) return 0;
  return s.vijandPunten + s.baas + (scene.munten || 0) * PUNTEN.munt + (s.muntExtra || 0);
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

// Een grote munt (Q 3-12): zijn punten tellen 10x (de munten zelf blijven 10).
export function groteMuntPunten(scene, waarde) {
  if (!scene.score) return;
  scene.score.muntExtra = (scene.score.muntExtra || 0) + waarde * PUNTEN.munt * (PUNTEN.grooteMuntKeer - 1);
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

const lees = (naam) => { try { return parseInt(localStorage.getItem(SLEUTEL + echteNaam(naam)), 10) || 0; } catch (e) { return 0; } };
const schrijf = (naam, n) => { try { localStorage.setItem(SLEUTEL + echteNaam(naam), String(n)); } catch (e) { /* geen opslag */ } };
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
    munten: scene.munten || 0, muntPunten: (scene.munten || 0) * PUNTEN.munt + (scene.score.muntExtra || 0),
    tijd: `${Math.floor(tijd / 60)}:${String(tijd % 60).padStart(2, '0')}`, bonus, totaal: som, beste: Math.max(oud, som), nieuw: som > oud,
  };
  bewaarDeel(scene, scene.score.uitslag);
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

// Wereldrapport (Q 1-12): na de baas van een wereld een rapport over alle delen van die wereld.
// De uitslag van elk deel bewaren we in sessionStorage, want tussen delen laadt de pagina soms opnieuw.
// De kaart start Oost en Noord met een eigen sleutel ('wonen', 'voedsel'); dat is gewoon deel 1.
// (Fix 3-12: daardoor telde deel 1 niet mee en kwam je score nooit op de ranglijst.)
const ECHT = { wonen: 'oost1', voedsel: 'noord1' };
export const echteNaam = (naam) => ECHT[naam] || naam;
// nodig: de delen die je echt speelt (Noord 3 gaat meteen door naar Noord 5). Alleen met al die delen telt de wereld.
export const WERELDEN = [
  { id: 'nieuwwest', kop: 'NIEUW-WEST GEHAALD!', eerste: 'nieuwwest', nodig: ['nieuwwest'], delen: (n) => n === 'nieuwwest' },
  { id: 'zuidoost', kop: 'ZUIDOOST BEVRIJD!', eerste: 'zuidoost1', nodig: ['zuidoost1', 'zuidoost2', 'zuidoost3', 'zuidoost4'], delen: (n) => n.startsWith('zuidoost') },
  { id: 'oost', kop: 'OOST BEVRIJD!', eerste: 'oost1', nodig: ['oost1', 'oost2', 'oost3', 'oost4', 'oost5'], delen: (n) => n.startsWith('oost') },
  { id: 'noord', kop: 'NOORD BEVRIJD!', eerste: 'noord1', nodig: ['noord1', 'noord2', 'noord3', 'noord5'], delen: (n) => n.startsWith('noord') },
  { id: 'centraal', kop: 'AMSTERDAM BEVRIJD!', eerste: 'ij', nodig: ['ij', 'centraal1', 'centraal2', 'centraal3'], delen: (n) => n === 'ij' || n.startsWith('centraal') },
];
export const wereldVan = (naam) => WERELDEN.find((w) => w.delen(echteNaam(naam || ''))) || null;
// Speelde je alle delen van deze wereld (in deze sessie)? Alleen dan gaat de score naar de ranglijst.
export const heleWereld = (w, delen) => !!w && w.nodig.every((n) => (delen || []).some((d) => d.level === n));
const WSLEUTEL = 'coopfighter_wereld_';
const leesDelen = (id) => { try { return JSON.parse(sessionStorage.getItem(WSLEUTEL + id)) || []; } catch (e) { return []; } };
const schrijfDelen = (id, l) => { try { sessionStorage.setItem(WSLEUTEL + id, JSON.stringify(l)); } catch (e) { /* geen opslag */ } };

// Korte naam van een deel: 'Oost 3: het Oostelijk Havengebied' wordt 'Oostelijk Havengebied'.
function korteNaam(scene) {
  let n = String((scene.levelData && scene.levelData.naam) || scene.levelNaam);
  n = n.includes(':') ? n.split(':')[1] : n;
  n = n.split(/,| en /)[0].trim().replace(/^(het|de) /, '');
  n = n.charAt(0).toUpperCase() + n.slice(1);
  return n.length > 22 ? `${n.slice(0, 21)}.` : n;
}

function bewaarDeel(scene, u) {
  const w = wereldVan(scene.levelNaam); if (!w) return;
  const naam = echteNaam(scene.levelNaam);
  const lijst = naam === w.eerste ? [] : leesDelen(w.id).filter((d) => d.level !== naam);
  lijst.push({ level: naam, naam: korteNaam(scene), vijanden: u.vijanden, tijd: u.tijd, bonus: u.bonus, punten: u.totaal });
  schrijfDelen(w.id, lijst);
}

// Beste score van een hele wereld (voor de kaart). Nieuw-West is één deel: dan telt ook de beste score van dat deel.
export function wereldRecord(id) {
  let n = 0;
  try { n = parseInt(localStorage.getItem(`${SLEUTEL}wereld_${id}`), 10) || 0; } catch (e) { /* geen opslag */ }
  const w = WERELDEN.find((x) => x.id === id);
  if (!n && w && w.delen(w.eerste) && w.eerste === id) n = lees(id);
  return n;
}

// Het rapport van de hele wereld (na de baas): alle delen, het totaal en de beste score van die wereld.
export function wereldRapport(scene) {
  const w = wereldVan(scene.levelNaam); if (!w) return null;
  uitslag(scene);
  const delen = leesDelen(w.id);
  const som = delen.reduce((a, d) => a + d.punten, 0);
  let oud = 0;
  try { oud = parseInt(localStorage.getItem(`${SLEUTEL}wereld_${w.id}`), 10) || 0; } catch (e) { /* geen opslag */ }
  if (som > oud) { try { localStorage.setItem(`${SLEUTEL}wereld_${w.id}`, String(som)); } catch (e) { /* geen opslag */ } }
  return { kop: w.kop, delen, totaal: som, beste: Math.max(oud, som), nieuw: som > oud };
}

// Testlink ?level=...&rapport: nepcijfers voor de eerdere delen van deze wereld.
export function proefRapport(scene, alle) {
  const namen = Object.keys(alle);
  const w = wereldVan(scene.levelNaam); if (!w) return;
  const lijst = namen.filter((n) => n !== echteNaam(scene.levelNaam) && !ECHT[n] && w.delen(n)).map((n, i) => ({
    level: n, naam: korteNaam({ levelData: alle[n], levelNaam: n }), vijanden: 8 + i * 3, tijd: `${2 + (i % 2)}:${String(10 + i * 7).padStart(2, '0')}`, bonus: 300 - i * 40, punten: 1800 + i * 450,
  }));
  schrijfDelen(w.id, lijst);
}
