// Bouwstenen voor bijzondere eigenschappen: munten stelen, schild, splitsen,
// donker maken, onzichtbaar worden, asfalt achterlaten, wegslaan.

// Pakt munten af als hij je raakt; laat ze vallen als je hem verslaat.
export const muntenStelen = ({ aantal = 3 } = {}) => () => ({
  bijHeldGeraakt(v) {
    const n = Math.min(aantal, v.scene.munten);
    v.scene.munten -= n;
    v.buit += n;
  },
  bijDood(v) {
    for (let i = 0; i < v.buit; i++) v.scene.strooiMunt(v.x, v.body.top);
  },
});

// Schild aan de voorkant. Klappen van voren tellen niet (of breken het schild).
// schildLevens 0 = onbreekbaar (bijvoorbeeld de schuif van een bulldozer).
export const schild = ({ schildLevens = 2 } = {}) => () => ({
  start(v) {
    v.schildOver = schildLevens;
    v.schildBeeld = v.scene.add.rectangle(v.x, v.y, 4, v.body.height, 0xffffff).setOrigin(0.5, 1).setDepth(6);
  },
  bijwerken(v) {
    if (!v.schildBeeld) return;
    v.schildBeeld.setPosition(v.x + v.richting * (v.body.width / 2 + 3), v.body.bottom);
  },
  bijRaak(v, vanX) {
    if (!v.schildBeeld) return undefined;
    const vanVoren = Math.sign(vanX - v.x) === v.richting;
    if (!vanVoren) return undefined;
    if (schildLevens > 0) {
      v.schildOver -= 1;
      if (v.schildOver <= 0) { v.schildBeeld.destroy(); v.schildBeeld = null; }
    }
    return false;
  },
  bijDood(v) { if (v.schildBeeld) v.schildBeeld.destroy(); },
});

// Splitst in twee kleine als hij verslagen wordt.
export const splitsen = ({ in: kleineSoort = 'Klein bakje' } = {}) => () => ({
  bijDood(v) {
    [-1, 1].forEach((kant) => {
      const klein = v.scene.zetVijandNeer(kleineSoort, v.x + kant * 8, v.body.bottom);
      if (klein) klein.setVelocity(kant * 80, -160);
    });
  },
});

// Maakt het scherm donker hoe dichter hij bij de held is.
export const donkerMaken = ({ bereik = 120, max = 0.8 } = {}) => () => ({
  bijwerken(v) {
    const d = v.afstandTotHeld();
    if (d < bereik) v.scene.donkerte = Math.max(v.scene.donkerte, max * (1 - d / bereik) + 0.2);
  },
});

// Spook: onzichtbaar en ongevaarlijk als de held ernaar kijkt;
// sluipt van achteren naderbij als de held de andere kant op kijkt.
export const spook = ({ snelheid = 35 } = {}) => () => ({
  bijwerken(v) {
    const kijktErNaar = Math.sign(v.x - v.held.x) === v.held.kijkt;
    v.zichtbaar = !kijktErNaar;
    v.setAlpha(kijktErNaar ? 0.12 : 0.85);
    if (kijktErNaar) { v.setVelocity(0, 0); return; }
    const hoek = Phaser.Math.Angle.Between(v.x, v.y, v.held.x, v.held.y - 10);
    v.setVelocity(Math.cos(hoek) * snelheid, Math.sin(hoek) * snelheid);
    v.richting = v.richtingNaarHeld();
  },
  bijRaak(v) { if (!v.zichtbaar) return false; },
  bijAanraking(v) { return !v.zichtbaar; },
});

// Duwt je weg zonder schade (leert je slaan).
export const duwen = ({ kracht = 160 } = {}) => () => ({
  bijAanraking(v, held) {
    if (held.onkwetsbaar > 0) return true;
    const weg = held.x < v.x ? -1 : 1;
    held.setVelocity(weg * kracht, -90);
    held.terugslag = 200;
    return true;
  },
});

// Laat een spoor asfalt achter waarop de held langzamer loopt.
export const asfaltSpoor = ({ elkeMs = 250, blijftMs = 6000, factor = 0.45 } = {}) => () => ({
  start(v) { v.spoorT = 0; },
  bijwerken(v, dt) {
    v.spoorT += dt * 1000;
    if (v.spoorT < elkeMs || !v.body.blocked.down) return;
    v.spoorT = 0;
    const scene = v.scene;   // vasthouden: de vijand kan weg zijn als het asfalt opdroogt
    const stuk = scene.add.rectangle(v.x, v.body.bottom - 1, 16, 3, 0x222222).setDepth(2);
    stuk.factor = factor;
    scene.asfalt.push(stuk);
    scene.time.delayedCall(blijftMs, () => {
      scene.asfalt = scene.asfalt.filter((a) => a !== stuk);
      stuk.destroy();
    });
  },
});

// Als je hem slaat, vliegt hij weg en raakt hij andere vijanden.
export const wegslaanbaar = ({ snelheid = 260 } = {}) => () => ({
  bijRaak(v, vanX) {
    if (v.weggeslagen) return false;
    v.weggeslagen = true;
    v.richting = v.x < vanX ? -1 : 1;
    v.schade = 0;
    v.setTint(0xffffff);
    return false;
  },
  bijwerken(v) {
    if (!v.weggeslagen) return;
    v.setVelocityX(v.richting * snelheid);
    v.scene.lvl.vijanden.forEach((ander) => {
      if (ander !== v && ander.active && ander.body.enable
        && Phaser.Geom.Intersects.RectangleToRectangle(v.body, ander.body)) ander.raak(v.x);
    });
    if (v.body.blocked.left || v.body.blocked.right) v.sterf();
  },
  bijAanraking(v) { return v.weggeslagen; },
});
