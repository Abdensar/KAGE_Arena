class Player extends Vehicle {
  constructor(x, y, assets = null) {
    super(x, y, 5, 0.3);
    this.r = 14;
    this.assets = assets;
    const meta = assets ? assets.getMeta("player") : null;
    this.anim = meta ? new AnimationController(meta) : null;
    this.animClock = 0;
    this.direction = "down";
  }

  handleInput() {
    let dir = createVector(0, 0);
    if (keyIsDown(87)) dir.y -= 1;
    if (keyIsDown(83)) dir.y += 1;
    if (keyIsDown(65)) dir.x -= 1;
    if (keyIsDown(68)) dir.x += 1;

    if (dir.magSq() > 0) {
      dir.normalize().mult(this.maxSpeed);
      this.applyForce(this.seek(p5.Vector.add(this.pos, dir)));
    } else {
      let brake = this.vel.copy();
      brake.mult(-1);
      brake.limit(this.maxForce * 2);
      this.applyForce(brake);
    }
  }

  update() {
    super.update();
    this.vel.limit(this.maxSpeed);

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
    const img = this.assets ? this.assets.getImage("player") : null;
    if (!img || !this.anim) {
      this.showPlaceholder();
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
    ellipse(this.pos.x, this.pos.y + 22, 26, 9);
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
    fill(215, 228, 245);
    stroke(255, 64, 88);
    strokeWeight(2);
    triangle(-this.r, -this.r * 0.75, this.r, 0, -this.r, this.r * 0.75);
    pop();
  }
}
