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
  // Tijdens het gevecht met Mister Money (en het filmpje ervoor) is de straat leeg.
  if (v.scene.geenStroom) return false;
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
// Q 1-12: in de drukte bij de ArenA (supporters en scooters samen) staan er hooguit twee ballonnetjes tegelijk.
function drukte(v, tekst) {
  const s = v.scene; const nu = s.time.now;
  s.zoBoos = (s.zoBoos || []).filter((t) => t > nu);
  if (s.zoBoos.length >= 2 || nu < (s.zoBoosT || 0)) return false;
  s.zoBoos.push(nu + 1800); s.zoBoosT = nu + 450;
  s.zegIets(v, tekst);
  return true;
}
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
      drukte(v, Phaser.Utils.Array.GetRandom(LIEDJES));
    }
    if (uitBeeld(v)) verstop(v, wachtMin + Math.random() * (wachtMax - wachtMin));
  },
  bijRaak(v) {
    // Q 1-12: als je in de drukte slaat reageren er hooguit twee tegelijk, niet de hele groep.
    if (v.inBeeld && v.scene.time.now > (v.boosT || 0)) {
      v.boosT = v.scene.time.now + 1500;
      drukte(v, Phaser.Utils.Array.GetRandom(['Hé, rustig!', 'Wij hebben gewonnen, man!', 'Doe normaal!']));
    }
    return false;
  },
  bijAanraking() { return true; }, // geen duw, geen schade: je loopt er gewoon tussendoor
});

// Voetbal (Q 1-12, ronde 3): valt VAN BOVEN het beeld in en stuitert dan hard op en neer, steeds even hoog,
// terwijl hij langzaam naar links schuift. Geen gedraai: alleen platgedrukt bij elke stuit en iets uitgerekt
// in de lucht, met een schaduwtje op de grond. Loop eronderdoor als hij hoog is, of sla hem weg.
// Raakt hij je, dan kost dat een hartje.
export const voetbalStroom = ({ snelheid = 38, gebied = 520, stuit = 470 } = {}) => () => ({
  start(v) {
    v.wacht = 500 + Math.random() * 2500;
    verstop(v, v.wacht);
    v.schaduw = v.scene.add.ellipse(0, 0, 12, 3, 0x000000, 0.28).setDepth(v.depth - 0.1).setVisible(false);
    v.once('destroy', () => v.schaduw.destroy());
  },
  bijwerken(v, dt) {
    const s = v.scene;
    if (v.basis == null) v.basis = [v.scaleX, v.scaleY];
    if (!v.inBeeld) {
      v.schaduw.setVisible(false);
      v.wacht -= dt * 1000;
      if (v.wacht > 0) return;
      if (!komBinnen(v, gebied)) { v.wacht = 400; return; }
      // Niet rechts het beeld in rollen, maar van boven in de rechterhelft van het beeld vallen.
      const cam = s.cameras.main.worldView;
      const x = cam.centerX + 40 + Math.random() * (cam.width / 2 - 60);
      if (!straatOp(v, x)) { verstop(v, 400); return; }
      const y = cam.y - 16;
      v.setPosition(x, y); v.body.reset(x, y);
      v.weg = false; v.schade = 1; v.body.checkCollision.none = false; v.body.allowGravity = true; v.angle = 0;
      v.tempo = snelheid * (0.8 + Math.random() * 0.4);
      v.stuitKracht = stuit * (0.92 + Math.random() * 0.16);
      v.setVelocity(-v.tempo, 60);
      return;
    }
    const b = v.body;
    if (v.weg) {
      v.schaduw.setVisible(false);
      if (uitBeeld(v)) verstop(v, 2200 + Math.random() * 3000);
      return;
    }
    if (b.blocked.down) {
      // Elke stuit even hoog: hard omhoog, even platgedrukt.
      if (v.platTw) v.platTw.stop();
      v.setScale(v.basis[0] * 1.3, v.basis[1] * 0.65);
      v.platTw = s.tweens.add({ targets: v, scaleX: v.basis[0], scaleY: v.basis[1], duration: 120, ease: 'Quad.out' });
      v.setVelocity(-v.tempo, -v.stuitKracht);
    } else {
      if (b.blocked.left || b.blocked.right) v.tempo = -v.tempo; // tegen een muur: andere kant op
      v.setVelocityX(-v.tempo);
      // Snel omhoog of omlaag: een beetje uitgerekt (alleen als hij niet net plat is).
      if (!v.platTw || !v.platTw.isPlaying()) {
        const rek = Math.min(Math.abs(b.velocity.y) / v.stuitKracht, 1) * 0.12;
        v.setScale(v.basis[0] * (1 - rek), v.basis[1] * (1 + rek));
      }
    }
    // Schaduw op de straat: kleiner en lichter naarmate de bal hoger is.
    const grondY = v.thuis.y + (v.body.height / 2);
    const hoogte = Math.max(0, grondY - v.body.bottom);
    const f = Math.max(0.35, 1 - hoogte / 140);
    v.schaduw.setVisible(v.visible).setPosition(v.x, grondY + 1).setScale(f).setAlpha(f);
    if (uitBeeld(v)) verstop(v, 1200 + Math.random() * 2500);
  },
  bijRaak(v, vanX) {
    if (!v.inBeeld || v.weg) return false;
    // Weggeschoten! Kaarsrecht van je af (geen boog, geen draaien), en hij doet niemand meer pijn.
    v.weg = true;
    v.schade = 0;
    v.body.checkCollision.none = true;
    v.body.allowGravity = false;
    if (v.platTw) v.platTw.stop();
    if (v.basis) v.setScale(v.basis[0], v.basis[1]);
    v.angle = 0;
    const kant = v.x < vanX ? -1 : 1;
    v.setVelocity(kant * 420, 0);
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
      // Bij een rand of water: stoppen (Q 1-12: niet meer zelf het water in rollen).
      if (b.blocked.down && !grondOpAfstand(v, v.richting, 6)) { v.rolT = Math.min(v.rolT, 0); v.setVelocityX(0); }
      else v.setVelocityX(v.richting * rolSnelheid);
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
    if (inBeeld && Math.abs(dx) < zicht && v.hupjes >= 2 && Math.random() < 0.5 && grondOpAfstand(v, v.richting, 24)) {
      v.hupjes = 0; v.rolt = true; v.rolT = rolMs; v.staatExtra = 'rollen';
      v.scene.roep(v, '!');
      return;
    }
    v.hupjes += 1;
    // Geen grond waar hij zou landen (rand of water)? Dan de andere kant op, of op de plek blijven hupsen.
    let mee = 1;
    if (!grondOpAfstand(v, v.richting, 18)) { if (grondOpAfstand(v, -v.richting, 18)) v.richting *= -1; else mee = 0; }
    v.setVelocity(v.richting * stap * mee, -sprong);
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

// ---- Energievijanden van Fossiel & Co (Q 1-12) ----

// Is de vijand goed in beeld?
function goedInBeeld(v, rand = 12) {
  const c = v.scene.cameras.main.worldView;
  return v.x > c.x + rand && v.x < c.right - rand && v.y > c.y && v.y - 30 < c.bottom;
}
// Staat er grond (of een balkon) vóór hem in de richting r?
function grondVoorKant(v, r) {
  const b = v.body;
  const x = r > 0 ? b.right + 2 : b.left - 2;
  if (v.laag.getTileAtWorldXY(x, b.bottom + 8)) return true;
  const vlakken = v.scene.lvl.dingVlakken;
  return !!(vlakken && vlakken.getChildren().some((d) => x >= d.body.left && x <= d.body.right && Math.abs(d.body.top - b.bottom) < 6));
}
// Staat er grond (of een balkon) op afstand d vóór hem in de richting r? (Olievat: niet het water in, Q 1-12.)
function grondOpAfstand(v, r, d) {
  const b = v.body;
  const x = (r > 0 ? b.right : b.left) + r * d;
  if (v.laag.getTileAtWorldXY(x, b.bottom + 8)) return true;
  const vlakken = v.scene.lvl.dingVlakken;
  return !!(vlakken && vlakken.getChildren().some((dd) => x >= dd.body.left && x <= dd.body.right && Math.abs(dd.body.top - b.bottom) < 6));
}
// Een klein plaatje maken als het er nog niet is.
function textuur(s, sleutel, b, h, teken) {
  if (s.textures.exists(sleutel)) return sleutel;
  const g = s.add.graphics(); teken(g); g.generateTexture(sleutel, b, h); g.destroy();
  return sleutel;
}
const kies = (l) => Phaser.Utils.Array.GetRandom(l);

// Datacentrale (Q 1-12): een hoppende koelkast vol servers. Hupt op je af, stopt soms, laadt op
// (zoemen, trillen, vonkjes) en schiet dan bliksemtranen in een kring om zich heen. Daarna even moe.
export const datacentrale = ({ sprong = 175, stap = 55, hupMs = 620, laadMs = 950, tranen = 8, snelheid = 125, zicht = 220 } = {}) => () => ({
  start(v) { v.fase = 'hup'; v.wacht = 400 + Math.random() * 700; v.hupjes = 0; },
  bijwerken(v, dt) {
    const ms = dt * 1000; const b = v.body; const s = v.scene;
    v.wacht -= ms;
    if (v.fase === 'laden') {
      v.setVelocityX(0);
      v.x = v.vastX + Math.sin(s.time.now / 16) * 1.2;
      if (Math.random() < 0.35) {
        const vonk = s.add.rectangle(v.x + Phaser.Math.Between(-14, 14), b.top + Phaser.Math.Between(0, 20), 2, 2, 0x9ae8ff).setDepth(7);
        s.tweens.add({ targets: vonk, y: vonk.y - 10, alpha: 0, duration: 260, onComplete: () => vonk.destroy() });
      }
      if (v.wacht <= 0) {
        v.x = v.vastX;
        const sleutel = textuur(s, 'zo_bliksemtraan', 8, 8, (g) => {
          g.fillStyle(0x2a6ad8, 1).fillCircle(4, 4, 4);
          g.fillStyle(0x9ae8ff, 1).fillCircle(4, 4, 3);
          g.fillStyle(0xffffff, 1).fillRect(3, 2, 2, 4);
        });
        for (let i = 0; i < tranen; i++) {
          const hoek = (i / tranen) * Math.PI * 2 - Math.PI / 2;
          new Projectiel(s, v.x, b.center.y - 4, {
            b: 7, h: 7, kleur: 0x9ae8ff, plaatje: sleutel, vx: Math.cos(hoek) * snelheid, vy: Math.sin(hoek) * snelheid,
            leeftijd: 1500, slaanbaar: true,
          });
        }
        s.cameras.main.shake(70, 0.002);
        v.fase = 'schieten'; v.staatExtra = 'schieten'; v.wacht = 480;
      }
      return;
    }
    if (v.fase === 'schieten') {
      v.setVelocityX(0);
      if (v.wacht <= 0) { v.fase = 'hup'; v.staatExtra = null; v.wacht = hupMs * 1.8; }
      return;
    }
    if (v.verdoofd > 0) return;
    if (!b.blocked.down && !b.touching.down) { v.staatExtra = 'hop'; return; }
    v.staatExtra = null;
    v.setVelocityX(0);
    if (v.wacht > 0) return;
    const dx = v.held.x - v.x;
    const dichtbij = Math.abs(dx) < zicht && Math.abs(v.held.y - v.y) < 90;
    if (goedInBeeld(v, 16) && dichtbij && v.hupjes >= 2 && Math.random() < 0.6) {
      v.fase = 'laden'; v.wacht = laadMs; v.staatExtra = 'laden'; v.vastX = v.x; v.hupjes = 0;
      v.richting = Math.sign(dx) || 1;
      if (Math.random() < 0.5) s.zegIets(v, kies(['BZZZT...', 'Opladen!', 'Meer stroom!']));
      return;
    }
    v.hupjes += 1;
    // Op je af als je dichtbij bent, anders rond zijn eigen plek.
    v.richting = dichtbij ? (Math.sign(dx) || 1) : (v.x > v.thuis.x ? -1 : 1);
    if (!grondVoorKant(v, v.richting)) v.richting *= -1;
    v.setVelocity(v.richting * stap, -sprong);
    v.wacht = hupMs;
  },
});

// Fossiele lobby (Q 1-12): een vliegend bureau dat met zijn bladen klappert als vleugels. Ze zijn met veel
// en zitten je achterna, met een beetje traagheid (zoals vogels). Na een tik vliegen ze even weg.
export const lobbyVlucht = ({ snelheid = 72, zicht = 240, wendbaar = 1.8 } = {}) => () => ({
  start(v) { v.t = Math.random() * 6; v.vx = 0; v.vy = 0; v.jaagt = false; v.snel = snelheid * (0.85 + Math.random() * 0.3); },
  bijwerken(v, dt) {
    const s = v.scene; const h = v.held;
    v.body.setAllowGravity(false);
    v.t += dt;
    if (v.verdoofd > 0) { v.vx *= 0.94; v.vy *= 0.94; v.setVelocity(v.vx, v.vy); return; }
    if (!v.jaagt) {
      // Zweeft rond zijn plek tot jij in de buurt komt.
      if (v.afstandTotHeld() < zicht && goedInBeeld(v, 0)) {
        v.jaagt = true;
        if (Math.random() < 0.35 && s.time.now > (s.lobbyPraatT || 0)) {
          s.lobbyPraatT = s.time.now + 2500;
          s.zegIets(v, kies(['Even lobbyen!', 'Wij hebben een voorstel!', 'Mag ik u even spreken?', 'Subsidie voor olie!']));
        }
      }
      v.setVelocity(Math.cos(v.t) * 14, (v.thuis.y + Math.sin(v.t * 2) * 6 - v.y) * 3);
      v.richting = Math.cos(v.t) < 0 ? -1 : 1;
      return;
    }
    const doelX = h.x + Math.cos(v.t * 1.3) * 18;
    const doelY = h.body.center.y - 8 + Math.sin(v.t * 2.6) * 14;
    const hoek = Math.atan2(doelY - v.body.center.y, doelX - v.x);
    const k = Math.min(1, wendbaar * dt);
    v.vx += (Math.cos(hoek) * v.snel - v.vx) * k;
    v.vy += (Math.sin(hoek) * v.snel - v.vy) * k;
    // Niet allemaal op één kluitje: een beetje afstand van de andere lobby's.
    s.vijanden.lijst.forEach((o) => {
      if (o === v || o.naam !== v.naam || !o.active || o.ko) return;
      const ax = v.x - o.x; const ay = v.y - o.y; const d2 = ax * ax + ay * ay;
      if (d2 < 400 && d2 > 0.01) { v.vx += (ax / Math.sqrt(d2)) * 6; v.vy += (ay / Math.sqrt(d2)) * 6; }
    });
    v.setVelocity(v.vx, v.vy);
    if (Math.abs(v.vx) > 8) v.richting = v.vx < 0 ? -1 : 1;
    // Heel ver weg (achtergelaten): terug naar zijn plek.
    if (v.afstandTotHeld() > 520) { v.jaagt = false; v.body.reset(v.thuis.x, v.thuis.y); }
  },
  bijRaak(v, vanX) { const weg = v.x < vanX ? -1 : 1; v.vx = weg * 170; v.vy = -50; },
  bijHeldGeraakt(v) { v.vx = -v.vx * 1.4; v.vy = -70; },
});

// Scooter (Q 1-12): een gewone, vieze scooter die tussen de supporters door scheurt. Niet te verslaan:
// alleen ontwijken. Q 3-12: nieuw getekend, iets kleiner dan de supporters, met rij- en toeteranimatie.
// Zo nu en dan een toeter, en een wolkje uitlaatgas achter hem.
export const scooterStroom = ({ snelheid = 130, gebied = 520, wachtMin = 2600, wachtMax = 6000 } = {}) => () => ({
  start(v) { verstop(v, 1200 + Math.random() * wachtMax); },
  bijwerken(v, dt) {
    const s = v.scene;
    if (!v.inBeeld) {
      v.wacht -= dt * 1000;
      if (v.wacht <= 0 && !komBinnen(v, gebied)) v.wacht = 500;
      if (v.inBeeld) {
        v.tempo = snelheid * (0.9 + Math.random() * 0.25);
        v.getoeterd = false; v.staatExtra = null;
        // Achter de supporters (die staan op 13), maar vóór de held.
        v.setDepth(12.4);
      }
      return;
    }
    const b = v.body;
    v.richting = -1;
    if (b.blocked.left) { verstop(v, wachtMin); return; }
    v.setVelocityX(-v.tempo);
    // Een beetje hobbelen.
    v.y += Math.sin(s.time.now / 45) * 0.15;
    const cam = s.cameras.main.worldView;
    if (!v.getoeterd && v.x < cam.right - 10) {
      v.getoeterd = true;
      if (Math.random() < 0.6) drukte(v, kies(['Toet toet!', 'Opzij!', 'Bezorging!', 'Brrrm!']));
      // Toeteranimatie (vuist schudden, zwaaien of een wheelie), daarna gewoon weer rijden.
      v.staatExtra = 'toeter'; v.toeterTot = s.time.now + 650;
    }
    if (v.staatExtra === 'toeter' && s.time.now > v.toeterTot) v.staatExtra = null;
    if (Math.random() < 0.3) {
      const w = s.add.circle(b.right + 2, b.bottom - 6, Phaser.Math.Between(2, 4), 0x5a5a5e, 0.7).setDepth(12.3);
      s.tweens.add({ targets: w, x: w.x + 14, y: w.y - 6, scale: 2, alpha: 0, duration: 500, onComplete: () => w.destroy() });
    }
    if (uitBeeld(v)) verstop(v, wachtMin + Math.random() * (wachtMax - wachtMin));
  },
  bijRaak(v) {
    if (v.inBeeld && v.scene.time.now > (v.boosT || 0)) { v.boosT = v.scene.time.now + 1500; drukte(v, 'Hé, mijn scooter!'); }
    return false;
  },
  bijAanraking(v) { return !v.inBeeld; },
  bijHeldGeraakt(v) { drukte(v, 'Kijk uit, man!'); },
});

// Rendementdenker (Q 1-12): een groot brein in een pak. Slentert heen en weer, kijkt je aan, laadt op
// (het brein gloeit) en stuurt dan een groene grafieklijn met een pijl op je af, die zigzagt als een koers.
// Sla de pijl kapot of ontwijk hem.
export const rendementdenker = ({ snelheid = 20, bereik = 56, zicht = 210, laadMs = 900, pauze = 2600, pijlSnelheid = 135 } = {}) => () => ({
  start(v) { v.fase = 'loop'; v.wacht = pauze * (0.4 + Math.random() * 0.6); v.richting = Math.random() < 0.5 ? -1 : 1; },
  bijwerken(v, dt) {
    const s = v.scene; const ms = dt * 1000; const b = v.body;
    v.wacht -= ms;
    if (v.fase === 'laden') {
      v.setVelocityX(0); v.setAngle(0);
      if (v.wacht <= 0) { grafiekPijl(v, pijlSnelheid); v.fase = 'schiet'; v.staatExtra = 'schieten'; v.wacht = 450; }
      return;
    }
    if (v.fase === 'schiet') {
      v.setVelocityX(0);
      if (v.wacht <= 0) { v.fase = 'loop'; v.staatExtra = null; v.wacht = pauze; }
      return;
    }
    if (v.verdoofd > 0) return;
    // Slenteren rond zijn plek (met een klein waggeltje).
    if (Math.abs(v.x - v.thuis.x) > bereik) v.richting = v.x > v.thuis.x ? -1 : 1;
    if (b.blocked.left) v.richting = 1;
    if (b.blocked.right) v.richting = -1;
    if (b.blocked.down && !grondVoorKant(v, v.richting)) v.richting *= -1;
    v.setVelocityX(v.richting * snelheid);
    v.setAngle(b.blocked.down ? Math.sin(s.time.now / 110) * 4 : 0);
    const h = v.held;
    if (v.wacht <= 0 && goedInBeeld(v, 16) && v.afstandTotHeld() < zicht && Math.abs(h.y - v.y) < 110) {
      v.richting = v.richtingNaarHeld();
      v.fase = 'laden'; v.wacht = laadMs; v.staatExtra = 'laden';
      if (Math.random() < 0.4 && s.time.now > (s.denkerPraatT || 0)) {
        s.denkerPraatT = s.time.now + 3000;
        s.zegIets(v, kies(['Rendement!', 'Groei, groei, groei!', 'Reken maar!', 'Winst voor ons!']));
      }
    }
  },
});

// De groene grafieklijn: een pijlpunt die zigzaggend (als een beurskoers) naar waar jij stond vliegt,
// met een lijn erachteraan.
function grafiekPijl(v, snelheid) {
  const s = v.scene; const h = v.held;
  const x0 = v.x + v.richting * 6; const y0 = v.body.top + 6;
  const hoek = Math.atan2(h.body.center.y - y0, h.x - x0);
  const dx = Math.cos(hoek); const dy = Math.sin(hoek);
  const lijn = s.add.graphics().setDepth(7);
  const spoor = [{ x: x0, y: y0 }];
  let zig = 1; let zigT = 0;
  const p = new Projectiel(s, x0, y0, {
    b: 8, h: 8, kleur: 0x3ee05a, vx: dx * snelheid, vy: dy * snelheid, leeftijd: 2300, slaanbaar: false, // niet weg te slaan (Q 1-12): ontwijken!
    bijwerken(q, t) {
      // Om de 0,12 seconde een knik, steeds een beetje naar boven (koers omhoog).
      zigT += t;
      if (zigT > 0.12) { zigT = 0; zig = -zig; spoor.push({ x: q.x, y: q.y }); if (spoor.length > 9) spoor.shift(); }
      const loodX = -dy; const loodY = dx;
      q.body.setVelocity(dx * snelheid + loodX * zig * 70, dy * snelheid + loodY * zig * 70);
      lijn.clear();
      const pts = [...spoor, { x: q.x, y: q.y }];
      lijn.lineStyle(4, 0x0e3a18, 1).beginPath().moveTo(pts[0].x, pts[0].y);
      pts.forEach((pt) => lijn.lineTo(pt.x, pt.y)); lijn.strokePath();
      lijn.lineStyle(2, 0x3ee05a, 1).beginPath().moveTo(pts[0].x, pts[0].y);
      pts.forEach((pt) => lijn.lineTo(pt.x, pt.y)); lijn.strokePath();
      // Pijlpunt in de vliegrichting.
      const px = q.x + dx * 5; const py = q.y + dy * 5;
      lijn.fillStyle(0x0e3a18, 1).fillTriangle(px + dx * 3, py + dy * 3, px - dx * 8 + loodX * 6, py - dy * 8 + loodY * 6, px - dx * 8 - loodX * 6, py - dy * 8 - loodY * 6);
      lijn.fillStyle(0x3ee05a, 1).fillTriangle(px, py, px - dx * 6 + loodX * 4, py - dy * 6 + loodY * 4, px - dx * 6 - loodX * 4, py - dy * 6 - loodY * 4);
    },
  });
  p.setFillStyle(0, 0);
  const weg = p.weg.bind(p);
  p.weg = () => { if (lijn.active) s.tweens.add({ targets: lijn, alpha: 0, duration: 200, onComplete: () => lijn.destroy() }); weg(); };
}

// Stijgende energieprijs (Q 1-12, deel 2): een prijsbord met gemene oogjes dat in een rustig patroon
// omhoog zweeft (volgt je niet). Je kunt erop stuiteren (omlaag in de lucht) om hoger te komen; ertegenaan
// botsen doet pijn. Bovenaan verdwijnt hij, en onderaan komt er weer een. Niet kapot te slaan ("Prijs is prijs!").
// Level-entry: lift (hoe hoog in pixels, standaard 120), fase (0-1: waar in de cyclus hij begint).
export const energieprijs = ({ stijg = 24 } = {}) => () => ({
  // Ronde 3 (Q 1-12): doet geen schade meer, zit alleen in de weg (je botst ertegen en kunt erop staan).
  // Hij verschijnt niet zomaar: hij komt van onder het scherm omhoog en stijgt door tot boven het scherm uit,
  // en minstens "lift" pixels hoger dan waar hij begon. Daarna komt hij weer van onder.
  start(v) {
    v.body.setAllowGravity(false);
    v.t = Math.random() * 6; v.hoog = v.soort.lift || 120;
    v.schade = 0;
    const f = v.soort.fase ?? Math.random();
    v.body.reset(v.thuis.x, v.thuis.y - f * v.hoog);
    v.setDepth(6);
  },
  bijwerken(v, dt) {
    const s = v.scene;
    v.body.setAllowGravity(false);
    v.t += dt;
    // Rustig omhoog met een klein slingertje.
    v.setVelocity((v.thuis.x + Math.sin(v.t * 1.4) * 6 - v.x) * 3, -stijg);
    const cam = s.cameras.main.worldView;
    if (v.thuis.y - v.y >= v.hoog && v.body.bottom < cam.y - 8) {
      // Boven het scherm uit: terug naar onder het scherm (of zijn beginplek, als die zelf al buiten beeld is).
      const y = Math.max(v.thuis.y, cam.bottom + v.body.height + 8);
      v.body.reset(v.thuis.x, y);
    }
  },
  bijRaak(v) {
    if (v.scene.time.now > (v.praatT || 0)) { v.praatT = v.scene.time.now + 1800; v.scene.zegIets(v, kies(['Prijs is prijs!', 'Omhoog!', '+20%!'])); }
    return false;
  },
  // Geen schade, nooit: hij zit alleen in de weg.
  bijAanraking() { return true; },
});

// Mister Money (Q 1-12): de minibaas van deel 1. Een stapel geld in een pak met hoge hoed en monocle.
// Waggelt op je af en strooit pakjes geld in een boog. Drie datacentrales vechten mee (geen rendementdenkers, Q 3-12).
// 25 klappen (Q 3-12: 2,5x zoveel als eerst). Zie systems/MisterMoney.js voor het filmpje en de arena.
export const misterMoney = ({ snelheid = 34, pauze = 2100, bereik = 260 } = {}) => () => ({
  start(v) { v.gooiWacht = 1400; v.hulp = 0; v.hupWacht = 3000; },
  bijwerken(v, dt) {
    const s = v.scene; const ms = dt * 1000; const b = v.body;
    if (v.verdoofd > 0) return;
    v.richting = v.richtingNaarHeld();
    const dx = Math.abs(v.held.x - v.x);
    v.setVelocityX(dx > 30 && b.blocked.down ? v.richting * snelheid : (b.blocked.down ? 0 : b.velocity.x));
    // Af en toe een zware sprong op je af (de grond trilt bij het neerkomen).
    v.hupWacht -= ms;
    if (v.hupWacht <= 0 && b.blocked.down && dx < 160) {
      v.hupWacht = 3800 + Math.random() * 1500;
      v.setVelocity(v.richting * Math.min(140, dx * 1.1), -290);
      v.sprong = true;
    }
    if (v.sprong && b.blocked.down && b.velocity.y >= 0) { v.sprong = false; s.cameras.main.shake(120, 0.006); }
    v.gooiWacht -= ms;
    if (v.gooiWacht <= 0 && dx < bereik && b.blocked.down) {
      v.gooiWacht = pauze * (0.8 + Math.random() * 0.4);
      const bundel = textuur(s, 'zo_geldbundel', 12, 7, (g) => {
        g.fillStyle(0x1e4a22, 1).fillRect(0, 0, 12, 7);
        g.fillStyle(0x6ac46a, 1).fillRect(1, 1, 10, 5);
        g.fillStyle(0xe8d27a, 1).fillRect(5, 0, 2, 7);
      });
      v.gooitTot = s.time.now + 500;
      const aantal = v.levens <= 12 ? 3 : 2;
      for (let i = 0; i < aantal; i++) {
        s.time.delayedCall(220 + i * 140, () => {
          if (!v.active || v.ko) return;
          const tijd = 0.75 + i * 0.18;
          const g = s.physics.world.gravity.y;
          const doelX = v.held.x + (i - (aantal - 1) / 2) * 26;
          new Projectiel(s, v.x + v.richting * 14, b.top + 14, {
            b: 10, h: 7, kleur: 0x6ac46a, plaatje: bundel, zwaartekracht: true, slaanbaar: true, spat: 0x6ac46a,
            vx: (doelX - v.x) / tijd, vy: ((v.held.body.top + 8) - (b.top + 14)) / tijd - 0.5 * g * tijd,
          });
        });
      }
      if (Math.random() < 0.5) s.zegIets(v, kies(['Geld zat!', 'Alles is te koop!', 'Hier, koop maar wat!', 'Kassa!']));
    }
  },
});

// Gierigaard (Q 3-12): klemt een munt vast en laat die pas los als je hem raakt. Bij de eerste klap valt de munt
// (te pakken), en vliegt hij verder zonder munt (een eigen plaatje: vijand_Gierigaard_leeg). Tweede klap: knock-out.
export const gierigaard = () => () => ({
  start(v) { v.metMunt = true; },
  bijRaak(v) {
    if (!v.metMunt || v.ko) return;
    v.metMunt = false;
    const s = v.scene;
    s.time.delayedCall(10, () => {
      if (!v.active) return;
      if (s.strooiMunt) s.strooiMunt(v.x, v.body.bottom);
      if (s.textures.exists('vijand_Gierigaard_leeg')) v.artSleutel = 'vijand_Gierigaard_leeg';
    });
  },
});
