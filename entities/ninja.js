class Ninja extends Vehicle {
  constructor(x, y, assets = null) {
    super(x, y, 4.2, 0.25);
    this.r = 12;
    this.footOffset = 18;
    this.state = "patrol";
    this.attackRange = 40;
    this.visionRange = 240;
    this.lostSightTimer = 0;
    this.attackCooldown = 0;
    this.slashTimer = 0;
    this.hurtTimer = 0;
    this.flashTimer = 0;
    this.deathTimer = 0;
    this.alive = true;
    this.hp = 3;
    this.maxHp = 3;
    this.patrolTarget = null;
    this.patrolTimer = 0;
    this.facing = createVector(0, 1);
    this.direction = "down";
    this.worldW = null;
    this.worldH = null;
    this.solids = [];
    this.assets = assets || (typeof assetLoader !== "undefined" ? assetLoader : null);
    const meta = this.assets ? this.assets.getMeta("ninja") : null;
    this.anim = meta ? new AnimationController(meta) : null;
    this.animClock = 0;
    this.zoneIndex = 0; // Track which zone this ninja belongs to
  }

  canSee(player) {
    if (!player || !player.pos || player.hidden) return false;
    const toPlayer = p5.Vector.sub(player.pos, this.pos);
    const d = toPlayer.mag();
    if (d > this.visionRange) return false;
    if (d < this.attackRange * 0.8) return true;
    if (toPlayer.magSq() < 0.0001 || this.facing.magSq() < 0.0001) return true;
    toPlayer.normalize();
    return toPlayer.dot(this.facing) > 0.35;
  }

  pickPatrolTarget() {
    const w = this.worldW || width;
    const h = this.worldH || height;
    const angle = random(TWO_PI);
    const radius = random(60, 170);
    this.patrolTarget = createVector(
      constrain(this.pos.x + cos(angle) * radius, this.r, w - this.r),
      constrain(this.pos.y + sin(angle) * radius, this.r, h - this.r)
    );
    this.patrolTimer = floor(random(90, 180));
  }

  patrol() {
    if (!this.patrolTarget || this.patrolTimer <= 0) this.pickPatrolTarget();
    this.patrolTimer--;
    if (p5.Vector.dist(this.pos, this.patrolTarget) > 24) {
      this.applyForce(this.seek(this.patrolTarget));
    } else {
      const brake = this.vel.copy().mult(-1);
      brake.limit(this.maxForce * 2);
      this.applyForce(brake);
    }
  }

  update(player, ninjas, obstacles = []) {
    if (!player) return;
    this.updateTimers();

    if (!this.alive) {
      this.deathTimer++;
      super.update();
      this.vel.mult(0.85);
      this.worldBounds(this.worldW || width, this.worldH || height);
      if (this.solids.length > 0) this.resolveObstacles(this.solids);
      this.clampToZone();
      return;
    }

    if (this.hurtTimer > 0) {
      super.update();
      this.vel.mult(0.75);
      this.vel.limit(this.maxSpeed * 2);
      this.updateFacing();
      this.worldBounds(this.worldW || width, this.worldH || height);
      if (this.solids.length > 0) this.resolveObstacles(this.solids);
      this.clampToZone();
      return;
    }

    if (player && this.canSee(player)) {
      this.state = "alert";
      this.lostSightTimer = 120;
    } else if (this.state === "alert") {
      if (this.lostSightTimer > 0) this.lostSightTimer--;
      else this.state = "patrol";
    }

    if (this.state === "alert" && player) {
      if (this.slashTimer <= 0) this.applyForce(this.pursue(player));
      const toPlayer = p5.Vector.sub(player.pos, this.pos);
      const d = toPlayer.mag();
      const facingPlayer = this.facing.magSq() < 0.0001 || toPlayer.magSq() < 0.0001 || toPlayer.copy().normalize().dot(this.facing) > 0.2;
      if (d < this.attackRange && this.attackCooldown <= 0 && facingPlayer) this.startSlash();
    } else {
      this.patrol();
    }

    if (ninjas) this.applyForce(this.separate(ninjas.filter(n => n !== this)));
    if (obstacles && obstacles.length > 0) this.applyForce(this.avoid(obstacles));

    super.update();
    this.vel.limit(this.slashTimer > 10 ? this.maxSpeed * 1.4 : this.maxSpeed);
    this.updateFacing();
    this.worldBounds(this.worldW || width, this.worldH || height);
    if (this.solids.length > 0) this.resolveObstacles(this.solids);
    this.clampToZone();
  }

  clampToZone() {
    const zone = world.zones[this.zoneIndex];
    if (!zone) return;
    const minX = zone.x;
    const maxX = zone.x + zone.w;
    if (this.pos.x < minX) this.pos.x = minX;
    if (this.pos.x > maxX) this.pos.x = maxX;
    this.vel.x = 0;
  }

  updateTimers() {
    if (this.attackCooldown > 0) this.attackCooldown--;
    if (this.slashTimer > 0) this.slashTimer--;
    if (this.hurtTimer > 0) this.hurtTimer--;
    if (this.flashTimer > 0) this.flashTimer--;
  }

  updateFacing() {
    if (this.vel.magSq() > 0.04) {
      this.facing.set(this.vel.x, this.vel.y).normalize();
      this.animClock++;
    } else {
      this.animClock = 0;
    }
    if (abs(this.facing.x) > abs(this.facing.y)) {
      this.direction = this.facing.x > 0 ? "right" : "left";
    } else if (this.facing.magSq() > 0) {
      this.direction = this.facing.y > 0 ? "down" : "up";
    }
  }

  startSlash() {
    this.slashTimer = 14;
    this.attackCooldown = 80;
    this.animClock = 0;
    this.vel.add(p5.Vector.mult(this.facing, 1.5));
  }

  isSlashing() {
    return this.slashTimer > 0;
  }

  takeHit(source, damage = 1) {
    if (!this.alive || this.hurtTimer > 0) return false;
    this.hp -= damage;
    this.flashTimer = 12;
    if (this.hp <= 0) {
      this.hp = 0;
      this.alive = false;
      this.state = "dead";
      this.deathTimer = 0;
      this.slashTimer = 0;
      this.hurtTimer = 0;
      this.vel.mult(0.3);
      return true;
    }
    const sx = source && source.pos ? source.pos.x : source && source.x !== undefined ? source.x : this.pos.x;
    const sy = source && source.pos ? source.pos.y : source && source.y !== undefined ? source.y : this.pos.y;
    const away = p5.Vector.sub(this.pos, createVector(sx, sy));
    if (away.magSq() < 0.0001) away.set(0, 1);
    away.setMag(this.maxSpeed * 2);
    this.vel.add(away);
    this.hurtTimer = 16;
    this.slashTimer = 0;
    this.state = "alert";
    this.lostSightTimer = 120;
    return true;
  }

  show() {
    const img = this.assets ? this.assets.getImage("ninja") : null;
    if (!img || !this.anim) {
      super.show();
      return;
    }

    let animation = "idle";
    let frame = 0;
    let frameCount = 1;

    if (!this.alive) {
      animation = "death";
      frameCount = this.anim.getFrameCount(animation, this.direction);
      if (frameCount > 0) {
        frame = Math.min(frameCount - 1, Math.floor(this.deathTimer / 8));
      } else {
        animation = "idle";
        frameCount = Math.max(1, this.anim.getFrameCount(animation, this.direction));
      }
    } else if (this.hurtTimer > 0) {
      animation = "hurt";
      frameCount = this.anim.getFrameCount(animation, this.direction);
      if (frameCount > 0) {
        frame = Math.floor((16 - this.hurtTimer) / 4) % frameCount;
      } else {
        animation = "idle";
        frameCount = Math.max(1, this.anim.getFrameCount(animation, this.direction));
      }
    } else if (this.slashTimer > 0) {
      animation = "slash";
      frameCount = this.anim.getFrameCount(animation, this.direction);
      if (frameCount > 0) {
        frame = Math.floor((14 - this.slashTimer) / 3) % frameCount;
      } else {
        animation = "walk";
        frameCount = Math.max(1, this.anim.getFrameCount(animation, this.direction));
        frame = Math.floor(this.animClock / 6) % frameCount;
      }
    } else {
      const moving = this.vel.magSq() > 0.04;
      animation = moving ? "walk" : "idle";
      frameCount = Math.max(1, this.anim.getFrameCount(animation, this.direction));
      frame = moving ? Math.floor(this.animClock / 6) % frameCount : 0;
    }

    const rect = this.anim.getFrameRect(animation, this.direction, frame);
    const size = 64;

    push();
    noStroke();
    if (this.alive) {
      fill(0, 0, 0, 70);
      ellipse(this.pos.x, this.pos.y + 20, 24, 8);
    }
    if (this.flashTimer > 0) {
      tint(255, 90, 90);
    } else if (!this.alive) {
      tint(255, 255, 255, map(this.deathTimer, 0, 90, 255, 140, true));
    }
    image(img, this.pos.x - size / 2, this.pos.y - size / 2, size, size, rect.x, rect.y, rect.w, rect.h);
    pop();
  }
}
