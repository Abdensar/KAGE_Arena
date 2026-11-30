class Combat {
  constructor() {
    this.attackRange = 80;
    this.parryWindow = 12;
    this.parryRange = 55;
    this.parryTimer = 0;
  }

  attack(player, ninjas, hitStop, sparks, blood) {
    let hits = 0;
    for (let ninja of ninjas) {
      if (p5.Vector.dist(player.pos, ninja.pos) <= this.attackRange + ninja.r) {
        ninja.dead = true;
        this.spawnBurst(ninja.pos.x, ninja.pos.y, sparks, blood);
        hits++;
      }
    }
    if (hits > 0) {
      hitStop.trigger();
    }
    return hits;
  }

  parry() {
    this.parryTimer = this.parryWindow;
  }

  update(player, ninjas, hitStop, sparks) {
    if (this.parryTimer <= 0) return;

    for (let ninja of ninjas) {
      const d = p5.Vector.dist(player.pos, ninja.pos);
      if (d <= this.parryRange + ninja.r) {
        const push = p5.Vector.sub(ninja.pos, player.pos);
        if (push.magSq() > 0) {
          push.setMag(12);
          ninja.vel.add(push);
        }
        for (let i = 0; i < 8; i++) {
          sparks.push(new Spark(ninja.pos.x, ninja.pos.y));
        }
        hitStop.trigger(4);
        this.parryTimer = 0;
        return;
      }
    }

    this.parryTimer--;
  }

  isParrying() {
    return this.parryTimer > 0;
  }

  spawnBurst(x, y, sparks, blood) {
    for (let i = 0; i < 12; i++) {
      sparks.push(new Spark(x, y));
    }
    for (let i = 0; i < 8; i++) {
      blood.push(new Blood(x, y));
    }
  }
}
