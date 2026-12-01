# KAGE_Arena Session Prompt

## Current Session State
- **Progress**: T01–T41c complete (all passed); T41d–T44 pending
- **Next Task**: T41d (Combat balance: parry recoil, riposte damage, power scaling)
- **Server**: Start with `python -m http.server 8001` from KAGE_Arena directory
- **Verify**: Open http://localhost:8001, press ENTER, test gameplay

## Zone Progression (T41c COMPLETE)

### Zone 1 — Village Courtyard (Green tint)
- **Size**: 2400×1400 world, zone bounds 0–800 X
- **Waves**: 3 waves × 3 ninjas = 9 zone guards total (finite spawns at zone edges)
- **Hostages**: 3 villagers placed near ninja spawns
- **Sensei**: 2 senseis (captain sprite) wandering idle
- **Objective**: Kill all 9 guards + rescue all 3 hostages
- **Reward**: Sensei heals +30 HP + dialogue "Prepare for Bamboo Outskirts" → unlocks Zone 2
- **Transition**: Player walks to zone boundary marker → auto-transition

### Zone 2 — Bamboo Outskirts (Grey tint)
- **Zone bounds**: 800–1600 X
- **Waves**: 4 waves × 3 ninjas = 12 zone guards total
- **Hostages**: 4 villagers
- **Sensei**: 1 sensei (heal + dialogue "The Shogun awaits at Crimson Shrine")
- **Objective**: Kill all 12 guards + rescue all 4 hostages
- **Transition**: Auto-transition to Zone 3

### Zone 3 — Crimson Shrine (Red tint)
- **Zone bounds**: 1600–2400 X
- **Boss**: Shogun (HP 50, power 20) — 1 wave
- **Hostages**: 0
- **Sensei**: 0
- **Objective**: Defeat Shogun boss
- **Victory**: "YOU VICTORY" screen, Enter restarts from Kaneki story Menu

### Story Menu (Kaneki)
- **Start**: Courtyard.jpg dimmed, no player sprite, "V" debug toggle, Enter → Zone 1
- **Restart**: Victory screen → Enter → back to story Menu

## Current Code State (T41c Complete)

### Recent Changes:
- **world.js**: Per-zone layouts (hostages[], senseis[], spawnPoints[], transitionMarker, bossSpawn), visual transition markers (glowing archways), getZoneLayout(), getTransitionMarker(), isAtTransition()
- **spawner.js**: zoneWaveConfig (Z1: 3×3, Z2: 4×3, Z3: 1 boss), findPointInZone() uses zone.spawnPoints, spawnNextWave() handles normal + boss waves, recordKill() tracks per-zone kills, advanceZone(), getProgress()
- **sketch.js**: Kaneki story Menu (state="menu"), zone state machine (play→transition→play→victory), startZone(), spawnNextWave(), checkZoneProgression() (all waves + all guards dead + all hostages rescued), triggerZoneComplete() (Sensei heal +30 HP + dialogue), victory screen, game over restart zone, V debug toggle in Menu

### Entities Available:
- `entities/hostage.js` — Villager atlas (64px), idle/walk, E-key rescue → `rescued=true`, `exitTarget`, seeks off-screen left, avoids obstacles
- `entities/sensei.js` — Captain atlas (64px), wander/idle, E-key talk → heal +30 HP, dialogue + cooldown
- `entities/shogun.js` — Shogun atlas, extends Ninja, boss HP 50, power 20

### sketch.js Key Elements:
- `setup()`: initGame() creates player, combat, hud, spawner; world.zones[0] hostages/senseis
- `keyPressed()`: ENTER starts Zone 1 from menu, advances transition, restarts victory/over; V toggles debug in menu; E rescues/talks
- `updatePlay()`: player.hidden = world.isHiding(player); hostages/senseis get solids; checkZoneProgression()
- `drawWorld()`: depth-sorted render with camera culling, debug overlay (V key)
- `drawStory()`: Kaneki menu with dimmed courtyard.jpg, story text, controls
- `drawTransition()`: zone clear message + next zone name
- `drawVictory()`: victory screen with score + guards killed

### HUD (T40) Elements:
- Zone subtitle: "ZONE: Village Courtyard" / "ZONE: Bamboo Outskirts" / "ZONE: Crimson Shrine"
- HIDDEN badge: Red text when player in bush
- E prompt: "Press E to rescue" / "Press E to talk" at bottom center
- Boss HP bar: Top-right, shows Shogun HP (Zone 3)
- REC dot: Top-right red circle when recording
- Victory screen overlay

## Task T41d — Combat Balance (Visual Gate)

### Goals:
1. Parry recoil ~4 units (shorter knockback)
2. Shorter hurt animation/recovery
3. Riposte heavy: 2 damage (boss takes 20, not lethal)
4. Power-scaled damage: player power vs enemy power affects damage
5. Keep J parry window, hitstop freeze, stealth assassination (+200)

### Files to Edit:
- `systems/combat.js` — balance constants, damage calc, recoil, riposte logic

### Verification:
- Start server: `python -m http.server 8001`
- Open http://localhost:8001
- Play Zone 1: test parry feels responsive, knockback short
- Test riposte damage on normal ninja (3 HP → 1 hit kill) and Shogun (50 HP → multiple ripostes)
- Visual confirmation on localhost:8001

## Task T41e — Damp Hurt Velocity (Visual Gate)

### Goals:
1. Damp hurt-state velocity so parry/hit knockback settles (~20–30px) instead of sliding
2. Apply friction/damping when ninja/player in hurt state
3. Ensure knockback doesn't cause infinite slide

### Files to Edit:
- `entities/ninja.js` — add velocity damping in hurt state
- `entities/player.js` — add velocity damping in hurt/i-frame state

### Verification:
- Start server: `python -m http.server 8001`
- Open http://localhost:8001
- Get hit by ninja or parry: knockback should stop within ~30px
- Visual confirmation on localhost:8001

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
- **Combat balance not tuned**: T41d pending
- **Hurt velocity sliding**: T41e pending
- **Background plain until zone tints**: Done in T41c world.js
- **No story context visible**: Kaneki story Menu done in T41c

## Approval Protocol
- `node --check <filename>.js` → must pass (no syntax errors)
- `node "$env:TEMP\opencode\kage-e2e.mjs" --smoke` → 18/18 pass
- Visual verification → start server, play game, confirm feature works
- Report: `Visible now` / `Deferred (task id)`
- One task = one file only. Never edit files outside current task scope.