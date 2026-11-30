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
  if (Math.abs(h.x - v.thuis.x) > gebied || h.y < v.thuis.y - 120) return false;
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

// Supporter: loopt vrolijk naar de metro (naar links), zwaait met zijn sjaal en zingt.
// Doet geen pijn, maar wie in de weg staat wordt opzij geduwd. Slaan doet niks ("Hé, rustig!").
// Een knuffel vinden ze prima.
const LIEDJES = ['Wij zijn Ajax!', 'Olé olé olé!', 'Kampioenen!', 'Wat een goal!', 'Ajax, Ajax!', 'Op naar de metro!', 'Drie-nul!'];
export const supporterStroom = ({ snelheid = 62, gebied = 520, kracht = 150 } = {}) => () => ({
  start(v) {
    v.wacht = 300 + Math.random() * 2500;
    v.tempo = snelheid * (0.85 + Math.random() * 0.35);
    verstop(v, v.wacht);
  },
  bijwerken(v, dt) {
    if (!v.inBeeld) {
      v.wacht -= dt * 1000;
      if (v.wacht <= 0 && !komBinnen(v, gebied)) v.wacht = 400;
      if (v.inBeeld) { v.gezongen = false; v.tempo = snelheid * (0.85 + Math.random() * 0.35); }
      return;
    }
    if (v.knuffelBezig || v.verdoofd > 0) return;
    const b = v.body;
    // Een supporter loopt door. Bij een muur of een gat stapt hij er gewoon niet in: dan draait hij om.
    if (b.blocked.left) v.richting = 1;
    if (b.blocked.right) v.richting = -1;
    v.setVelocityX(v.richting * v.tempo);
    const cam = v.scene.cameras.main.worldView;
    if (!v.gezongen && v.x < cam.right - 40 && Math.random() < 0.012) {
      v.gezongen = true;
      v.scene.zegIets(v, Phaser.Utils.Array.GetRandom(LIEDJES));
    }
    if (uitBeeld(v)) verstop(v, 900 + Math.random() * 2600);
  },
  bijRaak(v) {
    if (v.inBeeld && v.scene.time.now > (v.boosT || 0)) {
      v.boosT = v.scene.time.now + 1500;
      v.scene.zegIets(v, Phaser.Utils.Array.GetRandom(['Hé, rustig!', 'Wij hebben gewonnen, man!', 'Doe normaal!']));
    }
    return false;
  },
  bijAanraking(v, held) {
    if (!v.inBeeld || held.onkwetsbaar > 0 || held.neerTijd > 0) return true;
    // Opzij geduwd door de drukte (kost geen hartje).
    const weg = held.x < v.x ? -1 : 1;
    held.setVelocity(weg * kracht, -110);
    held.terugslag = 180;
    return true;
  },
});

// Voetbal: komt stuiterend en rollend van rechts. Raakt hij je, dan kost dat een hartje.
// Spring eroverheen, of sla hem weg: dan vliegt hij hoog terug en is hij even weg.
export const voetbalStroom = ({ snelheid = 105, gebied = 520, sprong = 170 } = {}) => () => ({
  start(v) {
    v.wacht = 500 + Math.random() * 3000;
    verstop(v, v.wacht);
  },
  bijwerken(v, dt) {
    if (!v.inBeeld) {
      v.wacht -= dt * 1000;
      if (v.wacht <= 0 && !komBinnen(v, gebied)) v.wacht = 400;
      if (v.inBeeld) {
        v.weg = false; v.schade = 1; v.body.checkCollision.none = false;
        v.tempo = snelheid * (0.8 + Math.random() * 0.45);
        v.stuit = sprong * (0.6 + Math.random() * 0.6);
      }
      return;
    }
    const b = v.body;
    if (v.weg) {
      v.angle += 24;
      if (uitBeeld(v)) verstop(v, 2500 + Math.random() * 3500);
      return;
    }
    if (b.blocked.left) v.richting = 1;
    if (b.blocked.right) v.richting = -1;
    v.setVelocityX(v.richting * v.tempo);
    // Stuiteren: elke keer dat hij de grond raakt, iets minder hoog.
    if (b.blocked.down) { v.setVelocityY(-v.stuit); v.stuit = Math.max(60, v.stuit * 0.8); }
    v.angle += v.richting * v.tempo * 0.12;
    if (uitBeeld(v)) verstop(v, 1200 + Math.random() * 3000);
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
