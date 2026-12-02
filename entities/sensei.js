class Sensei extends Vehicle {
  constructor(x, y, assets = null) {
    super(x, y, 1.0, 0.08);
    this.r = 16;
    this.state = "wander";
    this.alive = true;
    this.assets = assets || (typeof assetLoader !== "undefined" ? assetLoader : null);
    this.talkTimer = 0;
    this.dialogueCooldown = 0;
    this.hp = 30;
    this.maxHp = 30;
    this.dead = false;
    this.meta = this.assets ? this.assets.getMeta("captain") : null;
    this.anim = this.meta ? new AnimationController(this.meta) : null;
    this.animClock = 0;
    this.wanderTimer = 0;
    this.wanderTarget = null;
    this.facing = createVector(0, 1);
    this.direction = "down";
  }

  pickWanderTarget() {
    const w = this.worldW || width;
    const h = this.worldH || height;
    const angle = random(TWO_PI);
    const radius = random(60, 170);
    this.wanderTarget = createVector(
      constrain(this.pos.x + cos(angle) * radius, this.r, w - this.r),
      constrain(this.pos.y + sin(angle) * radius, this.r, h - this.r)
    );
    this.wanderTimer = floor(random(90, 180));
  }

  update(player, senseis) {
    if (this.dead) return;

    if (this.talkTimer > 0) {
      this.talkTimer--;
      if (this.talkTimer <= 0 && player) {
        this.healPlayer(player);
        this.talkTimer = 0;
        this.dialogueCooldown = 180;
      }
    }

    if (this.dialogueCooldown > 0) this.dialogueCooldown--;

    if (this.wanderTimer > 0) {
      this.wanderTimer--;
    } else {
      this.pickWanderTarget();
    }

    if (this.wanderTarget) {
      this.applyForce(this.seek(this.wanderTarget));
      if (p5.Vector.dist(this.pos, this.wanderTarget) < 20) this.wanderTarget = null;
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

  healPlayer(player) {
    player.hp = min(player.maxHp, player.hp + 30);
    hud.showMessage(I18N.t("msg.senseiHealed"), 120);
  }

  show() {
    const img = this.assets ? this.assets.getImage("captain") : null;
    if (!img || !this.anim) {
      super.show();
      return;
    }

    const moving = this.vel.magSq() > 0.04;
    const animation = moving ? "walk" : "idle";
    let frameCount = Math.max(1, this.anim.getFrameCount(animation, this.direction));
    let frame = moving ? Math.floor(this.animClock / 6) % frameCount : 0;

    const rect = this.anim.getFrameRect(animation, this.direction, frame);
    const size = 64;

    push();
    noStroke();
    if (this.talkTimer > 0) {
      tint(255, 255, 0);
    }
    image(img, this.pos.x - size / 2, this.pos.y - size / 2, size, size, rect.x, rect.y, rect.w, rect.h);
    pop();
  }
}

Sensei.prototype.worldW = null;
Sensei.prototype.worldH = null;
Sensei.prototype.solids = [];