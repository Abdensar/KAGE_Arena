class HitStop {
  constructor(duration = 8) {
    this.duration = duration;
    this.timer = 0;
  }

  trigger(frames = this.duration) {
    this.timer = frames;
  }

  update() {
    if (this.timer > 0) this.timer--;
  }

  getDeltaTime() {
    return this.timer > 0 ? 0 : 1;
  }
}
