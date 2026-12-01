# HANDOFF — KAGE_Arena
STATUS: P8C in progress (T01–T41b passed); T41c–T41e pending
NEXT TASK: T41c
DONE: T01–T39 + T41a + T41b (all passed)
PASS RULE: visual-only on localhost:8001; report Visible now / Deferred (task id); backend tasks are code checkpoints
FILES MAP: index.html, sketch.js, entities/{vehicle,obstacle,player,ninja,spark,blood,assetLoader,animationController,hostage,sensei,shogun}.js, systems/{hitStop,combat,hud,sliders,spawner,recorder,world}.js
KNOWN ISSUES: T41c Shogun boss in Zone 3; T41d parry/recoil balance; T41e damp hurt velocity; bushes kept out of solids array; menu overlay
TESTS: node %TEMP%\opencode\kage-e2e.mjs --smoke|--t35|--all · shots %TEMP%\opencode\kage-shots
PLACEHOLDERS: none — all sprites; NPC/boss sprites T37–T39 done at T41b
RECENT FIXES (d6851c6): hostage obstacle avoidance + off-screen exit; stealth hiding (player.hidden set, isHiding consistent); ninja reverts to patrol when player hides