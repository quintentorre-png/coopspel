// Plaatjes voor titelscherm, kaart en metro-reis (assets/kaart/, gemaakt met tools/kaart/*.py).
export function laadKaartArt(scene) {
  ['kaart', 'titel', 'metro', 'pont', 'viaduct', 'skyline_ver', 'skyline_dichtbij']
    .forEach((n) => scene.load.image(`kaart_${n}`, `assets/kaart/${n}.png`));
}

// Klein metrootje en bootje voor op de kaart, en een slotje.
export function maakKaartTexturen(scene) {
  const g = scene.add.graphics();
  const maak = (sleutel, b, h, teken) => {
    if (scene.textures.exists(sleutel)) return;
    g.clear(); teken(g); g.generateTexture(sleutel, b, h);
  };
  maak('kaart_mini_metro', 12, 6, (t) => {
    t.fillStyle(0x1a1423).fillRect(0, 0, 12, 6);
    t.fillStyle(0xefeae0).fillRect(1, 1, 10, 4);
    t.fillStyle(0xd64045).fillRect(1, 3, 10, 1);
    t.fillStyle(0x2d4f7c).fillRect(2, 1, 2, 1).fillRect(5, 1, 2, 1).fillRect(8, 1, 2, 1);
  });
  maak('kaart_mini_pont', 12, 7, (t) => {
    t.fillStyle(0x1a1423).fillRect(0, 2, 12, 5).fillRect(3, 0, 6, 3);
    t.fillStyle(0xefeae0).fillRect(1, 3, 10, 1).fillRect(4, 1, 4, 2);
    t.fillStyle(0x2d4f7c).fillRect(1, 4, 10, 2);
  });
  maak('kaart_slot', 7, 8, (t) => {
    t.fillStyle(0x1a1423).fillRect(0, 3, 7, 5).fillRect(1, 0, 5, 4);
    t.fillStyle(0x9a96a3).fillRect(1, 4, 5, 3);
    t.fillStyle(0x1a1423).fillRect(2, 1, 3, 3).fillRect(3, 5, 1, 1);
    t.fillStyle(0x9a96a3).fillRect(2, 1, 3, 1).fillRect(2, 1, 1, 3).fillRect(4, 1, 1, 3);
    t.fillStyle(0x1a1423).fillRect(3, 2, 1, 2);
  });
  maak('kaart_vinkje', 9, 8, (t) => {
    t.fillStyle(0x1a1423).fillRect(0, 3, 4, 4).fillRect(3, 4, 3, 4).fillRect(5, 0, 4, 6);
    t.fillStyle(0xcde07a).fillRect(1, 4, 1, 1).fillRect(2, 5, 1, 1).fillRect(3, 6, 1, 1).fillRect(4, 5, 1, 1)
      .fillRect(5, 4, 1, 1).fillRect(6, 3, 1, 1).fillRect(7, 1, 1, 2);
  });
  g.destroy();
}
