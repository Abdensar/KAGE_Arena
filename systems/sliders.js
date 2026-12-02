class Sliders {
  constructor() {
    this.panel = createDiv("");
    this.panel.position(20, height - 175);
    this.panel.style('font', '11px monospace');
    this.panel.style('color', '#c8d2e0');
    this.panel.style('background', 'rgba(10, 12, 16, 0.7)');
    this.panel.style('padding', '8px 10px');
    this.panel.style('border-radius', '6px');

    this.speed = this.makeRow("player maxSpeed", 1, 10, 5, 0.1);
    this.force = this.makeRow("player maxForce", 0.05, 1, 0.3, 0.01);
    this.pursuit = this.makeRow("ninja pursuit", 0, 2, 1, 0.05);
    this.separation = this.makeRow("ninja separation", 0, 2, 1, 0.05);

    this.visible = true;
    this.setVisible(false);
  }

  setVisible(on) {
    if (!this.panel) return;
    if (on) this.panel.show();
    else this.panel.hide();
    this.visible = on;
  }

  makeRow(label, min, max, value, step) {
    const labelEl = createDiv(label);
    labelEl.parent(this.panel);
    labelEl.style('margin-top', '4px');

    const slider = createSlider(min, max, value, step);
    slider.parent(this.panel);
    slider.style('width', '150px');
    return slider;
  }

  apply(player, ninjas) {
    player.maxSpeed = this.speed.value();
    player.maxForce = this.force.value();

    const pursuit = this.pursuit.value();
    const separation = this.separation.value();

    for (let ninja of ninjas) {
      if (!ninja.sliderPatched) {
        const basePursue = ninja.pursue.bind(ninja);
        const baseSeparate = ninja.separate.bind(ninja);
        ninja.pursue = target => basePursue(target).mult(ninja.pursuitScale);
        ninja.separate = (others, override) => baseSeparate(others, override).mult(ninja.separationScale);
        ninja.sliderPatched = true;
      }
      ninja.pursuitScale = pursuit;
      ninja.separationScale = separation;
    }
  }
}
