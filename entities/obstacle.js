const PROP_PROFILES = {
  house_red: { w: 0.84, h: 0.28, footprintH: 36, offsetY: -36 },
  house_blue: { w: 0.92, h: 0.28, footprintH: 36, offsetY: -36, offsetX: 0.0395 },
  dojo_blue: { w: 0.96, h: 0.25, footprintH: 40, offsetY: -40 },
  cabin: { w: 0.90, h: 0.32, footprintH: 34, offsetY: -34 },
  watchtower: { w: 0.92, h: 0.25, footprintH: 36, offsetY: -36 },
  tree: { w: 0.20, h: 0.09, offsetX: 0.0675, trimRight: 4 },
  tree_small: { w: 0.55, h: 0.18 },
  tree_cluster: { w: 0.72, h: 0.14 },
  fence_logs: { w: 0.96, h: 0.16 },
  crate: { w: 0.95, h: 0.35 },
  pot: { w: 0.70, h: 0.30 },
  statue: { w: 0.86, h: 0.13 },
  pillar: { w: 0.95, h: 0.13 },
  bush_grass: { w: 0.70, h: 0.40 },
  bush_moss: { w: 0.70, h: 0.40 }
};

const FULL_SOLID_PROPS = {
  house_red: true,
  house_blue: true,
  dojo_blue: true,
  cabin: true,
  watchtower: true
};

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
    this.fullSolid = options.fullSolid !== undefined ? options.fullSolid : !!FULL_SOLID_PROPS[this.prop];
    this.depthOffset = options.depthOffset || 0;

    const smallProp = this.prop === "bush_grass" || this.prop === "bush_moss" || this.prop === "crate" || this.prop === "pot";
    const imgW = this.image ? this.image.width : this.r * 2;
    const imgH = this.image ? this.image.height : this.r * 2;
    this.scale = options.scale !== undefined ? options.scale : (smallProp ? 3 : 1);
    this.w = options.w !== undefined ? options.w : imgW * this.scale;
    this.h = options.h !== undefined ? options.h : imgH * this.scale;

    const profile = PROP_PROFILES[this.prop] || { w: 0.55, h: 0.15 };
    this.trimRight = profile.trimRight || 0;
    const defaultBW = this.image ? Math.max(14, this.w * profile.w) : this.r * 2;
    const defaultBH = this.image ? Math.max(10, profile.footprintH !== undefined ? profile.footprintH : this.h * profile.h) : this.r * 2;
    const profileX = profile.offsetX ? this.w * profile.offsetX : 0;
    const footW = options.footprintW !== undefined ? options.footprintW : defaultBW;
    const footH = options.footprintH !== undefined ? options.footprintH : defaultBH;
    if (options.bounds) {
      this.bounds = {
        w: options.bounds.w,
        h: options.bounds.h,
        offsetX: options.bounds.offsetX !== undefined ? options.bounds.offsetX : profileX,
        offsetY: options.bounds.offsetY !== undefined
          ? options.bounds.offsetY
          : profile.offsetY !== undefined ? profile.offsetY : (this.image ? -options.bounds.h / 2 : 0)
      };
    } else {
      this.bounds = {
        w: footW,
        h: footH,
        offsetX: options.footprintX !== undefined ? options.footprintX : profileX,
        offsetY: options.footprintY !== undefined
          ? options.footprintY
          : profile.offsetY !== undefined ? profile.offsetY : (this.image ? -footH / 2 : 0)
      };
    }

    if (this.image && options.r === undefined) {
      this.r = Math.max(10, Math.min(this.bounds.w, this.bounds.h) * 0.5);
    }
  }

  getDepth() {
    return this.pos.y + this.depthOffset;
  }

  getCollisionRect() {
    if (this.fullSolid) {
      return {
        x: this.pos.x,
        y: this.pos.y - this.h / 2,
        w: this.w,
        h: this.h
      };
    }
    const bounds = this.bounds || { w: this.r * 2, h: this.r * 2 };
    return {
      x: this.pos.x + (bounds.offsetX || 0),
      y: this.pos.y + (bounds.offsetY || 0),
      w: bounds.w,
      h: bounds.h
    };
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
    ellipse(this.pos.x + (this.bounds.offsetX || 0), this.pos.y - 1, this.bounds.w * 0.9, max(6, this.bounds.h * 0.25));
    imageMode(CORNER);
    const srcW = this.image.width - this.trimRight;
    const drawW = this.trimRight ? srcW * this.scale : this.w;
    image(this.image, this.pos.x - this.w / 2, this.pos.y - this.h, drawW, this.h, 0, 0, srcW, this.image.height);
    pop();
  }
}

