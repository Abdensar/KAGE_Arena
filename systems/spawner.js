class Spawner {
  constructor(world = null, margin = 60) {
    if (typeof world === "number") {
      margin = world;
      world = null;
    }
    this.world = world;
    this.margin = margin;
    this.sideCursor = 0;
    this.currentZoneIndex = 0;
    this.waveIndex = 0;
    this.guardsKilled = 0;
    this.zoneGuardsKilled = [0, 0, 0];
    this.zoneWaveConfig = [
      { waves: 3, guardsPerWave: 3, isBoss: false },
      { waves: 4, guardsPerWave: 3, isBoss: false },
      { waves: 1, guardsPerWave: 0, isBoss: true }
    ];
  }

  setWorld(world) {
    this.world = world;
    this.sideCursor = 0;
  }

  isClear(point, player, solids, bushes, placed) {
    if (player && player.pos && p5.Vector.dist(point, player.pos) < 220) return false;
    const pad = 22;
    const footY = point.y + 18;
    for (const solid of solids) {
      const rect = solid.getCollisionRect ? solid.getCollisionRect() : solid;
      if (
        Math.abs(point.x - rect.x) < rect.w / 2 + pad &&
        Math.abs(footY - rect.y) < rect.h / 2 + pad
      ) return false;
    }
    for (const bush of bushes) {
      const rect = bush.getCollisionRect ? bush.getCollisionRect() : bush;
      if (
        Math.abs(point.x - rect.x) < rect.w / 2 + pad &&
        Math.abs(footY - rect.y) < rect.h / 2 + pad
      ) return false;
    }
    for (const ninja of placed) {
      if (p5.Vector.dist(point, ninja.pos) < 90) return false;
    }
    return true;
  }

  edgePoint(zone, base, attempt) {
    const w = this.world ? this.world.w : (zone ? zone.w : 1600);
    const h = this.world ? this.world.h : (zone ? zone.h : 900);
    const side = (base + attempt) % 4;
    const m = this.margin;
    if (side === 0) return createVector(random(m, Math.max(m + 1, w - m)), m);
    if (side === 1) return createVector(w - m, random(m, h - m));
    if (side === 2) return createVector(random(m, Math.max(m + 1, w - m)), h - m);
    return createVector(m, random(m, h - m));
  }

  ringPoint(player) {
    const origin = player && player.pos ? player.pos : createVector(0, 0);
    const angle = random(TWO_PI);
    const radius = random(420, 620);
    let x = origin.x + cos(angle) * radius;
    let y = origin.y + sin(angle) * radius;
    if (this.world) {
      x = constrain(x, this.margin, this.world.w - this.margin);
      y = constrain(y, this.margin, this.world.h - this.margin);
    }
    return createVector(x, y);
  }

  findPoint(player, zone, solids, bushes, placed) {
    if (!this.world) return this.ringPoint(player);
    const base = this.sideCursor++;
    let best = null;
    let bestDist = -1;
    for (let attempt = 0; attempt < 48; attempt++) {
      const point = this.edgePoint(zone, base, attempt);
      if (this.isClear(point, player, solids, bushes, placed)) return point;
      const dist = player && player.pos ? p5.Vector.dist(point, player.pos) : 0;
      if (dist > bestDist) {
        bestDist = dist;
        best = point;
      }
    }
    return best || this.ringPoint(player);
  }

  findPointInZone(zone, player, solids, bushes, placed) {
    if (!zone) return this.ringPoint(player);
    const worldW = this.world ? this.world.w : 1600;
    const worldH = this.world ? this.world.h : 900;
    const pad = 40;
    const minX = pad;
    const maxX = worldW - pad;
    const minY = pad;
    const maxY = worldH - pad;

    let best = null;
    let bestDist = -1;
    for (let attempt = 0; attempt < 90; attempt++) {
      let px, py;
      if (zone.spawnPoints && zone.spawnPoints.length > 0 && attempt < 45) {
        const sp = zone.spawnPoints[attempt % zone.spawnPoints.length];
        px = sp.x + random(-110, 110);
        py = sp.y + random(-110, 110);
      } else {
        px = random(minX, maxX);
        py = random(minY, maxY);
      }
      px = constrain(px, minX, maxX);
      py = constrain(py, minY, maxY);

      const point = createVector(px, py);
      if (this.isClear(point, player, solids, bushes, placed)) return point;

      const dist = player && player.pos ? p5.Vector.dist(point, player.pos) : 0;
      if (dist > bestDist) {
        bestDist = dist;
        best = point;
      }
    }
    return best || createVector((minX + maxX) / 2, (minY + maxY) / 2);
  }

  spawnWave(count, player = null) {
    const ninjas = [];
    const solids = this.world ? this.world.getSolids() : [];
    const bushes = this.world ? this.world.bushes : [];
    const zone = this.world ? this.world.zones[this.currentZoneIndex] : null;

    for (let i = 0; i < count; i++) {
      const point = zone ? this.findPointInZone(zone, player, solids, bushes, ninjas) : this.findPoint(player, zone, solids, bushes, ninjas);
      const ninja = new Ninja(point.x, point.y);
      ninja.zoneIndex = this.currentZoneIndex;
      if (this.world) {
        ninja.worldW = this.world.w;
        ninja.worldH = this.world.h;
        ninja.solids = solids;
        ninja.spawnZone = zone ? zone.name : "Unknown";
      }
      ninjas.push(ninja);
    }
    return ninjas;
  }

  spawnNextWave(player) {
    const config = this.zoneWaveConfig[this.currentZoneIndex];
    if (!config) return [];
    if (this.waveIndex >= config.waves) return [];
    if (config.isBoss) {
      const zone = this.world ? this.world.zone : null;
      const bossPos = zone && zone.bossSpawn ? createVector(zone.bossSpawn.x, zone.bossSpawn.y) : createVector(this.world.w - 200, this.world.h / 2);
      const boss = new Shogun(bossPos.x, bossPos.y);
      if (this.world) {
        boss.worldW = this.world.w;
        boss.worldH = this.world.h;
        boss.solids = this.world.getSolids();
        boss.spawnZone = zone ? zone.name : "Unknown";
      }
      this.waveIndex++;
      return [boss];
    }
    const count = config.guardsPerWave;
    const wave = this.spawnWave(count, player);
    this.waveIndex++;
    return wave;
  }

  getCurrentZoneConfig() {
    return this.zoneWaveConfig[this.currentZoneIndex] || this.zoneWaveConfig[0];
  }

  isZoneCleared() {
    const config = this.getCurrentZoneConfig();
    return this.waveIndex >= config.waves && this.zoneGuardsKilled[this.currentZoneIndex] >= config.waves * config.guardsPerWave;
  }

  recordKill() {
    this.guardsKilled++;
    if (this.currentZoneIndex >= 0 && this.currentZoneIndex < this.zoneGuardsKilled.length) {
      this.zoneGuardsKilled[this.currentZoneIndex]++;
    }
  }

  advanceZone() {
    this.currentZoneIndex++;
    this.waveIndex = 0;
    this.sideCursor = 0;
  }

  getProgress() {
    const config = this.getCurrentZoneConfig();
    const totalWaves = config.waves;
    const completedWaves = Math.min(this.waveIndex, totalWaves);
    return { zone: this.currentZoneIndex, wave: completedWaves, totalWaves, guardsKilled: this.guardsKilled };
  }
}