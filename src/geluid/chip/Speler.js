// Kleine chiptune-speler (spoor Geluid, Q 1-12): muziek als noten, het spel speelt ze zelf af.
// Vier kanalen zoals een oude spelcomputer: twee blokgolven (melodie en tweede stem),
// een driehoek (bas) en ruis (drums). Een nummer is een lijst delen; na het laatste
// deel springt hij naadloos terug naar het lus-deel.
import { maakNummer } from './Noten.js';

const VOORUIT = 0.25;      // zoveel seconden vooruit inplannen
const TIK_MS = 25;

// Blokgolf met een bepaalde 'duty' (0.125, 0.25 of 0.5), zoals bij de NES.
// 'zacht' (Q 1-12: de melodie snerpte): een 50%-golf waarvan de hoge boventonen
// sneller wegvallen. Klinkt nog als chiptune, maar ronder, bijna als een fluit.
function blokgolf(ctx, duty, zacht = false) {
  const n = zacht ? 24 : 64, re = new Float32Array(n), im = new Float32Array(n);
  for (let k = 1; k < n; k++) im[k] = (2 / (k * Math.PI)) * Math.sin(k * Math.PI * duty) * 0.9 * (zacht ? Math.pow(k, -0.6) : 1);
  // cosinus-vorm: zelfde klank, maar zo begint de golf netjes
  for (let k = 1; k < n; k++) { re[k] = im[k]; im[k] = 0; }
  return ctx.createPeriodicWave(re, im);
}

function ruisBuffer(ctx) {
  const lengte = ctx.sampleRate;
  const buf = ctx.createBuffer(1, lengte, ctx.sampleRate);
  const d = buf.getChannelData(0);
  // NES-achtige ruis: een schuifregister, wat ruwer dan gewone ruis
  let reg = 1, waarde = 1, teller = 0;
  for (let i = 0; i < lengte; i++) {
    if (++teller >= 2) { teller = 0; const bit = (reg ^ (reg >> 1)) & 1; reg = (reg >> 1) | (bit << 14); waarde = (reg & 1) ? 1 : -1; }
    d[i] = waarde;
  }
  return buf;
}

export class ChipSpeler {
  constructor(ctx, uitgang) {
    this.ctx = ctx;
    // Lichte filter en compressor: minder scherp, alles even hard.
    this.uit = ctx.createGain();
    const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 4200;   // was 5200; Q 1-12: niets mag schel klinken
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 3;
    this.uit.connect(filter).connect(comp).connect(uitgang);
    this.golven = { 0.125: blokgolf(ctx, 0.125), 0.25: blokgolf(ctx, 0.25), 0.5: blokgolf(ctx, 0.5), zacht: blokgolf(ctx, 0.5, true) };
    this.ruis = ruisBuffer(ctx);
    this.timer = null;
    this.opDeel = null;   // functie(deelnaam), handig voor de testpagina
  }

  speel(lied, startVolume = 1) {
    this.stop();
    this.nummer = maakNummer(lied);
    this.stap = 0;
    this.tijd = this.ctx.currentTime + 0.08;
    this.hoofd = this.ctx.createGain();
    this.hoofd.gain.value = startVolume;
    this.hoofd.connect(this.uit);
    this.timer = setInterval(() => this.plan(), TIK_MS);
    this.plan();
  }

  stop(uitfaden = 0) {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    if (this.hoofd) {
      const h = this.hoofd, t = this.ctx.currentTime;
      h.gain.cancelScheduledValues(t);
      h.gain.setValueAtTime(h.gain.value, t);
      h.gain.linearRampToValueAtTime(0, t + Math.max(0.02, uitfaden));
      setTimeout(() => h.disconnect(), (uitfaden + 0.5) * 1000);
      this.hoofd = null;
    }
  }

  plan() {
    const ctx = this.ctx, n = this.nummer;
    // Na een pauze (tabblad weg) niet alles inhalen maar gewoon verder.
    if (this.tijd < ctx.currentTime - 0.1) this.tijd = ctx.currentTime + 0.05;
    while (this.tijd < ctx.currentTime + VOORUIT) {
      const deel = n.deelBijStap[this.stap];
      if (deel && this.opDeel) { const t = this.tijd, naam = deel; setTimeout(() => this.opDeel && this.opDeel(naam), Math.max(0, (t - ctx.currentTime) * 1000)); }
      // Swing: de tweede achtste van elke tel komt iets later (huppelend ritme).
      const t = this.tijd + (n.swing && this.stap % 4 === 2 ? n.swing * n.stapTijd : 0);
      for (const e of n.stappen[this.stap] || []) this.noot(e, t);
      this.tijd += n.stapTijd;
      this.stap++;
      if (this.stap >= n.lengte) this.stap = n.lusStap;
    }
  }

  // Eén noot spelen in de gekozen klank.
  noot(e, t) {
    const ctx = this.ctx, duur = e.duur * this.nummer.stapTijd;
    if (e.kanaal === 'ruis') return this.drum(e.soort, t, e.volume);
    const klank = e.klank || (e.kanaal === 'bas' ? 'driehoek' : 'zacht');
    const v = e.volume;
    const eind = t + Math.max(0.02, duur - 0.012);
    const g = ctx.createGain();
    let doel = this.hoofd;
    if (e.filter) {
      const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = e.filter; f.Q.value = 0.5;
      f.connect(this.hoofd); doel = f;
    }
    g.connect(doel);
    const bronnen = [];
    const osc = (vorm, mult = 1, gain = 1) => {
      const o = ctx.createOscillator();
      if (typeof vorm === 'string') o.type = vorm; else o.setPeriodicWave(vorm);
      o.frequency.value = e.freq * mult;
      if (gain === 1) o.connect(g); else { const gg = ctx.createGain(); gg.gain.value = gain; o.connect(gg).connect(g); }
      bronnen.push(o); return o;
    };
    // Envelop: aanzet, uitsterven of aanhouden, loslaten.
    let aanzet = 0.004, houd = 0.65, los = 0.03, sterf = 0;
    switch (klank) {
      case 'tokkel': osc(this.golven.zacht); aanzet = 0.003; sterf = 0.13; los = 0.05; break;      // als marimba/steeldrum
      case 'fluit':  osc('triangle'); osc('sine', 2, 0.15); aanzet = 0.025; houd = 0.85; los = 0.06; break;
      case 'orgel':  osc(this.golven.zacht); osc('triangle', 2, 0.35); aanzet = 0.012; houd = 0.9; los = 0.07; break;
      case 'koper': {                                                                            // gefilterd: stoer, niet snerpend
        const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 2;
        f.frequency.setValueAtTime(500, t); f.frequency.linearRampToValueAtTime(1700, t + 0.05); f.frequency.setTargetAtTime(1000, t + 0.06, 0.15);   // Q 1-12: zachter (was 2200 en 1300)
        g.disconnect(); g.connect(f).connect(doel);
        osc(this.golven[0.25]); aanzet = 0.015; houd = 0.75; los = 0.05; break;
      }
      case 'bel':    osc('sine'); osc('sine', 2.76, 0.25); osc('sine', 5.4, 0.08); aanzet = 0.002; sterf = 0.25; los = 0.1; break;
      case 'pluk':   osc('triangle'); aanzet = 0.003; sterf = 0.16; los = 0.04; break;            // bas: getokkeld
      case 'zwaar': {                                                                            // bas: dik en laag
        const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 480;
        g.disconnect(); g.connect(f).connect(doel);
        osc(this.golven[0.5]); osc('triangle', 1, 0.6); houd = 1; los = 0.03; break;
      }
      case 'driehoek': osc('triangle'); houd = 1; break;
      default:       osc(this.golven.zacht); aanzet = 0.018; los = 0.06; break;                   // 'zacht' (Nieuw-West)
    }
    // Vibrato op lange noten (niet bij getokkeld of bel).
    if (e.vibrato && duur > 0.3 && !sterf && e.kanaal !== 'bas') {
      const lfo = ctx.createOscillator(), diepte = ctx.createGain();
      lfo.frequency.value = klank === 'fluit' ? 5 : 5.5;
      diepte.gain.setValueAtTime(0, t + 0.18); diepte.gain.linearRampToValueAtTime(e.freq * (klank === 'fluit' ? 0.012 : 0.008), t + 0.4);
      lfo.connect(diepte); bronnen.forEach((o) => diepte.connect(o.frequency));
      lfo.start(t); lfo.stop(eind + los + 0.05);
    }
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v, t + aanzet);
    const tEind = Math.max(t + aanzet + 0.005, eind);
    let opEind = v;
    if (sterf) { g.gain.setTargetAtTime(0, t + aanzet, sterf); opEind = v * Math.exp(-(tEind - t - aanzet) / sterf); }
    else if (houd < 1) { g.gain.setTargetAtTime(v * houd, t + aanzet + 0.01, 0.12); opEind = v * (houd + (1 - houd) * Math.exp(-(tEind - t - aanzet - 0.01) / 0.12)); }
    g.gain.setValueAtTime(opEind, tEind);   // hier precies verder, zodat het loslaten niet klikt
    g.gain.linearRampToValueAtTime(0, tEind + los);
    bronnen.forEach((o) => { o.start(t); o.stop(tEind + los + 0.02); });
  }

  drum(soort, t, volume) {
    const ctx = this.ctx;
    if (soort === 'kick') {
      // Lage plof: een driehoek die snel omlaag glijdt.
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(160, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.09);
      g.gain.setValueAtTime(volume, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
      o.connect(g).connect(this.hoofd); o.start(t); o.stop(t + 0.15);
      return;
    }
    if (soort === 'tom') {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(70, t + 0.18);
      g.gain.setValueAtTime(volume, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      o.connect(g).connect(this.hoofd); o.start(t); o.stop(t + 0.25);
      return;
    }
    if (soort === 'klap') {   // handklap: twee snelle ruisjes
      [0, 0.012].forEach((d) => this.drum('klapje', t + d, volume * (d ? 1 : 0.7)));
      return;
    }
    const bron = ctx.createBufferSource(); bron.buffer = this.ruis;
    const f = ctx.createBiquadFilter(), g = ctx.createGain();
    const lang = { snare: 0.11, klapje: 0.07 }[soort] || 0.035;
    f.type = soort === 'hihat' ? 'highpass' : 'bandpass';
    f.frequency.value = { snare: 1800, klapje: 1200 }[soort] || 7000;
    if (soort !== 'hihat') f.Q.value = soort === 'klapje' ? 1.5 : 0.7;
    g.gain.setValueAtTime(volume, t); g.gain.exponentialRampToValueAtTime(0.001, t + lang);
    bron.connect(f).connect(g).connect(this.hoofd);
    bron.start(t, Math.random() * 0.5); bron.stop(t + lang + 0.01);
  }
}
