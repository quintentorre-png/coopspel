// Echte art laden als die er is. Alles wat ontbreekt blijft een grijs blokje.
//
// Per level staat in assets/<map>/lijst.json:
//   lucht:    "#88aadd"                                   kleur achter alle lagen
//   plaatjes: { sleutel: "pad.png" }                       losse plaatjes
//   stroken:  { sleutel: { bestand, b, h, schaal } }        plaatjes met frames naast elkaar
//                                                          (schaal: tijdelijk vergroten, bijv. oude 48x48-figuren)
//   anims:    { naam: { strook, frames: [van, tot], fps, herhaal } }   bijv. held_lopen, vijand_Maatpakje_lopen
//   lagen:    [ { bestand, factor, herhaal } ]             achtergrond van ver naar dichtbij
//   voorgrond:{ bestand, factor }                          optioneel, vóór de held
//   decor:    [ { bestand, x, y, voor } ]                  losse dingen, x/y in tegels (onderkant midden)
//   raakvlakken: { sleutel: { onder } }                    hoeveel pixels het raakvlak boven de onderkant van het plaatje zit
//
// Sleutels die het spel kent: zie assets/LEESMIJ.md.

// In preload van de BootScene: de lijst laden en daarna alles wat erin staat.
export function laadArt(scene, map) {
  scene.registry.set('art', null);
  if (!map) return;
  const basis = `assets/${map}/`;
  scene.load.json('artLijst', `${basis}lijst.json`);
  scene.load.on('filecomplete-json-artLijst', (sleutel, type, lijst) => {
    scene.registry.set('art', { map, ...lijst });
    Object.entries(lijst.plaatjes || {}).forEach(([k, pad]) => scene.load.image(k, basis + pad));
    Object.entries(lijst.stroken || {}).forEach(([k, s]) => {
      scene.load.spritesheet(k, basis + s.bestand, { frameWidth: s.b, frameHeight: s.h });
    });
    (lijst.lagen || []).forEach((l, i) => scene.load.image(`art_laag_${i}`, basis + l.bestand));
    if (lijst.voorgrond) scene.load.image('art_voorgrond', basis + lijst.voorgrond.bestand);
    (lijst.decor || []).forEach((d, i) => scene.load.image(`art_decor_${i}`, basis + d.bestand));
  });
  // Een bestand dat (nog) niet bestaat is geen probleem: dan blijft het grijs.
  scene.load.on('loaderror', (bestand) => console.info('[art] nog niet aanwezig:', bestand.src));
}

// In create van de BootScene: animaties maken uit de stroken.
export function maakAnimaties(scene) {
  const lijst = scene.registry.get('art');
  if (!lijst) return;
  Object.entries(lijst.anims || {}).forEach(([naam, a]) => {
    if (!scene.textures.exists(a.strook) || scene.anims.exists(naam)) return;
    const [van, tot] = a.frames;
    scene.anims.create({
      key: naam,
      frames: scene.anims.generateFrameNumbers(a.strook, { start: van, end: tot ?? van }),
      frameRate: a.fps || 8,
      repeat: a.herhaal === false ? 0 : -1,
    });
  });
}

// Speel een animatie als die bestaat. Valt terug op 'stil', en anders gebeurt er niks.
export function speel(sprite, sleutel, staat) {
  const anims = sprite.scene.anims;
  const naam = anims.exists(`${sleutel}_${staat}`) ? `${sleutel}_${staat}`
    : anims.exists(`${sleutel}_stil`) ? `${sleutel}_stil` : null;
  // Niet opnieuw starten als hij al loopt of net klaar is (een animatie zonder herhaling blijft
  // dan op het laatste beeld staan, zoals gehurkt bij bukken).
  if (naam && !(sprite.anims.currentAnim && sprite.anims.currentAnim.key === naam)) sprite.play(naam);
}

// Hoeveel pixels zit het raakvlak boven de onderkant van het plaatje? (Meestal 0: voeten onderaan.)
export function raakvlakOnder(scene, sleutel) {
  const lijst = scene.registry.get('art');
  return (lijst && lijst.raakvlakken && lijst.raakvlakken[sleutel] && lijst.raakvlakken[sleutel].onder) || 0;
}

// Hoeveel groter tekenen we dit plaatje? (1 = gewoon; oude kleine figuren tijdelijk groter.)
export function schaalVan(scene, sleutel) {
  const lijst = scene.registry.get('art');
  const s = lijst && ((lijst.stroken || {})[sleutel] || {}).schaal;
  return s || 1;
}
