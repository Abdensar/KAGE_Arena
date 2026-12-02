class Combat {
  constructor() {
    this.attackRange = 80;
this.parryWindow = 10;
    this.parryRange = 55;
    this.parryTimer = 0;
    this.riposteTimer = 0;
    this.riposteTarget = null;
    this.riposteRange = 140;
    this.playerDamage = 1;
    this.bossDamage = 10;
    this.enemyDamage = 12;
    this.bossEnemyDamage = 15;
    this.stealthBonus = 200;
    this.score = 0;
    this.stealthKills = 0;
    this.lastHitStealth = false;
    this.playerMaxHp = 100;
    this.playerHp = 100;
  }

  isBoss(target) {
    return !!(target && (target.isBoss || target.boss));
  }

  isBehind(player, target) {
    if (!target.facing || target.facing.magSq() < 0.0001) return true;
    const toPlayer = p5.Vector.sub(player.pos, target.pos);
    if (toPlayer.magSq() < 0.0001) return true;
    return toPlayer.normalize().dot(target.facing) < 0;
  }

  damageFor(player, target, stealth) {
    if (this.isBoss(target)) return this.bossDamage;
    if (stealth) return Math.max(1, target.hp);
    return this.playerDamage;
  }

  attack(player, ninjas, hitStop, sparks, blood = []) {
    let hits = 0;
    this.lastHitStealth = false;

    if (this.riposteTimer > 0 && this.riposteTarget && this.riposteTarget.alive && !this.riposteTarget.dead) {
      if (p5.Vector.dist(player.pos, this.riposteTarget.pos) <= this.riposteRange) {
        return this.executeRiposte(player, this.riposteTarget, hitStop, sparks, blood);
      }
    }

    for (let ninja of ninjas) {
      if (!ninja.alive || ninja.dead) continue;
      if (p5.Vector.dist(player.pos, ninja.pos) > this.attackRange + ninja.r) continue;

      const boss = this.isBoss(ninja);
      const stealth = !boss && (player.hidden || ninja.state !== "alert" || this.isBehind(player, ninja));
      const damage = this.damageFor(player, ninja, stealth);

      if (!ninja.takeHit(player, damage)) continue;

      hits++;
      if (stealth) this.lastHitStealth = true;
      this.spawnBurst(ninja.pos.x, ninja.pos.y, sparks, blood);

      if (!ninja.alive) {
        ninja.dead = true;
        if (stealth) {
          this.score += this.stealthBonus;
          this.stealthKills++;
        }
      }
    }

    if (hits > 0) {
      if (this.lastHitStealth) hitStop.trigger(8);
      else hitStop.trigger();
    }
    return hits;
  }

  executeRiposte(player, target, hitStop, sparks, blood) {
    this.riposteTimer = 0;
    this.riposteTarget = null;
    this.lastHitStealth = false;

    if (this.isBoss(target)) {
      target.hp = Math.max(0, target.hp - 20);
      target.flashTimer = 12;
      this.spawnBurst(target.pos.x, target.pos.y, sparks, blood);
      if (target.hp <= 0) {
        target.alive = false;
        target.dead = true;
        target.state = "dead";
        target.deathTimer = 0;
      }
      hitStop.trigger(6);
      return 1;
    }

    const facing = target.facing && target.facing.magSq() > 0
      ? target.facing.copy().normalize()
      : createVector(0, 1);
    const offset = target.r + player.r + 8;

    player.pos.set(target.pos.x - facing.x * offset, target.pos.y - facing.y * offset);
    player.vel.mult(0);
    player.acc.mult(0);
    player.facing.set(facing.x, facing.y);
    if (typeof player.updateDirection === "function") player.updateDirection();
    player.worldBounds(player.worldW || width, player.worldH || height);
    if (player.solids && player.solids.length > 0) player.resolveObstacles(player.solids);
    if (typeof player.startSlash === "function") player.startSlash();

    const damage = 2;
    target.hp = Math.max(0, target.hp - damage);
    if (target.hp <= 0) {
      target.alive = false;
      target.dead = true;
      target.state = "dead";
      target.deathTimer = 0;
      target.hurtTimer = 0;
      target.slashTimer = 0;
      target.vel.mult(0.3);
      this.score += this.stealthBonus;
      this.stealthKills++;
      this.lastHitStealth = true;
    } else {
      target.takeHit(player, 0);
      target.hurtTimer = 30;
      target.flashTimer = 12;
    }
    hitStop.trigger(10);
    return 1;
  }

  parry() {
    this.parryTimer = this.parryWindow;
  }

  parrySuccess(ninja, player, hitStop, sparks) {
    const push = p5.Vector.sub(ninja.pos, player.pos);
    if (push.magSq() > 0) {
      push.setMag(12);
      ninja.vel.add(push);
    }
    const playerRecoil = p5.Vector.sub(player.pos, ninja.pos);
    if (playerRecoil.magSq() > 0) {
      playerRecoil.setMag(this.parryRecoil);
      player.vel.add(playerRecoil);
    }
    const boss = this.isBoss(ninja);
    ninja.slashTimer = 0;
    ninja.attackCooldown = 120;
    ninja.hurtTimer = boss ? 20 : 35;
    ninja.flashTimer = 12;
    for (let i = 0; i < 8; i++) {
      sparks.push(new Spark(ninja.pos.x, ninja.pos.y));
    }
    hitStop.trigger(4);
    this.parryTimer = 0;
    this.riposteTimer = boss ? 30 : 70;
    this.riposteTarget = ninja;
  }

  update(player, ninjas, hitStop, sparks, blood = []) {
    for (let ninja of ninjas) {
      if (!player) continue;
      if (!ninja.alive || ninja.dead) continue;
      if (typeof ninja.isSlashing !== "function" || !ninja.isSlashing()) continue;

      const slashAge = 14 - ninja.slashTimer;
      if (slashAge < 4) continue;

      const toPlayer = p5.Vector.sub(player.pos, ninja.pos);
      const d = toPlayer.mag();
      const facingPlayer = !ninja.facing || ninja.facing.magSq() < 0.0001 || toPlayer.magSq() < 0.0001 || toPlayer.copy().normalize().dot(ninja.facing) > 0.1;
      const contact = ninja.r + player.r + 8;
      const parryContact = contact + 6;

      if (d > parryContact || !facingPlayer) continue;

      if (this.parryTimer > 0) {
        this.parrySuccess(ninja, player, hitStop, sparks);
        continue;
      }

      if (d <= contact && player.takeHit(ninja)) {
        const damage = this.isBoss(ninja) ? this.bossEnemyDamage : this.enemyDamage;
        this.playerHp = Math.max(0, this.playerHp - damage);
        player.hp = this.playerHp;
        player.maxHp = this.playerMaxHp;
        for (let i = 0; i < 4; i++) {
          sparks.push(new Spark(player.pos.x, player.pos.y));
          blood.push(new Blood(player.pos.x, player.pos.y));
        }
        hitStop.trigger(3);
      }
    }

    if (this.parryTimer > 0) this.parryTimer--;

    if (this.riposteTimer > 0) {
      this.riposteTimer--;
      if (!this.riposteTarget || !this.riposteTarget.alive || this.riposteTarget.dead) {
        this.riposteTimer = 0;
        this.riposteTarget = null;
      }
    }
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
