// West op de kaart (Q 2-12): na het uitspelen (Zuid gehaald) gaat West open, gewoon als stadsdeel zoals de rest.
// Instappen opent de lobby van de online ladder (src/arena/Ladder.js): "zoek spelers" zet je in één gezamenlijke
// wachtrij en je komt vanzelf in een groepje van drie. Is het vol, dan begint het na een kort aftellen; eerder
// starten mag ook, dan vullen bots de lege plekken. De arena wordt altijd geloot (nooit twee keer dezelfde).
import { BREEDTE, HOOGTE } from '../config.js';
import { kamer } from '../samen/Kamer.js';
import { gaNaar } from '../systems/Wissel.js';
import { geluid } from '../geluid/Geluid.js';
import { haalNaam } from '../systems/Naam.js';
import { FIGUREN, huidigeFiguur } from '../systems/Figuren.js';
import { Ladder, GROEP, onthoudArena } from '../arena/Ladder.js';

export const ARENA_NAMEN_MOOI = { ring: 'De Ring', westerpark: 'Westerpark', pontsteiger: 'Pontsteiger', sloterdijk: 'Station Sloterdijk', hallen: 'De Hallen' };
const T = { fontFamily: 'monospace', fontSize: '8px', color: '#ffffff' };
const VOL_WACHT = 3;   // seconden aftellen als het groepje vol is

export function westOpen(klaar, alles) { return alles || klaar.includes('centraal3'); }

export function openLobby(scene) {
  if (scene.arenaPaneel) return;
  geluid.effect('munt', { toon: 1.2, volume: 0.5 });
  const c = scene.add.container(0, 0).setDepth(90);
  scene.arenaPaneel = c;
  const B = 300; const H = 192; const x0 = (BREEDTE - B) / 2; const y0 = (HOOGTE - H) / 2;
  c.add(scene.add.rectangle(0, 0, BREEDTE, HOOGTE, 0x0d0a12, 0.65).setOrigin(0).setInteractive());
  c.add(scene.add.rectangle(x0, y0, B, H, 0x2e2639).setOrigin(0).setStrokeStyle(2, 0xe0446b));
  c.add(scene.add.text(x0 + B / 2, y0 + 7, 'ARENA WEST', { ...T, fontSize: '10px', fontStyle: 'bold', color: '#ffb0c8' }).setOrigin(0.5, 0));
  c.add(scene.add.text(x0 + B / 2, y0 + 21, 'Online ladder: je vecht tegen wie er nu ook zoekt.\nDe arena wordt geloot.', {
    ...T, fontSize: '7px', color: '#c8c4c8', align: 'center', lineSpacing: -2,
  }).setOrigin(0.5, 0));

  // Drie plekken: wie er in jouw groepje zit, of nog leeg (wordt een bot als je eerder start).
  const rijen = Array.from({ length: GROEP }, (_, i) => {
    const y = y0 + 46 + i * 22;
    const vak = scene.add.rectangle(x0 + 16, y, B - 32, 19, 0x1a1423).setOrigin(0).setStrokeStyle(1, 0x4a3d66);
    const stip = scene.add.circle(x0 + 27, y + 9.5, 4, 0x4a3d66);
    const naam = scene.add.text(x0 + 37, y + 4, '', { ...T, fontStyle: 'bold' });
    const fig = scene.add.text(x0 + B - 22, y + 5, '', { ...T, fontSize: '7px', color: '#c8c4c8' }).setOrigin(1, 0);
    c.add([vak, stip, naam, fig]);
    return { vak, stip, naam, fig };
  });
  const status = scene.add.text(x0 + B / 2, y0 + 118, '', { ...T, fontSize: '8px', fontStyle: 'bold', color: '#f2b33d', align: 'center' }).setOrigin(0.5, 0);
  const rij = scene.add.text(x0 + B / 2, y0 + 131, '', { ...T, fontSize: '7px', color: '#8a8690' }).setOrigin(0.5, 0);
  c.add([status, rij]);

  const knop = (x, tekst, kleur, doe) => {
    const k = scene.add.text(x, y0 + H - 22, tekst, { ...T, fontSize: '9px', fontStyle: 'bold', color: '#1a1423', backgroundColor: kleur, padding: { x: 6, y: 3 } })
      .setOrigin(0.5).setInteractive().on('pointerdown', doe);
    c.add(k); return k;
  };
  const startKnop = knop(x0 + B / 2 - 52, 'START NU', '#f2b33d', () => ladder && ladder.start());
  knop(x0 + B / 2 + 62, 'TERUG', '#b9add0', () => sluit(scene));
  c.add(scene.add.text(x0 + B / 2, y0 + H - 9, 'lege plekken worden bots', { ...T, fontSize: '6px', color: '#8a8690' }).setOrigin(0.5, 0.5));

  let volSinds = null; let weg = false;
  const naar = ({ code, arena }) => {
    if (weg) return; weg = true;
    onthoudArena(arena);
    status.setText(`${ARENA_NAMEN_MOOI[arena] || arena}!`).setColor('#8be07a');
    geluid.effect('dubbelsprong');
    // Uit een eventuele oude samen-kamer: in de arena komt iedereen van dit groepje in de nieuwe kamer.
    if (kamer.aan) kamer.verlaat();
    scene.onderweg = true;
    scene.time.delayedCall(500, () => {
      scene.cameras.main.fadeOut(350, 0, 0, 0);
      scene.cameras.main.once('camerafadeoutcomplete', () => { ladder.stop(); gaNaar(scene.game, `?arena=${arena}&samen=${code}`); });
    });
  };
  let ladder = null;
  const werkBij = () => {
    if (weg || !ladder) return;
    const g = ladder.groep;
    rijen.forEach((r, i) => {
      const z = g[i];
      const F = z && FIGUREN[z.fig];
      r.stip.setFillStyle(z ? Phaser.Display.Color.HexStringToColor(F ? F.kleur : '#ffffff').color : 0x4a3d66);
      r.naam.setText(z ? `${z.naam}${z === ladder.ik ? ' (jij)' : ''}` : 'zoekt...').setColor(z ? '#ffffff' : '#6e6a7c');
      r.fig.setText(F ? F.naam : '');
      r.vak.setStrokeStyle(1, z === ladder.ik ? 0xf2b33d : 0x4a3d66);
    });
    const anderen = ladder.rij.length - 1;
    rij.setText(ladder.status !== 'binnen' ? '' : `${anderen === 0 ? 'Nog niemand anders' : anderen === 1 ? '1 ander' : `${anderen} anderen`} aan het zoeken`);
    if (ladder.status !== 'binnen') { status.setText(ladder.status === 'fout' ? 'Geen verbinding. Start nu met bots.' : 'Verbinden...').setColor('#e8a87c'); return; }
    if (g.length >= GROEP) {
      if (volSinds === null) volSinds = scene.time.now;
      const over = Math.ceil(VOL_WACHT - (scene.time.now - volSinds) / 1000);
      status.setText(over > 0 ? `Vol! We beginnen over ${over}` : 'We beginnen!').setColor('#8be07a');
      // De eerste van het groepje start; doet die het niet (weg?), dan na een paar tellen de rest.
      if (over <= 0 && (ladder.ikBegin || over <= -3)) ladder.start();
    } else {
      volSinds = null;
      const tik = '.'.repeat(1 + Math.floor(scene.time.now / 400) % 3);
      status.setText(`Spelers zoeken${tik}`).setColor('#f2b33d');
    }
    startKnop.setAlpha(1);
  };
  ladder = new Ladder({ naam: haalNaam() || 'Speler', fig: huidigeFiguur(scene), opWijziging: werkBij, opStart: naar });
  c.ladder = ladder;
  c.tik = scene.time.addEvent({ delay: 200, loop: true, callback: werkBij });
  werkBij();

  const toets = (e) => {
    if (e.key === 'Escape') sluit(scene);
    else if (e.key === 'Enter' || e.key === ' ') ladder.start();
  };
  scene.input.keyboard.on('keydown', toets);
  c.toets = toets;
  scene.events.once('shutdown', () => { if (!weg) ladder.stop(); });
}

function sluit(scene) {
  const c = scene.arenaPaneel; if (!c || scene.onderweg) return;
  scene.input.keyboard.off('keydown', c.toets);
  c.tik.remove();
  c.ladder.stop();
  c.destroy();
  scene.arenaPaneel = null;
}
