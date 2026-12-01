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
- [x] T20 Copy assets — KAGE_CrimsonPath/assets/characters/{player,ninja}_atlas.png + _meta.json -> KAGE_Arena/assets/characters/
- [x] T21 Create `entities/assetLoader.js` — AssetLoader (load images+meta)
- [x] T22 Create `entities/animationController.js` — AnimationController (getFrameRect from meta)
- [x] T23 Edit @entities/player.js — sprite draw + animation (replace placeholder)
- [x] T24 Edit @entities/ninja.js — sprite draw + animation (replace placeholder)
- [x] T25 Edit @sketch.js — init loader, start game after load

## P7 — Recorder (70%)   gate: R downloads webm
- [x] T26 Create `systems/recorder.js` — Recorder (MediaRecorder start/stop/download)
- [x] T27 Edit @sketch.js — R key toggle

## P8A — Core systems & combat upgrades (gate: patrol→alert, stealth kill, hurt/knockback, boss-ready combat)
- [x] T28 Edit @entities/vehicle.js — add `worldBounds(w, h)` (clamp inside world, zero velocity at edges), `resolveObstacles(obstacles)` (AABB footprint push-out; circles stay for avoid), and steering debug helpers (`drawVector`, `showDebug`; cache desired in seek)
- [x] T29 Edit @entities/player.js — slash animation (Row 2) on K, hurt animation + knockback + red flash + i-frames, hidden alpha (bush), facing vector, world bounds + solid collision
- [x] T30 Edit @entities/ninja.js — patrol wander → vision cone → alert pursue (lost-sight timer), slash/hurt/death animations, multi-hit HP (3), attack cooldown, world bounds + collision
- [x] T31 Edit @systems/combat.js — stealth assassination (+200 when hidden/behind) vs multi-hit duel, enemy slash damage + player knockback, keep J parry, boss-aware hit handling
- [x] T31b Edit @entities/ninja.js — contact slash: start only when facing player within 40px + short windup lunge
- [x] T31c Edit @systems/combat.js — damage/parry only at true contact + facing (whiff behind); keep windup/riposte
- [x] T31d Edit @sketch.js — remove legacy 60px proximity damage, combat owns HP, sync hud hp/score, pass blood, drop player.edges() overwrite
- [x] T32 Edit @systems/sliders.js — fix bottom clipping: position panel at `height - 175`

## P8B — 2400×1400 scrollable village (gate: walk 3 zones, hide in bushes, solid props)
- [x] T33 Edit @entities/assetLoader.js — dynamic preload: 5 characters (atlas+meta: player, ninja, villager, captain, shogun), stone_tile.jpg, assets/props/*.png, assets/fx/*.png, courtyard.jpg (menu only); leaf_/snow/heart are horizontal strips — draw one frame, never the strip
- [x] T34 Edit @entities/obstacle.js — sprite props with base anchoring, scale (16×16 bush/crate/pot ×2.5–3), AABB base footprint + `r` for avoid, `isBush` hiding flag, depth-sorted `show()`
- [x] T35 Create `systems/world.js` (+ <script> in index.html) — 2400×1400, 3 zones (Village Courtyard → Bamboo Outskirts → Crimson Shrine), tiled stone ground + zone tints, hand-placed props, 6–8 hiding bushes, ambient fx (single strip frames), camera `getOffset(player)` clamped, `zoneAt()`/`isHiding()`, cull offscreen
- [x] T36 Edit @systems/spawner.js — finite zone-guard spawns: world/zone-aware points at zone edges/offscreen, clear of solids and bushes; stop using canvas width/height — harness PASS; visual confirmation at T41a

## P8C — Story, hostages, Sensei & Shogun (gate: world visible, rescue/heal flow, boss, victory)
- [x] T41a Edit @sketch.js — camera + World render + wiring: 2400×1400 tiled ground/props depth sort, player world placement/collision, culling, `spawner.setWorld(world)` + pass player — VISUAL GATE (world + zone-edge guards)
- [x] T37 Create `entities/hostage.js` (+ <script> in index.html) — Hostage extends Vehicle (villager atlas, idle/walk; E when near → rescued, `arrive()` to safety); code checkpoint, visible at T41b
- [x] T38 Create `entities/sensei.js` (+ <script> in index.html) — Sensei extends Vehicle (captain atlas, wander/idle; E to talk → heal +30 HP, dialogue + cooldown); code checkpoint, visible at T41b
- [x] T39 Create `entities/shogun.js` (+ <script> in index.html) — Shogun extends Ninja (shogun atlas; boss HP 50, power 20, pursue/slash/avoid); code checkpoint, visible at T41c
- [x] T40 Edit @systems/hud.js — zone subtitle, HIDDEN badge, E prompt, dialogue box, Shogun boss HP bar, victory screen (+ optional REC dot); code checkpoint, visible at T41b/c
- [x] T41b Edit @sketch.js — stealth wiring + Hostage/Sensei spawns, E interactions, HUD prompts — VISUAL GATE
- [ ] T41c Edit @systems/world.js — define zone-specific layouts: Village Courtyard (green tint, 3 hostages, 2 senseis, 3 waves, 8 guards), Bamboo Outskirts (grey tint, 4 hostages, 1 sensei, 4 waves, 10 guards), Crimson Shrine (red tint, 0 hostages, 0 sensei, Shogun boss only, 1 wave); add zone bounds + transition markers
- [ ] T41c2 Edit @systems/spawner.js — zoneWaveConfig: Zone 1 = 3 waves × 3 ninjas (9 total guards), Zone 2 = 4 waves × 3 ninjas (12 total guards), Zone 3 = 1 Shogun; spawn at zone edges; track guardsKilled per zone
- [ ] T41c3 Edit @sketch.js — Kaneki story Menu (courtyard.jpg dimmed, V debug toggle, no player sprite) + Enter → Zone 1 start; zone progression: clear Zone 1 (all guards dead + all hostages rescued) → Sensei heals +30 HP + dialogue → unlock Zone 2; clear Zone 2 (all guards dead + all hostages rescued) → unlock Zone 3; Zone 3 = Shogun boss; victory screen on boss death; Enter restarts — VISUAL GATE
- [ ] T41d Edit @systems/combat.js — balance: parry recoil ~4 + shorter hurt, riposte heavy 2 dmg (boss 20) not lethal, power-scaled damage — VISUAL GATE
- [ ] T41e Edit @entities/ninja.js — damp hurt-state velocity so parry/hit knockback settles (~20–30px) instead of sliding — VISUAL GATE

## P9 — Docs & deploy (gate: README + live URL)
- [ ] T42 Create `README.md` — desc + Kaneki's story + 7 steering behaviors + stealth/village + MON EXPERIENCE + IA disclosure
- [ ] T43 Create `CREDITS.md` — LPC + NinjaAdventure CC0 + Eastern_Themed_Set attribution
- [ ] T44 Deploy — final commit, push, enable GitHub Pages, verify live URL

(End of file - total 88 lines)