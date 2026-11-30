class AnimationController {
  constructor(meta) {
    this.meta = meta;
  }

  getFrameRect(animation, direction, frame = 0) {
    const anim = this.meta.animations[animation] || this.meta.animations.idle;
    const dir = anim.directions[direction] || anim.directions.down;
    const index = ((frame % dir.frame_count) + dir.frame_count) % dir.frame_count;
    return {
      x: (dir.start_col + index) * this.meta.frame_width,
      y: anim.row * this.meta.frame_height,
      w: this.meta.frame_width,
      h: this.meta.frame_height
    };
  }

  getFrameCount(animation, direction) {
    const anim = this.meta.animations[animation] || this.meta.animations.idle;
    const dir = anim.directions[direction] || anim.directions.down;
    return dir.frame_count;
  }
}
