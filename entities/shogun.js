class Shogun extends Ninja {
  constructor(x, y, assets = null) {
    super(x, y, assets);
    this.r = 32;
    this.maxHp = 50;
    this.hp = 50;
    this.power = 20;
    this.isBoss = true;
    this.state = "patrol";
    this.attackCooldown = 0;
    this.slashTimer = 0;
    this.hurtTimer = 0;
    this.deathTimer = 0;
    this.dead = false;
    this.stealth = false;
    this.meta = this.assets ? this.assets.getMeta("shogun") : null;
    this.anim = this.meta ? new AnimationController(this.meta) : null;
    this.animClock = 0;
    this.worldW = null;
    this.worldH = null;
    this.solids = [];
  }

  update(player, ninjas, avoidables) {
    if (!player) return;
    this.updateTimers();
    if (this.dead) {
      this.deathTimer++;
      return;
    }

    if (this.hurtTimer > 0) {
      Vehicle.prototype.update.call(this);
      this.vel.limit(this.maxSpeed * 0.5);
      this.worldBounds(this.worldW || width, this.worldH || height);
      if (this.solids.length > 0) this.resolveObstacles(this.solids);
      return;
    }

    if (player && this.canSee(player) && !this.stealth) {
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
      if (d < this.attackRange && this.attackCooldown <= 0 && toPlayer.magSq() > 0.0001) {
        this.facing.set(toPlayer.x, toPlayer.y).normalize();
        this.startSlash();
      }
    } else {
      this.patrol();
    }

    if (ninjas) this.applyForce(this.separate(ninjas.filter(n => n !== this)));
    if (avoidables && avoidables.length > 0) this.applyForce(this.avoid(avoidables));

    Vehicle.prototype.update.call(this);
    this.vel.limit(this.slashTimer > 10 ? this.maxSpeed * 1.4 : this.maxSpeed);
    this.updateFacing();
    this.worldBounds(this.worldW || width, this.worldH || height);
    if (this.solids.length > 0) this.resolveObstacles(this.solids);
  }

  takeHit(source, damage = 1) {
    if (!this.alive || this.hurtTimer > 0) return false;
    this.hp -= damage;
    this.flashTimer = 12;
    if (this.hp <= 0) {
      this.hp = 0;
      this.alive = false;
      this.dead = true;
      this.state = "dead";
      this.slashTimer = 0;
      this.hurtTimer = 0;
      this.vel.mult(0.1);
      return true;
    }
    const sx = source && source.pos ? source.pos.x : source && source.x !== undefined ? source.x : this.pos.x;
    const sy = source && source.pos ? source.pos.y : source && source.y !== undefined ? source.y : this.pos.y;
    const away = p5.Vector.sub(this.pos, createVector(sx, sy));
    if (away.magSq() < 0.0001) away.set(0, 1);
    away.setMag(this.maxSpeed * 3);
    this.vel.add(away);
    this.hurtTimer = 24;
    this.slashTimer = 0;
    this.state = "alert";
    this.lostSightTimer = 120;
    return true;
  }

  startSlash() {
    this.slashTimer = 20;
    this.attackCooldown = 100;
    this.animClock = 0;
    this.vel.set(this.facing.x * 1.2, this.facing.y * 1.2);
  }

  show() {
    const img = this.assets ? this.assets.getImage("shogun") : null;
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
        frame = Math.floor((20 - this.slashTimer) / 4) % frameCount;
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
    const size = 96;

    push();
    noStroke();
    if (this.alive) {
      fill(0, 0, 0, 70);
      ellipse(this.pos.x, this.pos.y + 40, 32, 8);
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

Shogun.prototype.worldW = null;
Shogun.prototype.worldH = null;
Shogun.prototype.solids = [];