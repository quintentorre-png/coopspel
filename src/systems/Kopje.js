// Waar zit de bovenkant van iemands hoofd? (Q 1-12: tekstjes altijd boven het hoofd, nooit op het karakter.)
// Het raakvlak (body) is vaak kleiner dan het plaatje (fatbiker, opschaler met kom), en het plaatje zelf
// heeft vaak lege ruimte erboven. Daarom kijken we per frame naar de eerste rij met echte pixels.

const cache = new Map();

// Eerste niet-doorzichtige rij in een frame (in pixels vanaf de bovenkant van het frame), of null.
function eersteRij(scene, key, frameNaam) {
  const id = `${key}|${frameNaam}`;
  if (cache.has(id)) return cache.get(id);
  let rij = null;
  try {
    const tex = scene.textures.get(key);
    const fr = tex && tex.get(frameNaam);
    const bron = fr && fr.source && fr.source.image;
    if (fr && bron && bron.width) {
      const c = document.createElement('canvas');
      c.width = fr.cutWidth; c.height = fr.cutHeight;
      const ctx = c.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(bron, fr.cutX, fr.cutY, fr.cutWidth, fr.cutHeight, 0, 0, fr.cutWidth, fr.cutHeight);
      const d = ctx.getImageData(0, 0, fr.cutWidth, fr.cutHeight).data;
      zoek: for (let y = 0; y < fr.cutHeight; y++) {
        for (let x = 0; x < fr.cutWidth; x++) if (d[(y * fr.cutWidth + x) * 4 + 3] > 40) { rij = y + (fr.y || 0); break zoek; }
      }
    }
  } catch (e) { rij = null; }
  cache.set(id, rij);
  return rij;
}

// De hoogste y (wereld) van wat je van iemand ziet: de bovenkant van het hoofd.
export function bovenkant(wie) {
  const scene = wie.scene;
  let top = Infinity;
  if (wie.body && wie.body.enable !== false) top = wie.body.top;
  if (wie.texture && wie.frame && scene && !wie.angle) {
    const rij = eersteRij(scene, wie.texture.key, wie.frame.name);
    const schaal = Math.abs(wie.scaleY || 1);
    const boven = wie.y - wie.displayHeight * wie.originY;
    if (rij != null) top = Math.min(top, wie.flipY ? boven + (wie.frame.realHeight - rij) * schaal : boven + rij * schaal);
  }
  if (top === Infinity) top = wie.getBounds ? wie.getBounds().top : wie.y;
  return top;
}
