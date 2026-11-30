class Ninja extends Vehicle {
  constructor(x, y, assets = null) {
    super(x, y, 4.2, 0.25);
    this.r = 12;
    this.state = "pursue";
    this.attackRange = 80;
    this.assets = assets || (typeof assetLoader !== "undefined" ? assetLoader : null);
    const meta = this.assets ? this.assets.getMeta("ninja") : null;
    this.anim = meta ? new AnimationController(meta) : null;
    this.animClock = 0;
    this.direction = "down";
  }

  update(player, ninjas, obstacles = []) {
    if (player) {
      const d = p5.Vector.dist(this.pos, player.pos);
      if (this.state === "pursue" && d < this.attackRange * 0.6) {
        this.state = "reposition";
      } else if (this.state === "reposition" && d > this.attackRange) {
        this.state = "pursue";
      }

      if (this.state === "pursue") {
        this.applyForce(this.pursue(player));
      } else {
        this.applyForce(this.evade(player));
      }
    }

    if (ninjas) {
      this.applyForce(this.separate(ninjas.filter(n => n !== this)));
    }
    if (obstacles) {
      this.applyForce(this.avoid(obstacles));
    }

    super.update();
    this.vel.limit(this.maxSpeed);
    this.edges();

    if (this.vel.magSq() > 0.04) {
      if (abs(this.vel.x) > abs(this.vel.y)) {
        this.direction = this.vel.x > 0 ? "right" : "left";
      } else {
        this.direction = this.vel.y > 0 ? "down" : "up";
      }
      this.animClock++;
    } else {
      this.animClock = 0;
    }
  }

  show() {
    const img = this.assets ? this.assets.getImage("ninja") : null;
    if (!img || !this.anim) {
      super.show();
      return;
    }

    const moving = this.vel.magSq() > 0.04;
    const animation = moving ? "walk" : "idle";
    const frameCount = this.anim.getFrameCount(animation, this.direction);
    const frame = moving ? Math.floor(this.animClock / 6) % frameCount : 0;
    const rect = this.anim.getFrameRect(animation, this.direction, frame);
    const size = 64;

    push();
    noStroke();
    fill(0, 0, 0, 70);
    ellipse(this.pos.x, this.pos.y + 20, 24, 8);
    image(img, this.pos.x - size / 2, this.pos.y - size / 2, size, size, rect.x, rect.y, rect.w, rect.h);
    pop();
  }
}
