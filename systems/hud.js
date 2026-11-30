class Hud {
  constructor() {
    this.maxHp = 100;
    this.hp = 100;
    this.maxPosture = 100;
    this.posture = 0;
    this.wave = 1;
    this.score = 0;
    this.message = "";
    this.messageTimer = 0;
  }

  update() {
    if (this.messageTimer > 0) this.messageTimer--;
  }

  showMessage(text, frames = 90) {
    this.message = text;
    this.messageTimer = frames;
  }

  show() {
    push();
    noStroke();
    textFont("monospace");

    textAlign(LEFT, CENTER);
    textSize(12);
    fill(200, 210, 225);
    text("HP", 24, 26);
    fill(40, 20, 24);
    rect(24, 36, 220, 12, 3);
    fill(220, 60, 80);
    rect(24, 36, 220 * constrain(this.hp / this.maxHp, 0, 1), 12, 3);

    fill(200, 210, 225);
    text("POSTURE", 24, 62);
    fill(40, 35, 20);
    rect(24, 72, 220, 8, 3);
    fill(235, 190, 70);
    rect(24, 72, 220 * constrain(this.posture / this.maxPosture, 0, 1), 8, 3);

    textAlign(RIGHT, TOP);
    textSize(16);
    fill(235, 240, 250);
    text("WAVE " + this.wave, width - 24, 24);
    textSize(12);
    fill(180, 190, 205);
    text("SCORE " + this.score, width - 24, 50);

    if (this.messageTimer > 0) {
      textAlign(CENTER, CENTER);
      textSize(28);
      fill(255, 245, 220, min(this.messageTimer * 6, 255));
      text(this.message, width / 2, height * 0.28);
    }

    pop();
  }
}
