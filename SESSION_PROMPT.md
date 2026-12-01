# KAGE_Arena Session Prompt

## Current Session State
- **Progress**: T01–T41b complete (all passed)
- **Next Task**: T41c (Visual Gate - Zone progression)
- **Server**: Start with `python -m http.server 8001` from KAGE_Arena directory
- **Verify**: Open http://localhost:8001, press ENTER, test gameplay

## Zone Progression Story (Design Plan)

### Zone 1 (Green/Courtyard)
- **Enemies**: 3 "wives" (specific ninja types)
- **Objective**: Defeat all 3 wives
- **After defeat**: Sensei appears at center to heal/guide player
- **Sensei**: Only appears in Zone 1 (zone restriction in T41e)
- **Hostages**: 2 villagers at (400, 700); can be rescued with E key
- **Goal**: Defeat 3 wives → Sensei appears → Player proceeds to Zone 2

### Zone 2 (Village)
- **Enemies**: New ninja types, bush-hiding guards
- **Objects**: Huts, tree props, bush hiding spots
- **Hostage mechanic**: Rescued hostages follow player to safety zones
- **Goal**: Navigate village, rescue hostages, prepare for Zone 3

### Zone 3 (Crimson Shrine)
- **Boss**: Shogun (HP 50, power 20)
- **Objective**: Defeat Shogun boss battle
- **Victory**: "YOU VICTORY" screen, credits or game complete
- **HUD**: Shogun boss HP bar (T40 code), victory screen

## Current Code State (T41b Complete)

### Entities Available:
- `entities/hostage.js` - Villager sprite, E-key rescue, `rescued` flag
- `entities/sensei.js` - Captain sprite, E-key heal, `dead` state, `talkTimer`
- `entities/shogun.js` - Shogun atlas, boss HP 50, power 20

### sketch.js Key Elements:
- Line 5: `let sensei = null;` + initialized in `setup()` (line 34)
- Lines 40-48: 2 hostages at positions (400, 700) and (600, 700)
- Lines 109-126: E-key handler for sensei heal + hostage rescue
- Lines 190-199: Drawing loops for hostages + sensei in `drawWorld()`
- HUD: `hud.setDialogue()` for "Sensei healed +30 HP" and "Hostage rescued!"

### HUD (T40) Elements:
- Zone subtitle: "ZONE: Village Courtyard" / "ZONE: Bamboo Outskirts" / "ZONE: Crimson Shrine"
- HIDDEN badge: Red text when player in bush/i-frames
- E prompt: "E - Interact" at bottom center
- Boss HP bar: Top-right, shows Shogun HP (Zone 3)
- REC dot: Top-right red circle when recording

## Task T41c - Zone Progression (Visual Gate)

### Goals:
1. Add zone transition trigger (complete Zone 1 → enter Zone 2)
2. Restrict Sensei to Zone 1 only (T41e logic)
3. Place Shogun boss in Zone 3
4. Add Kaneki story Menu (courtyard.jpg dimmed, no player sprite)
5. Add V debug toggle
6. Victory/restart flow

### Files to Edit:
- `sketch.js` - Zone transition logic, zone restriction, boss placement
- `world.js` - Zone-aware spawning (already T35), zone tint colors
- `index.html` - No changes needed (already has all scripts)

### Verification:
- Start server: `python -m http.server 8001`
- Open http://localhost:8001
- Play Zone 1: Defeat 3 wives → Sensei appears at center
- Press transition trigger → Zone 2 loads with new background
- Zone 3: Shogun boss appears, HP bar visible
- Victory screen after Shogun defeat

## Task T41d - Hostage Follow AI

### Goals:
1. When `hostage.rescued = true`, set `hostage.isFollowing = true`
2. In `hostage.update()`, add follow behavior: seek player's position
3. Add `followSafetyPos()` - hostage follows player until zone change or safety
4. Scale hostage sprite to 48×48 for better visibility (T41d)
5. Hostage should NOT slide/stall - smooth following movement

### Files to Edit:
- `entities/hostage.js` - Add `isFollowing`, `followSafetyPos()`, sprite scale
- `sketch.js` - Update hostage references in `updatePlay()` if needed

### Verification:
- Rescue a hostage with E key
- Hostage should follow player position smoothly
- Hostage should NOT remain static - should move toward safety
- Visual confirmation on localhost:8001

## Task T41e - Sensei Zone Restriction

### Goals:
1. Add `zoneId` tracking to Sensei (1=Zone1, 2=Zone2, 3=Zone3)
2. Sensei only spawns/appears in Zone 1 (Green/Courtyard)
3. Add `showZoneRestriction()` - hide Sensei sprite in Zones 2-3
4. Sensei wanders idle until wives defeated, then appears to guide
5. Dialogue changes based on zone: Zone 1 = "Follow me to village" / Zones 2-3 = "Already guided"

### Files to Edit:
- `entities/sensei.js` - Add `zoneId` property, zone restriction logic
- `sketch.js` - Zone tracking integration, Sensei spawn conditions

### Verification:
- Play Zone 1: Sensei appears at center, E gives heal dialogue
- Transition to Zone 2: Sensei disappears or becomes non-interactive
- Transition to Zone 3: Sensei disappears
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
- **Hostage static after rescue**: Being addressed in T41d (follow AI)
- **Sensei zone restriction**: Being addressed in T41e  
- **Zone transitions**: Being addressed in T41c
- **Background appears plain**: Expected until T41c zone tints implemented
- **No story context**: T42 (README) will document Kaneki's story

## Approval Protocol
- `node --check <filename>.js` → must pass (no syntax errors)
- `node "$env:TEMP\opencode\kage-e2e.mjs" --smoke` → 18/18 pass
- Visual verification → start server, play game, confirm feature works
- Report: `Visible now / Deferred (task id)`
- One task = one file only. Never edit files outside current task scope.