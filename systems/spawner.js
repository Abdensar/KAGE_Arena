class Spawner {
  constructor(world = null, margin = 60) {
    if (typeof world === "number") {
      margin = world;
      world = null;
    }
    this.world = world;
    this.margin = margin;
    this.sideCursor = 0;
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

  spawnWave(count, player = null) {
    const ninjas = [];
    const solids = this.world ? this.world.getSolids() : [];
    const bushes = this.world ? this.world.bushes : [];
    let zone = null;
    if (this.world) {
      const cx = player && player.pos ? player.pos.x : this.world.w / 2;
      zone = this.world.zoneAt(cx);
    }

    for (let i = 0; i < count; i++) {
      const point = this.findPoint(player, zone, solids, bushes, ninjas);
      const ninja = new Ninja(point.x, point.y);
      if (this.world) {
        ninja.worldW = this.world.w;
        ninja.worldH = this.world.h;
        ninja.solids = solids;
        ninja.spawnZone = zone.name;
      }
      ninjas.push(ninja);
    }
    return ninjas;
  }
}
