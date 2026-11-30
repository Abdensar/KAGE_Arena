class Spawner {
  constructor(margin = 60) {
    this.margin = margin;
  }

  spawnWave(count) {
    const ninjas = [];
    for (let i = 0; i < count; i++) {
      const side = floor(random(4));
      let x;
      let y;
      if (side === 0) {
        x = random(this.margin, width - this.margin);
        y = this.margin;
      } else if (side === 1) {
        x = width - this.margin;
        y = random(this.margin, height - this.margin);
      } else if (side === 2) {
        x = random(this.margin, width - this.margin);
        y = height - this.margin;
      } else {
        x = this.margin;
        y = random(this.margin, height - this.margin);
      }
      ninjas.push(new Ninja(x, y));
    }
    return ninjas;
  }
}
