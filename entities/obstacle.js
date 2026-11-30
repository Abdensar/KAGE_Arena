class Obstacle extends Vehicle {
  constructor(x, y, r = 30) {
    super(x, y, 0, 0);
    this.r = r;
  }

  show() {
    push();
    translate(this.pos.x, this.pos.y);
    noStroke();
    fill(20, 22, 26);
    circle(3, 4, this.r * 2);
    fill(58, 64, 74);
    stroke(120, 132, 148);
    strokeWeight(2);
    circle(0, 0, this.r * 2);
    noFill();
    stroke(150, 162, 178, 120);
    strokeWeight(1);
    circle(0, 0, this.r * 1.25);
    pop();
  }
}
