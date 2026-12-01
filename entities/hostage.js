class Hostage extends Vehicle {
  constructor(x, y, assets = null) {
    super(x, y, 0.5, 0.2); // higher speed for faster exit
    this.r = 16;
    this.state = "idle";
    this.assets = assets || (typeof assetLoader !== "undefined" ? assetLoader : null);
    this.alive = true;
    this.rescued = false;
    this.rescueTarget = null;
    this.exitTarget = null;
    this.eTimer = 0;
    this.meta = this.assets ? this.assets.getMeta("villager") : null;
    this.anim = this.meta ? new AnimationController(this.meta) : null;
    this.animClock = 0;
    this.facing = createVector(0, 1);
    this.direction = "down";
  }

  update(player, hostages) {
    if (!this.alive) return;

    if (this.rescued) {
      this.maxSpeed = 3;
      if (!this.exitTarget) this.exitTarget = createVector(-200, this.pos.y);
      const solids = this.solids || [];
      if (solids.length > 0) this.applyForce(this.avoid(solids));
      this.applyForce(this.seek(this.exitTarget));
      this.vel.limit(this.maxSpeed);
      super.update();
      if (solids.length > 0) this.resolveObstacles(solids);
      this.updateFacing();
      return;
    }

    if (player && !this.eTimer > 0 && dist(this.pos.x, this.pos.y, player.pos.x, player.pos.y) < 80) {
      this.eTimer = 120;
    }

    if (this.eTimer > 0) {
      this.eTimer--;
      if (this.eTimer <= 0 && key === 'e' || key === 'E') {
        this.rescued = true;
        this.rescueTarget = createPlayerSafetyPos();
      }
    }

    super.update();
    this.vel.limit(this.maxSpeed);
    this.updateFacing();
    this.worldBounds(this.worldW || width, this.worldH || height);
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

  show() {
    const img = this.assets ? this.assets.getImage("villager") : null;
    if (!img || !this.anim) {
      super.show();
      return;
    }

    let animation = "walk";
    let frame = 0;
    let frameCount = Math.max(1, this.anim.getFrameCount(animation, this.direction));

    const moving = this.vel.magSq() > 0.04;
    if (!moving) {
      animation = "idle";
      frameCount = Math.max(1, this.anim.getFrameCount(animation, this.direction));
    }

    const rect = this.anim.getFrameRect(animation, this.direction, frame);
    const size = 64;

    push();
    noStroke();
    if (this.flashTimer > 0) {
      tint(255, 90, 90);
    }
    image(img, this.pos.x - size / 2, this.pos.y - size / 2, size, size, rect.x, rect.y, rect.w, rect.h);
    pop();
  }
}

function createPlayerSafetyPos() {
  const zones = [
    { x: 200, y: 700, w: 200, h: 200 },
    { x: 600, y: 700, w: 200, h: 200 },
    { x: 1000, y: 700, w: 200, h: 200 }
  ];
  const zone = random(zones);
  return createVector(
    random(zone.x + 20, zone.x + zone.w - 20),
    random(zone.y + 20, zone.y + zone.h - 20)
  );
}

Hostage.prototype.worldW = null;
Hostage.prototype.worldH = null;
Hostage.prototype.solids = [];