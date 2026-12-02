class Vehicle {
  constructor(x, y, maxSpeed, maxForce) {
    this.pos = createVector(x, y);
    this.vel = createVector(0, 0);
    this.acc = createVector(0, 0);
    this.maxSpeed = maxSpeed;
    this.maxForce = maxForce;
    this.r = 8;
    this.footOffset = 0;
    this.desired = createVector(0, 0);
    this.debugSteer = createVector(0, 0);
    this.lastSteer = createVector(0, 0);
  }

  applyForce(force) {
    this.acc.add(force);
    if (this.debugSteer) this.debugSteer.add(force);
  }

  update() {
    this.vel.add(this.acc);
    this.vel.limit(this.maxSpeed);
    this.pos.add(this.vel);
    this.acc.mult(0);
    if (this.debugSteer) {
      this.lastSteer.set(this.debugSteer.x, this.debugSteer.y);
      this.debugSteer.set(0, 0);
    }
  }

  seek(target, arrival = false, d = 0) {
    const desired = p5.Vector.sub(target, this.pos);
    const dist = desired.mag();
    let speed = this.maxSpeed;
    if (arrival && d > 0) {
      speed = map(dist, 0, d, 0, this.maxSpeed);
      speed = constrain(speed, 0, this.maxSpeed);
    }
    desired.setMag(speed);
    this.desired = desired.copy();
    const steer = p5.Vector.sub(desired, this.vel);
    steer.limit(this.maxForce);
    return steer;
  }

  arrive(target, d = 0) {
    return this.seek(target, true, d);
  }

  flee(target) {
    return this.seek(target).mult(-1);
  }

  pursue(vehicle) {
    const target = vehicle.pos.copy();
    const prediction = vehicle.vel.copy();
    prediction.mult(10);
    target.add(prediction);
    return this.seek(target);
  }

  evade(vehicle) {
    return this.pursue(vehicle).mult(-1);
  }

  separate(vehicles, override = null) {
    const desiredSeparation = override !== null ? override : this.r * 2;
    const sum = createVector(0, 0);
    let count = 0;
    for (const other of vehicles) {
      if (other === this) continue;
      const d = p5.Vector.dist(this.pos, other.pos);
      if (d > 0 && d < desiredSeparation) {
        const diff = p5.Vector.sub(this.pos, other.pos);
        diff.normalize();
        diff.div(d);
        sum.add(diff);
        count++;
      }
    }
    if (count === 0) return createVector(0, 0);
    sum.div(count);
    sum.setMag(this.maxSpeed);
    const steer = p5.Vector.sub(sum, this.vel);
    steer.limit(this.maxForce);
    return steer;
  }

  avoid(avoidables) {
    const ahead = this.vel.copy();
    ahead.setMag(25 + this.vel.mag() * 4);
    ahead.add(this.pos);
    let closest = null;
    let closestDist = Infinity;
    for (const obstacle of avoidables) {
      const d = p5.Vector.dist(ahead, obstacle.pos);
      if (d < obstacle.r + this.r && d < closestDist) {
        closest = obstacle;
        closestDist = d;
      }
    }
    if (!closest) return createVector(0, 0);
    const steer = p5.Vector.sub(ahead, closest.pos);
    steer.setMag(this.maxSpeed);
    steer.sub(this.vel);
    steer.limit(this.maxForce);
    return steer;
  }

  edges() {
    if (this.pos.x > width + this.r) this.pos.x = -this.r;
    else if (this.pos.x < -this.r) this.pos.x = width + this.r;
    if (this.pos.y > height + this.r) this.pos.y = -this.r;
    else if (this.pos.y < -this.r) this.pos.y = height + this.r;
  }

  worldBounds(w, h) {
    const minX = this.r;
    const maxX = w - this.r;
    const minY = this.r;
    const maxY = h - this.r;
    if (this.pos.x < minX) {
      this.pos.x = minX;
      this.vel.x = 0;
    } else if (this.pos.x > maxX) {
      this.pos.x = maxX;
      this.vel.x = 0;
    }
    if (this.pos.y < minY) {
      this.pos.y = minY;
      this.vel.y = 0;
    } else if (this.pos.y > maxY) {
      this.pos.y = maxY;
      this.vel.y = 0;
    }
  }

  resolveObstacles(obstacles) {
    if (!obstacles) return;
    for (const obstacle of obstacles) {
      const rect = obstacle.getCollisionRect
        ? obstacle.getCollisionRect()
        : {
            x: obstacle.pos.x,
            y: obstacle.pos.y,
            w: obstacle.bounds ? obstacle.bounds.w : obstacle.r * 2,
            h: obstacle.bounds ? obstacle.bounds.h : obstacle.r * 2
          };
      const dx = this.pos.x - rect.x;
      const dy = this.pos.y + this.footOffset - rect.y;
      const overlapX = this.r + rect.w / 2 - Math.abs(dx);
      const overlapY = this.r + rect.h / 2 - Math.abs(dy);
      if (overlapX <= 0 || overlapY <= 0) continue;
      if (overlapX < overlapY) {
        const dir = dx < 0 ? -1 : 1;
        this.pos.x += dir * overlapX;
        if (this.vel.x * dir < 0) this.vel.x = 0;
      } else {
        const dir = dy < 0 ? -1 : 1;
        this.pos.y += dir * overlapY;
        if (this.vel.y * dir < 0) this.vel.y = 0;
      }
    }
  }

  drawVector(vector, col = [255, 90, 90]) {
    if (!vector || vector.mag() < 0.5) return;
    const end = p5.Vector.add(this.pos, vector);
    push();
    stroke(col);
    strokeWeight(2.5);
    line(this.pos.x, this.pos.y, end.x, end.y);
    const head = Math.min(8, vector.mag() * 0.4);
    if (head > 2) {
      push();
      translate(end.x, end.y);
      rotate(vector.heading());
      line(0, 0, -head, -head * 0.5);
      line(0, 0, -head, head * 0.5);
      pop();
    }
    pop();
  }

  showDebug(avoidables = null) {
    const desired = this.desired && this.desired.magSq() > 0.0001 ? this.desired.copy().mult(5) : null;
    if (desired) this.drawVector(desired, [70, 200, 255]);

    const steer = this.lastSteer && this.lastSteer.magSq() > 0.0001 ? this.lastSteer.copy().mult(50) : null;
    if (steer) this.drawVector(steer, [255, 160, 60]);

    const vel = this.vel.magSq() > 0.0001 ? this.vel.copy().mult(7) : null;
    if (vel) this.drawVector(vel, [120, 255, 120]);

    push();
    noFill();
    strokeWeight(2.5);
    const vision = this.visionRange || this.detectionRadius || 0;
    if (vision > 0) {
      stroke(90, 170, 255, 110);
      circle(this.pos.x, this.pos.y, vision * 2);
    }
    const sepR = this.separationRadius || this.r * 2;
    stroke(250, 220, 80, 110);
    circle(this.pos.x, this.pos.y, sepR * 2);
    stroke(255, 255, 255, 140);
    rectMode(CENTER);
    rect(this.pos.x, this.pos.y, this.r * 2, this.r * 2);
    pop();

    const dir = this.vel.magSq() > 0.01 ? this.vel.copy() : this.facing ? this.facing.copy() : createVector(1, 0);
    if (dir.magSq() < 0.0001) dir.set(1, 0);
    const ahead = dir.setMag(25 + this.vel.mag() * 4);
    const end = p5.Vector.add(this.pos, ahead);
    push();
    stroke(255, 90, 90, 170);
    strokeWeight(3);
    line(this.pos.x, this.pos.y, end.x, end.y);
    noFill();
    circle(end.x, end.y, this.r * 4);
    pop();

    if (avoidables && avoidables.length > 0) {
      let closest = null;
      let best = Infinity;
      for (const o of avoidables) {
        if (!o || o === this || !o.pos) continue;
        const d = p5.Vector.dist(this.pos, o.pos);
        if (d < best) {
          best = d;
          closest = o;
        }
      }
      if (closest) {
        push();
        stroke(255, 90, 90, 110);
        strokeWeight(2);
        line(end.x, end.y, closest.pos.x, closest.pos.y);
        noFill();
        circle(closest.pos.x, closest.pos.y, (closest.r || 12) * 2);
        pop();
      }
    }
  }

  show() {
    push();
    translate(this.pos.x, this.pos.y);
    rotate(this.vel.heading());
    noStroke();
    fill(230);
    triangle(-this.r, -this.r * 0.6, -this.r, this.r * 0.6, this.r * 1.6, 0);
    pop();
  }
}
