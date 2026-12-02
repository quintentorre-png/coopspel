// Masker af (Q 1-12, voorstel C uit "Van vijand naar buur"): het zwaard maakt een vijand niet knock-out,
// het haalt de buurtbewoner terug die erin zat. Elke klap geeft een barst, de laatste laat het "systeempak"
// in snippers springen (heel kleine flits, Q). Eronder staat een verbaasde buur: "?", soms iets zeggen,
// zwaait, is even knuffelbaar (omlaag) en loopt dan naar huis.
//
// Q 1-12 (avond): in het hele spel, voor alle vijanden die eigenlijk mensen zijn (ook de eindeloze opschalers,
// rendementdenkers, ja-knikkers en geldgraaiers). Niet voor dingen en dieren (olievaten, olievreters,
// huizenbubbels, ratten ...) en niet voor bazen: die gaan gewoon knock-out.
// Tekst staat boven het hoofd, er zijn veel verschillende zinnen, en soms zeggen ze niks.
//
// Nieuwe vijand erbij? Zet zijn plaatje in BUREN met één of meer buren (assets/buren/<buur>_zwaai.png en
// _lopen.png, 9 frames van 64x64, frame 0 = stilstaan) en geef hem een familie voor de zinnen.
import { bovenkant } from './Kopje.js';
import { speel } from './Art.js';
import { metNaam } from './Naam.js';
import { kaal } from './Markeer.js';

// vijandplaatje -> [familie, buren...]
const BUREN = {
  vijand_Makelaar2: ['speculant', 'buur_Speculant2'], vijand_Makelaar3: ['speculant', 'buur_Speculant3'],
  vijand_Makelaar4: ['speculant', 'buur_Speculant4'], vijand_Makelaar5: ['speculant', 'buur_Speculant5'],
  vijand_Zakenman: ['zakenman', 'buur_Zakenman2', 'buur_Zakenman3', 'buur_Zakenman4', 'buur_Zakenman5'],
  vijand_Zakenman2: ['zakenman', 'buur_Zakenman2'], vijand_Zakenman3: ['zakenman', 'buur_Zakenman3'],
  vijand_Zakenman4: ['zakenman', 'buur_Zakenman4'], vijand_Zakenman5: ['zakenman', 'buur_Zakenman5'],
  vijand_Rendementdenker: ['denker', 'buur_Rendementdenker1', 'buur_Rendementdenker2'],
  vijand_Melker: ['melker', 'buur_Melker'],
  vijand_Technocraat: ['technocraat', 'buur_Technocraat'],
  vijand_Jaknikker: ['jaknikker', 'buur_Jaknikker1', 'buur_Jaknikker2', 'buur_Jaknikker3'],
  vijand_Systeemverdediger1: ['jaknikker', 'buur_Jaknikker1'], vijand_Systeemverdediger2: ['jaknikker', 'buur_Jaknikker2'],
  vijand_Systeemverdediger3: ['jaknikker', 'buur_Jaknikker3'],
  vijand_Geldgraaier1: ['graaier', 'buur_Geldgraaier1'], vijand_Geldgraaier2: ['graaier', 'buur_Geldgraaier2'],
  vijand_Geldgraaier3: ['graaier', 'buur_Geldgraaier3'],
  vijand_Opschaler_a: ['opschaler', 'buur_Opschaler_a'], vijand_Opschaler_b: ['opschaler', 'buur_Opschaler_b'],
  vijand_Opschaler_c: ['opschaler', 'buur_Opschaler_c'],
};

// Kleuren van de snippers per familie (pak, bord, papier, geld ...). Wit en lichtbeige komen er altijd bij.
const SNIPPERS = {
  speculant: [0x7a3f22, 0xc9a06a, 0x1f8a8c, 0xe8b42a, 0xd8323a],
  zakenman: [0x2c3a5a, 0x3a3f4a, 0x1d2433, 0xc8242c],
  denker: [0xe05a8a, 0xf28fb0, 0x6a6a72, 0x4a4a52],
  melker: [0x8a5a2a, 0x2c3a5a, 0xf4f4f4, 0x5a3a1a],
  technocraat: [0xffffff, 0xe8e8e8, 0x6a6a72, 0xb8d0e8],
  jaknikker: [0x9a96a3, 0xc8c4cc, 0xd8323a, 0x5a5662],
  graaier: [0x6a7a5a, 0x8ab86a, 0x9a9a9a, 0x5a5a5a],
  opschaler: [0xbfe6ff, 0x7cc4ee, 0xe0f4ff, 0x3a3f4a],
};

// ---- Zinnen (Q: veel meer, en soms niks) ----
// Eerst een verbaasde zin (algemeen of per familie), soms daarna een tweede (dank of plan).
const VERBAASD = [
  'Huh? Waar was ik...', 'Hè? Wat deed ik nou?', 'Wacht... wat gebeurde er?', 'Waar ben ik? O, gewoon in de buurt.',
  'Ik had zo\'n rare droom...', 'Hoe lang liep ik al zo rond?', 'Oei. Mijn hoofd.', 'Wat is het licht hier!',
  'Hé, ik kan weer denken!', 'Wie heeft mij dat pak aangedaan?', 'Waarom was ik zo boos?', 'Ik voel me... licht.',
  'Wat een rust ineens.', 'Oké. Even ademhalen.', 'Is het al ochtend?', 'Hm? Hallo daar.', 'Was ik nou zo vervelend?',
  'Het voelt alsof ik wakker word.', 'Ik hoor de vogels weer!', 'Mijn schouders zijn ineens zo los.',
];
const DANK = [
  'Dank je, {naam}!', 'Dank je wel, {naam}! Kom, laat mij ook meedoen!', 'Pff, wat een opluchting. Bedankt!',
  'Ik ga de buren bellen. Wij doen mee!', 'Zie ik je op de ledenvergadering?', 'Ik bak een taart voor de straat.',
  'Morgen help ik in de buurtmoestuin.', 'Kom eens koffie drinken, {naam}!', 'Ik ga eerst naar huis. Daarna doe ik mee.',
  'Samen is beter, toch?', 'Waar kan ik me aanmelden?', 'Mijn oma had gelijk: samen kom je verder.',
  'Ik heb nog een boormachine. Wie wil hem lenen?', 'Tot ziens, buurtgenoot!', 'Wat aardig van je, {naam}.',
  'Ik ga mijn buurvrouw eindelijk eens gedag zeggen.', 'Laat mij maar meehelpen!', 'Ik schrijf me in voor het buurtcomité.',
];
const PER_FAMILIE = {
  speculant: ['Startbod acht ton... nee. Gewoon een eerlijke huur.', 'Twaalf huizen? Wat moet ik met twaalf huizen?',
    'Ik geef de sleutels terug aan de buurt.', 'Leeg laten staan... wat was ik aan het doen?', 'Ik wil gewoon ergens wonen.',
    'Wonen is geen belegging. Wonen is wonen.', 'Mijn bord! O, laat maar.'],
  zakenman: ['Mijn agenda is ineens leeg. Heerlijk.', 'Ik heb al jaren niet gewoon gewandeld.', 'Opkopen? Nee, delen.',
    'Mijn telefoon mag even uit.', 'Ik dacht dat haast belangrijk was.', 'Duwen was echt niet nodig, sorry.'],
  denker: ['Rendement... van wat eigenlijk?', 'Mijn spreadsheet was zo eenzaam.', 'Er is meer dan cijfers, hè?',
    'Ik reken voortaan in buren, niet in euro\'s.', 'Waarom deed mijn hoofd zo\'n pijn?', 'Winst voor wie dan?'],
  melker: ['Melken? Ik wil gewoon een goede huisbaas zijn.', 'Die huren gaan omlaag, beloofd.', 'Ik ga die lekkage eindelijk maken.',
    'Hoorns weg, hoofd weer licht.'],
  technocraat: ['Geen rapport meer. Gewoon praten.', 'Vraag het de mensen zelf, toch?', 'Bijlage 7 mag weg.',
    'Ik zat te hoog in de lucht.', 'Even met beide voeten op de grond.'],
  jaknikker: ['Nee! Ik kan nee zeggen!', 'Wacht eens even... het kan ook anders?', 'Ja... nee... misschien. Wat denk jij?',
    'Ik knik nooit meer zomaar.', 'Huh? Waar ben ik?', 'Mijn nek doet zo\'n pijn.'],
  graaier: ['Oh... hallo. Wie ben jij?', 'Ik had al jaren niemand gesproken...', 'Wat is het hier mooi, eigenlijk.',
    'Zin in koffie? Samen?', 'Ik zie weer kleuren!', 'Geld... daar kun je niet mee knuffelen.'],
  opschaler: ['Groter, groter... waarom eigenlijk?', 'Klein en samen is ook goed.', 'Ik zag alles door glas. Nu niet meer.',
    'Mijn kom! Hè hè, eindelijk weg.', 'Eten is voor mensen, niet voor winst.'],
};
const KNUFFEL = ['Aah, die had ik nodig!', 'Samen is beter, hè {naam}?', 'Zo voelt een buurt dus!', 'Wat lief!',
  'Een knuffel! Dat is lang geleden.', 'Dankjewel, {naam}.', 'Hihi, dat kriebelt.', 'Fijn dat je er bent.', 'Nog eentje?'];

const kies = (lijst) => Phaser.Utils.Array.GetRandom(lijst);

const BUUR_SCHAAL = 0.9;   // zoals de speculanten en de bewoners

export function doetMaskerAf(v) {
  return !!(v.scene && v.artSleutel && BUREN[v.artSleutel] && !(v.soort && v.soort.geenMaskerAf));
}

// Alle buren alvast laden zodra er een vijand met een buur in het level staat (klein, gaat snel).
export function laadBuren(scene) {
  // Eén keer per keer dat de scène draait. Bij herstarten (volgend deel zonder herladen) opnieuw kijken:
  // werd het laden toen onderbroken, dan halen we de ontbrekende plaatjes nu alsnog op.
  if (scene.burenLaden) return;
  scene.burenLaden = true;
  scene.events.once('shutdown', () => { scene.burenLaden = false; });
  const namen = [...new Set(Object.values(BUREN).flatMap((b) => b.slice(1)))];
  let iets = false;
  namen.forEach((b) => ['zwaai', 'lopen'].forEach((st) => {
    if (scene.textures.exists(`${b}_${st}`)) return;
    scene.load.spritesheet(`${b}_${st}`, `assets/buren/${b}_${st}.png`, { frameWidth: 64, frameHeight: 64 });
    iets = true;
  }));
  const maak = () => maakAnims(scene, namen);
  if (!iets) { maak(); return; }
  scene.load.once('complete', maak);
  scene.load.start();
}

function maakAnims(scene, namen) {
  namen.forEach((b) => {
    if (!scene.textures.exists(`${b}_zwaai`)) return;
    const a = scene.anims;
    const fr = (k, van, tot) => a.generateFrameNumbers(k, { start: van, end: tot });
    if (!a.exists(`${b}_stil`)) a.create({ key: `${b}_stil`, frames: fr(`${b}_zwaai`, 0, 0), frameRate: 1 });
    if (!a.exists(`${b}_zwaai`)) a.create({ key: `${b}_zwaai`, frames: fr(`${b}_zwaai`, 0, 8), frameRate: 10, repeat: -1 });
    if (!a.exists(`${b}_blij`)) a.create({ key: `${b}_blij`, frames: fr(`${b}_zwaai`, 0, 8), frameRate: 10, repeat: 0 });
    if (scene.textures.exists(`${b}_lopen`) && !a.exists(`${b}_lopen`)) a.create({ key: `${b}_lopen`, frames: fr(`${b}_lopen`, 1, 8), frameRate: 10, repeat: -1 });
  });
}

// Een barst over het pak, die meeloopt met de vijand. Bij elke klap een stukje erbij.
export function barst(v) {
  if (!doetMaskerAf(v)) return;
  const s = v.scene;
  if (!v.barstBeeld) {
    v.barstBeeld = s.add.graphics().setDepth(v.depth + 1);
    v.barstLijnen = [];
    const volg = () => {
      if (!v.barstBeeld || !v.barstBeeld.active || !v.active) { s.events.off('update', volg); if (v.barstBeeld) v.barstBeeld.destroy(); return; }
      const b = v.getBounds();
      v.barstBeeld.setPosition(v.x, b.top + b.height * 0.45).setScale(v.flipX ? -1 : 1, 1).setDepth(v.depth + 1);
    };
    s.events.on('update', volg);
  }
  // Grillige lijntjes rond het midden van de figuur.
  for (let n = 0; n < 2; n++) {
    let x = Phaser.Math.Between(-4, 4); let y = Phaser.Math.Between(-6, 2);
    const lijn = [[x, y]];
    for (let i = 0; i < 5; i++) { x += Phaser.Math.Between(-3, 3); y += Phaser.Math.Between(-3, 3); lijn.push([x, y]); }
    v.barstLijnen.push(lijn);
  }
  const g = v.barstBeeld.clear();
  v.barstLijnen.forEach((lijn) => {
    g.lineStyle(2, 0x000000, 0.55).beginPath().moveTo(lijn[0][0], lijn[0][1] + 1);
    lijn.forEach(([x, y]) => g.lineTo(x, y + 1)); g.strokePath();
    g.lineStyle(1, 0xffffff, 1).beginPath().moveTo(lijn[0][0], lijn[0][1]);
    lijn.forEach(([x, y]) => g.lineTo(x, y)); g.strokePath();
  });
}

// De laatste klap. Geeft true terug als het masker eraf ging (dan geen gewone knock-out).
export function maskerAf(v) {
  if (!doetMaskerAf(v)) return false;
  const s = v.scene;
  const [familie, ...keuzes] = BUREN[v.artSleutel];
  s.burenTeller = (s.burenTeller || 0) + 1;
  const buur = keuzes[s.burenTeller % keuzes.length];
  const kleuren = SNIPPERS[familie] || [0x444444, 0x222222];
  if (!s.textures.exists(`${buur}_zwaai`)) laadBuren(s);
  if (v.zegt) v.zegt.destroy();
  v.anims.stop();
  v.setVelocity(0, 0);
  barst(v);
  // Even trillen: het pak houdt het niet meer.
  const x0 = v.x;
  s.tweens.add({ targets: v, x: x0 + 1, duration: 40, yoyo: true, repeat: 2, onComplete: () => { if (v.active) v.x = x0; } });

  s.time.delayedCall(240, () => {
    if (!v.active) return;
    // Heel kleine flits (Q: minimaal): alleen de figuur zelf, 60 ms.
    v.setTintFill(0xfff4d8);
    s.time.delayedCall(60, () => v.active && v.clearTint());
    if (v.barstBeeld) { v.barstBeeld.destroy(); v.barstBeeld = null; }
    snippers(v, kleuren);
    // De buur eronder: zelfde voeten, gewone mens. Is zijn plaatje nog niet binnen (traag netwerk),
    // dan blijft hij even staan en wisselt hij zodra het er is.
    wissel(v, buur);
    v.richting = v.held && v.held.x < v.x ? -1 : 1;
    v.setFlipX(v.richting < 0);
    wordtBuur(v);
  });
  s.time.delayedCall(560, () => v.active && vraagteken(v));
  return maskerAfRest(v, familie);
}

// Het plaatje van de vijand vervangen door dat van de buur (meteen, of zodra het geladen is).
function wissel(v, buur, poging = 0) {
  const s = v.scene;
  if (!v.active || !s) return;
  if (!s.textures.exists(`${buur}_zwaai`)) {
    if (poging === 0) laadBuren(s);
    if (poging < 60) s.time.delayedCall(100, () => wissel(v, buur, poging + 1));
    return;
  }
  if (!s.anims.exists(`${buur}_stil`)) maakAnims(s, [buur]);
  {
    const voeten = v.getBounds().bottom;
      v.artSleutel = buur;
      v.setTexture(`${buur}_zwaai`, 0);
      // Altijd op ware grootte (Q 1-12): een kleine vijand (opschaler 0.6) gaf anders een minimensje met dunne lijnen.
      v.setScale(BUUR_SCHAAL);
      v.setAngle(0);
      speel(v, buur, 'stil');
      v.y += voeten - v.getBounds().bottom;
  }
}

function maskerAfRest(v, familie) {
  const s = v.scene;
  // Wat zegt de buur? Soms niks (Q), soms één zin, soms twee.
  const r = Math.random();
  const eerste = r < 0.2 ? null : kies(Math.random() < 0.55 && PER_FAMILIE[familie] ? PER_FAMILIE[familie] : VERBAASD);
  const tweede = r < 0.2 || Math.random() < 0.45 ? null : kies(DANK);
  if (eerste) s.time.delayedCall(1000, () => v.active && v.visible && praat(v, eerste));
  s.time.delayedCall(eerste ? 3300 : 1300, () => {
    if (!v.active || !v.visible) return;
    v.staatExtra = 'zwaai';
    if (tweede) praat(v, tweede);
  });
  // Daarna naar huis: van de held af lopen en uit beeld vervagen.
  const weg = (eerste ? 3300 : 1300) + 2300;
  s.time.delayedCall(weg, () => {
    if (!v.active || !v.visible) return;
    v.staatExtra = null;
    v.naarHuis = v.held && v.held.x < v.x ? 1 : -1;
  });
  s.time.delayedCall(weg + 2800, () => {
    if (!v.active || !v.visible) return;
    s.tweens.add({ targets: v, alpha: 0, duration: 500, onComplete: () => {
      if (!v.active) return;
      v.setVisible(false); v.body.enable = false; v.ko = true;
      if (v.zegt) v.zegt.destroy();
    } });
  });
  return true;
}

// Van vijand naar bewoner: doet geen pijn meer, wordt niet meer geraakt, en is knuffelbaar met omlaag.
function wordtBuur(v) {
  const s = v.scene;
  if (s.levelData) {
    s.levelData.knuffelZinnen = s.levelData.knuffelZinnen || {};
    s.levelData.knuffelZinnen.Bekeerd = s.levelData.knuffelZinnen.Bekeerd || KNUFFEL;
  }
  // Zweefde hij (technocraat, zonder botsing met de grond)? Dan zakt hij rustig naar de vloer en blijft daar.
  const zweefde = v.soort.botst === false || v.soort.zwaartekracht === false;
  v.soort = { ...v.soort, vriendelijk: true, knuffel: 'blij', knuffelZinnen: 'Bekeerd', schade: 0, kreten: {}, zwaar: false,
    zwaartekracht: !zweefde };
  v.schade = 0;
  v.onkwetsbaar = true;
  v.verdoofd = 0;
  v.gooitTot = 0;
  v.duikt = false; v.duwt = false; v.remt = false; v.draait = false;
  v.klapT = null;
  v.gedrag = [{
    bijwerken(w) {
      if (w.knuffelBezig) return;
      if (w.naarHuis) { w.richting = w.naarHuis; w.setVelocityX(w.naarHuis * 34); } else w.setVelocityX(0);
      // Draait zich naar de held toe zolang hij nog niet naar huis gaat.
      if (!w.naarHuis && w.held) w.richting = w.held.x < w.x ? -1 : 1;
    },
  }];
  v.ko = false;
  v.setDepth(5);
  v.body.enable = true;
  v.setVelocity(0, 0);
  if (zweefde && v.geenVloer && v.geenVloer()) {
    // Geen vloer onder hem (water, een gat): niet blijven hangen (Q 2-12), maar opgelucht wegvliegen en vervagen.
    v.body.setAllowGravity(false);
    s.tweens.add({ targets: v, y: v.y - 24, alpha: 0, duration: 900, delay: 1200, ease: 'Sine.in',
      onComplete: () => { if (v.active) { v.setVisible(false); v.body.enable = false; v.ko = true; } } });
  } else if (zweefde) {
    v.body.setAllowGravity(false);
    const vloer = v.zoekVloer();
    s.tweens.add({ targets: v, y: v.y + (vloer - v.body.bottom), x: v.vloerX ?? v.x, duration: 260, ease: 'Quad.in' });
  } else v.body.setAllowGravity(true);
}

// Een tekstwolkje BOVEN het hoofd (Q: niet ervoor). Loopt mee met de buur.
function praat(v, tekst) {
  const s = v.scene;
  const zicht = s.cameras.main.worldView;
  if (v.x < zicht.x || v.x > zicht.right) return;
  if (v.zegt) v.zegt.destroy();
  const t = s.add.text(v.x, bovenkant(v) - 4, kaal(metNaam(tekst)), {
    fontFamily: 'monospace', fontSize: '8px', color: '#111111', backgroundColor: '#ffffff',
    padding: { x: 3, y: 2 }, wordWrap: { width: 120 }, align: 'center',
  }).setOrigin(0.5, 1).setDepth(40);
  const volg = () => {
    if (!t.active) { s.events.off('update', volg); return; }
    if (!v.active || !v.visible) { t.destroy(); return; }
    const z = s.cameras.main.worldView;
    t.x = Phaser.Math.Clamp(v.x, z.x + t.width / 2 + 2, z.right - t.width / 2 - 2);
    t.y = Math.max(z.y + t.height + 2, bovenkant(v) - 4);
  };
  s.events.on('update', volg);
  t.once('destroy', () => s.events.off('update', volg));
  v.zegt = t;
  volg();
  s.tweens.add({ targets: t, alpha: 0, delay: 2200, duration: 300, onComplete: () => t.destroy() });
}

// Een vraagteken boven het hoofd: "waar ben ik?"
function vraagteken(v) {
  const s = v.scene;
  const t = s.add.text(v.x, bovenkant(v) - 3, '?', {
    fontFamily: 'monospace', fontSize: '12px', color: '#ffffff', stroke: '#000000', strokeThickness: 3,
  }).setOrigin(0.5, 1).setDepth(40);
  s.tweens.add({ targets: t, y: t.y - 5, duration: 220, yoyo: true, repeat: 1, onComplete: () => t.destroy() });
}

// Snippers van het pak, het bord en papiertjes: vliegen op, vallen op de grond en verdwijnen.
function snippers(v, kleuren) {
  const s = v.scene;
  const b = v.getBounds();
  const vloer = v.zoekVloer ? v.zoekVloer() : b.bottom;
  const kleur = [...kleuren, ...kleuren, 0xffffff, 0xf2e6c8];
  for (let i = 0; i < 16; i++) {
    const k = kleur[i % kleur.length];
    const r = s.add.rectangle(v.x + Phaser.Math.Between(-6, 6), b.top + Phaser.Math.Between(4, b.height * 0.6), Phaser.Math.Between(2, 3), 2, k).setDepth(v.depth + 2);
    const dx = Phaser.Math.Between(-34, 34);
    const op = r.y - Phaser.Math.Between(8, 26);
    const duur = Phaser.Math.Between(420, 620);
    s.tweens.add({ targets: r, x: r.x + dx, angle: Phaser.Math.Between(-360, 360), duration: duur });
    s.tweens.add({ targets: r, y: op, duration: duur * 0.35, ease: 'Quad.out',
      onComplete: () => s.tweens.add({ targets: r, y: vloer - 1, duration: duur * 0.65, ease: 'Quad.in',
        onComplete: () => s.tweens.add({ targets: r, alpha: 0, delay: 900, duration: 400, onComplete: () => r.destroy() }) }) });
  }
}
