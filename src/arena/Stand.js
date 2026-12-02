// De stand in de arena (Q 2-12): bovenin de drie vechters (kopje, naam, hartjes, gewonnen rondes),
// in het midden het aftellen (3, 2, 1, VECHT!) en wie de ronde of het gevecht wint.
import { FIGUREN } from '../systems/Figuren.js';
import { arenaLevens } from './Arena.js';
import { BREEDTE, HOOGTE } from '../config.js';
import { kamer } from '../samen/Kamer.js';

const D = 70;   // diepte: boven alles in de wereld
const tekst = (s, x, y, t, maat, kleur = '#ffffff') => s.add.text(x, y, t, {
  fontFamily: 'monospace', fontSize: `${maat}px`, fontStyle: 'bold', color: kleur, stroke: '#1a1423', strokeThickness: 3, align: 'center',
}).setDepth(D + 2);

export class Stand {
  // Alles staat in de HUD-scène (die zoomt niet mee als de arena uitzoomt). Die is er pas na het maken van het
  // level; daarom bouwen we pas bij het eerste bijwerken.
  constructor(s, arena) {
    this.s = s; this.a = arena;
    this.kaarten = [];
    this.sleutel = '';
    this.vorigTel = -1;
    this.klaar = false;
  }

  bouw() {
    const h = this.h = this.s.hud;
    if (!h || !h.sys || !h.sys.isActive() || !h.scoreTekst) return false;
    this.midden = tekst(h, BREEDTE / 2, HOOGTE / 2 - 20, '', 22).setOrigin(0.5).setVisible(false);
    this.onder = tekst(h, BREEDTE / 2, HOOGTE / 2 + 6, '', 9, '#fff4b0').setOrigin(0.5).setVisible(false);
    this.code = tekst(h, BREEDTE - 4, HOOGTE - 4, '', 7, '#b9add0').setOrigin(1, 1).setDepth(D);
    // De gewone HUD toont score, munten en de uitlegknop: in de arena niet nodig.
    h.scoreTekst.setVisible(false);
    h.muntTekst && h.muntTekst.setVisible(false);
    if (h.uitleg) { h.uitleg.verberg && h.uitleg.verberg(); h.uitleg.knop && h.uitleg.knop.setVisible(false); }
    this.klaar = true;
    if (this.wachtendeFase) this.opFase(this.wachtendeFase);
    return true;
  }

  maakKaarten(vechters) {
    this.kaarten.forEach((k) => k.forEach((o) => o.destroy()));
    const s = this.h;
    const B = 84; const x0 = BREEDTE / 2 - (vechters.length * B) / 2;
    this.kaarten = vechters.map((v, i) => {
      const x = x0 + i * B + 4;
      const kleur = FIGUREN[v.fig] ? FIGUREN[v.fig].kleur : '#ffffff';
      const rand = s.add.rectangle(x, 3, B - 6, 22, 0x1a1423, 0.72).setOrigin(0).setDepth(D)
        .setStrokeStyle(1, Phaser.Display.Color.HexStringToColor(v.ik ? '#ffffff' : kleur).color);
      const kop = s.add.image(x + 12, 14, s.textures.exists(`kop_${v.fig}`) ? `kop_${v.fig}` : 'hart').setDepth(D + 1);
      const naam = s.add.text(x + 24, 4, v.naam.slice(0, 9), { fontFamily: 'monospace', fontSize: '8px', color: v.bot ? '#b9add0' : (kamer.kleurVan(v.id) || kleur) })
        .setDepth(D + 1);
      // Een levensbalk (Q 2-12: geen hartjes, alleen balken). Hoe meer levens het figuur heeft, hoe langer de
      // balk (De Sterke het langst), zodat je de verschillen blijft zien.
      const lang = Math.round(46 * v.max / arenaLevens('sterk'));
      const bak = s.add.rectangle(x + 25, 16, lang + 2, 6, 0x0e0a16).setOrigin(0).setStrokeStyle(1, 0x4a3d66).setDepth(D + 1);
      const vul = s.add.rectangle(x + 26, 17, lang, 4, 0xe0446b).setOrigin(0).setDepth(D + 1);
      vul.lang = lang;
      const harten = [bak, vul];
      const kronen = Array.from({ length: 2 }, (_, j) => s.add.text(x + B - 14 - j * 7, 4, '♛', { fontFamily: 'monospace', fontSize: '8px', color: '#f2b33d' })
        .setDepth(D + 1));
      rand.aantal = harten.length;
      return [rand, kop, naam, ...harten, ...kronen];
    });
  }

  bijwerken() {
    if (!this.klaar && !this.bouw()) return;
    if (this.h.uitleg && this.h.uitleg.knop && this.h.uitleg.knop.visible) this.h.uitleg.knop.setVisible(false);
    const vs = this.a.vechters();
    const sleutel = vs.map((v) => `${v.id}${v.fig}${v.naam}${v.max}`).join('|');
    if (sleutel !== this.sleutel) { this.sleutel = sleutel; this.maakKaarten(vs); }
    vs.forEach((v, i) => {
      const k = this.kaarten[i]; if (!k) return;
      const [rand, kop, naam, ...rest] = k;
      const harten = rest.slice(0, rand.aantal); const kronen = rest.slice(rand.aantal);
      const vul = harten[1]; const deel = Math.max(0, Math.min(1, v.lev / v.max));
      vul.width = Math.max(0, Math.round(vul.lang * deel));
      vul.setFillStyle(deel > 0.5 ? 0xe0446b : deel > 0.25 ? 0xf2a03d : 0xff5533);
      kronen.forEach((c, j) => c.setAlpha(j < v.wins ? 1 : 0.18));
      [rand, kop, naam].forEach((o) => o.setAlpha(v.uit ? 0.45 : 1));
    });
    // Aftellen: 3, 2, 1, VECHT!
    if (this.a.fase === 'aftellen') {
      const n = Math.max(1, 3 - Math.floor(this.a.faseTijd));
      if (n !== this.vorigTel) {
        this.vorigTel = n;
        this.toon(String(n), this.a.ronde > 1 ? `ronde ${this.a.ronde}` : 'laatste die staat wint');
        this.midden.setScale(1.6); this.h.tweens.add({ targets: this.midden, scale: 1, duration: 260, ease: 'Back.out' });
      }
    } else this.vorigTel = -1;
    this.code.setText(kamer.code ? `kamer ${kamer.code}` : '');
  }

  toon(groot, klein = '') {
    this.midden.setText(groot).setVisible(true).setAlpha(1);
    this.onder.setText(klein).setVisible(!!klein).setAlpha(1);
  }

  verberg(na = 0) {
    this.h.tweens.add({ targets: [this.midden, this.onder], alpha: 0, delay: na, duration: 250 });
  }

  opFase(fase) {
    if (!this.klaar) { this.wachtendeFase = fase; return; }
    this.wachtendeFase = null;
    const a = this.a;
    if (fase === 'vecht') { this.toon('VECHT!'); this.midden.setScale(1.8); this.h.tweens.add({ targets: this.midden, scale: 1, duration: 300, ease: 'Back.out' }); this.verberg(600); }
    else if (fase === 'ronde') {
      const w = a.rondeWinnaar;
      this.toon(w ? `${a.naamVan(w)}` : 'Gelijkspel!', w ? 'wint de ronde' : '');
      this.midden.setFontSize(14);
      this.verberg(2000);
    } else if (fase === 'winnaar') {
      this.midden.setFontSize(16);
      this.toon(`♛ ${a.naamVan(a.winnaar)} ♛`, 'wint het gevecht!');
      this.s.cameras.main.flash(200, 255, 230, 150);
    } else if (fase === 'aftellen') this.midden.setFontSize(22);
  }
}
