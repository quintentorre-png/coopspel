// Scherpe tekst (Q 1-12: "die moeilijk leesbare korrelige tekst overal").
// Het spel is 400x224 pixels groot en wordt daarna opgeblazen tot het scherm. Alles wat in die 400x224 getekend
// wordt (ook tekst) wordt dus blokkerig of wazig. Oplossing: het tekenvlak is SCHERP keer zo groot (bijv. 1600x896),
// maar het spel rekent gewoon door in 400x224. De pixelart blijft precies even blokkerig (dat hoort zo), maar tekst
// wordt op die hoge resolutie getekend en is dan echt scherp.
//
// Hoe: we laten WebGL op het grote vlak tekenen met de projectie van 400x224 (viewport en scissor maal SCHERP),
// en elke tekst krijgt resolution = SCHERP (zie Lettertype.js).
import { BREEDTE, HOOGTE } from '../config.js';

function kiesSchaal() {
  if (new URLSearchParams(location.search).has('korrelig')) return 1;   // ter vergelijking: zoals het was
  const dpr = window.devicePixelRatio || 1;
  const scherm = Math.min(window.innerWidth / BREEDTE, window.innerHeight / HOOGTE) * dpr;
  return Math.max(2, Math.min(4, Math.round(scherm)));
}

export const SCHERP = kiesSchaal();

export function maakScherp(spel) {
  if (SCHERP <= 1 || !spel) return;
  spel.events.once('ready', () => {
    const r = spel.renderer;
    if (!r || !r.gl) return;   // alleen WebGL
    const gl = r.gl;
    const Z = SCHERP;
    let standaard = true;      // tekenen we op het scherm (en niet in een tussenbuffer)?
    const bind = gl.bindFramebuffer.bind(gl);
    gl.bindFramebuffer = (doel, fb) => { if (doel === gl.FRAMEBUFFER) standaard = !fb; return bind(doel, fb); };
    const viewport = gl.viewport.bind(gl);
    gl.viewport = (x, y, w, h) => (standaard ? viewport(x * Z, y * Z, w * Z, h * Z) : viewport(x, y, w, h));
    const scissor = gl.scissor.bind(gl);
    gl.scissor = (x, y, w, h) => (standaard ? scissor(x * Z, y * Z, w * Z, h * Z) : scissor(x, y, w, h));
    // Phaser rekent de scissor om met de hoogte van het tekenvlak: die moet de logische hoogte blijven.
    let dbh = HOOGTE;
    Object.defineProperty(r, 'drawingBufferHeight', {
      get: () => dbh,
      set: (v) => { dbh = v === HOOGTE * Z ? HOOGTE : v; },
      configurable: true,
    });
    const groot = () => {
      const c = spel.canvas;
      if (c.width !== BREEDTE * Z || c.height !== HOOGTE * Z) {
        c.width = BREEDTE * Z; c.height = HOOGTE * Z;
        r.resize(BREEDTE, HOOGTE);   // projectie 400x224, viewport (via de omweg hierboven) op het grote vlak
      }
    };
    groot();
    spel.events.on('prestep', groot);   // als Phaser het vlak ooit terugzet: weer groot maken
  });
}
