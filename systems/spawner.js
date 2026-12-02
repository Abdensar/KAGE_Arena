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
    const zx = zone ? zone.x : 0;
    const zw = zone ? zone.w : this.world.w;
    const side = (base + attempt) % 4;
    const m = this.margin;
    if (side === 0) return createVector(zx + random(m, Math.max(m + 1, zw - m)), m);
    if (side === 1) return createVector(zx + zw - m, random(m, this.world.h - m));
    if (side === 2) return createVector(zx + random(m, Math.max(m + 1, zw - m)), this.world.h - m);
    return createVector(zx + m, random(m, this.world.h - m));
  }

  ringPoint(player) {
    const origin = player && player.pos ? player.pos : createVector(0, 0);
    const angle = random(TWO_PI);
    const radius = random(420, 620);
    return createVector(origin.x + cos(angle) * radius, origin.y + sin(angle) * radius);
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
    const worldH = this.world ? this.world.h : 1400;
    const pad = 40;
    const minX = zone.x + pad;
    const maxX = zone.x + zone.w - pad;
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
    let zone = null;
    if (this.world) {
      const cx = player && player.pos ? player.pos.x : this.world.w / 2;
      zone = this.world.zoneAt(cx);
      this.currentZoneIndex = this.world.zones.indexOf(zone);
    }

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
      const zone = this.world ? this.world.zones[this.currentZoneIndex] : null;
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