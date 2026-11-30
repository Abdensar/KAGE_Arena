class AssetLoader {
  constructor(path = "assets/characters") {
    this.path = path;
    this.images = {};
    this.metas = {};
    this.pending = 4;
    this.ready = false;
  }

  load() {
    loadImage(this.path + "/player_atlas.png", img => {
      this.images.player = img;
      this.done();
    });
    loadImage(this.path + "/ninja_atlas.png", img => {
      this.images.ninja = img;
      this.done();
    });
    loadJSON(this.path + "/player_meta.json", data => {
      this.metas.player = data;
      this.done();
    });
    loadJSON(this.path + "/ninja_meta.json", data => {
      this.metas.ninja = data;
      this.done();
    });
  }

  done() {
    this.pending--;
    if (this.pending <= 0) this.ready = true;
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
}
