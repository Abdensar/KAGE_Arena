class Player extends Vehicle {
  constructor(x, y) {
    super(x, y, 5, 0.3);
    this.r = 14;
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
  }

  show() {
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
