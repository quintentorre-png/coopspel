// Achtergrond in lagen voor de arena's (Q 2-12, ronde 3), zoals in de rest van het spel: hoe verder weg, hoe
// langzamer een laag meeschuift. In het hoofdspel staan de lagen vast aan het scherm (scrollFactor), maar de arena
// zoomt uit als je af bent; dan zou zo'n laag als een postzegel in het midden hangen. Daarom staan ze hier in de
// wereld en schuiven we ze zelf: als de camera in het midden van de arena kijkt, staat elke laag precies zoals
// getekend; kijkt hij naar links of rechts, dan blijft een verre laag een beetje achter.
// In lijst.json: een laag met "arena": true. factor = hoe hard hij meeschuift (0 = staat stil, 1 = vast aan de
// wereld); onder = onderkant van de laag in pixels van de arena (standaard de onderkant van de arena).
export function arenaLagen(s) {
  const art = s.registry.get('art');
  const lvl = s.lvl;
  if (!art || !art.lagen || !lvl) return () => {};
  const lagen = [];
  art.lagen.forEach((l, i) => {
    if (!l.arena) return;
    const im = s.children.list.find((c) => c.texture && c.texture.key === `art_laag_${i}`);
    if (!im) return;
    im.setScrollFactor(1).setOrigin(0.5, 1);
    im.setScale(1);
    lagen.push({ im, f: l.factor ?? 0.5, fy: l.factorY ?? l.factor ?? 0.5, y: l.onder ?? lvl.hoogte });
  });
  if (!lagen.length) return () => {};
  const W = lvl.breedte; const H = lvl.hoogte;
  // In het spel kijkt de camera meestal onderin; daar staat alles zoals getekend.
  const y0 = H - 112;
  const cam = s.cameras.main;
  const zet = () => {
    const m = cam.midPoint;
    lagen.forEach(({ im, f, fy, y }) => {
      im.x = Math.round(W / 2 + (m.x - W / 2) * (1 - f));
      im.y = Math.round(y + (m.y - y0) * (1 - fy));
    });
  };
  // Als de camera een speler volgt, rekent hij pas vlak voor het tekenen uit waar hij kijkt: dan meteen bijzetten
  // (anders loopt de achtergrond een beeldje achter en trilt hij). Bij uitzoomen doet het elke frame het werk.
  cam.on('followupdate', zet);
  s.events.once('shutdown', () => cam.off('followupdate', zet));
  return zet;
}
