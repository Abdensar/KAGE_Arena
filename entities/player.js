class Player extends Vehicle {
  constructor(x, y, assets = null) {
    super(x, y, 5, 0.3);
    this.r = 14;
    this.footOffset = 20;
    this.assets = assets;
    const meta = assets ? assets.getMeta("player") : null;
    this.anim = meta ? new AnimationController(meta) : null;
    this.animClock = 0;
    this.direction = "down";
    this.facing = createVector(0, 1);
    this.slashTimer = 0;
    this.hurtTimer = 0;
    this.flashTimer = 0;
    this.iFrames = 0;
    this.prevK = false;
    this.hidden = false;
    this.worldW = null;
    this.worldH = null;
    this.solids = [];
  }

  handleInput() {
    let dir = createVector(0, 0);
    if (keyIsDown(87)) dir.y -= 1;
    if (keyIsDown(83)) dir.y += 1;
    if (keyIsDown(65)) dir.x -= 1;
    if (keyIsDown(68)) dir.x += 1;

    if (dir.magSq() > 0) {
      this.facing.set(dir.x, dir.y).normalize();
      this.updateDirection();
      dir.normalize().mult(this.maxSpeed);
      this.applyForce(this.seek(p5.Vector.add(this.pos, dir)));
    } else {
      let brake = this.vel.copy();
      brake.mult(-1);
      brake.limit(this.maxForce * 2);
      this.applyForce(brake);
    }
  }

  updateDirection() {
    if (abs(this.facing.x) > abs(this.facing.y)) {
      this.direction = this.facing.x > 0 ? "right" : "left";
    } else if (this.facing.magSq() > 0) {
      this.direction = this.facing.y > 0 ? "down" : "up";
    }
  }

  update() {
    super.update();
    this.vel.limit(this.maxSpeed);

    const k = keyIsDown(75);
    if (k && !this.prevK && this.hurtTimer <= 0) this.startSlash();
    this.prevK = k;

    if (this.slashTimer > 0) this.slashTimer--;
    if (this.hurtTimer > 0) this.hurtTimer--;
    if (this.flashTimer > 0) this.flashTimer--;
    if (this.iFrames > 0) this.iFrames--;

    if (this.hurtTimer > 0 || this.slashTimer > 0) {
      this.animClock = 0;
    } else if (this.vel.magSq() > 0.04) {
      if (abs(this.vel.x) > abs(this.vel.y)) {
        this.direction = this.vel.x > 0 ? "right" : "left";
      } else {
        this.direction = this.vel.y > 0 ? "down" : "up";
      }
      this.animClock++;
    } else {
      this.animClock = 0;
    }

    this.worldBounds(this.worldW || width, this.worldH || height);
    if (this.solids.length > 0) this.resolveObstacles(this.solids);
  }

  startSlash() {
    this.slashTimer = 16;
    this.animClock = 0;
  }

  takeHit(source, knockback = this.maxSpeed * 2) {
    if (this.iFrames > 0) return false;
    const sx = source && source.pos ? source.pos.x : source && source.x !== undefined ? source.x : this.pos.x;
    const sy = source && source.pos ? source.pos.y : source && source.y !== undefined ? source.y : this.pos.y;
    const away = p5.Vector.sub(this.pos, createVector(sx, sy));
    if (away.magSq() < 0.0001) away.set(0, 1);
    away.setMag(knockback);
    this.vel.add(away);
    this.hurtTimer = 20;
    this.slashTimer = 0;
    this.flashTimer = 14;
    this.iFrames = 60;
    this.animClock = 0;
    return true;
  }

  isSlashing() {
    return this.slashTimer > 0;
  }

  show() {
    const img = this.assets ? this.assets.getImage("player") : null;
    if (!img || !this.anim) {
      this.showPlaceholder();
      return;
    }

    let animation = "idle";
    let frame = 0;
    let frameCount = 1;

    if (this.hurtTimer > 0) {
      animation = "hurt";
      frameCount = this.anim.getFrameCount(animation, this.direction);
      if (frameCount > 0) {
        frame = Math.floor((20 - this.hurtTimer) / 5) % frameCount;
      } else {
        animation = "idle";
        frameCount = Math.max(1, this.anim.getFrameCount(animation, this.direction));
      }
    } else if (this.slashTimer > 0) {
      animation = "slash";
      frameCount = this.anim.getFrameCount(animation, this.direction);
      if (frameCount > 0) {
        frame = Math.floor((16 - this.slashTimer) / 3) % frameCount;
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
    const alpha = this.hidden ? 110 : 255;

    push();
    noStroke();
    fill(0, 0, 0, 70);
    ellipse(this.pos.x, this.pos.y + 22, 26, 9);
    if (this.flashTimer > 0) tint(255, 90, 90, alpha);
    else if (this.hidden) tint(255, alpha);
    else if (this.iFrames > 0) tint(255, 255, 255, 200);
    image(img, this.pos.x - size / 2, this.pos.y - size / 2, size, size, rect.x, rect.y, rect.w, rect.h);
    pop();
  }

  showPlaceholder() {
    push();
    translate(this.pos.x, this.pos.y);
    rotate(this.vel.heading());
    noStroke();
    fill(0, 0, 0, 90);
    triangle(-this.r + 3, -this.r * 0.75 + 3, this.r + 3, 3, -this.r + 3, this.r * 0.75 + 3);
    fill(215, 228, 245, this.hidden ? 110 : 255);
    stroke(255, 64, 88);
    strokeWeight(2);
    triangle(-this.r, -this.r * 0.75, this.r, 0, -this.r, this.r * 0.75);
    pop();
  }
}
