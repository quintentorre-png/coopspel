// Het speelbare level: held, grond, vijanden, munten, gesprekken.
import { deurFilm } from '../systems/Deurfilm.js';
import { bovenkant } from '../systems/Kopje.js';
import { koppelSamen } from '../samen/Spoken.js';
import { meldGehaald } from '../samen/Gehaald.js';
import { metNaam, isCheatNaam } from '../systems/Naam.js';
import { HOOGTE, TEGEL, WERELD, HELD } from '../config.js';
import { geluid } from '../geluid/Geluid.js';

// Zo hoog (in pixels boven rij 0) kan de held maximaal komen.
const BOVEN_MAX = 600;
import { LEVELS } from '../levels/alle.js';
import { krijgKracht } from '../systems/Krachtkrijgen.js';

import { bouwLevel } from '../systems/Levelbouwer.js';
import { zetSterklaar, gesprekMetSter } from '../systems/Sterren.js';
import { Vijandbeheer } from '../systems/Vijandbeheer.js';
import { plaatsAchtergrond } from '../systems/Parallax.js';
import { Besturing } from '../systems/Besturing.js';
import { kaal } from '../systems/Markeer.js';
import { Held } from '../objects/Held.js';
import { Handschoenen } from '../objects/baas/Handschoenen.js';
import { OlieMonster } from '../objects/baas/OlieMonster.js';
import { GroteGrijper } from '../objects/baas/GroteGrijper.js';
import { Fossiel } from '../objects/baas/Fossiel.js';
import { heeftSchildstoot, werkSchildstootBij } from '../systems/Schildstoot.js';
import { heeftBliksem, werkBliksemBij, werkBliksemEffecten } from '../systems/Bliksemschot.js';
import { heeftHaak, maakHaakpunten, werkHaakBij } from '../systems/Rankenhaak.js';
import { maakBoemerang, werkBoemerangBij } from '../systems/Boemerang.js';
import { maakMaatjes } from '../systems/Maatjes.js';
import { FIGUREN, VUIST, huidigeFiguur, maakItem } from '../systems/Figuren.js';
import { bouwDingen } from '../systems/Dingen.js';
import { markeerGehaald, gehaald, plekVanLevel, extraHarten, geeftHart } from '../kaart/plekken.js';
import { KO_AAN, KO_TEST, startKnockout, naKnockout } from '../systems/Knockout.js';
import { nieuweScore, telTijd, uitslag, baasVerslagen, groteMuntPunten, wereldRapport, proefRapport, wereldVan, heleWereld } from '../systems/Score.js';
import { stuurWereldScore, teamGrootte } from '../samen/Teamscore.js';
import { openRanglijst } from './RanglijstScene.js';
import { onthoudVeiligePlek, valtInWater, startVerdrinken, veiligBij, houdUitWater } from '../systems/Verdrinken.js';
import { muziekVoorLevel } from '../geluid/Muziekregie.js';
import { gaNaar, laadVooruit, volgendeDelen } from '../systems/Wissel.js';
import { maakSpeler2, leesSpeler2, veiligSpeler2, speler2Drukt, houdSpeler2Stil, speler1Uit, speler1LigtUit, knuffelSpeler2 } from '../systems/TweeSpelers.js';

// Besturing zonder knoppen (Arena West: tijdens het aftellen).
const Arenaloos = { net: () => false, vast: () => false, los: () => false };

export class LevelScene extends Phaser.Scene {
  constructor() { super('level'); }

  init(data) { this.levelNaam = (data && data.level) || this.levelNaam || 'nieuwwest';
    // Via de kaart gekomen? Dan ga je na het level terug naar de kaart. vanKaart is dan de plek
    // op de kaart (bijv. 'wonen'), ook als je inmiddels in een volgend deel zit (oost2, oost3...).
    if (data && data.level) this.vanKaart = data.vanKaart ? (typeof data.vanKaart === 'string' ? data.vanKaart : this.levelNaam) : null;
    if (!LEVELS[this.levelNaam]) this.levelNaam = 'nieuwwest'; }

  create() {
    this.besturing = new Besturing(this);
    const level = LEVELS[this.levelNaam];
    this.levelData = level;
    // Het volgende deel alvast binnenhalen terwijl je speelt (systems/Wissel.js).
    this.time.delayedCall(3000, () => volgendeDelen(level).forEach((n) => laadVooruit(n)));
    // Na de eerste vijand die je met het zwaard verslaat zegt de held iets (Q 1-12): niemand is dood, ze moeten even bijkomen.
    const koZin = level.eersteKoZin;
    if (koZin) {
      const opKO = (v) => {
        if (!this.held || !this.held.zwaard || (koZin.soort && v.naam !== koZin.soort)) return;
        this.events.off('vijandKO', opKO);
        // tekst mag ook een lijstje zijn: dan zegt de held ze na elkaar (uitleg na de eerste bekering, Q 2-12).
        [].concat(koZin.tekst).forEach((zin, i) => this.time.delayedCall(1300 + i * 2700, () => this.held && this.zegIets(this.held, zin)));
      };
      this.events.on('vijandKO', opKO);
      this.events.once('shutdown', () => this.events.off('vijandKO', opKO));
    }
    this.toonNamen = !!level.toonNamen;
    // Wat de held in dit level kan (bijv. nog geen zwaard). Wie het zwaard al kreeg, houdt het.
    this.vaardigheden = { ...(level.vaardigheden || {}) };
    // Na de void (Westpoort en Ruigoord, Q 1-12) ben je alles kwijt: level.zonderKrachten.
    if (!level.zonderKrachten) {
      if (this.registry.get('zwaard')) this.vaardigheden.zwaard = true;
      // De kracht van wooncoöperaties: de dash wordt een schildstoot (beloning na Oost deel 5).
      if (heeftSchildstoot(this)) this.vaardigheden.schildstoot = true;
      // De kracht van energiecoöperaties: het bliksemschot (beloning na Zuidoost deel 4; ?bliksem om te testen).
      if (heeftBliksem(this)) this.vaardigheden.bliksem = true;
      // De kracht van voedselcoöperaties: de rankenhaak (beloning na Noord deel 5; ?haak om te testen).
      if (heeftHaak(this)) this.vaardigheden.haak = true;
    }
    this.lvl = bouwLevel(this, level);
    zetSterklaar(this, this.lvl.personen);   // wie bij een bijzondere plek een ster geeft (Q 2-12)
    this.lvl.dingVlakken = bouwDingen(this, level, this.lvl.hoogte - 2 * TEGEL);
    maakHaakpunten(this, level);
    (level.bordjes || []).forEach((b) => {
      // Donker randje erachter, zodat het ook op een drukke achtergrond leesbaar is.
      this.add.text(b.x * TEGEL, b.y * TEGEL, b.tekst, {
        fontFamily: 'monospace', fontSize: '8px', color: '#ffffff',
        backgroundColor: 'rgba(0,0,0,0.45)', padding: { x: 3, y: 1 },
      })
        .setOrigin(0.5, 1).setDepth(3);
    });
    this.munten = 0;
    nieuweScore(this); // score van dit deel (Q 1-12)
    this.klaar = false;
    this.ko = false;
    this.hitStopBezig = false;
    this.verdrinkt = false;
    this.veiligePlek = null;
    this.inGesprek = false;
    this.doorDeur = false;
    this.checkpoint = { ...this.lvl.start };
    this.kapotteBlokken = [];
    // Sommige levels hebben geen zwaardmoment: dan is rechts het scherm uit meteen de uitgang.
    this.uitgangOpen = !!this.levelData.uitgangOpen;

    const grondY = this.lvl.hoogte - 2 * TEGEL;
    this.werkAchtergrondBij = plaatsAchtergrond(this, grondY);

    // Hoeveel harten: het gewone aantal, plus één per wereld die je al gehaald hebt (alleen in het hele spel, via de kaart).
    // Elke figuur heeft eigen hartjes, van begin tot eind (Q 2-12): De Sterke 8, De Snelle 4, De Schutter 6.
    this.maxLevens = FIGUREN[huidigeFiguur(this)].levens + (this.vanKaart ? extraHarten(this.vanKaart) : 0);
    this.held = new Held(this, this.lvl.start.x, this.lvl.start.y);
    this.held.levens = this.maxLevens;
    this.herstelKlok = 0; this.vorigeLevens = undefined; this.baasHeling = false;

    const { laag, blokken, munten, vlag } = this.lvl;
    // Je mag boven het scherm uit (Q): de wereld loopt tot ver boven rij 0, de camera gaat mee.
    this.physics.world.setBounds(0, -BOVEN_MAX, this.lvl.breedte, this.lvl.hoogte + 200 + BOVEN_MAX);
    // Opzij een rand, onder niet (vallen in een gat).
    this.physics.world.setBoundsCollision(true, true, true, false);
    this.held.setCollideWorldBounds(true);

    this.physics.add.collider(this.held, laag);
    this.physics.add.collider(this.held, blokken, (h, blok) => this.landOpBlok(blok));
    // Daken, balkons en steigers: alleen van boven, en niet als je er bewust doorheen valt.
    this.physics.add.collider(this.held, this.lvl.dingVlakken, null,
      (h, vlak) => h.doorvallen <= 0 && h.body.velocity.y >= 0 && h.body.bottom <= vlak.body.top + (vlak.trede ? 20 : 10));
    this.vijanden = new Vijandbeheer(this);
    maakBoemerang(this);   // de zonneschijven van De Schutter
    maakMaatjes(this);     // de twee andere figuren wachten aan het begin van elk deel
    // Eindbaas (Oost deel 5): De Witte Handschoenen op het dak.
    // Eindbaas (Zuidoost deel 4): Fossiel (was het Olie-Monster) op het groene dak van De Groene Hub.
    // Eindbaas (Noord deel 5): De Grote Graaiers boven Het Groene Veld.
    const BAZEN = { handschoenen: Handschoenen, oliemonster: OlieMonster, grotegrijper: GroteGrijper, fossiel: Fossiel };
    this.baas = BAZEN[this.levelData.baas] ? new BAZEN[this.levelData.baas](this, this.levelData.arena) : null;
    this.lvl.vijandPlekken.forEach((p) => this.vijanden.zetNeer(p.naam, p.x, p.y, p.extra));
    // Eigen systemen van een level (bijv. de wolvenjacht of de rijdende metro in de eindwereld).
    this.systemen = (this.levelData.systemen || []).map((maak) => maak(this, this.levelData));
    this.physics.add.overlap(this.held, munten, (h, m) => this.pakMunt(m));
    if (vlag) this.physics.add.overlap(this.held, vlag, () => this.levelKlaar());

    // Testtrucje (Q): met &cp=N in de link begin je meteen bij checkpoint N (1 = de eerste paal).
    // Alleen bij de eerste keer laden; na doodgaan of opnieuw beginnen gewoon vanaf dat checkpoint.
    const zoek = new URLSearchParams(location.search);
    const cpNr = parseInt(zoek.get('cp'), 10);
    if (cpNr > 0 && !LevelScene.cpGebruikt && zoek.get('level') === this.levelNaam) {
      LevelScene.cpGebruikt = true;
      const cps = [...this.lvl.checkpoints].sort((a, b) => a.x - b.x);
      const cp = cps[Math.min(cpNr, cps.length) - 1];
      if (cp) {
        this.checkpoint = { x: cp.x, y: cp.y };
        this.held.setPosition(cp.x, cp.y - 2);
        this.lvl.personen.forEach((q) => { if (q.x < cp.x) q.alGesproken = true; });
      }
    }

    // Testlink (Q 1-12): &baas zet je meteen bij de baasarena, zonder het level door te lopen.
    if (zoek.has('baas') && this.levelData.arena && !LevelScene.baasGebruikt && zoek.get('level') === this.levelNaam) {
      LevelScene.baasGebruikt = true;
      const a = this.levelData.arena;
      const x = (a.start + 1) * 16; const y = a.vloer * 16 - 20;
      this.checkpoint = { x, y };
      this.held.setPosition(x, y);
      this.lvl.personen.forEach((q) => { if (q.x < x || q.y > y + 40) q.alGesproken = true; });
    }

    // Testlink (Q 1-12): &kracht=schild|bliksem|haak speelt meteen het filmpje van een nieuwe kracht.
    if (zoek.get('kracht')) this.time.delayedCall(900, () => krijgKracht(this, zoek.get('kracht')));
    // Testlink (Q 1-12): &rapport toont meteen het wereldrapport, met nepcijfers voor de eerdere delen.
    if (zoek.has('rapport')) {
      proefRapport(this, LEVELS);
      this.time.delayedCall(900, () => this.levelKlaar('', true));
    }

    // Twee spelers op één scherm (Q 18-12): speler 2 naast je (systems/TweeSpelers.js).
    this.allebeiUit = false;
    maakSpeler2(this);

    const cam = this.cameras.main;
    this.zetKamer(this.held.x);
    // Horizontaal zit de camera strak vast aan de held (lerp 1): anders schuift de held
    // steeds een halve pixel heen en weer ten opzichte van de achtergrond en voelt lopen haperig.
    cam.startFollow(this.held, true, 1, 0.15, 0, 24);
    cam.setDeadzone(40, 60);
    cam.setRoundPixels(true);

    // Los testen van het verliezen (?verlies): de eerste keer begin je met één hartje.
    if (KO_TEST() && !LevelScene.koGetest) { LevelScene.koGetest = true; this.held.levens = 1; }
    naKnockout(this);

    this.scene.launch('hud', { level: this });
    muziekVoorLevel(this);   // muziek van dit level (spoor Geluid)
    this.hud = this.scene.get('hud');
    koppelSamen(this);       // samen spelen: de andere spelers tekenen (src/samen)
  }

  update(tijd, deltaMs) {
    const dt = Math.min(deltaMs / 1000, 1 / 30);
    telTijd(this, deltaMs / 1000);
    const b = this.besturing;
    // Aanraakknoppen eerst uitlezen, anders reageert de telefoon een beeldje later dan het toetsenbord.
    if (this.hud && this.hud.knoppen) this.hud.knoppen.bijwerken();
    b.bijwerken();
    leesSpeler2(this);
    this.physics.world.gravity.y = WERELD.ZWAARTEKRACHT;

    if (this.inGesprek) {
      // Tijdens een gesprek staat iedereen stil: ook de loopanimatie stopt (Q 1-12).
      if (!this.bevroren) {
        this.bevroren = true;
        // Q 3-12: in elk gesprek en filmpje staat je figuur in rust (niet doorrennen of -lopen in de lucht).
        const h = this.held; const k = h && h.anims && h.anims.currentAnim && h.anims.currentAnim.key;
        if (h && k && /_(lopen|rennen|dash|slide|springen|vallen|dubbelsprong|bukken|bukklopen)$/.test(k)) {
          const zw = h.zwaard && this.anims.exists('heldz_stil');
          if (this.anims.exists(zw ? 'heldz_stil' : 'held_stil')) h.play(zw ? 'heldz_stil' : 'held_stil', true);
          h.setFlipX(h.kijkt < 0);
        }
        // De maatjes stoppen ook met zwaaien zolang iemand praat (Q 3-12, Status Quo in Zuidoost 3).
        if (this.maatjes && this.maatjes.lijst) this.maatjes.lijst.forEach((a) => { if (a.active && !a.weg) { this.maatjes.speel(a); if (a.wolk) a.wolk.setVisible(false); } });
        this.vijanden.lijst.forEach((v) => {
          // Wie knock-out ligt, blijft liggen (Q 1-12: in Oost 1 stonden ze na een gesprek weer rechtop).
          if (!v.active || !v.anims || v.ko) return;
          const stil = v.artSleutel && `${v.artSleutel}_stil`;
          if (stil && this.anims.exists(stil)) v.play(stil, true); else v.anims.pause();
        });
      }
      // filmBezig: een filmpje zonder tekstvak (bijv. Mister Money), dan doen de knoppen even niks.
      houdSpeler2Stil(this);
      if (!this.filmBezig && (b.net('spring') || b.net('sla') || b.net('omhoog') || speler2Drukt(this) || this.hud.getikt)) this.hud.dialoog.verder();
      this.hud.getikt = false;
      return;
    }
    if (this.bevroren) {
      this.bevroren = false;
      this.vijanden.lijst.forEach((v) => v.active && v.anims && v.anims.isPaused && v.anims.resume());
    }
    if (this.klaar) {
      if (b.net('spring') && !this.rapportBezig) this.herstart();
      return;
    }
    if (this.ko) {
      // Samen spelen: je kijkt als geest mee, de vijanden gaan gewoon door (src/samen/SamenVechten.js).
      if (this.samenKijkt) this.vijanden.bijwerken(dt);
      return; // knock-out: het verliesscherm regelt de rest
    }
    if (this.verdrinkt) { this.vijanden.bijwerken(dt); return; } // in het water (Verdrinken.js)

    const held = this.held;

    if (this.doorDeur) return;
    // Twee spelers: speler 1 ligt even uit. Speler 2 en de vijanden gaan door (systems/TweeSpelers.js).
    if (speler1LigtUit(this, dt)) {
      veiligSpeler2(this, dt);
      werkBliksemEffecten(this, dt);
      werkBoemerangBij(this, dt);
      this.vijanden.bijwerken(dt);
      if (this.baas) this.baas.bijwerken(dt);
      this.systemen.forEach((sys) => sys.bijwerken && sys.bijwerken(dt));
      if (this.allebeiUit && KO_AAN()) { this.hud.werkBij(); startKnockout(this); } else if (this.allebeiUit) this.herstart();
      this.werkAchtergrondBij(this.cameras.main);
      return;
    }
    // Arena West (src/arena): tijdens aftellen, uitslag of als je uit bent staat de held stil.
    if (this.arena && this.arena.houdtHeldVast()) {
      // Geen knoppen: de held staat stil (of ligt, als hij uit is), maar valt en landt gewoon.
      if (!this.arena.uit) held.bijwerken(Arenaloos, dt);
      else if (held.opGrond) held.setVelocityX(0);
      this.werkAchtergrondBij(this.cameras.main);
      return;
    }

    // Rechts het scherm uit (als de uitgang open is): level gehaald.
    if (this.uitgangOpen && held.body.right >= this.lvl.breedte - 2) {
      // Loopt het level door in een volgend deel (Oost 1 > Oost 2): meteen verder, met een korte overgang.
      const volgende = this.levelData.volgende;
      if (volgende && LEVELS[volgende] && (LEVELS[volgende].art || null) === (this.levelData.art || null)) {
        this.doorDeur = true;
        this.physics.pause();
        this.cameras.main.fadeOut(300, 0, 0, 0);
        this.cameras.main.once('camerafadeoutcomplete', () => this.metUitslag(() => { this.scene.stop('hud'); this.scene.restart({ level: volgende, vanKaart: this.vanKaart }); }));
        return;
      }
      if (volgende && LEVELS[volgende]) {
        // Ander deel met eigen plaatjes: de pagina opnieuw laden met dat deel.
        this.doorDeur = true;
        this.physics.pause();
        this.cameras.main.fadeOut(300, 0, 0, 0);
        this.cameras.main.once('camerafadeoutcomplete', () => this.metUitslag(() => { gaNaar(this.game, this.linkNaar(volgende)); }));
        return;
      }
      this.levelKlaar(this.levelData.klaarTekst || 'Nieuw-West gehaald!', true);
      return;
    }

    // Omhoog, springen en slaan doen allemaal hetzelfde als je bij een deur of iemand staat
    // (Q, ronde 4): naar binnen gaan of praten. Dat gaat voor springen en slaan.
    const doe = b.net('omhoog') || b.net('spring') || b.net('sla');

    // Bij een deur: erdoor.
    const deur = this.lvl.deuren.find((d) => d.naar && (!d.naZwaard || this.vaardigheden.zwaard) && held.x > (d.van ?? d.x - 12) && held.x < (d.tot ?? d.x + 12)
      && Math.abs(held.body.bottom - d.y) < 4 && held.opGrond);
    this.lvl.deuren.forEach((d) => d.pijl.setVisible(d === deur));
    if (deur && doe) {
      this.gaDoorDeur(deur);
      return;
    }

    // Bij een maatje omhoog: inwisselen (Q 1-12, Maatjes.js).
    this.maatjes.bijwerken(dt);
    if (this.maatjes.tikIn(b.net('omhoog'))) return;

    // Praten gaat voor springen en slaan: bij iemand met een wolkje praat je.
    // Na een gesprek eerst 3 seconden niet opnieuw beginnen (anders start de laatste klik hem weer).
    this.gesprekPauze = Math.max(0, (this.gesprekPauze || 0) - deltaMs);
    const persoon = this.gesprekPauze > 0 ? null
      : this.lvl.personen.find((p) => p.dichtbij(held) && held.opGrond);
    this.lvl.personen.forEach((p) => p.toonWolkje(p === persoon));
    // Praten alleen met omhoog (Q 30-11): springen en slaan bij iemand doen gewoon wat ze altijd doen.
    if (persoon && b.net('omhoog') && persoon.bijPraten) { persoon.bijPraten(held); return; } // bijv. iemand overeind helpen
    if (persoon && b.net('omhoog')) {
      persoon.alGesproken = true; if (persoon.uitroep) persoon.uitroep.destroy();
      this.checkpoint = { x: persoon.x, y: persoon.y };
      const mg = gesprekMetSter(this, persoon, this.lvl.munten);
      this.startGesprek(mg.gesprek, persoon.eindigtLevel, mg.naAfloop);
      return;
    }

    // Sommige mensen spreken je zelf aan als je langsloopt (Q, Oost): één keer per persoon.
    if (this.gesprekPauze <= 0) {
      const aanspreker = this.lvl.personen.find((p) => p.vanzelf && !p.alGesproken
        && Math.abs(held.x - p.x) < 26 && Math.abs(held.body.bottom - p.y) < 12);
      if (aanspreker) {
        aanspreker.alGesproken = true; if (aanspreker.uitroep) aanspreker.uitroep.destroy();
        this.checkpoint = { x: aanspreker.x, y: aanspreker.y };
        const mg = gesprekMetSter(this, aanspreker, this.lvl.munten);
        this.startGesprek(mg.gesprek, aanspreker.eindigtLevel, mg.naAfloop);
        return;
      }
    }

    // De eerste keer dat je een nieuwe vijand ziet: korte uitleg (level.vijandUitleg, per soort).
    const uitleg = this.levelData.vijandUitleg;
    if (uitleg && this.gesprekPauze <= 0) {
      this.gezien = this.gezien || new Set();
      const zicht = this.cameras.main.worldView;
      const nieuw = this.vijanden.lijst.find((v) => v.active && !v.ko && v.visible && uitleg[v.naam]
        && !this.gezien.has(v.naam) && zicht.contains(v.x, v.y - 8) && Math.abs(v.x - held.x) < 180
        && v.x > zicht.x + 24 && v.x < zicht.right - 24);
      if (nieuw) {
        this.gezien.add(nieuw.naam);
        this.startGesprek(uitleg[nieuw.naam]);
        return;
      }
    }

    this.zetHekjes(held);
    (this.voorlagen || []).forEach((v) => { const voor = held.x > v.grens; if (v.beelden[0].visible !== voor) v.beelden.forEach((b) => b.setVisible(voor)); });

    // Mensen kijken naar je (ook de coöperatieman).
    this.lvl.personen.forEach((p) => p.setFlipX(held.x < p.x));

    held.bijwerken(b, dt);
    if (held.inFlurry) this.flurrySpoor(held, dt);   // De Snelle: snelheidsstreepjes bij de flurry (Q 2-12)
    // Omhoog (springen, klimmen of pijl omhoog vasthouden): de camera kijkt verder naar boven,
    // zodat je ziet waar je heen gaat.
    const cam = this.cameras.main;
    const kijkOp = b.vast('omhoog') || held.body.velocity.y < -40 || held.klimt;
    // Q 1-12: zit er boven je alleen lucht (geen grond, daken, munten of vijanden), dan kijkt de camera
    // niet zo ver omhoog: daar heb je niets aan. Dan zie je meer van wat onder en naast je is.
    this.bovenCheck = (this.bovenCheck || 0) - dt;
    if (this.bovenCheck <= 0) { this.bovenCheck = 0.25; this.allesLeegBoven = this.leegBoven(held); }
    const doel = this.allesLeegBoven ? (kijkOp ? 34 : 8) : (kijkOp ? 70 : 24);
    cam.followOffset.y += (doel - cam.followOffset.y) * Math.min(1, dt * (kijkOp ? 4 : 2));
    // level.lageCamera = [[van x, tot x]] in tegels: daar blijft de camera op de wereld (rij 0 bovenaan),
    // bijv. het station Lelylaan: dan zie je het hele viaduct, van perron tot straat.
    const lage = this.levelData.lageCamera;
    if (lage) {
      const nu = lage.some(([a0, a1]) => held.x >= a0 * TEGEL && held.x < a1 * TEGEL);
      if (nu !== !!this.inLageCamera) { this.inLageCamera = nu; this.zetKamer(held.x); }
    }
    if (this.hud.uitleg) this.hud.uitleg.bijwerken(held.x - this.lvl.start.x);
    this.vijanden.bijwerken(dt);
    if (this.baas) this.baas.bijwerken(dt);
    this.systemen.forEach((sys) => sys.bijwerken && sys.bijwerken(dt));
    muziekVoorLevel(this);   // wisselt naar baas- of jachtmuziek en terug
    this.herstelLevens(held, dt);

    // Met of zonder wapen dezelfde aanvallen (Q 4-12: het vuistgevecht helemaal uitgewerkt): combo van drie,
    // omhoog slaan, lage stoot, dash-stoot, luchttrap en stampen. Zonder wapen gaan zakenmensen gewoon knock-out.
    // De Schutter slaat met wapen niet zelf: de zonneschijf raakt (systems/Boemerang.js).
    if (b.net('sla') && held.probeerSlag() && !held.gooitNu) this.controleerSlag();
    else if (held.slaat && !held.gooitNu) this.controleerSlag();
    // Omlaag bij een vriendelijk iemand: altijd een knuffel, ook met het zwaard (Q, 1-12).
    if (b.net('omlaag') && held.opGrond && !held.knuffelt && !held.slaat && !held.glijdt && held.dashSlagTijd <= 0 && !knuffelSpeler2(this)) {
      const vriend = this.vijanden.zoekVriend(held.knuffelVlak) || this.zoekPersoon(held.knuffelVlak);
      if (vriend && held.knuffelNu()) {
        held.kijkt = vriend.x < held.x ? -1 : 1;
        vriend.geknuffeld(held);
      }
    }

    // Een slide raakt alles wat laag voor je staat (Q, 30-11).
    if (held.glijdt) this.vijanden.controleerSlag(held.slideVlak, held.x);
    werkSchildstootBij(this);
    werkBliksemBij(this, dt);
    werkHaakBij(this, dt);
    this.vijanden.controleerAanraking();
    veiligSpeler2(this, dt);   // twee spelers: nu is speler 2 aan de beurt
    // Daarna pas alles wat vliegt, van allebei de spelers (Q 18-12: anders hing dat van speler 2 soms stil).
    werkBliksemEffecten(this, dt);
    werkBoemerangBij(this, dt);

    // Stuiteren op een doos: het brede vlak onder de voeten telt.
    if (held.pogo && held.body.velocity.y > -20) {
      const blok = this.lvl.blokken.getChildren().find((k) => k.active
        && k.body.top >= held.body.bottom - 8
        && Phaser.Geom.Intersects.RectangleToRectangle(held.pogoVlak, k.getBounds()));
      if (blok) { this.breekBlok(blok); held.stuiter(); }
    }

    // Checkpoints: voorbij een paaltje = daar begin je weer als je valt.
    this.lvl.checkpoints.forEach((c) => {
      if (held.x > c.x && (!this.checkpoint || this.checkpoint.x < c.x)) {
        this.checkpoint = { x: c.x, y: c.y };
        if (c.paal.setFillStyle) c.paal.setFillStyle(0xffffff);
        else if (c.paal.texture.frameTotal > 2) c.paal.setFrame(1);
        else c.paal.setTint(0xffffaa);
      }
    });

    // In het water gevallen: plons, bloep bloep, en terug (Q, 30-11).
    onthoudVeiligePlek(this);
    houdUitWater(this);
    if (valtInWater(this)) { startVerdrinken(this); return; }
    // In een put gevallen (zonder water).
    if (held.y > this.lvl.hoogte + 40) {
      held.levens -= 1;
      this.naarCheckpoint();
    }
    if (this.lvl.oneindigLeven && held.levens < 1) { held.levens = this.maxLevens; this.hud.werkBij(); }
    if (this.arena) { if (held.levens <= 0) this.arena.ikUit(); } else if (held.levens <= 0 && !speler1Uit(this)) { if (KO_AAN()) { this.hud.werkBij(); startKnockout(this); } else this.herstart(); }

    this.werkAchtergrondBij(this.cameras.main);
  }

  controleerSlag() {
    const vlak = this.held.slagVlak;
    this.vijanden.controleerSlag(vlak, this.held.x, this.held.slagKracht || 1);
    if (this.baas) this.baas.raakSlag(vlak);
    this.lvl.blokken.getChildren().forEach((blok) => {
      if (blok.active && Phaser.Geom.Intersects.RectangleToRectangle(vlak, blok.getBounds())) {
        this.breekBlok(blok);
      }
    });
  }

  landOpBlok(blok) {
    const held = this.held;
    if (held.pogo && held.body.touching.down) {
      this.breekBlok(blok);
      held.stuiter();
    }
  }

  breekBlok(blok) {
    const { x, y } = blok;
    blok.destroy();
    // Onthouden: als je valt komen kapotte blokken terug, anders kun je vast komen te zitten
    // (bijvoorbeeld boven het grote gat, waar je de blokken nodig hebt om over te steken).
    this.kapotteBlokken.push({ x, y });
    for (let i = 0; i < 4; i++) {
      const brok = this.add.rectangle(x, y, 4, 4, 0x707070).setDepth(6);
      this.tweens.add({
        targets: brok,
        x: x + Phaser.Math.Between(-20, 20),
        y: y + Phaser.Math.Between(-24, 8),
        alpha: 0,
        duration: 300,
        onComplete: () => brok.destroy(),
      });
    }
  }

  // Een munt die ergens uit valt (bijvoorbeeld van een verslagen dief).
  strooiMunt(x, y) {
    const munt = this.lvl.munten.create(x + Phaser.Math.Between(-10, 10), y, 'munt');
    this.tweens.add({ targets: munt, y: y - Phaser.Math.Between(10, 24), duration: 200, yoyo: true, ease: 'Sine.out' });
  }

  // Voor de testomgeving.
  zetVijandNeer(naam, x, y) { return this.vijanden.zetNeer(naam, x, y); }

  pakMunt(munt) {
    const waarde = munt.waarde || 1;
    if (waarde > 1) {
      groteMuntPunten(this, waarde);
      // Grote munt: hoger muntgeluid, even een glinstering en de waarde in beeld.
      geluid.effect('munt', { toon: 1.5 });
      this.time.delayedCall(90, () => geluid.effect('munt', { toon: 1.8 }));
      const t = this.add.text(munt.x, munt.y - 8, `+${waarde}`, {
        fontFamily: 'monospace', fontSize: '10px', fontStyle: 'bold', color: '#f2b33d', stroke: '#1a1423', strokeThickness: 3,
      }).setOrigin(0.5, 1).setDepth(30);
      this.tweens.add({ targets: t, y: t.y - 18, alpha: 0, duration: 900, onComplete: () => t.destroy() });
    } else geluid.effect('munt');
    munt.destroy();
    this.munten += waarde;
    this.hud.werkBij();
  }

  // Hit-stop (Q, 30-11): bij een treffer staat alles heel even stil, zodat slaan stevig voelt.
  hitStop(ms) {
    if (this.ko || this.verdrinkt || this.doorDeur || this.klaar || this.inGesprek || this.hitStopBezig) return;
    this.hitStopBezig = true;
    this.physics.pause();
    this.anims.pauseAll();
    this.time.delayedCall(ms, () => {
      this.hitStopBezig = false;
      this.anims.resumeAll();
      if (!this.ko && !this.verdrinkt && !this.doorDeur && !this.klaar && !this.inGesprek) this.physics.resume();
    });
  }

  startGesprek(gesprek, eindigtLevel = false, naAfloop = null) {
    this.inGesprek = true;
    this.physics.pause();
    this.held.setVelocity(0, 0);
    this.lvl.personen.forEach((p) => p.toonWolkje(false));
    this.hud.dialoog.open(gesprek, () => {
      this.inGesprek = false;
      this.gesprekPauze = 3000;
      this.physics.resume();
      if (eindigtLevel && this.levelData.zwaardNaGesprek) this.krijgZwaard();
      else if (eindigtLevel && this.levelData.naMissieDoe) this.levelData.naMissieDoe(this);   // bijv. de ceremonie in Ruigoord
      else if (eindigtLevel) this.levelKlaar('Missie gekregen!');
      if (naAfloop) naAfloop();
    });
  }

  // Het coöperatiezwaard (Q 1-12): het zwaard daalt draaiend en glinsterend uit de lucht naar je toe. Pas als het
  // er is pak je het en houd je het omhoog (geen slag vooraf), dan is het van jou.
  krijgZwaard() {
    const held = this.held;
    this.inGesprek = true;
    this.physics.pause();
    held.setVelocity(0, 0);
    // Nog zonder zwaard stil staan terwijl het aankomt.
    held.omhoogHouden = false;
    held.naloop();
    if (this.anims.exists('held_stil')) held.play('held_stil', true);
    // Daarna zegt de coöperatieman alleen nog waar je heen moet (en geeft hij niet opnieuw een zwaard).
    const naMissie = this.levelData.naMissie || [
      { spreker: 'Community Wealth Building man', portret: 'portret_cwb-man', tekst: 'Ga maar door de achterdeur. Oefen buiten even met je wapen.' },
    ];
    this.lvl.personen.filter((p) => p.eindigtLevel).forEach((p) => {
      p.eindigtLevel = false;
      p.gesprek = naMissie;
    });
    // Waar de opgestoken vuist zit in het laatste beeld van heldz_omhoog (96x64): (56, 9) bij De Sterke.
    // De andere figuren (Q 1-12) krijgen hun eigen spullen: bokshandschoenen of twee zonneschijven (Figuren.js).
    const fig = held.fig || FIGUREN.sterk;
    const v = VUIST[fig.id] || VUIST.sterk;
    const vuist = () => {
      const f = (held.flipX ? -1 : 1);
      return { x: held.x + (v.x - 96 * held.originX) * held.scaleX * f, y: held.y + (v.y - 64 * held.originY) * held.scaleY };
    };
    // De twee anderen krijgen tegelijk hun spullen (systems/Drietal.js).
    if (this.drietal) this.drietal.geefSpullen();
    // Het zwaard daalt precies naar de plek waar je vuist het zo pakt.
    const doelX = vuist().x + (held.flipX ? -2 : 2);
    const doelY = vuist().y - 12;
    const zwaard = maakItem(this, fig.id, doelX, this.cameras.main.worldView.top - 20).setDepth(30).setAngle(0);   // De Schutter: twee schijven
    const glans = this.add.circle(doelX, doelY, 5, 0xfff4b0, 0.8).setDepth(29).setAlpha(0);
    geluid.effect('munt');
    // Een spoor van glinsters achter het dalende zwaard.
    const spoor = this.time.addEvent({ delay: 60, repeat: 22, callback: () => {
      const g = this.add.rectangle(zwaard.x + Phaser.Math.Between(-6, 6), zwaard.y + Phaser.Math.Between(-6, 6), 2, 2,
        Phaser.Math.RND.pick([0xfff4b0, 0xffffff, 0x9ee6ff, 0xffb3d9])).setDepth(29);
      this.tweens.add({ targets: g, alpha: 0, y: g.y + 6, duration: 500, onComplete: () => g.destroy() });
    } });
    this.tweens.add({ targets: zwaard, angle: 720, duration: 1400, ease: 'Cubic.easeOut' });
    this.tweens.add({
      targets: zwaard, y: doelY, duration: 1400, ease: 'Cubic.easeOut',
      onComplete: () => {
        spoor.remove();
        // Nu pak je het: zwaard omhoog, het blijft in je vuist.
        this.vaardigheden.zwaard = true;
        held.vaardig.zwaard = true;
        this.registry.set('zwaard', true);
        if (this.anims.exists('heldz_omhoog')) {
          held.play('heldz_omhoog');
          const beelden = held.anims.currentAnim.frames;
          held.anims.pause(beelden[beelden.length - 1]);
        }
        zwaard.setPosition(doelX, doelY).setAngle(held.flipX ? 45 : -45).setFlipX(held.flipX);
        if (fig.id !== 'sterk') zwaard.setVisible(false);   // handschoenen en schijven zitten al in het beeld
        glans.setPosition(zwaard.x, zwaard.y);
        this.cameras.main.flash(120, 255, 244, 176);
        this.tweens.add({ targets: glans, alpha: 0.9, scale: 9, duration: 500, yoyo: true });
        this.hartjes(held.x, held.body.top - 10, 6);
        const tekst = this.add.text(held.x, held.body.top - 50, `${fig.id === 'sterk' ? 'het' : 'de'} ${fig.wapen}!`, {
          fontFamily: 'monospace', fontSize: '9px', color: '#fff4b0', backgroundColor: 'rgba(0,0,0,0.6)', padding: { x: 4, y: 2 },
        }).setOrigin(0.5, 1).setDepth(31);
        this.tweens.add({ targets: tekst, y: tekst.y - 6, duration: 600 });
        // Q (30-11): meteen door, de coöperatieman vertelt direct waar je nu heen moet.
        if (this.drietal) this.time.delayedCall(700, () => this.drietal.samen());
        this.time.delayedCall(1500, () => {
          zwaard.destroy(); glans.destroy(); tekst.destroy();
          held.omhoogHouden = false;
          held.anims.resume();
          held.naloop();
          this.inGesprek = false;
          const verder = () => {
            this.gesprekPauze = 0;
            // Q 13-12: na het gesprek loop je vanzelf door de achterdeur naar buiten (filmpje, systems/Deurfilm.js).
            if (this.levelData.uitgangRechts && this.levelData.deurFilm) deurFilm(this, () => this.toonUitgang());
            else if (this.levelData.uitgangRechts) this.toonUitgang();
            else this.levelKlaar('Je hebt je wapen!');
          };
          if (this.levelData.uitgangRechts) this.startGesprek(naMissie, false, verder);
          else verder();
        });
      },
    });
  }

  // Na het zwaard (Q, 30-11): naar buiten, oefenen, en rechts het scherm uit naar het volgende level.
  toonUitgang() {
    const tekst = this.levelData.zwaardKlaarTekst || 'Je hebt je wapen!';
    const t = this.add.text(200, 40, tekst, {
      fontFamily: 'monospace', fontSize: '9px', color: '#fff4b0', backgroundColor: 'rgba(0,0,0,0.65)',
      padding: { x: 5, y: 3 }, wordWrap: { width: 300 }, align: 'center',
    }).setOrigin(0.5).setScrollFactor(0).setDepth(40);
    this.tweens.add({ targets: t, alpha: 0, delay: 3500, duration: 600, onComplete: () => t.destroy() });
    // Een knipperende pijl bij de rechterrand: die kant op.
    const x = this.lvl.breedte - 20;
    const pijl = this.add.text(x, 150, '>>', {
      fontFamily: 'monospace', fontSize: '16px', color: '#fff4b0', stroke: '#000000', strokeThickness: 3,
    }).setOrigin(0.5).setDepth(40);
    this.tweens.add({ targets: pijl, x: x + 6, yoyo: true, repeat: -1, duration: 350 });
    this.uitgangOpen = true;
  }

  // Hartjes komen vanzelf terug (Q 1-12): één per 10 seconden, tot je maximum.
  // Bovenaan de klim naar een baas, net als het gevecht begint: meteen 2 hartjes terug.
  herstelLevens(held, dt) {
    if (this.levelData.geenHerstel) return;   // Arena West: geen hartjes terug vanzelf
    const max = this.maxLevens || HELD.LEVENS;
    if (this.vorigeLevens !== undefined && held.levens < this.vorigeLevens) this.herstelKlok = 0;  // net geraakt: opnieuw tellen
    if (held.levens > 0 && held.levens < max) {
      this.herstelKlok = (this.herstelKlok || 0) + dt;
      if (this.herstelKlok >= ((held.fig && held.fig.herstel) || 10)) { this.herstelKlok = 0; this.krijgLevens(held, 1); }
    } else this.herstelKlok = 0;
    if (this.baas && !this.baas.gestart) this.baasHeling = false;   // opnieuw geprobeerd: weer 2 erbij
    if (this.baas && this.baas.gestart && !this.baasHeling) {
      this.baasHeling = true;
      this.krijgLevens(held, 2);
    }
    this.vorigeLevens = held.levens;
  }

  krijgLevens(held, n) {
    const max = this.maxLevens || HELD.LEVENS;
    const nieuw = Math.min(max, held.levens + n);
    if (nieuw <= held.levens) return;
    held.levens = nieuw;
    this.hud.werkBij();
    this.hartjes(held.x, held.body.top - 4, 2 + n);
  }

  // Korte witte en gouden streepjes voor de vuisten, zodat de flurry er echt snel uitziet.
  flurrySpoor(held, dt) {
    this.flurryKlok = (this.flurryKlok || 0) - dt;
    if (this.flurryKlok > 0) return;
    this.flurryKlok = 0.045;
    const k = held.kijkt; const y = held.body.top + Phaser.Math.Between(8, 18);
    const x = held.x + k * Phaser.Math.Between(16, 26);
    const st = this.add.rectangle(x, y, Phaser.Math.Between(6, 11), 1, Phaser.Math.RND.pick([0xffffff, 0xffe14a, 0xffd34a])).setDepth(26);
    this.tweens.add({ targets: st, x: x + k * 8, alpha: 0, duration: 140, onComplete: () => st.destroy() });
  }

  // Hartjes die opstijgen (bij een knuffel).
  hartjes(x, y, aantal = 4) {
    for (let i = 0; i < aantal; i++) {
      const h = this.add.image(x + Phaser.Math.Between(-10, 10), y + Phaser.Math.Between(-4, 6), 'liefde').setDepth(26);
      this.tweens.add({
        targets: h, y: h.y - Phaser.Math.Between(18, 30), x: h.x + Phaser.Math.Between(-6, 6), alpha: 0,
        delay: i * 70, duration: 750, onComplete: () => h.destroy(),
      });
    }
  }

  // Iemand om mee te praten binnen het knuffelvlak (niet tijdens een gesprek).
  zoekPersoon(vlak) {
    return this.lvl.personen.find((p) => p.active && p.visible && !p.knuffelBezig
      && Phaser.Geom.Intersects.RectangleToRectangle(vlak, p.getBounds())) || null;
  }

  // Een wolkje met tekst boven iemands hoofd.
  zegIets(wie, tekst) {
    // Alleen als je de spreker ook echt ziet: geen tekstballonnetjes uit het niets.
    const zicht = this.cameras.main.worldView;
    if (!wie || !wie.active || !wie.visible) return;
    // Mensen zonder natuurkunde (Persoon) gebruiken de randen van hun plaatje.
    const vak = () => wie.body || wie.getBounds();
    if (wie.x < zicht.x + 4 || wie.x > zicht.right - 4 || vak().bottom < zicht.y || vak().top > zicht.bottom) return;
    if (wie.zegt) wie.zegt.destroy();
    tekst = kaal(metNaam(tekst));
    const t = this.add.text(wie.x, bovenkant(wie) - 4, tekst, {
      fontFamily: 'monospace', fontSize: '8px', color: '#111111', backgroundColor: '#ffffff',
      padding: { x: 3, y: 2 }, wordWrap: { width: 130 }, align: 'center',
    }).setOrigin(0.5, 1).setDepth(40);
    // Het ballonnetje blijft bij de spreker (en binnen beeld).
    const volg = () => {
      if (!t.active) return;
      if (!wie.active) { t.destroy(); return; }
      const z = this.cameras.main.worldView;
      t.x = Phaser.Math.Clamp(wie.x, z.x + t.width / 2 + 2, z.right - t.width / 2 - 2);
      t.y = bovenkant(wie) - 4;
      // Niet over een ouder wolkje heen: dan erboven.
      for (const a of this.wolkjes) {
        if (a === t) break;
        if (Math.abs(a.x - t.x) < (a.width + t.width) / 2 + 2 && t.y > a.y - a.height - 2 && t.y - t.height < a.y + 2) t.y = a.y - a.height - 2;
      }
    };
    this.wolkjes = (this.wolkjes || []).filter((a) => a.active);
    this.wolkjes.push(t);
    volg();
    this.events.on('update', volg);
    t.once('destroy', () => this.events.off('update', volg));
    wie.zegt = t;
    this.tweens.add({ targets: t, alpha: 0, delay: 2300, duration: 300, onComplete: () => t.destroy() });
  }

  // Een kort teken boven een vijand (bijv. ! als een meeuw gaat duiken).
  roep(wie, teken) {
    const t = this.add.text(wie.x, bovenkant(wie) - 2, teken, {
      fontFamily: 'monospace', fontSize: '10px', color: '#ffdd55', stroke: '#000000', strokeThickness: 2,
    }).setOrigin(0.5, 1).setDepth(40);
    this.tweens.add({ targets: t, y: t.y - 6, alpha: 0, duration: 500, onComplete: () => t.destroy() });
  }

  // Is er boven de held (tot ruim een scherm hoog, een scherm breed) iets om naar te kijken of naartoe te gaan?
  leegBoven(held) {
    const x0 = held.x - 200; const x1 = held.x + 200;
    const y1 = held.body.top - 20; const y0 = held.body.bottom - 220;
    if (y1 <= y0) return false;
    const binnen = (o) => o.active !== false && o.x >= x0 && o.x <= x1 && o.y >= y0 && o.y <= y1;
    const laag = this.lvl.laag;
    if (laag && laag.getTilesWithinWorldXY(x0, y0, x1 - x0, y1 - y0, { isNotEmpty: true }).length) return false;
    const vlakken = this.lvl.dingVlakken ? this.lvl.dingVlakken.getChildren() : [];
    if (vlakken.some((v) => v.x + v.width / 2 >= x0 && v.x - v.width / 2 <= x1 && v.y >= y0 && v.y <= y1)) return false;
    if (this.lvl.munten.getChildren().some(binnen)) return false;
    if (this.vijanden && this.vijanden.lijst.some((v) => !v.ko && binnen(v))) return false;
    if ((this.lvl.personen || []).some(binnen)) return false;
    // Een gebouw of toren als decor (bijv. station Muiderpoort) is ook de moeite van het bekijken waard.
    if ((this.lvl.decorBeelden || []).some((d) => d.visible && d.getBounds().top < y1 - 24
      && d.getBounds().bottom > y0 && d.getBounds().right > x0 && d.getBounds().left < x1)) return false;
    return true;
  }

  // De camera blijft binnen de kamer (straat of binnen) waar x in ligt.
  zetKamer(x) {
    const kamer = this.lvl.kamers.find((k) => x >= k.links && x < k.rechts) || this.lvl.kamers[0];
    this.kamer = kamer;
    // boven: zo ver mag de camera boven rij 0 kijken (binnen in de buurtkamer 0: daar is een plafond).
    const boven = this.inLageCamera ? 0 : (kamer.boven || 0);
    // top (in tegels): hoger dan dit komt de camera niet (bijv. het plafond van het metrostation).
    if (kamer.top) {
      const top = kamer.top * TEGEL;
      this.cameras.main.setBounds(kamer.links, top, kamer.rechts - kamer.links, Math.max(HOOGTE, this.lvl.hoogte - top));
      return;
    }
    // Een level kan ook hoger zijn dan het scherm (meer rijen): dan mag de camera omlaag tot de onderkant.
    this.cameras.main.setBounds(kamer.links, -boven, kamer.rechts - kamer.links, Math.max(HOOGTE, this.lvl.hoogte) + boven);
  }

  gaDoorDeur(deur) {
    const naar = deur.naar;
    const cam = this.cameras.main;
    // Een deur naar een volgend level (bijv. naar binnen bij De Nieuwe Meent). Bestaat dat level nog niet: level gehaald.
    if (deur.naarLevel) {
      deur.pijl.setVisible(false);
      if (LEVELS[deur.naarLevel]) {
        this.doorDeur = true;
        this.physics.pause();
        cam.fadeOut(300, 0, 0, 0);
        cam.once('camerafadeoutcomplete', () => this.metUitslag(() => { gaNaar(this.game, this.linkNaar(deur.naarLevel)); }));
      } else this.levelKlaar(this.levelData.klaarTekst || 'Gehaald!');
      return;
    }
    this.doorDeur = true;
    this.physics.pause();
    deur.pijl.setVisible(false);
    cam.fadeOut(160, 0, 0, 0);
    cam.once('camerafadeoutcomplete', () => {
      this.held.setPosition(naar.x, naar.y);
      this.held.setVelocity(0, 0);
      this.zetKamer(naar.x);
      cam.centerOn(naar.x, naar.y);
      this.checkpoint = { x: naar.x, y: naar.y };
      this.events.emit('doorDeur', naar);   // samen spelen: je vrienden komen mee (src/samen/Volgen.js)
      cam.fadeIn(200, 0, 0, 0);
      this.physics.resume();
      this.doorDeur = false;
    });
  }

  naarCheckpoint() {
    // Q 13-12: tijdens het verdrinken regelt Verdrinken.js zelf waar je terugkomt. Kwam hier tegelijk nog een
    // terugzetter doorheen (de geldwolven in Centraal), dan zakte je op het checkpoint 'in het water' en verloor je 2 hartjes.
    if (this.verdrinkt) return;
    this.kapotteBlokken.forEach(({ x, y }) => this.lvl.blokken.create(x, y, 'breekbaar'));
    this.kapotteBlokken = [];
    // Nooit boven water terugkomen (Q 1-12): dan de dichtstbijzijnde vaste grond.
    this.checkpoint = veiligBij(this, this.checkpoint);
    this.held.setPosition(this.checkpoint.x, this.checkpoint.y);
    this.held.setVelocity(0, 0);
    this.zetKamer(this.checkpoint.x);
    this.held.onkwetsbaar = HELD.ONKWETSBAAR_MS;
    (this.systemen || []).forEach((sys) => sys.zetTerug && sys.zetTerug());
    this.hud.werkBij();
  }

  // wereldEind: het laatste deel van een wereld (na een baas altijd): dan het rapport van de hele wereld (Q 1-12).
  // vanVriend: een vriend in de kamer haalde dit deel (src/samen/Gehaald.js); dan niet zelf nog eens melden.
  levelKlaar(titel, wereldEind = false, vanVriend = false) {
    if (this.klaar) return;
    if (this.baas) baasVerslagen(this);
    this.klaar = true;
    if (!vanVriend) meldGehaald(this, titel, wereldEind || !!this.baas);   // samen spelen: telt voor iedereen
    this.physics.pause();
    if (this.baas || wereldEind) {
      this.toonWereldRapport(() => this.herstart());
      return;
    }
    uitslag(this);   // bewaren voor het wereldrapport, niet tussendoor laten zien (Q 1-12)
    this.hud.toonKlaar(this.munten, titel);
  }

  // Scorerapport van de hele wereld; daarna verder().
  toonWereldRapport(verder) {
    if (this.baas) baasVerslagen(this);
    this.physics.pause();
    const r = wereldRapport(this);
    if (!r || !r.delen.length) { verder(); return; }
    this.rapportBezig = true;
    if (this.hud && this.hud.uitleg && this.hud.uitleg.tekst) this.hud.uitleg.tekst.setVisible(false);
    // Daarna de online ranglijst van deze wereld (Q 1-12). De score gaat er alleen op als je de hele wereld speelde.
    // Samen gespeeld (Q 2-12): dan op de lijst voor teams van 2 of 3, met de punten van het hele team (samen/Teamscore.js).
    const w = wereldVan(this.levelNaam);
    const zoek = new URLSearchParams(location.search);
    const cheat = isCheatNaam();   // naam unlockall (Q 3-12): alles open, score telt niet
    const proef = cheat || ['test', 'rapport', 'alles', 'cp'].some((k) => zoek.has(k));
    const heel = heleWereld(w, r.delen);
    const team = teamGrootte();
    // Meteen beginnen (tijdens het rapport): bij een team wachten we even op de scores van de anderen.
    const verstuurd = w && heel && !proef ? stuurWereldScore(w.id, r.totaal).catch(() => {}) : Promise.resolve();
    const ranglijst = () => {
      const melding = !w ? '' : cheat ? 'unlockall: deze score telt niet mee' : proef ? 'proefrun: deze score telt niet mee' : heel ? '' : 'speel de hele wereld vanaf deel 1 om erop te komen';
      if (!w) { this.rapportBezig = false; verder(); return; }
      // Even wachten, zodat je eigen score al binnen is als de lijst laadt (hooguit 6 tellen).
      const open = () => openRanglijst(this, { wereld: w.id, team, melding, verder: () => { this.rapportBezig = false; verder(); } });
      let al = false;
      const eenmaal = () => { if (!al) { al = true; this.time.delayedCall(300, open); } };
      verstuurd.then(eenmaal);
      this.time.delayedCall(6000, eenmaal);
    };
    this.scene.launch('rapport', { rapport: r, verder: ranglijst });
    this.scene.bringToTop('rapport');
  }

  // Naar het volgende deel: score van dit deel bewaren, meteen door.
  // Q (1-12): geen uitslag tussendoor. De score van dit deel wordt alleen bewaard voor het wereldrapport na de baas.
  metUitslag(verder) {
    if (this.baas) baasVerslagen(this);
    uitslag(this);
    verder();
  }

  // Link naar een volgend deel. Kwam je via de kaart (het hele spel), dan onthoudt de link dat,
  // zodat je na het laatste deel weer op de kaart uitkomt.
  linkNaar(level) {
    const grijs = new URLSearchParams(location.search).has('grijs') ? '&grijs' : '';
    return `?level=${level}${this.vanKaart ? `&wereld=${this.vanKaart}` : ''}${grijs}`;
  }

  herstart() {
    this.scene.stop('hud');
    if (this.klaar && this.vanKaart) {
      const plek = plekVanLevel(this.vanKaart);
      const eersteKeer = !gehaald().includes(this.vanKaart);
      const nieuw = eersteKeer && !!plek && geeftHart(plek);
      markeerGehaald(this.vanKaart);
      markeerGehaald(this.levelNaam);
      // eersteKeer: op de kaart gaat de volgende plek open in een filmpje (kaart/Volgende.js, Q 13-12).
      this.scene.start('kaart', { vorige: this.vanKaart, nieuwHart: nieuw, eersteKeer });
      return;
    }
    this.scene.restart();
  }

  // Balkonhekjes (Q): een hekje komt alleen vóór wie op dát balkon staat (held of vijand).
  // Wie eronder of ervoor langs loopt (bijv. een makelaar op de stoep) komt er juist vóór, nooit erachter.
  // Meerdere balkons boven elkaar (Q 1-12): elk hekje dat vóór komt krijgt een eigen diepte (lager balkon = verder
  // naar voren). Wie op een balkon staat komt net achter dát hekje; wie langs andere hekjes zweeft of loopt komt
  // ervoor. Vliegende vijanden (energieprijzen, kraaien) staan nooit "op" een balkon, dus die komen altijd vóór.
  zetHekjes(held) {
    const hekjes = this.hekjes || [];
    if (!hekjes.length) return;
    // Bewoners doen ook mee (Q 1-12): wie op de stoep onder een galerij staat, kwam anders achter jouw hekje.
    const figuren = [held, ...this.vijanden.lijst.filter((v) => v.active && v.visible && v.body),
      ...((this.lvl && this.lvl.personen) || []).filter((q) => q.active && q.visible)];
    // Overlap met het plaatje (niet alleen het lichaam): anders valt bijv. het hoofd van een vijand op de galerij
    // eronder toch achter jouw hekje (Q 1-12).
    const overlapt = (a, k) => {
      const g = a.getBounds();
      if (!a.body) return g.right > k.links && g.left < k.rechts && g.bottom > k.boven && g.top < k.onder;
      return (a.body.right > k.links && a.body.left < k.rechts && a.body.bottom > k.boven - 2 && a.body.top < k.onder)
        || (g.right > k.links && g.left < k.rechts && g.bottom > k.boven && g.top < k.onder);
    };
    // Alleen wie echt óp dit balkon staat of erop landt (voeten op de vloer van het balkon, niet omhoog springend):
    // wie er van onderaf langs springt, of hoger op een ander balkon staat, blijft vóór dit hekje (Q 1-12).
    // Vijanden tellen alleen als ze er echt op staan (dus vliegers nooit).
    const erop = (a, k) => {
      if (!a.body) { const b = a.getBounds().bottom; return b <= k.vloerY + 3 && b >= k.vloerY - 6; }
      // Knock-out (lichaam uit): ligt hij op dit balkon, dan blijft hij achter het hekje (anders zweeft hij erboven, Q 1-12).
      if (a.ko) return a.koVloer != null && Math.abs(a.koVloer - k.vloerY) <= 4;
      const opVloer = a.body.bottom <= k.vloerY + 2 && a.body.bottom >= k.vloerY - 8;
      if (a === held) return opVloer && a.body.velocity.y >= 0;
      // Zwevers en blokkers (bijv. de energieprijzen in ZO2) staan nooit op een balkon: altijd vóór de hekjes (Q 1-12).
      if (a.soort && (a.soort.blokkeert || a.soort.zwaartekracht === false || a.soort.vliegt)) return false;
      return opVloer && (a.body.blocked.down || a.body.touching.down);
    };
    const per = new Map();
    hekjes.forEach((k) => {
      const hier = figuren.filter((a) => overlapt(a, k));
      const op = hier.filter((a) => erop(a, k));
      const voor = op.length > 0;
      k.voor = voor;
      k.beeld.setDepth(voor ? 26 + k.vloerY / 100000 : -1.5);
      if (!voor) return;
      hier.forEach((a) => {
        if (!per.has(a)) per.set(a, { eigen: [], anders: [] });
        per.get(a)[op.includes(a) ? 'eigen' : 'anders'].push(k);
      });
    });
    figuren.forEach((a) => {
      const p = per.get(a);
      if (p) {
        if (a.hekDiepte == null) a.hekDiepte = a.depth;
        if (p.eigen.length) a.setDepth(Math.min(...p.eigen.map((k) => k.beeld.depth)) - 0.00001);
        else a.setDepth(Math.max(...p.anders.map((k) => k.beeld.depth)) + 0.00001);
      } else if (a.hekDiepte != null) { a.setDepth(a.hekDiepte); a.hekDiepte = null; }
      // De slag van de held gaat mee, anders verdwijnt hij achter een hekje.
      if (a === held) {
        if (held.slagBeeld) held.slagBeeld.setDepth(held.depth + 0.000005);
        if (held.saltoBeeld) held.saltoBeeld.setDepth(held.depth);
      }
    });
  }

}
