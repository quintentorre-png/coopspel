// De schaduwmaatjes (Q 2-12): helemaal aan het eind van de laatste golf van de ceremonie vallen je twee buren je aan,
// de twee figuren die je nu niet speelt, als donkere schaduwversie van zichzelf. Ze vechten zoals de bots in de
// arena (arena/Bot.js), met 0,6x hun arena-levens (De Sterke 11, De Schutter 8, De Snelle 5). Eén voor één (Q 3-12).
//
//   const sm = schaduwmaatjes(scene, () => klaar())   // zet ze neer
//   sm.bijwerken(dt)                                   // elk beeld (niet tijdens een gesprek)
// Testen: ?level=ceremonie&wave=4&schaduw = meteen de schaduwen.
import { Bot } from '../arena/Bot.js';
import { arenaLevens } from '../arena/Arena.js';
import { FIGUREN, VOLGORDE } from './Figuren.js';
import { TEGEL } from '../config.js';
import { BotSpook } from '../arena/BotSpook.js';
import { lijfVan } from '../arena/Arena.js';
import { kamer } from '../samen/Kamer.js';

const DEEL = 0.6;
const SCHADUW = 0x3c3350;
const raakt = Phaser.Geom.Intersects.RectangleToRectangle;

// Een bot die er donker uitziet en de schade van jouw figuur voelt (De Snelle slaat harder, hoop 1,33x).
class Schaduw extends Bot {
  constructor(scene, arena, id, fig) {
    super(scene, arena, id, fig, 1);
    this.naam.setText(`schaduw ${FIGUREN[fig].naam}`).setColor('#9b8fb8');
  }

  raak(vanX, k = 1) {
    const voor = this.levens;
    const h = this.s.held;
    const schade = (h && h.fig && h.fig.schade) || 1;
    const geraakt = super.raak(vanX, k);
    if (geraakt && !this.uit) {
      this.levens = voor - schade;
      if (this.levens <= 0.01) this.valtUit();
    }
    return geraakt;
  }

  bijwerken(dt) {
    super.bijwerken(dt);
    if (this.active && !this.isTinted) this.setTint(SCHADUW);
  }
}

export function schaduwmaatjes(s, klaar) {
  // Samen spelen (Q 13-12): bij een vriend die regisseert zie je zijn schaduwen (één gevecht voor iedereen).
  if (s.samenPop && s.samenPop()) return spiegelSchaduwen(s);
  const held = s.held;
  // Samen: de vrienden in de kerk (hun plek zoals jij ze ziet).
  const vrienden = () => [...(s.samenSpoken || new Map()).entries()]
    .filter(([, sp]) => sp.lijf.visible && sp.naam.visible && !String(sp.naam.text).includes('Knuffel'))
    .map(([id, sp]) => ({ id, x: sp.lijf.x, y: sp.lijf.y }));
  const vloer = s.lvl.hoogte - 2 * TEGEL;
  const plekken = [{ x: 3 * TEGEL, y: vloer }, { x: 27 * TEGEL, y: vloer }, { x: 15 * TEGEL, y: vloer }];
  // Wat de bot van "de arena" nodig heeft: waar hij is, wie hij aanvalt en wat zijn slag raakt.
  const a = {
    fase: 'vecht',
    gevaren: null,
    spawn: (i) => plekken[i % plekken.length],
    doelen: () => [...(held.active && held.levens > 0 && !s.ko ? [{ x: held.x, y: held.y }] : []), ...vrienden()],
    slagRaakt: (vlak, vanX) => {
      if (raakt(vlak, held.raakVak) && held.raak(vanX) && s.hud) s.hud.werkBij();
      // Een vriend geraakt: dat zeggen we hem, hij doet de klap zelf (net als in de arena).
      vrienden().forEach((v) => {
        if (!raakt(vlak, lijfVan(v.x, v.y))) return;
        const nu = s.time.now;
        if ((s.samenSchaduwRaak || {})[v.id] > nu) return;
        s.samenSchaduwRaak = { ...(s.samenSchaduwRaak || {}), [v.id]: nu + 400 };
        kamer.stuur('sraak', { id: kamer.ik.id, l: s.levelNaam, wie: v.id, x: Math.round(vanX) });
      });
    },
  };
  const mijnFig = (held.fig && held.fig.id) || 'sterk';
  const figs = VOLGORDE.filter((f) => f !== mijnFig);
  // Q 3-12: één voor één. De tweede komt pas als de eerste uit is.
  const bots = [];
  const zetNeer = (fig) => {
    const b = new Schaduw(s, a, `schaduw_${fig}`, fig);
    const ver = Math.abs(plekken[0].x - held.x) > Math.abs(plekken[1].x - held.x) ? 0 : 1;   // aan de verre kant
    b.zetKlaar(plekken[ver]);
    b.levens = Math.round(arenaLevens(fig) * DEEL);
    b.setTint(SCHADUW).setAlpha(0);
    b.naam.setAlpha(0);
    s.tweens.add({ targets: [b, b.naam], alpha: 1, duration: 500 });
    bots.push(b);
    return b;
  };
  let nu = zetNeer(figs[0]);
  let volgende = 1;

  // Jouw slagen (zwaard, bliksem, ...) gaan via vijanden.controleerSlag: daar raken ze nu ook de schaduwen.
  const vb = s.vijanden;
  const oud = vb.controleerSlag;
  vb.controleerSlag = function (vlak, vanX, kracht = 1, ...rest) {
    bots.forEach((b) => { if (b.active && !b.uit && raakt(vlak, b.lijf)) b.raak(vanX, kracht); });
    return oud.call(this, vlak, vanX, kracht, ...rest);
  };

  let over = false; let wacht = false;
  const verdwijn = (b) => s.tweens.add({ targets: [b, b.naam], alpha: 0, duration: 600, onComplete: () => b.active && b.weg() });
  return {
    bots,
    bijwerken(dt) {
      if (over) return;
      bots.forEach((b) => b.active && b.bijwerken(dt));
      if (wacht || !nu.uit) return;
      wacht = true;
      if (volgende < figs.length) {
        s.time.delayedCall(900, () => {
          verdwijn(nu);
          s.time.delayedCall(800, () => { nu = zetNeer(figs[volgende]); volgende += 1; wacht = false; });
        });
        return;
      }
      over = true;
      vb.controleerSlag = oud;
      s.time.delayedCall(900, () => { verdwijn(nu); s.time.delayedCall(700, klaar); });
    },
    weg() { vb.controleerSlag = oud; bots.forEach((b) => b.active && b.weg()); },
  };
}

// Samen spelen: de schaduwen zoals de regisseur ze stuurt (via Poppen.js, foto.s = [[id, fig, beeld, levens, uit]]).
// Raak jij er een, dan zeggen we dat tegen de regisseur ('shit'); hij doet de klap.
function spiegelSchaduwen(s) {
  const spoken = new Map();
  const vb = s.vijanden;
  const oud = vb.controleerSlag;
  const slot = {};
  vb.controleerSlag = function (vlak, vanX, kracht = 1, ...rest) {
    spoken.forEach((b, id) => {
      if (b.uit || !b.zichtbaar || !raakt(vlak, b.lijf) || (slot[id] || 0) > s.time.now) return;
      slot[id] = s.time.now + 300;
      b.lijfBeeld.setTintFill(0xffffff);
      s.time.delayedCall(80, () => b.lijfBeeld.active && b.lijfBeeld.setTint(SCHADUW));
      kamer.stuur('shit', { id: kamer.ik.id, l: s.levelNaam, bot: id, x: Math.round(vanX), k: kracht });
    });
    return oud.call(this, vlak, vanX, kracht, ...rest);
  };
  s.samenSchaduwZet = (lijst) => {
    const gezien = new Set();
    lijst.forEach(([id, fig, beeld, lev, uit]) => {
      gezien.add(id);
      let b = spoken.get(id);
      if (!b) {
        b = new BotSpook(s, id, fig);
        b.naam.setText(`schaduw ${FIGUREN[fig] ? FIGUREN[fig].naam : ''}`).setColor('#9b8fb8');
        spoken.set(id, b);
      }
      b.zet(fig, beeld, lev, uit);
      b.lijfBeeld.setTint(SCHADUW);
    });
    spoken.forEach((b, id) => { if (!gezien.has(id)) { b.weg(); spoken.delete(id); } });
  };
  return {
    bots: [],
    bijwerken(dt) { spoken.forEach((b) => b.bijwerken(dt)); },
    weg() { vb.controleerSlag = oud; spoken.forEach((b) => b.weg()); spoken.clear(); s.samenSchaduwZet = null; },
  };
}
