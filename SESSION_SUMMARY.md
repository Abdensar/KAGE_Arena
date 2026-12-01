# KAGE_Arena Session Summary

## Current State: T41c complete (zone progression fully implemented)

### Completed Phases:
- **T41b fixes** (commit d6851c6): hostage obstacle avoidance, stealth hiding, off-screen exit stability
- **T41c zone progression** (3 commits: 8ea15f8, 6926001, be6f6dc):
  - `world.js`: per-zone layouts (hostages, senseis, spawnPoints, transitionMarker, bossSpawn), visual transition markers (glowing archways), getZoneLayout/getTransitionMarker/isAtTransition
  - `spawner.js`: zoneWaveConfig (Z1: 3×3, Z2: 4×3, Z3: 1 boss), findPointInZone(), spawnNextWave() (normal + boss), recordKill() per-zone, advanceZone(), getProgress()
  - `sketch.js`: Kaneki story Menu (state="menu"), zone state machine (play→transition→play→victory), startZone(), spawnNextWave(), checkZoneProgression(), triggerZoneComplete() (Sensei heal +30 HP + dialogue), victory screen, game over restart, V debug toggle

### Visual State (after pressing Enter):
- **Kaneki story Menu**: dimmed courtyard.jpg, story text, controls, V debug toggle
- **Zone 1 (Village Courtyard)**: 3 hostages, 2 senseis, 3 waves × 3 ninjas (9 guards)
- **Zone 2 (Bamboo Outskirts)**: 4 hostages, 1 sensei, 4 waves × 3 ninjas (12 guards)
- **Zone 3 (Crimson Shrine)**: Shogun boss (HP 50, power 20)
- **Transitions**: auto-advance after all guards dead + all hostages rescued → Sensei heals +30 HP + dialogue
- **Victory**: "YOU VICTORY" screen with score + guards killed, ENTER returns to Menu
- **Game Over**: ENTER restarts current zone
- **HUD**: zone name, HIDDEN badge, E prompt, dialogue, boss HP bar (Zone 3), REC dot
- **Debug V**: shows zone bounds, hide circle

### Test Status (all PASS):
- Smoke test: 18/18 PASS (`kage-e2e.mjs --smoke`)
- Fixes test: 13/13 PASS (`kage-fixes-test.mjs`)
- Stealth/obstacle test: 9/9 PASS (`kage-stealth-test.mjs`)
- No page exceptions, no console errors

### Pending Tasks (from TASKS.md):
- T41d: Combat balance — parry recoil ~4, shorter hurt, riposte 2 dmg (boss 20), power-scaled damage
- T41e: Damp hurt-state velocity — knockback settles ~20–30px instead of sliding
- T42: README.md
- T43: CREDITS.md
- T44: Deploy/GitHub Pages

### Zone Progression (implemented):
- **Zone 1 (Green/Courtyard)**: 3 waves × 3 ninjas (9 guards), 3 hostages, 2 senseis → kill all + rescue all → Sensei heals +30 HP + dialogue → Zone 2
- **Zone 2 (Grey/Outskirts)**: 4 waves × 3 ninjas (12 guards), 4 hostages, 1 sensei → kill all + rescue all → Sensei dialogue → Zone 3
- **Zone 3 (Crimson/Shrine)**: Shogun boss (HP 50, power 20), no hostages/senseis → defeat → Victory screen
- **Story Menu**: Kaneki story on dimmed courtyard.jpg, V debug toggle, Enter starts Zone 1

### Controls:
- WASD: Move
- K: Attack
- J: Parry
- E: Rescue hostage or talk to Sensei
- R: Start/stop recording (webm download)
- ENTER: Start game / advance transition / restart from menu/victory/over
- V: Debug toggle (Menu only)