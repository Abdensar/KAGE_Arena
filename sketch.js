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
let camera;
let state = "menu";

function preload() {
  assetLoader = new AssetLoader();
  assetLoader.load();
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  world = new World(assetLoader);
  player = createPlayer();
  spawner = new Spawner();
  spawner.setWorld(world);
  combat = new Combat();
  hitStop = new HitStop();
  hud = new Hud();
  sliders = new Sliders();
  recorder = new Recorder();

  // spawn hostages and sensei - hostages near center where ninjas spawn
  hostages.push(new Hostage(400, 500, assetLoader));
  hostages.push(new Hostage(800, 500, assetLoader));
  hostages.push(new Hostage(600, 300, assetLoader));
  senseis.push(new Sensei(250, 820, assetLoader));
  senseis.push(new Sensei(650, 850, assetLoader));

  for (const h of hostages) {
    h.worldW = world.w;
    h.worldH = world.h;
    h.solids = world.getSolids();
  }
  for (const s of senseis) {
    s.worldW = world.w;
    s.worldH = world.h;
    s.solids = world.getSolids();
  }
}

function createPlayer() {
  const entity = new Player(400, 700, assetLoader);
  entity.worldW = world.w;
  entity.worldH = world.h;
  entity.solids = world.getSolids();
  return entity;
}

function startGame() {
  state = "play";
  player = createPlayer();
  combat = new Combat();
  hitStop = new HitStop();
  hud = new Hud();
  sparks = [];
  blood = [];
  startWave(1);
}

function startWave(n) {
  hud.wave = n;
  ninjas = spawner.spawnWave(min(2 + n, 8), player);
  hud.showMessage("WAVE " + n, 90);
}

function gameOver() {
  state = "over";
  hud.hp = 0;
}

function keyPressed() {
  if (keyCode === ENTER) {
    if (state === "menu" || state === "over") {
      startGame();
    }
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
    // rescue hostage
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
    // talk to sensei
    for (let s of senseis) {
      if (dist(s.pos.x, s.pos.y, player.pos.x, player.pos.y) < 80 && s.dialogueCooldown <= 0 && s.talkTimer <= 0) {
        s.talkTimer = 60;
        hud.setDialogue("Sensei: Seek balance within.");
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

    // update hostages
    for (let h of hostages) {
      h.worldW = world.w;
      h.worldH = world.h;
      h.solids = world.getSolids();
      h.update(player, hostages);
    }

    // update senseis
    for (let s of senseis) {
      s.update(player, senseis);
    }

    // single E prompt based on nearest interactable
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

    // update HUD zone and hidden status
    const currentZone = world.zoneAt(player.pos.x);
    hud.setZone(currentZone ? currentZone.name : "");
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
  }

  ninjas = ninjas.filter(ninja => !ninja.dead);
  sparks = sparks.filter(spark => spark.life > 0);
  blood = blood.filter(drop => drop.life > 0);

  if (state === "play" && !frozen && ninjas.length === 0) {
    startWave(hud.wave + 1);
  }

  hitStop.update();
}

function drawWorld() {
  camera = world.getOffset(player);

  world.showGround(camera);

  const layers = [];
  for (const prop of world.getDrawables()) {
    if (!world.isVisible(prop.pos.x - prop.w / 2, prop.pos.y - prop.h, prop.w, prop.h, camera)) continue;
    layers.push({ depth: prop.getDepth(), draw: () => prop.show() });
  }
  for (const ninja of ninjas) {
    if (!world.isVisible(ninja.pos.x - 32, ninja.pos.y - 48, 64, 80, camera)) continue;
    layers.push({ depth: ninja.pos.y + 20, draw: () => ninja.show() });
  }
  // hostages
  for (const h of hostages) {
    if (!world.isVisible(h.pos.x - h.r, h.pos.y - h.r, h.r * 2, h.r * 2, camera)) continue;
    layers.push({ depth: h.pos.y, draw: () => h.show() });
  }
  // senseis
  for (const s of senseis) {
    if (!world.isVisible(s.pos.x - s.r, s.pos.y - s.r, s.r * 2, s.r * 2, camera)) continue;
    layers.push({ depth: s.pos.y + 20, draw: () => s.show() });
  }
  for (const spark of sparks) {
    if (!world.isVisible(spark.pos.x - 12, spark.pos.y - 12, 24, 24, camera)) continue;
    layers.push({ depth: spark.pos.y, draw: () => spark.show() });
  }
  for (const drop of blood) {
    if (!world.isVisible(drop.pos.x - 12, drop.pos.y - 12, 24, 24, camera)) continue;
    layers.push({ depth: drop.pos.y, draw: () => drop.show() });
  }
  
  if (state !== "menu") {
    layers.push({ depth: player.pos.y + 20, draw: () => player.show() });
  }
  
  layers.sort((a, b) => a.depth - b.depth);

  push();
  translate(-camera.x, -camera.y);
  for (const layer of layers) {
    layer.draw();
  }

  if (state === "play" && combat.isParrying()) {
    push();
    noFill();
    stroke(120, 220, 255, 160);
    strokeWeight(2);
    circle(player.pos.x, player.pos.y, (player.r + 26) * 2);
    pop();
  }
  pop();

  world.showFx(camera);
}

function drawMenu() {
  push();
  textAlign(CENTER, CENTER);
  textFont("monospace");
  fill(255, 245, 230);
  textSize(48);
  text("KAGE: ARENA", width / 2, height * 0.38);
  fill(200, 210, 225);
  textSize(16);
  text("Press ENTER to begin", width / 2, height * 0.5);
  textSize(13);
  fill(150, 160, 175);
  text("WASD move   ·   K attack   ·   J parry", width / 2, height * 0.58);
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
  text("Press ENTER to restart", width / 2, height * 0.58);
  pop();
}

function draw() {
  background(11, 13, 16);
  sliders.apply(player, ninjas);
  world.update();

  if (state === "play") {
    updatePlay();
  }

  drawWorld();

  if (state === "menu") {
    drawMenu();
  } else if (state === "over") {
    drawGameOver();
    hud.show();
  } else {
    hud.show();
  }
}
