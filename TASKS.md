# TASKS — KAGE_Arena
Legend: [ ] todo · [x] done · each task touches ONE file. @file = read that file first.
NOTE: Every task that creates entities/*.js or systems/*.js also adds a <script> tag to index.html — same task, not separate.

## P0 — Arena scaffold (5%)   gate: styled arena + triangle player, console clean
- [x] T01 Create `index.html` — p5 CDN + <script> order: vehicle, obstacle, player, sketch
- [x] T02 Create `entities/vehicle.js` — Vehicle base matching prof's common/vehicle.js signatures: `constructor(x,y,maxSpeed,maxForce)`, `applyForce(f)`, `update()` (pure Euler, NO dt), `seek(target, arrival=false, d=0)`, `arrive(target, d=0)` (delegates to seek), `flee(target)`, `pursue(vehicle)`, `evade(vehicle)` (= pursue·-1), `separate(vehicles, override=null)`, `avoid(avoidables)`, `edges()` (wrap at width+r), `show()`. No other methods yet.
- [x] T03 Create `entities/obstacle.js` — Obstacle extends Vehicle (static circle, r, show)
- [x] T04 Create `entities/player.js` — Player extends Vehicle (ctor only, placeholder show)
- [x] T05 Create `sketch.js` — canvas, 3 obstacles, 1 player, draw loop + edges

## P1 — Player steering (15%)   gate: smooth inertia, faces dir, wraps edges
- [x] T06 Edit @entities/player.js — add handleInput(WASD seek) + braking + update()
- [x] T07 Edit @sketch.js — call player.handleInput() each frame

## P2 — Enemy AI + waves (25%)   gate: ninjas pursue, separate, avoid rocks
- [x] T08 Create `entities/ninja.js` — Ninja extends Vehicle (pursue+separate+avoid, state machine)
- [x] T09 Create `systems/spawner.js` — Spawner (spawnWave from edges)
- [x] T10 Edit @sketch.js — update/draw/remove ninjas, call spawner

## P3 — Combat/parry (35%)   gate: K kills w/ spark+blood+freeze, J parries
- [x] T11 Create `systems/hitStop.js` — HitStop class (trigger/update/getDeltaTime)
- [x] T12 Create `entities/spark.js` — Spark extends Vehicle (fade particle)
- [x] T13 Create `entities/blood.js` — Blood extends Vehicle (fade particle)
- [x] T14 Create `systems/combat.js` — Combat (distance hits, parry window, hitstop)
- [x] T15 Edit @sketch.js — wire combat + K/J in keyPressed. HitStop FREEZES all updates (skip update calls when active) — does NOT scale dt (Vehicle.update takes no dt).

## P4 — HUD/game loop (45%)   gate: waves advance, hp depletes, game over+restart
- [x] T16 Create `systems/hud.js` — Hud (hp/posture bars, wave, score, messages)
- [x] T17 Edit @sketch.js — state machine (menu/play/over) + wave progression + hud

## P5 — Sliders (50%)   gate: 4 sliders live-change behavior
- [x] T18 Create `systems/sliders.js` — Sliders (player maxSpeed/maxForce, pursuit, separation)
- [x] T19 Edit @sketch.js — init sliders, apply values each frame

## P6 — LPC sprites (65%)   gate: samurai+ninja sprites animate 4-dir
- [ ] T20 Copy assets — KAGE_CrimsonPath/assets/characters/{player,ninja}_atlas.png + _meta.json -> KAGE_Arena/assets/characters/
- [ ] T21 Create `entities/assetLoader.js` — AssetLoader (load images+meta)
- [ ] T22 Create `entities/animationController.js` — AnimationController (getFrameRect from meta)
- [ ] T23 Edit @entities/player.js — sprite draw + animation (replace placeholder)
- [ ] T24 Edit @entities/ninja.js — sprite draw + animation (replace placeholder)
- [ ] T25 Edit @sketch.js — init loader, start game after load

## P7 — Recorder (70%)   gate: R downloads webm
- [ ] T26 Create `systems/recorder.js` — Recorder (MediaRecorder start/stop/download)
- [ ] T27 Edit @sketch.js — R key toggle

## P8 — Docs (80%)   gate: README has MON EXPERIENCE + IA disclosure
- [ ] T28 Create `README.md` — desc + MON EXPERIENCE (why/behaviors/tuning/difficulties/proud/IA)
- [ ] T29 Create `CREDITS.md` — LPC attribution

## P9 — Deploy (90%)   gate: live URL playable
- [ ] T30 Deploy — git init, commit, push, enable GitHub Pages, verify URL

## P10 — Polish + bonus (100%)
- [ ] T31 Edit @sketch.js — steering-vector debug overlay (toggle key)
- [ ] T32 Edit @entities/vehicle.js — debug draw helpers
- [ ] OPT: brute.js (flee), trails, sound, tiny NN brain — only if time remains
