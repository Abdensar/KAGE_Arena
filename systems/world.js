class World {
  constructor(assets = null) {
    this.assets = assets || (typeof assetLoader !== "undefined" ? assetLoader : null);
    this.w = 2400;
    this.h = 1400;
    this.clock = 0;
    this.zones = [
      {
        name: "Village Courtyard",
        x: 0,
        w: 800,
        tint: [226, 190, 120, 26],
        waves: 3,
        guardsPerWave: 3,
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
        transitionMarker: { x: 780, y: 700, w: 40, h: 100 }
      },
      {
        name: "Bamboo Outskirts",
        x: 800,
        w: 800,
        tint: [70, 160, 110, 34],
        waves: 4,
        guardsPerWave: 3,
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
        transitionMarker: { x: 1580, y: 700, w: 40, h: 100 }
      },
      {
        name: "Crimson Shrine",
        x: 1600,
        w: 800,
        tint: [190, 70, 80, 40],
        waves: 1,
        guardsPerWave: 0,
        hostages: [],
        senseis: [],
        spawnPoints: [
          { x: 2000, y: 700 }
        ],
        bossSpawn: { x: 2000, y: 600 },
        transitionMarker: null
      }
    ];
    this.obstacles = [];
    this.bushes = [];
    this.fx = [];
    this.buildProps();
    this.buildFx();
    this.solids = this.obstacles.filter(obstacle => obstacle.solid);
  }

  addProp(prop, x, y, options = {}) {
    const obstacle = new Obstacle(x, y, Object.assign({ prop, assets: this.assets }, options));
    this.obstacles.push(obstacle);
    if (obstacle.isBush) this.bushes.push(obstacle);
    return obstacle;
  }

  buildProps() {
    this.addProp("house_red", 170, 260, { scale: 3, solid: true });
    this.addProp("house_blue", 640, 240, { scale: 3, solid: true });
    this.addProp("cabin", 380, 180, { scale: 3, solid: true });
    this.addProp("fence_logs", 210, 430, { scale: 2, solid: true });
    this.addProp("fence_logs", 260, 430, { scale: 2, solid: true });
    this.addProp("crate", 500, 400, { scale: 3, solid: true });
    this.addProp("pot", 545, 410, { scale: 3, solid: true });
    this.addProp("tree_small", 110, 640, { scale: 2.5, solid: true });
    this.addProp("tree", 710, 690, { scale: 2.5, solid: true });
    this.addProp("bush_grass", 320, 560, { scale: 3 });
    this.addProp("bush_moss", 660, 600, { scale: 3 });

    this.addProp("tree_cluster", 930, 270, { scale: 2.5, solid: true });
    this.addProp("tree", 1120, 190, { scale: 2.5, solid: true });
    this.addProp("tree_small", 1450, 300, { scale: 2.5, solid: true });
    this.addProp("tree", 1520, 640, { scale: 2.5, solid: true });
    this.addProp("watchtower", 1570, 200, { scale: 2.5, solid: true });
    this.addProp("pillar", 1040, 470, { scale: 2, solid: true });
    this.addProp("statue", 1300, 500, { scale: 2, solid: true });
    this.addProp("fence_logs", 900, 720, { scale: 2, solid: true });
    this.addProp("crate", 1240, 760, { scale: 3, solid: true });
    this.addProp("bush_grass", 980, 640, { scale: 3 });
    this.addProp("bush_grass", 1120, 660, { scale: 3 });
    this.addProp("bush_moss", 1430, 740, { scale: 3 });

    this.addProp("dojo_blue", 1800, 260, { scale: 3, solid: true });
    this.addProp("pillar", 1930, 450, { scale: 2, solid: true });
    this.addProp("pillar", 2160, 450, { scale: 2, solid: true });
    this.addProp("statue", 2040, 320, { scale: 2, solid: true });
    this.addProp("house_red", 2260, 640, { scale: 3, solid: true });
    this.addProp("cabin", 1660, 660, { scale: 3, solid: true });
    this.addProp("tree", 2320, 340, { scale: 2.5, solid: true });
    this.addProp("tree_small", 1620, 440, { scale: 2.5, solid: true });
    this.addProp("bush_moss", 1870, 740, { scale: 3 });
    this.addProp("bush_grass", 2220, 780, { scale: 3 });
  }

  addFx(kind, x, y, zoneIndex, options = {}) {
    this.fx.push({
      kind,
      x,
      y,
      zoneIndex,
      frameW: options.frameW || 8,
      frameOffset: options.frameOffset || 0,
      vx: options.vx || 0,
      vy: options.vy || 0,
      scale: options.scale || 2,
      phase: options.phase || 0
    });
  }

  buildFx() {
    for (let i = 0; i < 14; i++) {
      this.addFx(
        i % 2 === 0 ? "leaf_green" : "leaf_pink",
        random(820, 1580),
        random(40, 1360),
        1,
        {
          vx: random(-0.25, 0.1),
          vy: random(0.15, 0.5),
          frameOffset: floor(random(60)),
          scale: random(1.5, 2.4)
        }
      );
    }
    for (let i = 0; i < 12; i++) {
      this.addFx("snow", random(1620, 2380), random(20, 1360), 2, {
        vx: random(-0.15, 0.15),
        vy: random(0.3, 0.7),
        frameOffset: floor(random(60)),
        scale: random(1.2, 2)
      });
    }
    for (let i = 0; i < 5; i++) {
      this.addFx("fog", 90 + i * 150, 180 + (i % 3) * 330, 0, {
        vx: 0.08,
        scale: random(0.6, 1)
      });
    }
  }

  update() {
    this.clock++;
    for (const fx of this.fx) {
      fx.x += fx.vx;
      fx.y += fx.vy;
      if (fx.kind === "fog") fx.x += sin((this.clock + fx.phase) * 0.01) * 0.05;
      const zone = this.zones[fx.zoneIndex];
      if (fx.y > this.h + 20) fx.y = -20;
      if (fx.x < zone.x - 20) fx.x = zone.x + zone.w + 20;
      if (fx.x > zone.x + zone.w + 20) fx.x = zone.x - 20;
    }
  }

  getOffset(player, zoneIndex = null) {
    const viewW = typeof width !== "undefined" ? width : 800;
    const viewH = typeof height !== "undefined" ? height : 600;
    const maxX = Math.max(0, this.w - viewW);
    const maxY = Math.max(0, this.h - viewH);

    let px, py;
    if (player && player.pos) {
      px = player.pos.x;
      py = player.pos.y;
    } else {
      px = this.w / 2;
      py = this.h / 2;
    }

    // Zone clamping: restrict camera to current zone boundaries
    if (zoneIndex !== null && this.zones[zoneIndex]) {
      const zone = this.zones[zoneIndex];
      const zoneMinX = zone.x;
      const zoneMaxX = zone.x + zone.w;
      // Clamp player x to zone, with some margin for camera view
      px = constrain(px, zoneMinX + viewW / 4, zoneMaxX - viewW / 4);
    }

    px = constrain(px - viewW / 2, 0, maxX);
    py = constrain(py - viewH / 2, 0, maxY);

    return createVector(px, py);
  }

  zoneAt(target) {
    const x = typeof target === "number"
      ? target
      : target && target.pos
        ? target.pos.x
        : target && target.x !== undefined
          ? target.x
          : 0;
    for (const zone of this.zones) {
      if (x >= zone.x && x < zone.x + zone.w) return zone;
    }
    return x < 0 ? this.zones[0] : this.zones[this.zones.length - 1];
  }

  getZoneLayout(zoneIndex) {
    return this.zones[zoneIndex] || this.zones[0];
  }

  getTransitionMarker(zoneIndex) {
    const zone = this.zones[zoneIndex];
    return zone ? zone.transitionMarker : null;
  }

  isAtTransition(player, zoneIndex) {
    const marker = this.getTransitionMarker(zoneIndex);
    if (!marker || !player || !player.pos) return false;
    return (
      player.pos.x >= marker.x - marker.w / 2 &&
      player.pos.x <= marker.x + marker.w / 2 &&
      player.pos.y >= marker.y - marker.h / 2 &&
      player.pos.y <= marker.y + marker.h / 2
    );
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

  isVisible(x, y, w, h, offset, margin = 120) {
    const viewW = typeof width !== "undefined" ? width : 800;
    const viewH = typeof height !== "undefined" ? height : 600;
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

  showGround(offset) {
    const viewW = typeof width !== "undefined" ? width : 800;
    const viewH = typeof height !== "undefined" ? height : 600;
    const tile = 512;
    const startX = Math.max(0, Math.floor(offset.x / tile) * tile);
    const startY = Math.max(0, Math.floor(offset.y / tile) * tile);
    const endX = Math.min(this.w, offset.x + viewW + tile);
    const endY = Math.min(this.h, offset.y + viewH + tile);
    const img = this.assets ? this.assets.getTile("stone_tile") : null;

    push();
    translate(-offset.x, -offset.y);
    if (img) {
      imageMode(CORNER);
      for (let y = startY; y < endY; y += tile) {
        for (let x = startX; x < endX; x += tile) {
          image(img, x, y, tile, tile);
        }
      }
    } else {
      noStroke();
      fill(42, 44, 48);
      rect(0, 0, this.w, this.h);
    }
    noStroke();
    for (const zone of this.zones) {
      fill(zone.tint[0], zone.tint[1], zone.tint[2], zone.tint[3]);
      rect(zone.x, 0, zone.w, this.h);
    }
    noFill();
    stroke(255, 255, 255, 18);
    strokeWeight(2);
    for (let i = 1; i < this.zones.length; i++) {
      line(this.zones[i].x, 0, this.zones[i].x, this.h);
    }
    this.showTransitionMarkers(offset);
    pop();
  }

  showTransitionMarkers(offset) {
    push();
    for (let i = 0; i < this.zones.length - 1; i++) {
      const marker = this.zones[i].transitionMarker;
      if (!marker) continue;
      const mx = marker.x - offset.x;
      const my = marker.y - offset.y;
      const mw = marker.w;
      const mh = marker.h;
      if (mx + mw < 0 || mx > width || my + mh < 0 || my > height) continue;
      noFill();
      stroke(100, 220, 180, 120 + 60 * sin(this.clock * 0.05));
      strokeWeight(3);
      arc(mx, my + mh / 2, mw * 1.5, mh, PI, TWO_PI);
      stroke(100, 220, 180, 60 + 40 * sin(this.clock * 0.05));
      strokeWeight(6);
      arc(mx, my + mh / 2, mw * 2, mh * 1.3, PI, TWO_PI);
      fill(100, 220, 180, 30);
      noStroke();
      rect(mx - mw / 2, my, mw, mh / 2);
      fill(255, 255, 255, 200);
      noStroke();
      textAlign(CENTER, CENTER);
      textSize(12);
      text("NEXT ZONE", mx, my + mh / 4);
    }
    pop();
  }

  showProps(offset) {
    push();
    translate(-offset.x, -offset.y);
    for (const obstacle of this.getDrawables()) {
      if (!this.isVisible(obstacle.pos.x - obstacle.w / 2, obstacle.pos.y - obstacle.h, obstacle.w, obstacle.h, offset)) continue;
      obstacle.show();
    }
    pop();
  }

  showFx(offset) {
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

  show(offset) {
    this.showGround(offset);
    this.showProps(offset);
    this.showFx(offset);
  }
}
