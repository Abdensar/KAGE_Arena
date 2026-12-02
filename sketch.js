let player;
let world;
let ninjas = [];
let hostages = [];
let senseis = [];
let spawner;
let combat;
let hitStop;
let hud;
let sliders;
let assetLoader;
let recorder;
let sparks = [];
let blood = [];
let state = "menu";
let debugMode = false;
let transitionTimer = 0;
let transitionText = "";
let victoryTimer = 0;

function preload() {
  assetLoader = new AssetLoader();
  assetLoader.load();
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  world = new World(assetLoader);
  spawner = new Spawner();
  spawner.setWorld(world);
  initGame();
}

function initGame() {
  world.loadZone(0);
  player = createPlayer();
  combat = new Combat();
  hitStop = new HitStop();
  hud = new Hud();
  sliders = new Sliders();
  recorder = new Recorder();
  sparks = [];
  blood = [];

  hostages = [];
  senseis = [];

  spawner.currentZoneIndex = 0;
  spawner.waveIndex = 0;
  spawner.guardsKilled = 0;
  spawner.zoneGuardsKilled = [0, 0, 0];

  const zone = world.zone;
  for (const hPos of zone.hostages) {
    const h = new Hostage(hPos.x, hPos.y, assetLoader);
    h.worldW = world.w;
    h.worldH = world.h;
    h.solids = world.getSolids();
    hostages.push(h);
  }
  for (const sPos of zone.senseis) {
    const s = new Sensei(sPos.x, sPos.y, assetLoader);
    s.worldW = world.w;
    s.worldH = world.h;
    s.solids = world.getSolids();
    senseis.push(s);
  }

  spawner.sideCursor = 0;
}

function createPlayer() {
  const spawn = world.zone && world.zone.spawn ? world.zone.spawn : { x: 300, y: 700 };
  const entity = new Player(spawn.x, spawn.y, assetLoader);
  entity.worldW = world.w;
  entity.worldH = world.h;
  entity.solids = world.getSolids();
  return entity;
}

function startZone(zoneIndex) {
  spawner.currentZoneIndex = zoneIndex;
  spawner.waveIndex = 0;
  spawner.sideCursor = 0;

  world.loadZone(zoneIndex);
  ninjas = [];
  hostages = [];
  senseis = [];

  const zone = world.zone;
  for (const hPos of zone.hostages) {
    const h = new Hostage(hPos.x, hPos.y, assetLoader);
    h.worldW = world.w;
    h.worldH = world.h;
    h.solids = world.getSolids();
    hostages.push(h);
  }
  for (const sPos of zone.senseis) {
    const s = new Sensei(sPos.x, sPos.y, assetLoader);
    s.worldW = world.w;
    s.worldH = world.h;
    s.solids = world.getSolids();
    senseis.push(s);
  }

  if (player) {
    const spawn = zone.spawn || { x: 300, y: 700 };
    player.pos.set(spawn.x, spawn.y);
    player.vel.set(0, 0);
    player.acc.set(0, 0);
    player.worldW = world.w;
    player.worldH = world.h;
    player.solids = world.getSolids();
    player.hidden = false;
  }

  state = "play";
  spawnNextWave();
}

function spawnNextWave() {
  const waveNinjas = spawner.spawnNextWave(player);
  ninjas = ninjas.concat(waveNinjas);
  if (waveNinjas.length > 0) {
    const cfg = spawner.getCurrentZoneConfig();
    const waveNum = spawner.waveIndex;
    const totalWaves = cfg.waves;
    hud.showMessage("ZONE " + (spawner.currentZoneIndex + 1) + " — WAVE " + waveNum + " / " + totalWaves, 120);
  }
}

function gameOver() {
  state = "over";
  hud.hp = 0;
}

function keyPressed() {
  if (keyCode === ENTER) {
    if (state === "menu") {
      startZone(0);
    } else if (state === "transition") {
      const nextZone = spawner.currentZoneIndex;
      if (nextZone < world.zones.length) {
        startZone(nextZone);
      }
    } else if (state === "victory") {
      state = "menu";
      initGame();
    } else if (state === "over") {
      const zoneIdx = spawner.currentZoneIndex;
      initGame();
      startZone(zoneIdx);
    }
    return;
  }

  if (key === 'v' || key === 'V') {
    debugMode = !debugMode;
    return;
  }

  if (key === 'p' || key === 'P') {
    if (state === "play") {
      state = "paused";
      hud.showMessage("Paused", 120);
    } else if (state === "paused") {
      state = "play";
      hud.showMessage("Resuming...", 120);
    }
    return;
  }

  if (state === "paused") {
    if (key === 'r' || key === 'R') {
      state = "play";
      hud.showMessage("Resuming...", 120);
      return;
    }
    if (key === 'm' || key === 'M') {
      const zoneIdx = spawner.currentZoneIndex;
      state = "play";
      initGame();
      startZone(zoneIdx);
      return;
    }
    if (keyCode === ESCAPE || key === 'q' || key === 'Q') {
      state = "menu";
      initGame();
      return;
    }
    return;
  }

  if (keyCode === ESCAPE && state === "play") {
    state = "paused";
    hud.showMessage("Paused", 120);
    return;
  }

  if (key === 'r' || key === 'R') {
    if (recorder.recording) {
      recorder.stop();
    } else {
      recorder.start();
    }
    return;
  }

  if (state !== "play") return;

  if (key === 'k' || key === 'K') {
    const beforeScore = combat.score;
    const hits = combat.attack(player, ninjas, hitStop, sparks, blood);
    hud.score += hits * 100 + (combat.score - beforeScore);
  }
  if (key === 'j' || key === 'J') {
    combat.parry();
  }
  if (key === 'e' || key === 'E') {
    for (let h of hostages) {
      if (!h.rescued && dist(h.pos.x, h.pos.y, player.pos.x, player.pos.y) < 80) {
        h.rescued = true;
        h.exitTarget = createVector(-200, h.pos.y);
        hud.showMessage("Hostage rescued!", 120);
        hud.score += 100;
        hud.setEPrompt("");
        break;
      }
    }
    for (let s of senseis) {
      if (dist(s.pos.x, s.pos.y, player.pos.x, player.pos.y) < 80 && s.dialogueCooldown <= 0 && s.talkTimer <= 0) {
        s.talkTimer = 60;
        const zoneName = world.zone ? world.zone.name : "unknown";
        const dialogues = {
          "Village Courtyard": "Sensei: Seek balance within. The village watches over the path ahead.",
          "Bamboo Outskirts": "Sensei: The bamboo bends but does not break. Your training continues.",
          "Crimson Shrine": "Sensei: The Shogun awaits. Your final test begins here."
        };
        hud.setDialogue(dialogues[zoneName] || "Sensei: Seek balance within.");
        hud.setEPrompt("");
        break;
      }
    }
  }
}

function updatePlay() {
  const frozen = hitStop.getDeltaTime() === 0;

  if (!frozen) {
    player.handleInput();
    player.update();
    player.worldBounds(world.w, world.h);
    player.hidden = world.isHiding(player);

    for (let ninja of ninjas) {
      ninja.worldW = world.w;
      ninja.worldH = world.h;
      ninja.solids = world.getSolids();
      ninja.update(player, ninjas, world.getAvoidables());
    }

    for (let h of hostages) {
      h.worldW = world.w;
      h.worldH = world.h;
      h.solids = world.getSolids();
      h.update(player, hostages);
    }

    for (let s of senseis) {
      s.update(player, senseis);
    }

    let prompt = "";
    for (let h of hostages) {
      if (!h.rescued && dist(h.pos.x, h.pos.y, player.pos.x, player.pos.y) < 80) {
        prompt = "Press E to rescue";
        break;
      }
    }
    if (!prompt) {
      for (let s of senseis) {
        if (dist(s.pos.x, s.pos.y, player.pos.x, player.pos.y) < 80 && s.dialogueCooldown <= 0 && s.talkTimer <= 0) {
          prompt = "Press E to talk";
          break;
        }
      }
    }
    hud.setEPrompt(prompt);

    const hpBefore = hud.hp;
    combat.update(player, ninjas, hitStop, sparks, blood);

    const boss = ninjas.find(n => n.isBoss && n.alive);
    hud.bossHp = boss ? { hp: boss.hp, maxHp: boss.maxHp } : null;

    hud.setZone(world.zone ? world.zone.name : "");
    hud.setHidden(world.isHiding(player));
    hud.hp = combat.playerHp;
    if (hud.hp < hpBefore) hud.posture = min(hud.maxPosture, hud.posture + 20);

    for (let spark of sparks) {
      spark.update();
    }
    for (let drop of blood) {
      drop.update();
    }

    hud.update();
    hud.posture = max(0, hud.posture - 0.4);

    if (hud.hp <= 0) {
      gameOver();
      return;
    }

    const aliveNinjas = ninjas.filter(n => !n.dead);
    const deadThisFrame = ninjas.length - aliveNinjas.length;
    if (deadThisFrame > 0) {
      for (let i = 0; i < deadThisFrame; i++) spawner.recordKill();
    }
    ninjas = aliveNinjas;

    sparks = sparks.filter(spark => spark.life > 0);
    blood = blood.filter(drop => drop.life > 0);

    checkZoneProgression();
  }

  hitStop.update();
}

function checkZoneProgression() {
  const cfg = spawner.getCurrentZoneConfig();
  const zone = world.zones[spawner.currentZoneIndex];
  const allGuardsDead = ninjas.length === 0;
  const allHostagesRescued = hostages.every(h => h.rescued);

  if (allGuardsDead) {
    if (cfg.isBoss) {
      state = "victory";
      victoryTimer = 0;
      hud.showMessage("YOU VICTORY", 300);
      return;
    }

    if (spawner.waveIndex < cfg.waves) {
      spawnNextWave();
      return;
    }

    if (allHostagesRescued) {
      triggerZoneComplete();
      return;
    }
  }
}

function triggerZoneComplete() {
  state = "transition";
  transitionTimer = 0;

  const currentZoneIndex = spawner.currentZoneIndex;
  const zone = world.zones[currentZoneIndex] || world.zones[0];

  if (currentZoneIndex === 0) {
    combat.playerHp = min(100, combat.playerHp + 30);
    hud.setDialogue("Sensei: Your path continues to Bamboo Outskirts. Rescue hostages and find the Sensei.", 240);
    transitionText = "ZONE 1 CLEARED — Sensei heals you (+30 HP)\nStory: The village is safe, but the path north leads to bamboo.";
  } else if (currentZoneIndex === 1) {
    hud.setDialogue("Sensei: The Shogun awaits at Crimson Shrine. Your training is nearly complete.", 240);
    transitionText = "ZONE 2 CLEARED — Sensei: The Shogun awaits\nStory: The bamboo forest gives way to the shrine. The final battle begins.";
  }

  spawner.advanceZone();
}

function updateTransition() {
  transitionTimer++;
  if (transitionTimer > 180) {
    const nextZone = spawner.currentZoneIndex;
    if (nextZone < world.zones.length) {
      startZone(nextZone);
    }
  }
}

function updateVictory() {
  victoryTimer++;
}

function drawWorld() {
  const fit = world.getFit();
  const offset = { x: 0, y: 0 };

  push();
  translate(fit.x, fit.y);
  scale(fit.scale);

  world.showGround(offset);

  const layers = [];
  for (const prop of world.getDrawables()) {
    if (!world.isVisible(prop.pos.x - prop.w / 2, prop.pos.y - prop.h, prop.w, prop.h, offset)) continue;
    layers.push({ depth: prop.getDepth(), draw: () => prop.show() });
  }

  const showActors = state !== "menu" && state !== "story";
  if (showActors) {
    for (const ninja of ninjas) {
      if (!world.isVisible(ninja.pos.x - 32, ninja.pos.y - 48, 64, 80, offset)) continue;
      layers.push({ depth: ninja.pos.y + 20, draw: () => ninja.show() });
    }
    for (const h of hostages) {
      if (!world.isVisible(h.pos.x - h.r, h.pos.y - h.r, h.r * 2, h.r * 2, offset)) continue;
      layers.push({ depth: h.pos.y, draw: () => h.show() });
    }
    for (const s of senseis) {
      if (!world.isVisible(s.pos.x - s.r, s.pos.y - s.r, s.r * 2, s.r * 2, offset)) continue;
      layers.push({ depth: s.pos.y + 20, draw: () => s.show() });
    }
    for (const spark of sparks) {
      if (!world.isVisible(spark.pos.x - 12, spark.pos.y - 12, 24, 24, offset)) continue;
      layers.push({ depth: spark.pos.y, draw: () => spark.show() });
    }
    for (const drop of blood) {
      if (!world.isVisible(drop.pos.x - 12, drop.pos.y - 12, 24, 24, offset)) continue;
      layers.push({ depth: drop.pos.y, draw: () => drop.show() });
    }

    layers.push({ depth: player.pos.y + 20, draw: () => player.show() });
  }

  layers.sort((a, b) => a.depth - b.depth);

  for (const layer of layers) {
    layer.draw();
  }

  for (const ninja of ninjas) {
    if (!ninja.alive) continue;
    const boss = !!ninja.isBoss;
    if (!boss && ninja.hp >= ninja.maxHp) continue;
    const barW = boss ? 72 : 36;
    const barH = boss ? 6 : 4;
    const bx = ninja.pos.x - barW / 2;
    const by = ninja.pos.y - (boss ? 64 : 42);
    const ratio = Math.max(0, Math.min(1, ninja.hp / ninja.maxHp));
    push();
    noStroke();
    fill(15, 15, 15, 190);
    rect(bx - 1, by - 1, barW + 2, barH + 2, 2);
    if (ratio > 0.5) fill(90, 220, 110);
    else if (ratio > 0.25) fill(240, 200, 70);
    else fill(230, 70, 70);
    rect(bx, by, barW * ratio, barH, 2);
    pop();
  }

  if (state === "play" && combat.isParrying()) {
    push();
    noFill();
    stroke(120, 220, 255, 160);
    strokeWeight(2);
    circle(player.pos.x, player.pos.y, (player.r + 26) * 2);
    pop();
  }

  if (debugMode) {
    drawDebug();
  }

  world.showFx(offset);
  pop();
}

function drawDebug() {
  push();
  noFill();
  stroke(255, 0, 255, 180);
  strokeWeight(2);
  for (let i = 0; i < world.zones.length; i++) {
    const z = world.zones[i];
    rect(z.x, 0, z.w, world.h);
    fill(255, 0, 255, 180);
    noStroke();
    textAlign(LEFT, TOP);
    textSize(14);
    text(z.name, z.x + 10, 10);
    noFill();
    stroke(255, 0, 255, 180);
  }
  if (world.isHiding(player)) {
    noFill();
    stroke(0, 255, 0, 200);
    strokeWeight(3);
    circle(player.pos.x, player.pos.y, player.r * 3);
  }
  pop();
}

function drawStory() {
  push();
  const img = assetLoader ? assetLoader.getZone("courtyard") : null;
  if (img) {
    imageMode(CORNER);
    tint(255, 255, 255, 120);
    image(img, 0, 0, width, height);
    noTint();
  } else {
    background(20, 22, 26);
  }

  noStroke();
  fill(0, 0, 0, 160);
  rect(0, 0, width, height);

  textAlign(CENTER, CENTER);
  textFont("monospace");

  fill(255, 245, 230);
  textSize(42);
  text("KANEKI'S PATH", width / 2, height * 0.22);

  fill(200, 210, 225);
  textSize(18);
  const storyLines = [
    "A lone samurai walks the path of shadows.",
    "Three zones stand between you and the Shogun.",
    "",
    "Zone 1 — Village Courtyard: 3 waves, 3 hostages, 2 Sensei.",
    "Zone 2 — Bamboo Outskirts: 4 waves, 4 hostages, 1 Sensei.",
    "Zone 3 — Crimson Shrine: The Shogun awaits.",
    "",
    "Rescue hostages. Defeat all guards. Seek the Sensei.",
    "Only then the path forward opens."
  ];
  let y = height * 0.30;
  for (const line of storyLines) {
    text(line, width / 2, y);
    y += 26;
  }

  fill(150, 160, 175);
  textSize(14);
  text("WASD move   ·   K attack   ·   J parry   ·   E interact   ·   R record", width / 2, height * 0.85);
  text("V: Debug toggle   ·   P: Pause   ·   ENTER: Begin journey", width / 2, height * 0.90);

  if (debugMode) {
    fill(255, 255, 100);
    textSize(13);
    text("[DEBUG MODE ON]", width / 2, height * 0.92);
  }
  pop();
}

function drawTransition() {
  drawWorld();
  push();
  noStroke();
  fill(5, 6, 8, 200);
  rect(0, 0, width, height);

  textAlign(CENTER, CENTER);
  textFont("monospace");

  fill(100, 255, 180);
  textSize(36);
  text(transitionText, width / 2, height * 0.4);

  fill(200, 210, 225);
  textSize(16);
  text("Press ENTER to continue", width / 2, height * 0.55);

  const zoneName = world.zones[spawner.currentZoneIndex]?.name || "Next Zone";
  fill(150, 160, 175);
  textSize(14);
  text("Next: " + zoneName, width / 2, height * 0.65);
  pop();
}

function drawVictory() {
  drawWorld();
  push();
  noStroke();
  fill(5, 6, 8, 220);
  rect(0, 0, width, height);

  textAlign(CENTER, CENTER);
  textFont("monospace");

  fill(100, 255, 180);
  textSize(56);
  text("YOU VICTORY", width / 2, height * 0.35);

  fill(235, 240, 250);
  textSize(20);
  text("The Shogun has fallen.", width / 2, height * 0.45);
  text("Score: " + hud.score, width / 2, height * 0.52);
  text("Total guards defeated: " + spawner.guardsKilled, width / 2, height * 0.58);

  fill(190, 200, 215);
  textSize(16);
  text("Press ENTER to return to Kaneki's Path", width / 2, height * 0.7);

  // Story epilogue
  textSize(14);
  textAlign(LEFT, TOP);
  fill(200, 210, 225);
  let y = height * 0.72;
  const epilogue = [
    "\"The Shogun has fallen,\" the elders proclaim.",
    "Yet the path ahead remains uncertain.",
    "Your journey has spanned three zones.",
    "Zone 1: Village Courtyard - where you learned",
    "  the ways of the samurai and rescued the innocent.",
    "Zone 2: Bamboo Outskirts - where you honed",
    "  your skills and earned the Sensei's trust.",
    "Zone 3: Crimson Shrine - where the Shogun fell.",
    "",
    "But new threats may stir in the shadows.",
    "Your training is never truly complete."
  ];
  for (const line of epilogue) {
    text(line, width * 0.35, y);
    y += 18;
  }
  pop();
}

function drawGameOver() {
  push();
  noStroke();
  fill(5, 6, 8, 180);
  rect(0, 0, width, height);
  textAlign(CENTER, CENTER);
  textFont("monospace");
  fill(255, 90, 100);
  textSize(48);
  text("GAME OVER", width / 2, height * 0.4);
  fill(235, 240, 250);
  textSize(16);
  text("Score " + hud.score + "   ·   Wave " + hud.wave, width / 2, height * 0.5);
  fill(190, 200, 215);
  textSize(14);
  text("Press ENTER to restart zone", width / 2, height * 0.58);
  pop();
}

function drawPause() {
  push();
  noStroke();
  fill(5, 6, 8, 220);
  rect(0, 0, width, height);

  textAlign(CENTER, CENTER);
  textFont("monospace");

  fill(100, 255, 180);
  textSize(36);
  text("PAUSED", width / 2, height * 0.35);

  fill(200, 210, 225);
  textSize(18);
  text("Resume: R / P", width / 2, height * 0.5);
  text("Restart zone: M", width / 2, height * 0.6);
  text("Main menu: ESC", width / 2, height * 0.7);

  pop();
}

function draw() {
  background(11, 13, 16);
  sliders.apply(player, ninjas);
  sliders.setVisible(debugMode);
  world.update();

  if (state === "play") {
    updatePlay();
  } else if (state === "transition") {
    updateTransition();
  } else if (state === "victory") {
    updateVictory();
  }

  drawWorld();

  if (state === "menu") {
    drawStory();
  } else if (state === "paused") {
    drawPause();
  } else if (state === "transition") {
    drawTransition();
  } else if (state === "victory") {
    drawVictory();
  } else if (state === "over") {
    drawGameOver();
    hud.show();
  } else {
    hud.show();
  }
}