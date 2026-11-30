// Zuidoost deel 1, Bijlmer ArenA (Q 30-11): net na een Ajaxwedstrijd.
// Een stroom supporters loopt van het stadion naar de metro (tegen je in), en overal rollen voetballen.
// Allebei komen ze pas als ze in beeld rollen of lopen: rechts het scherm in, naar links, en links het
// scherm uit. Daarna komt er na een poosje weer een. Alleen in hun eigen stuk straat (gebied rond thuis).

// Staat er grond waar hij binnenkomt (geen gat, geen water, geen muur)?
function straatOp(v, x) {
  return v.laag.getTileAtWorldXY(x, v.thuis.y + 8) && !v.laag.getTileAtWorldXY(x, v.thuis.y - 8);
}

function verstop(v, wacht) {
  v.inBeeld = false;
  v.setVelocity(0, 0);
  v.body.enable = false;
  v.setVisible(false);
  if (v.zegt) v.zegt.destroy();
  v.wacht = wacht;
}

function komBinnen(v, gebied) {
  const h = v.held;
  const cam = v.scene.cameras.main.worldView;
  // De held moet in dit stuk straat zijn, en ongeveer op straathoogte (niet hoog op een dak).
  // (En niet als de held ver onder hun stuk staat: supporters op het perron komen niet als jij beneden loopt.)
  if (Math.abs(h.x - v.thuis.x) > gebied || h.y < v.thuis.y - 120 || h.y > v.thuis.y + 60) return false;
  const x = cam.right + 20 + Math.random() * 30;
  if (!straatOp(v, x)) return false;
  v.body.enable = true;
  v.setPosition(x, v.thuis.y);
  v.body.reset(x, v.thuis.y);
  v.setVisible(true);
  v.setAlpha(1);
  v.inBeeld = true;
  v.richting = -1;
  return true;
}

function uitBeeld(v) {
  const cam = v.scene.cameras.main.worldView;
  return v.x < cam.x - 40 || v.x > cam.right + 80 || v.y > cam.bottom + 80;
}

// Supporter (Q 30-11, ronde 2): duwt NIET. Het zijn er gewoon zo veel dat ze vóór je langs stromen
// en je het overzicht kwijtraakt: ze lopen in de voorgrond (over de held heen) naar de metro.
// Slaan doet niks ("Hé, rustig!"); een knuffel vinden ze prima.
const LIEDJES = ['Wij zijn Ajax!', 'Olé olé olé!', 'Kampioenen!', 'Wat een goal!', 'Ajax, Ajax!', 'Op naar de metro!', 'Drie-nul!'];
export const supporterStroom = ({ snelheid = 58, gebied = 520, wachtMin = 100, wachtMax = 900 } = {}) => () => ({
  start(v) {
    v.wacht = Math.random() * wachtMax;
    v.tempo = snelheid * (0.8 + Math.random() * 0.4);
    verstop(v, v.wacht);
  },
  bijwerken(v, dt) {
    if (!v.inBeeld) {
      v.wacht -= dt * 1000;
      if (v.wacht <= 0 && !komBinnen(v, gebied)) v.wacht = 300;
      if (v.inBeeld) {
        v.gezongen = false; v.tempo = snelheid * (0.8 + Math.random() * 0.4);
        // Vóór de held, en net iets lager in beeld (dichter bij de camera) zodat de drukte echt voor je langs gaat.
        v.setDepth(13 + Math.random() * 0.5);
      }
      return;
    }
    if (v.knuffelBezig || v.verdoofd > 0) return;
    const b = v.body;
    if (b.blocked.left) v.richting = 1;
    if (b.blocked.right) v.richting = -1;
    v.setVelocityX(v.richting * v.tempo);
    const cam = v.scene.cameras.main.worldView;
    // Niet iedereen tegelijk: hooguit één liedje per anderhalve seconde in de hele groep.
    if (!v.gezongen && v.x < cam.right - 40 && Math.random() < 0.01 && v.scene.time.now > (v.scene.zoLiedT || 0)) {
      v.gezongen = true; v.scene.zoLiedT = v.scene.time.now + 1500;
      v.scene.zegIets(v, Phaser.Utils.Array.GetRandom(LIEDJES));
    }
    if (uitBeeld(v)) verstop(v, wachtMin + Math.random() * (wachtMax - wachtMin));
  },
  bijRaak(v) {
    if (v.inBeeld && v.scene.time.now > (v.boosT || 0)) {
      v.boosT = v.scene.time.now + 1500;
      v.scene.zegIets(v, Phaser.Utils.Array.GetRandom(['Hé, rustig!', 'Wij hebben gewonnen, man!', 'Doe normaal!']));
    }
    return false;
  },
  bijAanraking() { return true; }, // geen duw, geen schade: je loopt er gewoon tussendoor
});

// Voetbal (Q 30-11, ronde 2): stuitert OP JE AF. Komt van rechts het beeld in, en bij elke stuit kiest hij
// opnieuw jouw kant. Hoge en lage stuiters door elkaar: spring erover, ga eronderdoor, of schiet hem weg.
// Raakt hij je, dan kost dat een hartje.
export const voetbalStroom = ({ snelheid = 95, gebied = 520, laag = 260, hoog = 380 } = {}) => () => ({
  start(v) {
    v.wacht = 500 + Math.random() * 2500;
    verstop(v, v.wacht);
  },
  bijwerken(v, dt) {
    if (!v.inBeeld) {
      v.wacht -= dt * 1000;
      if (v.wacht <= 0 && !komBinnen(v, gebied)) v.wacht = 400;
      if (v.inBeeld) {
        v.weg = false; v.schade = 1; v.body.checkCollision.none = false;
        v.tempo = snelheid * (0.85 + Math.random() * 0.4);
        v.setVelocity(-v.tempo, -laag);
      }
      return;
    }
    const b = v.body;
    if (v.weg) {
      v.angle += 24;
      if (uitBeeld(v)) verstop(v, 2200 + Math.random() * 3000);
      return;
    }
    if (b.blocked.down) {
      // Weer op de held af, met een nieuwe stuit: soms laag (springen), soms hoog (eronderdoor).
      // Even platgedrukt bij elke stuit, zodat je het echt ziet stuiteren.
      if (v.basis == null) v.basis = [v.scaleX, v.scaleY];
      if (v.platTw) v.platTw.stop();
      v.setScale(v.basis[0] * 1.25, v.basis[1] * 0.7);
      v.platTw = v.scene.tweens.add({ targets: v, scaleX: v.basis[0], scaleY: v.basis[1], duration: 140, ease: 'Back.out' });
      v.richting = Math.sign(v.held.x - v.x) || -1;
      v.setVelocity(v.richting * v.tempo, -(Math.random() < 0.5 ? laag : hoog) * (0.9 + Math.random() * 0.2));
    } else if (b.blocked.left || b.blocked.right) {
      v.richting = b.blocked.left ? 1 : -1;
      v.setVelocityX(v.richting * v.tempo);
    }
    v.angle += v.richting * v.tempo * 0.12;
    if (uitBeeld(v)) verstop(v, 1200 + Math.random() * 2500);
  },
  bijRaak(v, vanX) {
    if (!v.inBeeld || v.weg) return false;
    // Weggeschoten! Hoog terug, en hij doet niemand meer pijn.
    v.weg = true;
    v.schade = 0;
    v.body.checkCollision.none = true;
    const kant = v.x < vanX ? -1 : 1;
    v.setVelocity(kant * 260, -320);
    return false;
  },
  bijAanraking(v) { return !v.inBeeld || v.weg; },
});

// ---- Vijanden uit het vijandendoc (Q 30-11) ----

// Olievat (idee van Q): een roestig vat van Fossiel & Co dat rechtop rondhupt. Soms valt hij om en rolt hij
// hard op je af, met een spoortje olie erachter, en springt aan het eind weer rechtop.
// Raak hem als hij rechtop staat; tijdens het rollen doet slaan niks ("Klonk!") en spring je eroverheen.
export const olievat = ({ sprong = 150, stap = 46, hupMs = 750, rolSnelheid = 165, rolMs = 1700, zicht = 220 } = {}) => () => ({
  start(v) { v.rolt = false; v.hupWacht = 300 + Math.random() * hupMs; v.hupjes = 0; },
  bijwerken(v, dt) {
    const ms = dt * 1000;
    const b = v.body;
    if (v.verdoofd > 0 && !v.rolt) return;
    if (v.rolt) {
      v.rolT -= ms;
      if (b.blocked.left || b.blocked.right) v.rolT = Math.min(v.rolT, 0);
      v.setVelocityX(v.richting * rolSnelheid);
      v.angle += v.richting * 14;
      // Een spoortje olie (alleen om te zien).
      if (b.blocked.down && Math.random() < 0.35) {
        const d = v.scene.add.rectangle(v.x, b.bottom - 1, 3, 2, 0x16130f).setDepth(3);
        v.scene.tweens.add({ targets: d, alpha: 0, delay: 1500, duration: 900, onComplete: () => d.destroy() });
      }
      if (v.rolT <= 0) {
        // Weer rechtop: een sprongetje.
        v.rolt = false; v.staatExtra = null;
        v.setVelocity(0, -sprong * 1.1);
        v.scene.tweens.add({ targets: v, angle: 0, duration: 260 });
        v.hupWacht = hupMs * 1.4;
      }
      return;
    }
    if (!b.blocked.down) return;
    v.setVelocityX(0);
    v.hupWacht -= ms;
    if (v.hupWacht > 0) return;
    const dx = v.held.x - v.x;
    v.richting = Math.sign(dx) || 1;
    const inBeeld = v.x > v.scene.cameras.main.worldView.x && v.x < v.scene.cameras.main.worldView.right;
    // Na een paar hupjes, als je dichtbij bent: omvallen en rollen.
    if (inBeeld && Math.abs(dx) < zicht && v.hupjes >= 2 && Math.random() < 0.5) {
      v.hupjes = 0; v.rolt = true; v.rolT = rolMs; v.staatExtra = 'rollen';
      v.scene.roep(v, '!');
      return;
    }
    v.hupjes += 1;
    v.setVelocity(v.richting * stap, -sprong);
    v.hupWacht = hupMs;
  },
  bijRaak(v) {
    if (!v.rolt) return true;
    if (v.scene.time.now > (v.klonkT || 0)) { v.klonkT = v.scene.time.now + 600; v.scene.zegIets(v, 'Klonk!'); }
    return false;
  },
  bijDood(v) {
    // Knock-out: het deksel vliegt eraf.
    const s = v.scene;
    const deksel = s.add.ellipse(v.x, v.body ? v.body.top : v.y - 20, 14, 4, 0x6b4a2e).setDepth(6);
    s.tweens.add({ targets: deksel, y: deksel.y - 40, angle: 540, duration: 420, yoyo: true, ease: 'Quad.out', onComplete: () => deksel.destroy() });
  },
});

// Rivierkreeft (Gaasperplas): kruipt zijwaarts heen en weer met zijn scharen omhoog.
// Van voren slaan werkt niet (hij knipt terug), er bovenop springen wel.
export const kreeft = ({ snelheid = 24, bereik = 56 } = {}) => () => ({
  bijwerken(v) {
    if (v.verdoofd > 0) return;
    const b = v.body;
    if (b.blocked.left) v.richting = 1;
    if (b.blocked.right) v.richting = -1;
    if (Math.abs(v.x - v.thuis.x) > bereik) v.richting = v.x > v.thuis.x ? -1 : 1;
    v.setVelocityX(v.richting * snelheid);
  },
  bijRaak(v) {
    const h = v.held;
    if (h.body.bottom < v.body.top + 8 && h.body.velocity.y > -20) return true;
    if (v.scene.time.now > (v.knipT || 0)) { v.knipT = v.scene.time.now + 700; v.scene.zegIets(v, 'Knip knip!'); }
    return false;
  },
});
