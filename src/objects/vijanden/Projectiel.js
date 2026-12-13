// Iets dat een vijand gooit of schiet. Doet de held pijn bij aanraking.
// Opties:
//   b, h, kleur        maat en grijstint
//   vx, vy             beginsnelheid
//   zwaartekracht      valt het (boog) of vliegt het recht
//   doorMuren          vliegt door muren heen (boemerang, wolk)
//   leeftijd           na hoeveel ms het verdwijnt
//   slaanbaar          kun je het kapotslaan
//   bijwerken(p, dt)   eigen gedrag per frame (bijvoorbeeld terugkeren)
//   plaatje            sleutel van echte art (bijv. 'folder'); zonder art een grijs blokje
//   anim               animatie van echte art (bijv. 'gif_druppel_vlieg'); speelt in een lus
//   draai              true (standaard): tolt rond. 'richting': wijst mee met de vlucht (kop links in het plaatje). false: stil.
//   beeldDy            plaatje zoveel pixels lager/hoger dan het raakvlak

export class Projectiel extends Phaser.GameObjects.Rectangle {
  constructor(scene, x, y, opties) {
    super(scene, x, y, opties.b || 6, opties.h || 6, opties.kleur || 0xdddddd);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(27); // altijd vóór de balkonhekjes (26), Q 1-12
    this.opties = opties;
    this.body.setAllowGravity(!!opties.zwaartekracht);
    this.body.setVelocity(opties.vx || 0, opties.vy || 0);
    this.leeftijd = opties.leeftijd || 4000;
    this.t = 0;
    this.slaanbaar = opties.slaanbaar ?? true;
    scene.projectielen.push(this);
    if (opties.anim && scene.anims.exists(opties.anim)) {
      this.setFillStyle(0, 0);
      this.beeld = scene.add.sprite(x, y + (opties.beeldDy || 0)).setDepth(opties.diepte || 27).setScale(opties.schaal || 1).play(opties.anim);
    } else if (opties.plaatje && scene.textures.exists(opties.plaatje)) {
      this.setFillStyle(0, 0);
      this.beeld = scene.add.image(x, y + (opties.beeldDy || 0), opties.plaatje).setDepth(27).setScale(opties.schaal || 1);
    }
  }

  bijwerken(dt) {
    this.t += dt * 1000;
    if (this.opties.bijwerken) this.opties.bijwerken(this, dt);
    if (!this.active) return null; // net weggehaald (bijv. boemerang terug bij de gooier)
    const b = this.body;
    if (this.beeld) {
      this.beeld.setPosition(this.x, this.y + (this.opties.beeldDy || 0));
      const draai = this.opties.draai ?? true;
      if (draai === 'richting' && (b.velocity.x || b.velocity.y)) this.beeld.setRotation(Math.atan2(b.velocity.y, b.velocity.x) + Math.PI);
      else if (draai === true) this.beeld.setAngle(this.beeld.angle + dt * 360 * Math.sign(b.velocity.x || 1));
    }
    const inMuur = !this.opties.doorMuren && this.scene.lvl.laag.getTileAtWorldXY(this.x, this.y);
    if (this.t > this.leeftijd || inMuur || this.y > this.scene.lvl.hoogte + 40) this.weg();
    return b;
  }

  weg() {
    if (!this.active) return;
    this.scene.events.emit('samenProjectielWeg', this);   // samen spelen: niet opnieuw nadoen (src/samen/Poppen.js)
    this.scene.projectielen = this.scene.projectielen.filter((p) => p !== this);
    if (this.beeld) this.beeld.destroy();
    this.destroy();
  }
}
