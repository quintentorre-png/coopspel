// Wisselknopje linksboven (Q 1-12): het hoofd van de volgende figuur. Tik erop (laptop: C) en je wisselt:
// De Sterke -> De Snelle -> De Verre -> De Sterke. Even een high five ("SAMEN!") met wie er uit gaat.
// Je hartjes gaan naar verhouding mee (de helft vol blijft de helft vol). Daarna 3 seconden wachten.
// Pas zichtbaar als je je spullen hebt (in Nieuw-West na Ru Paré), en alleen aan het begin van een deel (zie zichtbaar).
import { FIGUREN, volgendeFiguur, bewaarFiguur, kiesAnim } from '../systems/Figuren.js';
import { haalSchijvenTerug } from '../systems/Boemerang.js';
import { voeten } from '../systems/Drietal.js';
import { geluid } from '../geluid/Geluid.js';

export const WISSEL_MS = 3000;
const BEGIN_TEGELS = 8;        // zo ver van de start staat het knopje er nog
const BIJ_CHECKPOINT = false;  // ook naast elke checkpointpaal wisselen?
export const KNOP = { x: 12, y: 12, maat: 22 };

export class Wisselknop {
  constructor(hud) {
    this.hud = hud;
    this.level = hud.level;
    this.wacht = 0;
    const { x, y, maat } = KNOP;
    this.groep = hud.add.container(x, y).setDepth(95);
    this.vak = hud.add.rectangle(0, 0, maat, maat, 0x1a1423, 0.8).setStrokeStyle(1, 0xffffff, 0.9);
    this.kop = hud.add.image(0, 0, 'kop_sterk');
    this.klok = hud.add.graphics();
    this.toets = hud.add.text(maat / 2 - 1, maat / 2 - 1, 'C', {
      fontFamily: 'monospace', fontSize: '6px', color: '#ffffff', backgroundColor: '#1a1423', padding: { x: 1, y: 0 },
    }).setOrigin(0.5);
    this.groep.add([this.vak, this.kop, this.klok, this.toets]);
    if (hud.sys.game.device.input.touch) this.toets.setVisible(false);
    // Ruime tikzone voor de telefoon.
    this.zone = hud.add.zone(x, y, 30, 28).setInteractive().setDepth(96);
    this.zone.on('pointerdown', (p, lx, ly, e) => { if (e) e.stopPropagation(); this.wissel(); });
    hud.input.keyboard.on('keydown-C', () => this.wissel());
    this.werkBij(0);
  }

  // Waar mag je wisselen? (Q 1-12: midden in een level voelt niet logisch.) Alleen aan het begin van elk deel,
  // in de testspeeltuin overal, en in een level dat een eigen wisselzone heeft (Nieuw-West: Ru Paré en het
  // oefenveldje erachter, waar je je spullen net hebt). Zet BIJ_CHECKPOINT aan om het ook bij elke paal te mogen.
  get zichtbaar() {
    const lv = this.level; const held = lv.held;
    if (!held || !held.zwaard || lv.lvl.geenWissel) return false;
    if (lv.levelNaam === 'speeltuin' || lv.levelData.wisselOveral) return true;
    const x = held.x; const T = 16;
    if (Math.abs(x - lv.lvl.start.x) < BEGIN_TEGELS * T) return true;
    const zone = lv.levelData.wisselZone;
    if (zone && x >= zone.vanX * T && x <= (zone.totX + 1) * T) return true;
    if (BIJ_CHECKPOINT && lv.lvl.checkpoints.some((c) => Math.abs(x - c.x) < 3 * T)) return true;
    return false;
  }

  werkBij(dt) {
    this.wacht = Math.max(0, this.wacht - dt);
    const aan = this.zichtbaar;
    this.groep.setVisible(aan);
    this.zone.setVisible(aan);
    if (!aan) return;
    const volgende = volgendeFiguur(this.level.held.fig.id);
    if (this.kopVan !== volgende) {
      this.kopVan = volgende;
      const sl = `kop_${volgende}`;
      if (this.hud.textures.exists(sl)) {
        this.kop.setTexture(sl);
        this.kop.setScale(this.kop.width > KNOP.maat ? (KNOP.maat - 2) / this.kop.width : 1);
      }
    }
    // Wachten: de knop is donker en een rand loopt rond.
    const k = this.wacht / WISSEL_MS;
    this.kop.setAlpha(k > 0 ? 0.35 : 1);
    this.klok.clear();
    if (k > 0) {
      const r = KNOP.maat / 2;
      this.klok.lineStyle(2, 0xf2b33d, 1).beginPath()
        .arc(0, 0, r - 1, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - k), false).strokePath();
    }
  }

  // Even oplichten (als de twee anderen er in Ru Paré in springen).
  knipper() {
    this.hud.tweens.add({ targets: this.groep, scale: 1.5, duration: 140, yoyo: true, repeat: 1 });
    geluid.effect('munt', { toon: 1.6, volume: 0.3 });
  }

  wissel() {
    const lv = this.level; const held = lv.held;
    if (!this.zichtbaar || this.wacht > 0 || lv.inGesprek || lv.ko || lv.verdrinkt || lv.doorDeur || lv.klaar) return;
    if (held.levens <= 0 || held.aanHaak || held.hangt || held.neerTijd > 0 || held.opstaan > 0) return;
    const oud = held.fig;
    const nieuw = FIGUREN[volgendeFiguur(oud.id)];
    // Hartjes naar verhouding: extra hartjes (gehaalde werelden) gaan mee.
    const extra = lv.maxLevens - oud.levens;
    const max = nieuw.levens + extra;
    held.levens = Math.max(1, Math.min(max, Math.round((held.levens / lv.maxLevens) * max)));
    lv.maxLevens = max;
    haalSchijvenTerug(lv);
    lv.bliksemLaadT = 0;
    held.slagTijd = 0; held.slagPauze = 0; held.knuffelTijd = 0;
    this.highFive(oud.id);
    held.zetFiguur(nieuw.id);
    bewaarFiguur(lv, nieuw.id);
    this.wacht = WISSEL_MS;
    this.hud.maakHarten();
    this.hud.werkBij();
  }

  // Wie eruit gaat staat even naast je, jullie geven elkaar een high five, en weg is hij.
  highFive(id) {
    const lv = this.level; const held = lv.held;
    const kant = held.kijkt;
    const k = kiesAnim(lv, id, 'omhoog', true);
    const maat = held.scaleX;
    const oud = lv.add.sprite(held.x - kant * 14, held.y, k || 'held').setOrigin(0.5, 1).setScale(maat).setDepth(9).setFlipX(kant < 0);
    if (k) { oud.play(k); voeten(oud); const b = oud.anims.currentAnim.frames; oud.anims.pause(b[b.length - 1]); }
    lv.tweens.add({ targets: oud, x: oud.x - kant * 16, alpha: 0, delay: 350, duration: 350, onComplete: () => oud.destroy() });
    const y = held.body.top - 4;
    const klap = lv.add.circle(held.x - kant * 6, y, 4, 0xffffff, 0.9).setDepth(31);
    lv.tweens.add({ targets: klap, scale: 4, alpha: 0, duration: 260, onComplete: () => klap.destroy() });
    const t = lv.add.text(held.x - kant * 6, y - 6, 'SAMEN!', {
      fontFamily: 'monospace', fontSize: '9px', fontStyle: 'bold', color: '#ffe14a', stroke: '#1a1423', strokeThickness: 3,
    }).setOrigin(0.5, 1).setDepth(32).setScale(0.4);
    lv.tweens.add({ targets: t, scale: 1, duration: 180, ease: 'Back.easeOut' });
    lv.tweens.add({ targets: t, y: t.y - 10, alpha: 0, delay: 600, duration: 350, onComplete: () => t.destroy() });
    geluid.effect('munt', { toon: 1.2, volume: 0.4 });
    if (lv.hartjes) lv.hartjes(held.x - kant * 6, y, 3);
  }
}
