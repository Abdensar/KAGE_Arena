class World {
  constructor(assets = null) {
    this.assets = assets || (typeof assetLoader !== "undefined" ? assetLoader : null);
    this.arenaW = 1600;
    this.arenaH = 900;
    this.w = this.arenaW;
    this.h = this.arenaH;
    this.clock = 0;
    this.currentZoneIndex = 0;

    this.zones = [
      {
        name: "Village Courtyard",
        srcX: 0,
        tint: [226, 190, 120, 26],
        waves: 3,
        guardsPerWave: 3,
        spawn: { x: 300, y: 700 },
        hostages: [
          { x: 400, y: 500 },
          { x: 800, y: 500 },
          { x: 600, y: 300 }
        ],
        senseis: [
          { x: 250, y: 820 },
          { x: 650, y: 850 }
        ],
        spawnPoints: [
          { x: -80, y: 700 },
          { x: 880, y: 700 },
          { x: 400, y: -80 }
        ],
        bossSpawn: null
      },
      {
        name: "Bamboo Outskirts",
        srcX: 800,
        tint: [70, 160, 110, 34],
        waves: 4,
        guardsPerWave: 3,
        spawn: { x: 300, y: 700 },
        hostages: [
          { x: 1000, y: 500 },
          { x: 1200, y: 400 },
          { x: 1400, y: 600 },
          { x: 1100, y: 300 }
        ],
        senseis: [
          { x: 1350, y: 800 }
        ],
        spawnPoints: [
          { x: 720, y: 700 },
          { x: 1680, y: 700 },
          { x: 1200, y: -80 }
        ],
        bossSpawn: null
      },
      {
        name: "Crimson Shrine",
        srcX: 1600,
        tint: [190, 70, 80, 40],
        waves: 1,
        guardsPerWave: 0,
        spawn: { x: 300, y: 700 },
        hostages: [],
        senseis: [],
        spawnPoints: [
          { x: 2000, y: 700 }
        ],
        bossSpawn: { x: 2000, y: 600 }
      }
    ];

    this.zoneProps = [
      [
        { prop: "house_red", x: 170, y: 260, options: { scale: 3, solid: true } },
        { prop: "house_blue", x: 640, y: 240, options: { scale: 3, solid: true } },
        { prop: "cabin", x: 380, y: 180, options: { scale: 3, solid: true } },
        { prop: "fence_logs", x: 210, y: 430, options: { scale: 2, solid: true } },
        { prop: "fence_logs", x: 260, y: 430, options: { scale: 2, solid: true } },
        { prop: "crate", x: 500, y: 400, options: { scale: 3, solid: true } },
        { prop: "pot", x: 545, y: 410, options: { scale: 3, solid: true } },
        { prop: "tree_small", x: 110, y: 640, options: { scale: 2.5, solid: true } },
        { prop: "tree", x: 710, y: 690, options: { scale: 2.5, solid: true } },
        { prop: "bush_grass", x: 320, y: 560, options: { scale: 3 } },
        { prop: "bush_moss", x: 660, y: 600, options: { scale: 3 } }
      ],
      [
        { prop: "tree_cluster", x: 930, y: 270, options: { scale: 2.5, solid: true } },
        { prop: "tree", x: 1120, y: 190, options: { scale: 2.5, solid: true } },
        { prop: "tree_small", x: 1450, y: 300, options: { scale: 2.5, solid: true } },
        { prop: "tree", x: 1520, y: 640, options: { scale: 2.5, solid: true } },
        { prop: "watchtower", x: 1570, y: 200, options: { scale: 2.5, solid: true } },
        { prop: "pillar", x: 1040, y: 470, options: { scale: 2, solid: true } },
        { prop: "statue", x: 1300, y: 500, options: { scale: 2, solid: true } },
        { prop: "fence_logs", x: 900, y: 720, options: { scale: 2, solid: true } },
        { prop: "crate", x: 1240, y: 760, options: { scale: 3, solid: true } },
        { prop: "bush_grass", x: 980, y: 640, options: { scale: 3 } },
        { prop: "bush_grass", x: 1120, y: 660, options: { scale: 3 } },
        { prop: "bush_moss", x: 1430, y: 740, options: { scale: 3 } }
      ],
      [
        { prop: "dojo_blue", x: 1800, y: 260, options: { scale: 3, solid: true } },
        { prop: "pillar", x: 1930, y: 450, options: { scale: 2, solid: true } },
        { prop: "pillar", x: 2160, y: 450, options: { scale: 2, solid: true } },
        { prop: "statue", x: 2040, y: 320, options: { scale: 2, solid: true } },
        { prop: "house_red", x: 2260, y: 640, options: { scale: 3, solid: true } },
        { prop: "cabin", x: 1660, y: 660, options: { scale: 3, solid: true } },
        { prop: "tree", x: 2320, y: 340, options: { scale: 2.5, solid: true } },
        { prop: "tree_small", x: 1620, y: 440, options: { scale: 2.5, solid: true } },
        { prop: "bush_moss", x: 1870, y: 740, options: { scale: 3 } },
        { prop: "bush_grass", x: 2220, y: 780, options: { scale: 3 } }
      ]
    ];

    for (const zone of this.zones) {
      zone.hostages = zone.hostages.map(point => this.mapPoint(point, zone));
      zone.senseis = zone.senseis.map(point => this.mapPoint(point, zone));
      zone.spawnPoints = zone.spawnPoints.map(point => this.mapPoint(point, zone));
      if (zone.bossSpawn) zone.bossSpawn = this.mapPoint(zone.bossSpawn, zone);
      zone.x = 0;
      zone.y = 0;
      zone.w = this.arenaW;
      zone.h = this.arenaH;
    }

    this.obstacles = [];
    this.bushes = [];
    this.fx = [];
    this.solids = [];
    this.loadZone(0);
  }

  mapPoint(point, zone) {
    return {
      x: 80 + (point.x - zone.srcX) * 1.8,
      y: point.y
    };
  }

  get zone() {
    return this.zones[this.currentZoneIndex];
  }

  loadZone(index) {
    this.currentZoneIndex = index;
    this.obstacles = [];
    this.bushes = [];
    this.fx = [];

    const zone = this.zones[index];
    const props = this.zoneProps[index] || [];
    for (const item of props) {
      const point = this.mapPoint({ x: item.x, y: item.y }, zone);
      this.addProp(item.prop, point.x, point.y, item.options);
    }

    this.buildZoneFx(index);
    this.solids = this.obstacles.filter(obstacle => obstacle.solid);
  }

  addProp(prop, x, y, options = {}) {
    const obstacle = new Obstacle(x, y, Object.assign({ prop, assets: this.assets }, options));
    this.obstacles.push(obstacle);
    if (obstacle.isBush) this.bushes.push(obstacle);
    return obstacle;
  }

  addFx(kind, x, y, options = {}) {
    this.fx.push({
      kind,
      x,
      y,
      frameW: options.frameW || 8,
      frameOffset: options.frameOffset || 0,
      vx: options.vx || 0,
      vy: options.vy || 0,
      scale: options.scale || 2,
      phase: options.phase || 0
    });
  }

  buildZoneFx(index) {
    if (index === 1) {
      for (let i = 0; i < 14; i++) {
        this.addFx(
          i % 2 === 0 ? "leaf_green" : "leaf_pink",
          random(100, this.w - 100),
          random(40, this.h - 40),
          {
            vx: random(-0.25, 0.1),
            vy: random(0.15, 0.5),
            frameOffset: floor(random(60)),
            scale: random(1.5, 2.4)
          }
        );
      }
    } else if (index === 2) {
      for (let i = 0; i < 12; i++) {
        this.addFx("snow", random(100, this.w - 100), random(20, this.h - 20), {
          vx: random(-0.15, 0.15),
          vy: random(0.3, 0.7),
          frameOffset: floor(random(60)),
          scale: random(1.2, 2)
        });
      }
    } else {
      for (let i = 0; i < 5; i++) {
        this.addFx("fog", 120 + i * 300, 180 + (i % 3) * 220, {
          vx: 0.08,
          scale: random(0.6, 1)
        });
      }
    }
  }

  update() {
    this.clock++;
    for (const fx of this.fx) {
      fx.x += fx.vx;
      fx.y += fx.vy;
      if (fx.kind === "fog") fx.x += sin((this.clock + fx.phase) * 0.01) * 0.05;
      if (fx.y > this.h + 20) fx.y = -20;
      if (fx.x < -20) fx.x = this.w + 20;
      if (fx.x > this.w + 20) fx.x = -20;
    }
  }

  getFit() {
    const viewW = typeof width !== "undefined" ? width : this.w;
    const viewH = typeof height !== "undefined" ? height : this.h;
    const scale = Math.min(viewW / this.w, viewH / this.h);
    return {
      scale,
      x: (viewW - this.w * scale) / 2,
      y: (viewH - this.h * scale) / 2
    };
  }

  getOffset() {
    return createVector(0, 0);
  }

  zoneAt() {
    return this.zones[this.currentZoneIndex];
  }

  getZoneLayout(zoneIndex) {
    return this.zones[zoneIndex] || this.zones[0];
  }

  isHiding(player) {
    if (!player || !player.pos) return false;
    const px = player.pos.x;
    const py = player.pos.y;
    const pr = player.r || 12;
    for (const bush of this.bushes) {
      const halfW = (bush.w || bush.r * 2) / 2;
      const height = bush.h || bush.r * 2;
      if (
        Math.abs(px - bush.pos.x) <= halfW + pr &&
        py >= bush.pos.y - height &&
        py <= bush.pos.y + 24
      ) return true;
    }
    return false;
  }

  isVisible(x, y, w, h, offset = { x: 0, y: 0 }, margin = 120) {
    const viewW = typeof width !== "undefined" ? width : this.w;
    const viewH = typeof height !== "undefined" ? height : this.h;
    return (
      x + w > offset.x - margin &&
      x < offset.x + viewW + margin &&
      y + h > offset.y - margin &&
      y < offset.y + viewH + margin
    );
  }

  getSolids() {
    return this.solids;
  }

  getAvoidables() {
    return this.obstacles;
  }

  getDrawables() {
    return this.obstacles.slice().sort((a, b) => a.getDepth() - b.getDepth());
  }

  showGround(offset = { x: 0, y: 0 }) {
    const tile = 64;
    const img = this.assets ? this.assets.getTile("stone_tile") : null;

    push();
    translate(-offset.x, -offset.y);
    if (img) {
      imageMode(CORNER);
      for (let y = 0; y < this.h; y += tile) {
        for (let x = 0; x < this.w; x += tile) {
          image(img, x, y, tile, tile);
        }
      }
    } else {
      noStroke();
      fill(42, 44, 48);
      rect(0, 0, this.w, this.h);
    }

    const zone = this.zone;
    if (zone) {
      noStroke();
      fill(zone.tint[0], zone.tint[1], zone.tint[2], zone.tint[3]);
      rect(0, 0, this.w, this.h);
    }
    pop();
  }

  showProps(offset = { x: 0, y: 0 }) {
    push();
    translate(-offset.x, -offset.y);
    for (const obstacle of this.getDrawables()) {
      if (!this.isVisible(obstacle.pos.x - obstacle.w / 2, obstacle.pos.y - obstacle.h, obstacle.w, obstacle.h, offset)) continue;
      obstacle.show();
    }
    pop();
  }

  showFx(offset = { x: 0, y: 0 }) {
    push();
    translate(-offset.x, -offset.y);
    imageMode(CORNER);
    for (const fx of this.fx) {
      if (fx.kind === "fog") {
        const fog = this.assets ? this.assets.getFx("fog") : null;
        if (!fog) continue;
        const w = fog.width * fx.scale;
        const h = fog.height * fx.scale;
        if (!this.isVisible(fx.x - w / 2, fx.y - h / 2, w, h, offset)) continue;
        push();
        imageMode(CENTER);
        tint(255, 255, 255, 40);
        image(fog, fx.x, fx.y, w, h);
        pop();
        continue;
      }
      const frame = Math.floor((this.clock + fx.frameOffset) / 6);
      const strip = this.assets ? this.assets.getStrip(fx.kind, frame, fx.frameW) : null;
      if (!strip) continue;
      const w = strip.w * fx.scale;
      const h = strip.h * fx.scale;
      if (!this.isVisible(fx.x, fx.y, w, h, offset)) continue;
      image(strip.img, fx.x, fx.y, w, h, strip.x, strip.y, strip.w, strip.h);
    }
    pop();
  }

  show(offset = { x: 0, y: 0 }) {
    this.showGround(offset);
    this.showProps(offset);
    this.showFx(offset);
  }
}
