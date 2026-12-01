class AssetLoader {
  constructor(path = "assets/characters") {
    this.path = path;
    this.tilePath = "assets/tiles";
    this.propPath = "assets/props";
    this.fxPath = "assets/fx";
    this.zonePath = "assets/zones";
    this.characters = ["player", "ninja", "villager", "captain", "shogun"];
    this.props = [
      "bush_grass", "bush_moss", "crate", "pot", "statue",
      "fence_logs", "pillar", "tree", "tree_small", "tree_cluster",
      "house_red", "house_blue", "dojo_blue", "cabin", "watchtower"
    ];
    this.fx = ["fog", "heart", "leaf_pink", "leaf_green", "snow"];
    this.stripFx = ["heart", "leaf_pink", "leaf_green", "snow"];
    this.images = {};
    this.metas = {};
    this.pending = 0;
    this.ready = false;
  }

  load() {
    this.pending = this.characters.length * 2 + this.props.length + this.fx.length + 2;

    for (const name of this.characters) {
      loadImage(
        this.path + "/" + name + "_atlas.png",
        img => {
          this.images[name] = img;
          this.done();
        },
        () => this.fail(this.path + "/" + name + "_atlas.png")
      );
      loadJSON(
        this.path + "/" + name + "_meta.json",
        data => {
          this.metas[name] = data;
          this.done();
        },
        () => this.fail(this.path + "/" + name + "_meta.json")
      );
    }

    for (const name of this.props) {
      loadImage(
        this.propPath + "/" + name + ".png",
        img => {
          this.images["prop_" + name] = img;
          this.done();
        },
        () => this.fail(this.propPath + "/" + name + ".png")
      );
    }

    for (const name of this.fx) {
      loadImage(
        this.fxPath + "/" + name + ".png",
        img => {
          this.images["fx_" + name] = img;
          this.done();
        },
        () => this.fail(this.fxPath + "/" + name + ".png")
      );
    }

    loadImage(
      this.tilePath + "/stone_tile.jpg",
      img => {
        this.images.stone_tile = img;
        this.done();
      },
      () => this.fail(this.tilePath + "/stone_tile.jpg")
    );

    loadImage(
      this.zonePath + "/courtyard.jpg",
      img => {
        this.images.courtyard = img;
        this.done();
      },
      () => this.fail(this.zonePath + "/courtyard.jpg")
    );
  }

  done() {
    this.pending--;
    if (this.pending <= 0) this.ready = true;
  }

  fail(path) {
    console.warn("AssetLoader: missing " + path);
    this.done();
  }

  isReady() {
    return this.ready;
  }

  getImage(name) {
    return this.images[name];
  }

  getMeta(name) {
    return this.metas[name];
  }

  getProp(name) {
    return this.images["prop_" + name];
  }

  getFx(name) {
    return this.images["fx_" + name];
  }

  getTile(name) {
    return this.images[name];
  }

  getZone(name) {
    return this.images[name];
  }

  getStrip(name, frameIndex, frameWidth) {
    const img = this.getFx(name);
    if (!img) return null;
    const w = frameWidth || img.height;
    const frames = Math.max(1, Math.floor(img.width / w));
    const i = ((frameIndex % frames) + frames) % frames;
    return { img, x: i * w, y: 0, w, h: img.height };
  }
}
