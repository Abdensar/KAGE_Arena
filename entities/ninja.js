class Ninja extends Vehicle {
  constructor(x, y) {
    super(x, y, 4.2, 0.25);
    this.r = 12;
    this.state = "pursue";
    this.attackRange = 80;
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
  }
}
