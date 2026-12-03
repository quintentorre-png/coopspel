// Sterren van bijzondere plekken (Q 2-12): bij bijna elk level staat iemand bij een coöperatieve plek. Praat je met
// diegene, dan gooit die aan het eind van het gesprek een grote munt van 10 omhoog (Q 3-12: geen ster). Die is 10 munten waard (en dus punten).
// Eén keer per persoon; daarna vertelt die nog wel over de plek. Testen: ?level=<naam>, of ?test (speeltuin).
//
// Per level: wie (spreker van de eerste regel van het gesprek) en wat die zegt als de ster komt.
import { geluid } from '../geluid/Geluid.js';

export const STERGEVERS = {
  nieuwwest: { wie: 'Initiatiefnemer Eureka!', zin: 'Hier, van ons allemaal! Voor onderweg.' },
  oost1: { wie: 'Buurtbewoner', begin: 'Zie je die zuil', zin: 'Hier, van de buurt. Vang!' },
  oost2: { wie: 'Afvalpaleis-coördinator', zin: 'Nog eentje voor jou, die hoeft niet terug. Vang!' },
  oost3: { wie: 'Vrijwilliger', zin: 'Hier, uit de buurtpot. Die is van iedereen, dus ook van jou.' },
  oost4: { wie: 'Meentcoop man', zin: 'Van ons allemaal samen. Vang!' },
  oost5: { wie: 'Buurvrouw', begin: 'Kijk, stekjes', zin: 'En deze is voor jou. Vang!' },
  zuidoost1: { wie: 'Buurtbewoonster', begin: 'Je hebt Mister Money', zin: 'Dit is van het hele plein. Vang!' },
  zuidoost2: { wie: 'Buurtgenoot', zin: 'Een beetje zonnestroom van het Hart van de K-buurt. Vang!' },
  zuidoost3: { wie: 'Tuinier', zin: 'Vers uit de moestuin. Nou ja, bijna. Vang!' },
  zuidoost4: { wie: 'Initiatiefnemer', zin: 'Van alle energiecoöperaties samen. Vang!' },
  noord1: { wie: 'Ceuvelmaker', zin: 'Hier, gemaakt van iets wat iemand anders weggooide. Vang!' },
  noord2: { wie: 'Modemaakster', zin: 'Geruild, niet gekocht. Vang!' },
  noord3: { wie: 'Vrijwilliger', begin: 'Dit is het Zonnehuis', zin: 'Van het tuindorp, voor jou. Vang!' },
  noord5: { wie: 'Veldbewoner', zin: 'Hier, van Het Groene Veld. Vang!' },
};

// Bij het bouwen van het level: zet de stergever klaar (alleen gewone praters, geen omstanders).
export function zetSterklaar(scene, personen) {
  const g = STERGEVERS[scene.levelNaam] || (scene.levelData && scene.levelData.sterGever);
  if (!g) return;
  const p = personen.find((q) => !q.omstander && q.gesprek && q.gesprek[0]
    && q.gesprek[0].spreker === g.wie && (!g.begin || (q.gesprek[0].tekst || '').startsWith(g.begin)));
  if (p) p.geeftSter = g;
}

// Het gesprek met deze persoon, met de ster erachter als die er nog is. Geeft { gesprek, naAfloop }.
export function gesprekMetSter(scene, persoon, groep) {
  const g = persoon.geeftSter;
  if (!g || persoon.sterGegeven) return { gesprek: persoon.gesprek, naAfloop: null };
  persoon.sterGegeven = true;
  const laatste = persoon.gesprek[persoon.gesprek.length - 1];
  const regel = { spreker: laatste.spreker, tekst: g.zin };
  if (laatste.portret) regel.portret = laatste.portret;
  return { gesprek: [...persoon.gesprek, regel], naAfloop: () => gooiSter(scene, persoon, groep) };
}

// De ster vliegt omhoog uit de handen, valt naast de persoon neer, stuitert één keer en blijft draaiend liggen.
export function gooiSter(scene, persoon, groep) {
  // Q 3-12: geen ster, gewoon de grote munt van 10 (dezelfde als de geheime grote munten).
  if (!scene.anims.exists('munt_groot_draai')) {
    scene.anims.create({ key: 'munt_groot_draai', frames: scene.anims.generateFrameNumbers('munt_groot', { start: 0, end: 3 }), frameRate: 6, repeat: -1, repeatDelay: 900 });
  }
  const held = scene.held;
  const kant = held && held.x < persoon.x ? -1 : 1;        // naar de kant waar jij staat
  const x0 = persoon.x + kant * 4;
  const y0 = persoon.getBounds().top + 10;
  const doelX = persoon.x + kant * 16;
  const doelY = persoon.y - 8;                             // het midden van de ster, net boven de vloer
  const s = groep.create(x0, y0, 'munt_groot');
  s.waarde = 10;
  s.setDepth(21);
  s.body.enable = false;                                   // pas te pakken als hij ligt
  s.play('munt_groot_draai');
  geluid.effect('munt', { toon: 1.3 });
  // Glinsterspoor tijdens de vlucht.
  const spoor = scene.time.addEvent({ delay: 50, loop: true, callback: () => {
    if (!s.active) { spoor.remove(); return; }
    const k = scene.add.rectangle(s.x + Phaser.Math.Between(-4, 4), s.y + Phaser.Math.Between(-4, 4), 2, 2,
      Phaser.Math.RND.pick([0xfff4d8, 0xf2b33d, 0xffffff])).setDepth(20);
    scene.tweens.add({ targets: k, alpha: 0, y: k.y + 5, duration: 420, onComplete: () => k.destroy() });
  } });
  // Boog: x gaat gelijkmatig, y eerst snel omhoog en dan omlaag.
  scene.tweens.add({ targets: s, x: doelX, duration: 900, ease: 'Linear' });
  scene.tweens.add({ targets: s, angle: kant * 360, duration: 900, ease: 'Linear' });
  scene.tweens.add({ targets: s, y: y0 - 44, duration: 420, ease: 'Quad.easeOut',
    onComplete: () => scene.tweens.add({ targets: s, y: doelY, duration: 480, ease: 'Quad.easeIn',
      onComplete: () => {
        if (!s.active) return;
        s.setAngle(0);
        scene.tweens.add({ targets: s, y: doelY - 8, duration: 160, yoyo: true, ease: 'Quad.easeOut',
          onComplete: () => {
            if (!s.active) return;
            spoor.remove();
            s.setDepth(5);
            s.body.enable = true;
            scene.tweens.add({ targets: s, y: doelY - 2, yoyo: true, repeat: -1, duration: 700, ease: 'Sine.easeInOut' });
          } });
      } }) });
  return s;
}
