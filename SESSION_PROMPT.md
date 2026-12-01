# KAGE_Arena Session Prompt

## Current Session State
- **Progress**: T01–T41b complete (all passed); T41c–T44 pending
- **Next Task**: T41c (Zone 1: 3 waves + 3 hostages → Sensei heal/dialogue → Zone 2)
- **Server**: Start with `python -m http.server 8001` from KAGE_Arena directory
- **Verify**: Open http://localhost:8001, press ENTER, test gameplay

## Zone Progression Story (Design Plan — from TASKS.md T41c..T41c3)

### Zone 1 — Village Courtyard (Green tint)
- **Size**: 2400×1400 world, zone bounds ~0–800 X
- **Waves**: 3 waves × 3 ninjas = 9 zone guards total (finite spawns at zone edges)
- **Hostages**: 3 villagers placed near ninja spawns
- **Sensei**: 2 senseis (captain sprite) wandering idle
- **Objective**: Kill all 9 guards + rescue all 3 hostages
- **Reward**: Sensei heals +30 HP + dialogue "Prepare for Bamboo Outskirts" → unlocks Zone 2
- **Transition**: Player walks to zone boundary marker → camera pans / state changes

### Zone 2 — Bamboo Outskirts (Grey tint)
- **Zone bounds**: ~800–1600 X
- **Waves**: 4 waves × 3 ninjas = 12 zone guards total
- **Hostages**: 4 villagers
- **Sensei**: 1 sensei (heal + dialogue "The Shogun awaits at Crimson Shrine")
- **Objective**: Kill all 12 guards + rescue all 4 hostages
- **Transition**: Zone boundary → Zone 3

### Zone 3 — Crimson Shrine (Red tint)
- **Zone bounds**: ~1600–2400 X
- **Boss**: Shogun (HP 50, power 20) — 1 wave
- **Hostages**: 0
- **Sensei**: 0
- **Objective**: Defeat Shogun boss
- **Victory**: "YOU VICTORY" screen, Enter restarts from Kaneki story Menu

### Story Menu (Kaneki)
- **Start**: Courtyard.jpg dimmed, no player sprite, "V" debug toggle, Enter → Zone 1
- **Restart**: Victory screen → Enter → back to story Menu

## Current Code State (T41b Complete + Recent Fixes)

### Recent Fixes (commit d6851c6):
- **hostage.js**: `exitTarget` fixed at rescue (no runaway y), `avoid(solids)` + `resolveObstacles(solids)` in rescued branch, 64px sprite, `alive` flag
- **sensei.js**: `alive` flag, `pickWanderTarget()`, `facing`/`direction`, walk/idle anim 64px, maxSpeed 1.0
- **sketch.js**: `player.hidden = world.isHiding(player)` before ninja update; `h.solids = world.getSolids()` each frame; `h.exitTarget = createVector(-200, h.pos.y)` on rescue
- **world.js**: `isHiding()` rewritten to use bush visual footprint (generous, consistent) — player hidden when standing in/behind bush
- **hud.js**: Zone subtitle, HIDDEN badge, E prompt, dialogue box, boss HP bar, victory screen, REC dot

### Entities Available:
- `entities/hostage.js` — Villager atlas (64px), idle/walk, E-key rescue → `rescued=true`, `exitTarget`, seeks off-screen left, avoids obstacles
- `entities/sensei.js` — Captain atlas (64px), wander/idle, E-key talk → heal +30 HP, dialogue + cooldown
- `entities/shogun.js` — Shogun atlas, extends Ninja, boss HP 50, power 20

### sketch.js Key Elements:
- `setup()`: 3 hostages at (400,500), (800,500), (600,300); 2 senseis at (250,820), (650,850)
- `keyPressed()`: E rescues hostage (score +100) or talks to sensei (heal +30, dialogue)
- `updatePlay()`: `player.hidden = world.isHiding(player)`; hostages/senseis get `solids` each frame
- `drawWorld()`: Depth-sorted render with camera culling

### HUD (T40) Elements:
- Zone subtitle: "ZONE: Village Courtyard" / "ZONE: Bamboo Outskirts" / "ZONE: Crimson Shrine"
- HIDDEN badge: Red text when player in bush
- E prompt: "Press E to rescue" / "Press E to talk" at bottom center
- Boss HP bar: Top-right, shows Shogun HP (Zone 3)
- REC dot: Top-right red circle when recording
- Victory screen overlay

## Task T41c — Zone Progression (Visual Gate)

### Goals:
1. `world.js` T41c: Define zone-specific layouts (bounds, tint, hostages, senseis, waves, guards) + transition markers
2. `spawner.js` T41c2: ZoneWaveConfig — Zone 1 = 3 waves × 3 (9 guards), Zone 2 = 4 waves × 3 (12 guards), Zone 3 = 1 Shogun; track guardsKilled per zone
3. `sketch.js` T41c3: Kaneki story Menu (courtyard.jpg dimmed, V debug toggle), Enter → Zone 1; zone progression logic (clear guards + hostages → Sensei heal/dialogue → unlock next zone); victory/restart

### Files to Edit (in order to avoid undefined deps):
1. `systems/world.js` — Add zone layouts, transition markers, tint colors
2. `systems/spawner.js` — Add zoneWaveConfig, per-zone spawn points, guardsKilled tracking
3. `sketch.js` — Story Menu state, zone state machine, Sensei heal/dialogue trigger, zone transition, victory screen

### Verification:
- Start server: `python -m http.server 8001`
- Open http://localhost:8001 → Story Menu (dimmed courtyard.jpg, V toggle works)
- Press ENTER → Zone 1 loads, 3 hostages, 2 senseis, 3 waves spawn sequentially
- Kill 9 guards + rescue 3 hostages → Sensei heals +30 HP + dialogue → Zone 2 unlocks
- Zone 2: 4 waves × 3, 4 hostages, 1 sensei → clear → Zone 3
- Zone 3: Shogun boss, HP bar → defeat → Victory screen → Enter → back to Menu

## How to Start Each New Session

1. **Update task status** in TASKS.md (tick completed tasks)
2. **Update HANDOFF.md** with current progress + next task
3. **Run syntax check**: `node --check sketch.js` (or target file)
4. **Run tests**: `node "$env:TEMP\opencode\kage-e2e.mjs" --smoke` (18/18 must pass)
5. **Start server**: `cd KAGE_Arena && python -m http.server 8001`
6. **Open browser**: http://localhost:8001
7. **Press ENTER** to start game
8. **Test current feature** based on task description
9. **Report**: `Visible now` (if works) or `Deferred (task id)` (if issues)

### Common Startup Commands:
```powershell
# Navigate to game directory
cd "C:\Users\HP\Desktop\opencode\reader\KAGE_Arena"

# Start local server
python -m http.server 8001

# Or if python not available, use other HTTP server
# npx http-server -p 8001  (if node_modules installed)

# Verify code syntax
node --check entities/hostage.js
node --check entities/sensei.js
node --check sketch.js

# Run e2e tests
node "$env:TEMP\opencode\kage-e2e.mjs" --smoke
```

## Known Issues & Workarounds
- **Zone progression not implemented**: T41c..T41c3 pending
- **Sensei zone restriction**: Will be handled in T41c zone logic (Sensei only in Zone 1/2)
- **Background plain until zone tints**: T41c world.js adds tints
- **No story context visible**: Kaneki story Menu in T41c3

## Approval Protocol
- `node --check <filename>.js` → must pass (no syntax errors)
- `node "$env:TEMP\opencode\kage-e2e.mjs" --smoke` → 18/18 pass
- Visual verification → start server, play game, confirm feature works
- Report: `Visible now` / `Deferred (task id)`
- One task = one file only. Never edit files outside current task scope.