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
    const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 5200;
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
      for (const e of n.stappen[this.stap] || []) this.noot(e, this.tijd);
      this.tijd += n.stapTijd;
      this.stap++;
      if (this.stap >= n.lengte) this.stap = n.lusStap;
    }
  }

  noot(e, t) {
    const ctx = this.ctx, duur = e.duur * this.nummer.stapTijd;
    if (e.kanaal === 'ruis') return this.drum(e.soort, t, e.volume);
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    if (e.kanaal === 'bas') osc.type = 'triangle';
    else osc.setPeriodicWave(this.golven[e.duty || 0.5]);
    osc.frequency.value = e.freq;
    // Vibrato op lange noten, pas na een tel: geeft de melodie leven.
    if (e.vibrato && duur > 0.3) {
      const lfo = ctx.createOscillator(), diepte = ctx.createGain();
      lfo.frequency.value = 5.5; diepte.gain.setValueAtTime(0, t);
      diepte.gain.setValueAtTime(0, t + 0.18); diepte.gain.linearRampToValueAtTime(e.freq * (e.zacht ? 0.008 : 0.012), t + 0.4);
      lfo.connect(diepte).connect(osc.frequency); lfo.start(t); lfo.stop(t + duur + 0.05);
    }
    const v = e.volume, los = e.zacht ? 0.06 : 0.03;
    let doel = this.hoofd;
    if (e.filter) {
      // Eigen filter per noot: hoge noten worden niet scherp.
      const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = e.filter; f.Q.value = 0.5;
      f.connect(this.hoofd); doel = f;
    }
    const eind = t + Math.max(0.02, duur - (e.legato ? 0 : 0.012));
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v, t + (e.zacht ? 0.018 : 0.004));
    if (e.kanaal !== 'bas') g.gain.setTargetAtTime(v * (e.sustain ?? 0.65), t + 0.02, 0.12);
    g.gain.setValueAtTime(e.kanaal !== 'bas' ? v * (e.sustain ?? 0.65) * 0.9 : v, Math.max(t + 0.01, eind - 0.001));
    g.gain.linearRampToValueAtTime(0, eind + los);
    osc.connect(g).connect(doel);
    osc.start(t); osc.stop(eind + los + 0.01);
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
    const bron = ctx.createBufferSource(); bron.buffer = this.ruis;
    const f = ctx.createBiquadFilter(), g = ctx.createGain();
    const lang = soort === 'snare' ? 0.11 : 0.035;
    f.type = soort === 'snare' ? 'bandpass' : 'highpass';
    f.frequency.value = soort === 'snare' ? 1800 : 7000;
    if (soort === 'snare') f.Q.value = 0.7;
    g.gain.setValueAtTime(volume, t); g.gain.exponentialRampToValueAtTime(0.001, t + lang);
    bron.connect(f).connect(g).connect(this.hoofd);
    bron.start(t, Math.random() * 0.5); bron.stop(t + lang + 0.01);
  }
}
