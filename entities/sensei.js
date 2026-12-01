class Sensei extends Vehicle {
  constructor(x, y, assets = null) {
    super(x, y, 3.5, 0.15);
    this.r = 16;
    this.state = "wander";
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
    this.wanderTarget = createVector(0, 0);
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

    if (player && !this.talkTimer > 0 && dist(this.pos.x, this.pos.y, player.pos.x, player.pos.y) < 80 && this.dialogueCooldown <= 0) {
      this.talkTimer = 60;
    }

    if (this.wanderTimer > 0) {
      this.wanderTimer--;
      if (this.wanderTimer <= 0) this.pickWanderTarget();
    }

    if (this.wanderTarget) {
      this.applyForce(this.seek(this.wanderTarget));
    }

    super.update();
    this.vel.limit(this.maxSpeed);
    this.worldBounds(this.worldW || width, this.worldH || height);
  }

  healPlayer(player) {
    player.hp = min(player.maxHp, player.hp + 30);
    hud.showMessage("Sensei healed +30 HP", 120);
  }

  show() {
    const img = this.assets ? this.assets.getImage("captain") : null;
    if (!img || !this.anim) {
      super.show();
      return;
    }

    const animation = "idle";
    let frame = 0;
    let frameCount = Math.max(1, this.anim.getFrameCount(animation, this.direction));

    const rect = this.anim.getFrameRect(animation, this.direction, frame);
    const size = 48;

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