# HANDOFF — KAGE_Arena
STATUS: P8C complete (T01–T41j all passed)
NEXT TASK: T41k (if any)
DONE: T01–T39 + T41a + T41b + T41c + T41d + T41e + T41f + T41g + T41h + T41i + T41j (all passed)
PASS RULE: visual-only on localhost:8001; report Visible now / Deferred (task id); backend tasks are code checkpoints
FILES MAP: index.html, sketch.js, entities/{vehicle,obstacle,player,ninja,spark,blood,assetLoader,animationController,hostage,sensei,shogun}.js, systems/{hitStop,combat,hud,sliders,spawner,recorder,world}.js
KNOWN ISSUES: T41d parry/recoil balance; T41e damp hurt velocity; bushes kept out of solids array; menu overlay
TESTS: node %TEMP%\opencode\kage-e2e.mjs --smoke|--t35|--all · shots %TEMP%\opencode\kage-shots
PLACEHOLDERS: none — all sprites; NPC/boss sprites T37–T39 done at T41b
RECENT: T41c zone progression complete — Kaneki story Menu, 3 zones with waves/hostages/Sensei, Shogun boss, victory/restart