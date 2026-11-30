class Blood extends Vehicle {
  constructor(x, y) {
    super(x, y, 5, 0.3);
    this.vel = p5.Vector.random2D().mult(random(1, 4));
    this.r = random(3, 7);
    this.life = 255;
    this.decay = random(5, 10);
  }

  update() {
    this.vel.mult(0.92);
    super.update();
    this.life -= this.decay;
  }

  show() {
    push();
    noStroke();
    fill(150, 12, 28, max(this.life, 0));
    circle(this.pos.x, this.pos.y, this.r * 2);
    fill(90, 6, 16, max(this.life * 0.6, 0));
    circle(this.pos.x + this.r * 0.25, this.pos.y + this.r * 0.25, this.r * 1.1);
    pop();
  }
}
