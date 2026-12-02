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
    this.zone = "";
    this.hidden = false;
    this.ePrompt = "";
    this.dialogue = "";
    this.dialogueTimer = 0;
    this.bossHp = null;
    this.victory = false;
    this.recording = false;
  }

  i18n(key, vars) {
    return I18N.t(key, vars);
  }

  update() {
    if (this.messageTimer > 0) this.messageTimer--;
    if (this.dialogueTimer > 0) {
      this.dialogueTimer--;
      if (this.dialogueTimer === 0) this.dialogue = "";
    }
  }

  showMessage(text, frames = 90) {
    this.message = text;
    this.messageTimer = frames;
  }

  setZone(zoneName) {
    this.zone = zoneName;
  }

  setHidden(hidden) {
    this.hidden = hidden;
  }

  setEPrompt(text) {
    this.ePrompt = text;
  }

  setDialogue(text, frames = 180) {
    this.dialogue = text;
    this.dialogueTimer = text ? frames : 0;
  }

  setBossHp(hp, maxHp) {
    this.bossHp = { hp, maxHp };
  }

  setVictory(win) {
    this.victory = win;
  }

  setRecording(recording) {
    this.recording = recording;
  }

  show() {
    push();
    noStroke();
    textFont("monospace");

    textAlign(LEFT, CENTER);
    textSize(12);
    fill(200, 210, 225);
    text(this.i18n("hud.hp"), 24, 26);
    fill(40, 20, 24);
    rect(24, 36, 220, 12, 3);
    fill(220, 60, 80);
    rect(24, 36, 220 * constrain(this.hp / this.maxHp, 0, 1), 12, 3);

    fill(200, 210, 225);
    text(this.i18n("hud.posture"), 24, 62);
    fill(40, 35, 20);
    rect(24, 72, 220, 8, 3);
    fill(235, 190, 70);
    rect(24, 72, 220 * constrain(this.posture / this.maxPosture, 0, 1), 8, 3);

    textAlign(RIGHT, TOP);
    textSize(16);
    fill(235, 240, 250);
    text(this.i18n("hud.wave", { n: this.wave }), width - 24, 24);
    textSize(12);
    fill(180, 190, 205);
    text(this.i18n("hud.score", { n: this.score }), width - 24, 50);

    if (this.messageTimer > 0) {
      textAlign(CENTER, CENTER);
      textSize(28);
      fill(255, 245, 220, min(this.messageTimer * 6, 255));
      text(this.message, width / 2, height * 0.28);
    }

    if (this.zone) {
      textAlign(CENTER, TOP);
      textSize(14);
      const zw = textWidth(this.zone);
      fill(0, 0, 0, 130);
      noStroke();
      rect(width / 2 - zw / 2 - 12, 18, zw + 24, 22, 6);
      fill(220, 230, 245);
      text(this.zone, width / 2, 24);
    }

    if (this.hidden) {
      fill(0, 200, 0, 120);
      noStroke();
      rectMode(CENTER);
      rect(width / 2, height - 40, 120, 24, 4);
      fill(255);
      textAlign(CENTER, CENTER);
      text(this.i18n("hud.hidden"), width / 2, height - 40);
    }

    if (this.ePrompt) {
      textAlign(CENTER, BOTTOM);
      textSize(16);
      fill(255, 255, 0);
      text(this.ePrompt, width / 2, height - 20);
    }

    if (this.dialogue) {
      textAlign(CENTER, CENTER);
      textSize(20);
      fill(255, 255, 255, 200);
      const boxW = 300;
      const boxH = 80;
      const x = width / 2 - boxW / 2;
      const y = height / 2 - boxH / 2;
      fill(0, 0, 0, 180);
      rect(x, y, boxW, boxH);
      fill(255, 255, 0);
      text(this.dialogue, width / 2, y + boxH / 2);
    }

    if (this.bossHp) {
      const barX = width - 150;
      const barY = 26;
      const barW = 130;
      const barH = 12;
      fill(40, 20, 20);
      rect(barX, barY, barW, barH, 3);
      fill(255, 0, 0);
      rect(barX, barY, (this.bossHp.hp / this.bossHp.maxHp) * barW, barH, 3);
      fill(255);
      textSize(12);
      textAlign(LEFT, CENTER);
      text(this.i18n("hud.bossHp"), barX, barY - 4);
      text(`${this.bossHp.hp}/${this.bossHp.maxHp}`, barX + barW + 4, barY);
    }

    if (this.victory) {
      fill(0, 0, 0, 200);
      rectMode(CENTER);
      rect(width / 2, height / 2, 400, 200, 12);
      fill(255, 255, 0);
      textAlign(CENTER, CENTER);
      textSize(32);
      text(this.i18n("hud.victory"), width / 2, height / 2 - 20);
      textSize(16);
      text(this.i18n("hud.restart"), width / 2, height / 2 + 20);
    }

    if (this.recording) {
      fill(255, 0, 0);
      noStroke();
      ellipseMode(CENTER);
      ellipse(width - 30, 30, 12);
    }

    pop();
  }
}
