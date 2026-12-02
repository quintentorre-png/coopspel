// Kleine hulpjes voor de gevaren in de arena's (Q 2-12).
// Alles wat er gebeurt (een auto, een vis, de pont) hangt af van de klok van de scheidsrechter en een vaste
// 'willekeur'. Zo ziet iedereen hetzelfde, zonder dat er berichtjes over heen en weer hoeven.

// Vaste willekeur: zelfde getal in = zelfde getal uit (0..1).
export function toeval(n, zout = 0) {
  let x = Math.sin(n * 12.9898 + zout * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export const raakt = Phaser.Geom.Intersects.RectangleToRectangle;
export const zacht = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));

// Een bewegend ding waar je op kunt staan (dak van een auto, de pont, een trein). Een onbeweeglijk lichaam zonder
// zwaartekracht dat we elk beeld naar zijn plek schuiven (met snelheid, zodat wie erop staat meerijdt).
export function maakVlak(s, groep, b, h) {
  const v = s.add.rectangle(-999, -999, b, h, 0x000000, 0);
  s.physics.add.existing(v);
  v.body.setAllowGravity(false);
  v.body.setImmovable(true);
  v.body.checkCollision.down = false; v.body.checkCollision.left = false; v.body.checkCollision.right = false;
  groep.push(v);
  v.aan = false;
  return v;
}

// Schuif een vlak naar (x, y) = midden-boven, in dt seconden.
export function schuif(v, x, y, dt) {
  const b = v.body;
  const doelX = x - v.width / 2; const doelY = y;
  if (!v.aan || Math.abs(b.x - doelX) > 80 || Math.abs(b.y - doelY) > 80) {
    v.aan = true; b.enable = true;
    b.reset(x, y + v.height / 2); b.setVelocity(0, 0);
    return;
  }
  b.setVelocity((doelX - b.x) / Math.max(dt, 1 / 120), (doelY - b.y) / Math.max(dt, 1 / 120));
}

export function zetUit(v) { if (!v.aan) return; v.aan = false; v.body.setVelocity(0, 0); v.body.reset(-999, -999); v.body.enable = false; }

// Wie erop staat, staat erop: alleen van boven, en niet als je er bewust doorheen valt.
export function koppelVlakken(s, sprite, groep) {
  s.physics.add.collider(sprite, groep, null, (a, v) => v.aan && (a.doorvallen || 0) <= 0
    && a.body.velocity.y >= v.body.velocity.y - 5 && a.body.bottom <= v.body.top + 10);
}

// Een waarschuwing aan de rand van het scherm (iets komt eraan van links of rechts).
export function randSein(s, kleur = 0xfff1a8) {
  const c = s.add.container(0, 0).setDepth(45).setVisible(false);
  const straal = s.add.triangle(0, 0, 0, -6, 0, 6, 26, 0, kleur, 0.5);
  const lamp = s.add.circle(0, 0, 4, kleur, 1);
  const uitroep = s.add.text(0, -16, '!', { fontFamily: 'monospace', fontSize: '12px', fontStyle: 'bold', color: '#fff1a8', stroke: '#1a1423', strokeThickness: 3 }).setOrigin(0.5);
  c.add([straal, lamp, uitroep]);
  // kant -1 = links, 1 = rechts; x en y in de wereld (de rand van wat de camera ziet).
  c.toon = (kant, x, y, sterk = 1) => {
    c.setVisible(true);
    c.x = x; c.y = y;
    straal.setScale(kant < 0 ? 1 : -1, 1).setX(kant < 0 ? 2 : -2);
    c.setAlpha(0.45 + 0.55 * (Math.floor(performance.now() / 120) % 2 ? sterk : 0.4));
  };
  c.verberg = () => c.setVisible(false);
  return c;
}
