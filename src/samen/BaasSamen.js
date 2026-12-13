// Samen spelen (Q 13-12): "dezelfde enemies die dezelfde dingen doen", ook bij de bazen en de schaduwen.
//
// Bazen: elk scherm speelt de baas zelf (zijn aanvallen, schokgolven en kolen doen bij jou pijn), maar zo
// dat hij overal hetzelfde doet:
//  1. Hetzelfde doelwit. De baas kijkt niet naar jouw held, maar naar "het doel": een van de spelers, door de
//     regisseur gekozen (om de beurt). Bij jou is dat jijzelf of je vriend zoals jij hem ziet (een Proxy op de
//     held: alleen x en y zijn die van het doel; geraakt worden, stuiteren enz. blijft gewoon jouw held).
//  2. Dezelfde aanval op hetzelfde moment. De keuze voor de volgende aanval (volgendeAanval / volgende /
//     startActie) maakt alleen de regisseur; hij stuurt 'bk' { stap, actie, doel } en iedereen voert hem uit.
//  3. Hetzelfde raken. Raak jij een hand, de hoed, de kop of de hendel, dan gaat dat als 'bi' { m, a } naar
//     iedereen, en iedereen doet dezelfde klap. (De levens houdt SamenBaas.js daarbij gelijk.)
//  4. Bijsturen. De regisseur stuurt in 'vv' (Poppen.js) zijn klok en waar de baas is; wie afwijkt schuift bij.
//  De Grote Graaiers hangen aan één kabel en doen alles met wachttijden: bij jou is hij een spiegel van die van
//  de regisseur (plek, stand, gevaar). Raak jij zijn kop, kabel of hart, dan doet de regisseur die klap.
//
// Schaduwen (ceremonie): alleen de regisseur heeft echte schaduw-bots; ze vallen iedereen aan. Wie geraakt
// wordt, krijgt 'sraak' en doet de klap zelf. De anderen zien ze via de foto en raken ze met 'shit'.
import { kamer } from './Kamer.js';

const WISSEL_MS = 6000;   // de Grote Graaiers: zo vaak een ander doelwit

function soortVan(b) {
  if (!b) return null;
  if (b.volgendeAanval) return 'hand';       // De Oude Economie
  if (b.startActie) return 'sq';             // Status Quo
  if (b.kx !== undefined) return 'grijper';  // De Grote Graaiers
  if (b.volgende) return 'fossiel';          // Fossiel (en het oude Olie-Monster)
  return null;
}

// Wat iedereen bij een klap van een speler moet nadoen, per baas: [methode, hoe je het argument doorgeeft].
const KLAPPEN = {
  hand: ['raakHand', 'raakHoed'],
  fossiel: ['raakKop', 'waterAan'],
  sq: ['raak'],
};

export function koppelBaasSpel(scene) {
  if (scene.levelData && scene.levelData.pvp) return;
  const l = scene.levelNaam;
  const echt = scene.held;
  let doelId = kamer.ik.id;
  let gekoppeld = null;     // de baas die we al hebben aangepast
  let laatsteKeuze = 0;     // regisseur: hoe vaak koos hij al een aanval (om de beurt een doel)
  let tWissel = 0;
  let foto = null;          // grijper: laatste foto van de regisseur
  let fotoT = 0;
  let replay = false;

  const pop = () => !!(scene.samenPop && scene.samenPop());
  const regisseur = () => !!(scene.samenRegisseur && scene.samenRegisseur());
  const samen = () => pop() || regisseur();

  // Het doel zoals ik het zie.
  const doelPlek = () => {
    if (doelId === kamer.ik.id || !samen()) return null;
    const sp = scene.samenSpoken && scene.samenSpoken.get(doelId);
    return sp && sp.lijf.visible ? sp.lijf : null;
  };
  const proxy = new Proxy(echt, {
    get(t, k) {
      if (k === 'x' || k === 'y') { const p = doelPlek(); if (p) return p[k]; }
      const v = Reflect.get(t, k);
      return typeof v === 'function' ? v.bind(t) : v;
    },
    set(t, k, v) { t[k] = v; return true; },
  });

  // Wie mag de baas aanvallen? Spelers in dit deel die niet knock-out liggen.
  const kandidaten = () => {
    const ids = [];
    if (!scene.ko) ids.push(kamer.ik.id);
    (scene.samenInDeel ? scene.samenInDeel() : []).forEach((s) => {
      const z = s.snaps[s.snaps.length - 1];
      if (z && !z.ko) ids.push(s.id);
    });
    return ids.sort();
  };
  const kiesDoel = () => {
    const ids = kandidaten();
    laatsteKeuze += 1;
    doelId = ids.length ? ids[laatsteKeuze % ids.length] : kamer.ik.id;
  };

  const koppel = (b) => {
    gekoppeld = b;
    const soort = soortVan(b);
    if (!soort) return;
    // 1. Doelwit.
    Object.defineProperty(b, 'held', { value: proxy, writable: true, configurable: true });
    // 2. De keuze van de volgende aanval.
    const kiezer = { hand: 'volgendeAanval', fossiel: 'volgende', sq: 'startActie' }[soort];
    if (kiezer) {
      const orig = b[kiezer].bind(b);
      b.samenKies = (m) => {
        if (m.doel) doelId = m.doel;
        if (soort === 'sq') { b.stap = m.stap; b.actie = m.actie; } else b.stap = m.stap;
        replay = true;
        try { orig(); } finally { replay = false; }
      };
      b[kiezer] = (wacht) => {
        if (soort === 'fossiel' && wacht) {
          if (pop()) return undefined;   // de regisseur zegt wanneer
          return orig(wacht);
        }
        if (replay || !samen()) return orig(wacht);
        if (pop()) return undefined;
        // Regisseur: kiezen, iedereen laten weten, zelf doen.
        kiesDoel();
        kamer.stuur('bk', { id: kamer.ik.id, l, stap: b.stap, actie: b.actie, doel: doelId });
        return orig(wacht);
      };
    }
    // 3. Klappen van spelers bij iedereen.
    (KLAPPEN[soort] || []).forEach((naam) => {
      if (!b[naam]) return;
      const orig = b[naam].bind(b);
      b[naam] = (arg) => {
        if (!replay && samen()) {
          const a = soort === 'hand' && naam === 'raakHand' ? b.handen.indexOf(arg) : null;
          kamer.stuur('bi', { id: kamer.ik.id, l, m: naam, a });
        }
        return orig(arg);
      };
    });
    // De Grote Graaiers: bij een pop geen eigen wachttijden; klappen doet de regisseur.
    if (soort === 'grijper') {
      const later = b.later.bind(b);
      b.later = (ms, fn) => (pop() && !b.over ? undefined : later(ms, fn));
      ['raakKop', 'knapKabel', 'raakHart'].forEach((naam) => {
        const orig = b[naam].bind(b);
        b[naam] = (...arg) => {
          if (replay || !pop()) return orig(...arg);
          kamer.stuur('bi', { id: kamer.ik.id, l, m: naam, a: null, regie: 1 });
          // Zelf alleen even laten zien dat het raak was.
          b.lijf.setTintFill(0xffffff);
          scene.time.delayedCall(80, () => b.lijf.active && b.lijf.clearTint());
          return undefined;
        };
      });
    }
  };

  const opBericht = (soort, m) => {
    if (!m || m.l !== l || m.id === kamer.ik.id) return;
    const b = scene.baas;
    if (soort === 'bk' && b && b.samenKies && pop() && b.gestart && !b.over) b.samenKies(m);
    else if (soort === 'bi' && b && b[m.m] && b.gestart && !b.over) {
      if (m.regie && !regisseur()) return;   // grijper: alleen de regisseur doet de klap
      const arg = m.a !== null && m.a !== undefined && b.handen ? b.handen[m.a] : undefined;
      replay = true;
      try { b[m.m](arg); } finally { replay = false; }
    } else if (soort === 'sraak' && m.wie === kamer.ik.id && scene.held && !scene.ko) {
      if (scene.held.raak(m.x) && scene.hud) scene.hud.werkBij();
    } else if (soort === 'shit' && regisseur() && scene.ceremonie && scene.ceremonie.schaduw) {
      const bot = scene.ceremonie.schaduw.bots.find((x) => x.id === m.bot);
      if (bot && bot.active) bot.raak(m.x, m.k || 1);
    }
  };
  const uit = kamer.opBericht(opBericht);
  scene.samenLockstep = () => !!(gekoppeld && KLAPPEN[soortVan(gekoppeld)] && samen());

  // 4. Regisseur: foto voor in 'vv'.
  scene.samenFoto = () => {
    const f = {};
    const b = scene.baas;
    const soort = soortVan(b);
    if (b && b.gestart && !b.over && soort) {
      f.d = doelId;
      f.t = Math.round((b.tijd || 0) * 1000) / 1000;
      if (soort === 'hand') f.p = [Math.round(b.hoed.x), Math.round(b.hoed.y)];
      else if (soort === 'fossiel' && b.d) f.p = [Math.round(b.d.x), Math.round(b.d.y)];
      else if (soort === 'sq' && b.beeld) f.p = [Math.round(b.beeld.x), Math.round(b.beeld.y)];
      else if (soort === 'grijper') {
        const h = b.hulp;
        f.g = [Math.round(b.kx), Math.round(b.ky), b.staat, b.gevaar ? 1 : 0, b.raakbaar ? 1 : 0, b.lijf.texture.key,
          b.draai ? Math.round(b.draai.th * 1000) / 1000 : 0, b.kabelHeel ? 1 : 0,
          h && !h.klaar ? [Math.round(h.x), Math.round(h.y), h.staat, h.gevaar ? 1 : 0, h.raakbaar ? 1 : 0, h.lijf.texture.key] : 0];
      }
    }
    const sch = scene.ceremonie && scene.ceremonie.schaduw;
    if (sch && sch.bots && sch.bots.length) f.s = sch.bots.filter((x) => x.active).map((x) => [x.id, x.fig, x.beeld(), x.levens, x.uit ? 1 : 0]);
    return Object.keys(f).length ? f : null;
  };

  // Pop: foto van de regisseur verwerken.
  scene.samenZetFoto = (f) => {
    if (f.s && scene.samenSchaduwZet) scene.samenSchaduwZet(f.s);
    const b = scene.baas;
    if (!b || !b.gestart || b.over) return;
    if (f.d) doelId = f.d;
    if (f.t && b.tijd !== undefined && Math.abs(b.tijd - f.t) > 0.15) b.tijd = f.t;
    if (f.g) { foto = f.g; fotoT = performance.now(); }
    if (f.p) {
      const soort = soortVan(b);
      const beeld = soort === 'hand' ? b.hoed : soort === 'fossiel' ? b.d : b.beeld;
      if (beeld && (Math.abs(beeld.x - f.p[0]) > 14 || Math.abs(beeld.y - f.p[1]) > 14)) {
        beeld.x += (f.p[0] - beeld.x) * 0.35;
        if (soort !== 'fossiel') beeld.y += (f.p[1] - beeld.y) * 0.35;
      }
    }
  };

  // Elk beeld: baas koppelen zodra hij er is, grijper spiegelen, doel wisselen.
  const elkBeeld = () => {
    const b = scene.baas;
    if (b && b !== gekoppeld) koppel(b);
    if (!b || !b.gestart || b.over) return;
    const soort = soortVan(b);
    const nu = performance.now();
    if (!samen()) { doelId = kamer.ik.id; return; }
    if (soort === 'grijper' && regisseur() && nu - tWissel > WISSEL_MS) { tWissel = nu; kiesDoel(); }
    if (soort === 'grijper' && pop() && foto && nu - fotoT < 1500) {
      const [kx, ky, staat, gevaar, raakbaar, tex, th, heel, h] = foto;
      if (Math.abs(b.kx - kx) > 80 || Math.abs(b.ky - ky) > 80) { b.kx = kx; b.ky = ky; } else { b.kx += (kx - b.kx) * 0.3; b.ky += (ky - b.ky) * 0.3; }
      b.staat = staat; b.gevaar = !!gevaar; b.raakbaar = !!raakbaar; b.kabelHeel = !!heel;
      if (b.lijf.texture.key !== tex && scene.textures.exists(tex)) b.lijf.setTexture(tex);
      if (b.draai) b.draai.th = th;
      if (staat !== 'mik') b.lijf.setPosition(b.kx, b.ky);
      if (h && b.hulp && !b.hulp.klaar) {
        const p = b.hulp;
        p.x += (h[0] - p.x) * 0.3; p.y += (h[1] - p.y) * 0.3;
        p.staat = h[2]; p.gevaar = !!h[3]; p.raakbaar = !!h[4];
        if (p.lijf.texture.key !== h[5] && scene.textures.exists(h[5])) p.lijf.setTexture(h[5]);
      }
    }
  };
  scene.events.on('postupdate', elkBeeld);
  scene.events.once('shutdown', () => {
    scene.events.off('postupdate', elkBeeld);
    uit();
    scene.samenFoto = null;
    scene.samenZetFoto = null;
    scene.samenLockstep = null;
  });
}
