let player;
let obstacles = [];
let ninjas = [];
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

function preload() {
  assetLoader = new AssetLoader();
  assetLoader.load();
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  player = new Player(width / 2, height / 2, assetLoader);
  obstacles = [
    new Obstacle(width * 0.25, height * 0.3, 55),
    new Obstacle(width * 0.72, height * 0.55, 70),
    new Obstacle(width * 0.45, height * 0.78, 45)
  ];
  spawner = new Spawner();
  combat = new Combat();
  hitStop = new HitStop();
  hud = new Hud();
  sliders = new Sliders();
  recorder = new Recorder();
}

function startGame() {
  state = "play";
  player = new Player(width / 2, height / 2, assetLoader);
  combat = new Combat();
  hitStop = new HitStop();
  hud = new Hud();
  sparks = [];
  blood = [];
  startWave(1);
}

function startWave(n) {
  hud.wave = n;
  ninjas = spawner.spawnWave(min(2 + n, 8));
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
}

function updatePlay() {
  const frozen = hitStop.getDeltaTime() === 0;

  if (!frozen) {
    player.handleInput();
    player.update();

    for (let ninja of ninjas) {
      ninja.update(player, ninjas, obstacles);
    }

    const hpBefore = hud.hp;
    combat.update(player, ninjas, hitStop, sparks, blood);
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
  for (let obstacle of obstacles) {
    obstacle.show();
  }
  for (let ninja of ninjas) {
    ninja.show();
  }
  for (let spark of sparks) {
    spark.show();
  }
  for (let drop of blood) {
    drop.show();
  }
  player.show();

  if (state === "play" && combat.isParrying()) {
    push();
    noFill();
    stroke(120, 220, 255, 160);
    strokeWeight(2);
    circle(player.pos.x, player.pos.y, (player.r + 26) * 2);
    pop();
  }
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
