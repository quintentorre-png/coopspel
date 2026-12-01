import { Projectiel } from '../Projectiel.js';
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
export const voetbalStroom = ({ snelheid = 105, gebied = 520, laag = 420, hoog = 520, vloerStuit = 300 } = {}) => () => ({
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
        v.richting = -1;
        v.stuit = (Math.random() < 0.5 ? laag : hoog) * (0.95 + Math.random() * 0.15);
        v.setVelocity(-v.tempo, -v.stuit * 0.6);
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
      // Echt stuiteren (Q 1-12): de bal houdt zijn richting en elke stuit is lager dan de vorige,
      // tot hij uitrolt. Geen gemik op de held meer. Even platgedrukt bij elke stuit.
      if (v.basis == null) v.basis = [v.scaleX, v.scaleY];
      const op = Math.max((v.stuit || laag) * 0.85, vloerStuit);
      if (op > 0) {
        v.stuit = op;
        if (v.platTw) v.platTw.stop();
        v.setScale(v.basis[0] * 1.25, v.basis[1] * 0.7);
        v.platTw = v.scene.tweens.add({ targets: v, scaleX: v.basis[0], scaleY: v.basis[1], duration: 140, ease: 'Back.out' });
        v.setVelocity(v.richting * v.tempo, -op);
      } else {
        v.stuit = 0; // uitgestuiterd: rollen
        v.setVelocity(v.richting * v.tempo * 0.9, 0);
      }
    } else if (b.blocked.left || b.blocked.right) {
      // Tegen een muur: terugkaatsen, net als een echte bal.
      v.richting = b.blocked.left ? 1 : -1;
      v.setVelocityX(v.richting * v.tempo * 0.8);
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
      // Eerst omvallen en kantelen (rollen), dan rolt het vat als een wiel over de vloer (rolt).
      if (v.staatExtra === 'rollen' && rolMs - v.rolT > 560) v.staatExtra = 'rolt';
      // Een spoortje olie (alleen om te zien).
      if (b.blocked.down && Math.random() < 0.35) {
        const d = v.scene.add.rectangle(v.x, b.bottom - 1, 3, 2, 0x16130f).setDepth(3);
        v.scene.tweens.add({ targets: d, alpha: 0, delay: 1500, duration: 900, onComplete: () => d.destroy() });
      }
      if (v.rolT <= 0) {
        // Weer rechtop: een sprongetje.
        v.rolt = false; v.staatExtra = null;
        v.setVelocity(0, -sprong * 1.1);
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

// Kraai (vijandendoc Zuidoost, Q 30-11): laat walnoten op je vallen, zoals kraaien doen om ze te kraken.
// Alleen als hij vliegt (niet als hij zit of duikt) en ongeveer boven je hangt. Sla de noot weg of stap opzij.
export const walnotenGooien = ({ pauze = 2300, bereik = 46 } = {}) => () => ({
  start(v) { v.nootWacht = 900; },
  bijwerken(v, dt) {
    v.nootWacht -= dt * 1000;
    if (v.zit || v.duikt || v.opT != null || v.knuffelBezig || v.nootWacht > 0) return;
    const h = v.held;
    // Mik een beetje vooruit: waar de held zo is.
    const doel = h.x + h.body.velocity.x * 0.45;
    if (Math.abs(doel - v.x) > bereik || h.y < v.y + 20) return;
    v.nootWacht = pauze;
    v.scene.roep(v, 'Kra!');
    new Projectiel(v.scene, v.x, v.body.bottom + 4, {
      b: 8, h: 8, kleur: 0x8a5a2a, vx: v.body.velocity.x * 0.3, vy: 20, zwaartekracht: true, leeftijd: 3000,
      plaatje: 'vijand_walnoot', schaal: 0.75, slaanbaar: true,
    });
  },
});

// Netcongestie (vijandendoc Zuidoost, Q "ook leuk"): het stroomnet zit vol, de coöperatie mag haar
// zonnepanelen niet aansluiten. Een boze kabelknoop ligt op straat met een kabel links en rechts.
// - In een vast ritme jaagt hij een overbelastingsgolf over de kabel: spring eroverheen.
// - Hij laat chagrijnige stroompjes los die op je af stuiteren.
// - Sla de knoop los (4 klappen): de kabel valt stil en de zonnepanelen van de coöperatie gaan aan.
//   Die worden dan platforms (soort.panelen: [[dx, dy], ...] vanaf de knoop, dy omhoog in pixels).
// Plaatje van een paneel: 'zo_zonnepaneel' (64x32), anders een blauw blok.
export const netknoop = ({ links = 120, rechts = 120, ritme = 2600, golfSnelheid = 150, stroomMs = 3800 } = {}) => () => {
  const zetPaneel = (s, x, y, aan) => {
    const img = s.textures.exists('zo_zonnepaneel')
      ? s.add.image(x, y, 'zo_zonnepaneel').setOrigin(0.5, 0.25).setScale(0.75)
      : s.add.rectangle(x, y, 40, 8, 0x2a4a8a).setOrigin(0.5, 0);
    img.setDepth(4);
    if (!aan) img.setTint(0x3a3a48).setAlpha(0.75);
    return img;
  };
  return {
    start(v) {
      const s = v.scene;
      v.kabelY = v.thuis.y - 2;
      v.kabelL = v.x - links; v.kabelR = v.x + rechts;
      v.kabel = s.add.graphics().setDepth(3);
      v.golven = [];
      v.golfWacht = 900;
      v.stroomWacht = 1500;
      v.stroompjes = [];
      v.panelen = (v.soort.panelen || []).map(([dx, dy]) => ({ x: v.x + dx, y: v.thuis.y - dy, beeld: zetPaneel(s, v.x + dx, v.thuis.y - dy, false) }));
      // Elk paneel staat op een eigen stalen mast (zo zweven ze niet), met een kabel naar de knoop.
      const mast = s.add.graphics().setDepth(3);
      v.panelen.forEach((p) => {
        mast.fillStyle(0x1a1a1e, 1).fillRect(p.x - 3, p.y + 10, 6, v.thuis.y - p.y - 10);
        mast.fillStyle(0x5a5a64, 1).fillRect(p.x - 2, p.y + 10, 3, v.thuis.y - p.y - 10);
        mast.fillStyle(0x1a1a1e, 1).fillRect(p.x - 7, v.thuis.y - 4, 14, 4);
      });
    },
    bijwerken(v, dt) {
      const s = v.scene; const ms = dt * 1000; const h = v.held;
      const cam = s.cameras.main.worldView;
      const inBeeld = v.kabelR > cam.x - 20 && v.kabelL < cam.right + 20;
      // Kabel tekenen: zwart met oranje mantel, en vonkjes waar een golf loopt.
      const g = v.kabel.clear();
      const t = s.time.now;
      g.lineStyle(4, 0x1a1a1e, 1).lineBetween(v.kabelL, v.kabelY, v.kabelR, v.kabelY);
      g.lineStyle(2, 0xd8742a, 1).lineBetween(v.kabelL, v.kabelY - 1, v.kabelR, v.kabelY - 1);
      g.fillStyle(0x6a6a70, 1).fillRect(v.kabelL - 3, v.kabelY - 5, 6, 7).fillRect(v.kabelR - 3, v.kabelY - 5, 6, 7);
      // Vlak voor een golf: zoemen en trillen (zo zie je hem aankomen).
      v.golfWacht -= ms;
      if (inBeeld && v.golfWacht < 450 && v.golfWacht > 0) { v.x = v.thuis.x + Math.sin(t / 18) * 1.5; if (!v.zoemde) { v.zoemde = true; s.zegIets(v, 'BZZZ...'); } }
      else v.x = v.thuis.x;
      if (v.golfWacht <= 0) {
        v.golfWacht = ritme; v.zoemde = false;
        if (inBeeld) { v.golven.push({ x: v.thuis.x, kant: -1 }, { x: v.thuis.x, kant: 1 }); s.cameras.main.shake(50, 0.0015); }
      }
      v.golven.forEach((w) => {
        w.x += w.kant * golfSnelheid * dt;
        if (w.x < v.kabelL || w.x > v.kabelR) { w.weg = true; return; }
        // Een knetterende bult licht.
        const hoog = 6 + Math.sin(t / 25) * 2;
        g.lineStyle(3, 0xf2b33d, 0.6).beginPath().moveTo(w.x - 8, v.kabelY);
        for (let i = -6; i <= 8; i += 2) g.lineTo(w.x + i, v.kabelY - (i % 4 === 0 ? hoog : hoog * 0.4) * (1 - Math.abs(i) / 9));
        g.strokePath();
        g.fillStyle(0xffffff, 1).fillCircle(w.x, v.kabelY - 2, 2.5);
        // Raak: de held staat op de kabel (op de grond, niet erboven).
        if (Math.abs(h.x - w.x) < 9 && h.body.bottom > v.kabelY - 8 && h.body.bottom < v.kabelY + 10 && h.raak(w.x)) s.hud.werkBij();
      });
      v.golven = v.golven.filter((w) => !w.weg);
      // Stroompjes loslaten (hooguit 2 tegelijk).
      v.stroompjes = v.stroompjes.filter((st) => st.active && !st.ko);
      v.stroomWacht -= ms;
      if (inBeeld && v.stroomWacht <= 0 && v.stroompjes.length < 2 && Math.abs(h.x - v.x) < 220) {
        v.stroomWacht = stroomMs;
        const st = s.vijanden.zetNeer('Stroompje', v.x, v.thuis.y - 20);
        if (st) { st.setVelocity((h.x < v.x ? -1 : 1) * 90, -220); v.stroompjes.push(st); }
        s.roep(v, '!');
      }
    },
    bijDood(v) {
      const s = v.scene;
      v.golven = [];
      v.kabel.clear().lineStyle(4, 0x2a2a2e, 1).lineBetween(v.kabelL, v.kabelY, v.kabelR, v.kabelY);
      v.stroompjes.forEach((st) => st.active && !st.ko && st.sterf());
      s.zegIets(v, 'Ruimte op het net!');
      // De panelen gaan één voor één aan en worden platforms.
      v.panelen.forEach((p, i) => s.time.delayedCall(350 + i * 220, () => {
        p.beeld.destroy();
        p.beeld = zetPaneel(s, p.x, p.y, true);
        const gloed = s.add.rectangle(p.x, p.y + 4, 48, 14, 0xfff4b0, 0.8).setDepth(5);
        s.tweens.add({ targets: gloed, alpha: 0, scaleX: 1.4, scaleY: 2, duration: 300, onComplete: () => gloed.destroy() });
        if (!s.lvl.dingVlakken) return;
        const z = s.add.zone(p.x, p.y + 4, 44, 8);
        s.lvl.dingVlakken.add(z);
        z.body.checkCollision.down = false; z.body.checkCollision.left = false; z.body.checkCollision.right = false;
      }));
    },
  };
};

// Stroompje: een chagrijnig stroompje dat op je af stuitert. Na een poosje dooft het uit.
export const stroompje = ({ sprong = 230, opzij = 85, levenMs = 7000 } = {}) => () => ({
  start(v) { v.leefT = levenMs; v.richting = v.richtingNaarHeld(); },
  bijwerken(v, dt) {
    v.leefT -= dt * 1000;
    v.setAlpha(v.leefT < 800 ? 0.4 + 0.6 * Math.abs(Math.sin(v.leefT / 60)) : 1);
    if (v.leefT <= 0) { v.ruimOp(); return; }
    if (v.body.blocked.down || v.body.touching.down) {
      v.richting = v.richtingNaarHeld();
      v.setVelocity(v.richting * opzij, -sprong * (0.8 + Math.random() * 0.4));
    }
  },
});
