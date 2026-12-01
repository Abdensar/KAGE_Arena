class Obstacle extends Vehicle {
  constructor(x, y, r = 30, options = {}) {
    if (typeof r === "object" && r !== null) {
      options = r;
      r = options.r !== undefined ? options.r : 30;
    } else if (typeof r === "string") {
      options = { prop: r };
      r = options.r !== undefined ? options.r : 30;
    }
    super(x, y, 0, 0);
    this.r = r;
    this.assets = options.assets || (typeof assetLoader !== "undefined" ? assetLoader : null);
    this.prop = options.prop || null;
    this.image = this.prop && this.assets ? this.assets.getProp(this.prop) : null;
    this.isBush = options.isBush !== undefined ? options.isBush : !!(this.prop && this.prop.indexOf("bush") === 0);
    this.solid = options.solid !== undefined ? options.solid : !this.isBush;
    this.depthOffset = options.depthOffset || 0;

    const smallProp = this.prop === "bush_grass" || this.prop === "bush_moss" || this.prop === "crate" || this.prop === "pot";
    const imgW = this.image ? this.image.width : this.r * 2;
    const imgH = this.image ? this.image.height : this.r * 2;
    this.scale = options.scale !== undefined ? options.scale : (smallProp ? 3 : 1);
    this.w = options.w !== undefined ? options.w : imgW * this.scale;
    this.h = options.h !== undefined ? options.h : imgH * this.scale;

    const defaultBW = this.image ? Math.max(14, this.w * 0.55) : this.r * 2;
    const defaultBH = this.image ? Math.max(10, this.h * 0.22) : this.r * 2;
    this.bounds = options.bounds || {
      w: options.footprintW !== undefined ? options.footprintW : defaultBW,
      h: options.footprintH !== undefined ? options.footprintH : defaultBH
    };

    if (this.image && options.r === undefined) this.r = Math.max(12, this.bounds.w * 0.6);
  }

  getDepth() {
    return this.pos.y + this.depthOffset;
  }

  show() {
    if (!this.image) {
      push();
      translate(this.pos.x, this.pos.y);
      noStroke();
      fill(20, 22, 26);
      circle(3, 4, this.r * 2);
      fill(58, 64, 74);
      stroke(120, 132, 148);
      strokeWeight(2);
      circle(0, 0, this.r * 2);
      noFill();
      stroke(150, 162, 178, 120);
      strokeWeight(1);
      circle(0, 0, this.r * 1.25);
      pop();
      return;
    }

    push();
    noStroke();
    fill(0, 0, 0, 55);
    ellipse(this.pos.x, this.pos.y - 1, this.bounds.w * 0.9, max(6, this.bounds.h * 0.25));
    imageMode(CORNER);
    image(this.image, this.pos.x - this.w / 2, this.pos.y - this.h, this.w, this.h);
    pop();
  }
}
