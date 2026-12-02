# HANDOFF — KAGE_Arena
STATUS: P8C complete + visual polish; E2E 25/25 PASS (--all)
NEXT TASK: T42 (README) -> T43 (CREDITS) -> T44 (deploy)
DONE: T01–T39 + T41a–T41j + visual fixes (sliders hidden unless V, clean menu, barground 512px tiles, zone spawns, zone camera clamp, pause P/Esc/R/M)
PASS RULE: E2E harness on localhost:8001 + visual spot-check; report Visible now / Deferred
FILES MAP: index.html, sketch.js, entities/*.js, systems/{hitStop,combat,hud,sliders,spawner,recorder,world}.js
KNOWN ISSUES: none blocking deploy; menu uses dimmed courtyard.jpg over cobble backdrop
TESTS: node %TEMP%\opencode\kage-e2e.mjs --smoke|--t35|--t36|--all · shots %TEMP%\opencode\kage-shots
PLACEHOLDERS: none
RECENT: fixed visual bugs — debug sliders now V-only, menu no NPCs/text overlap fixed, ground 512px tiles (was noisy 64px), ninjas spawn inside own zone away from player, zone camera clamp, unified pause menu