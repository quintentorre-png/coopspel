// Zwart-witte wapens (Q 2-12): met Radicale Hoop krijgen de wapens van alle figuren de kleur van de hoopvlam.
// Zwart, met witte glans en een witte rand eromheen. Het zwaard van De Sterke, de handschoenen van De Snelle en
// de schijven van De Schutter.
//
// Hoe: de beelden worden na het laden (BootScene) één keer overgeschilderd. Per figuur een regel welke pixels bij het
// wapen horen (kleur), en bij De Sterke tellen kleuren die ook in zijn beelden zonder zwaard (held_*) zitten niet mee
// (zijn spijkerbroek, zijn huid). Testen: ?hoop in de link (ook ?hoop&figuur=snel).
import { heeftHoop, inArena } from './Hoop.js';

const hsv = (r, g, b) => {
  const max = Math.max(r, g, b); const min = Math.min(r, g, b); const d = max - min;
  let h = 0;
  if (d) {
    if (max === r) h = ((g - b) / d) % 6; else if (max === g) h = (b - r) / d + 2; else h = (r - g) / d + 4;
    h /= 6; if (h < 0) h += 1;
  }
  return [h, max ? d / max : 0, max / 255];
};

const REGELS = {
  sterk: (h, s, v) => s >= 0.45 && v >= 0.5,   // het regenboogzwaard
  snel: (h, s, v) => (h >= 0.095 && h <= 0.16 && s >= 0.35 && v >= 0.85) || (h >= 0.03 && h < 0.095 && s >= 0.6 && v >= 0.85),   // goud
  ver: (h, s, v) => h >= 0.49 && h <= 0.66 && s >= 0.3 && v >= 0.7,   // blauwe zonneschijven
};

// Huid, lippen, haar en spijkerbroek van De Sterke in de zwaardbeelden.
const LIJF_STERK = [[77, 129, 180], [52, 82, 128], [131, 62, 45], [198, 123, 87], [221, 154, 112], [162, 100, 71], [220, 130, 80]]
  .map(([r, g, b]) => (r << 16) | (g << 8) | b);

const pixels = (tex) => {
  const img = tex.getSourceImage();
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0);
  return { c, ctx, data: ctx.getImageData(0, 0, c.width, c.height) };
};

// Alle kleuren in de beelden zonder wapen (zodat die niet zwart-wit worden).
function palet(scene, sleutels) {
  const p = new Set();
  sleutels.forEach((k) => {
    if (!scene.textures.exists(k)) return;
    const d = pixels(scene.textures.get(k)).data.data;
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 30) p.add((d[i] << 16) | (d[i + 1] << 8) | d[i + 2]);
  });
  return p;
}

function schilder(scene, sleutel, regel, lichaam, donkerRand = false) {
  if (!scene.textures.exists(sleutel)) return;
  const tex = scene.textures.get(sleutel);
  if (tex.hoopZw) return;
  tex.hoopZw = true;
  const { c, ctx, data } = pixels(tex);
  const d = data.data; const B = c.width; const H = c.height;
  const wapen = new Uint8Array(B * H);
  for (let i = 0, n = 0; i < d.length; i += 4, n++) {
    if (d[i + 3] < 30) continue;
    const r = d[i]; const g = d[i + 1]; const b = d[i + 2];
    if (lichaam && lichaam.has((r << 16) | (g << 8) | b)) continue;
    const [h, s, v] = hsv(r, g, b);
    if (!regel(h, s, v)) continue;
    const l = 0.3 * r + 0.59 * g + 0.11 * b;
    const k = l > 225 ? 255 : l > 170 ? 70 : 22;   // bijna alles zwart, alleen de glans wit
    d[i] = d[i + 1] = d[i + 2] = k; d[i + 3] = 255;
    wapen[n] = 1;
  }
  // Een witte rand om het wapen heen, zoals om de hoopvlam. Bij de handschoenen en de schijven (Q 2-12: frisbees
  // houden een wit randje) wordt ook hun donkere omlijning wit, anders zie je de rand niet.
  const donker = (n) => d[n * 4 + 3] >= 30 && Math.max(d[n * 4], d[n * 4 + 1], d[n * 4 + 2]) < 80;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < B; x++) {
      const n = y * B + x;
      if (wapen[n] || (d[n * 4 + 3] >= 30 && !(donkerRand && donker(n)))) continue;
      if ((x > 0 && wapen[n - 1]) || (x < B - 1 && wapen[n + 1]) || (y > 0 && wapen[n - B]) || (y < H - 1 && wapen[n + B])) {
        d[n * 4] = d[n * 4 + 1] = d[n * 4 + 2] = 255; d[n * 4 + 3] = 255;
      }
    }
  }
  ctx.putImageData(data, 0, 0);
  const bron = tex.source[0];
  bron.image = c; bron.isCanvas = true;
  bron.update();
}

export function hoopWapens(scene) {
  if (!heeftHoop() || inArena()) return;
  const tm = scene.textures;
  const sleutels = tm.getTextureKeys();
  const lichaam = palet(scene, sleutels.filter((k) => /^held_/.test(k)));
  // De zwaardbeelden (heldz_*) hebben andere tinten huid, haar en spijkerbroek dan held_*: die nooit zwart-wit maken
  // (Q 2-12: anders werd de mond van De Sterke raar zwart).
  LIJF_STERK.forEach((c) => lichaam.add(c));
  // Q 3-12: ook het zwaai-blad (de groet van de maatjes), anders springt het wapen daar terug naar het oude.
  sleutels.filter((k) => /^heldz_/.test(k)).concat(['zwaard', 'zwaai_sterk']).forEach((k) => schilder(scene, k, REGELS.sterk, lichaam));
  ['snel', 'ver'].forEach((id) => {
    [`fig_${id}_za`, `fig_${id}_zg`, `fig_${id}_zh`, `item_${id}`, `zwaai_${id}`].forEach((k) => schilder(scene, k, REGELS[id], null, true));
  });
}
