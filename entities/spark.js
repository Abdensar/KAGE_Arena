class Spark extends Vehicle {
  constructor(x, y) {
    super(x, y, 6, 0.4);
    this.vel = p5.Vector.random2D().mult(random(2, 6));
    this.r = random(2, 5);
    this.life = 255;
    this.decay = random(9, 16);
  }

  update() {
    this.vel.mult(0.94);
    super.update();
    this.life -= this.decay;
  }

  show() {
    push();
    noStroke();
    fill(255, 236, 160, max(this.life, 0));
    circle(this.pos.x, this.pos.y, this.r * 2);
    pop();
  }
}
