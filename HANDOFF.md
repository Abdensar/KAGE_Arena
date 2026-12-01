# HANDOFF — KAGE_Arena
STATUS: P8B complete (T01–T36 passed); P8C starts at T41a
NEXT TASK: T41a
DONE: T01–T36 (all passed)
PASS RULE: visual-only on localhost:8001; report Visible now / Deferred (task id); backend tasks are code checkpoints
FILES MAP: index.html, sketch.js, entities/{vehicle,obstacle,player,ninja,spark,blood,assetLoader,animationController,hostage,sensei,shogun}.js, systems/{hitStop,combat,hud,sliders,spawner,recorder,world}.js
KNOWN ISSUES: menu overlay T41c; bushes kept out of solids array; parry slide scheduled T41d/e; plain background expected until T41a
TESTS: node %TEMP%\opencode\kage-e2e.mjs --smoke|--t35|--all · shots %TEMP%\opencode\kage-shots
PLACEHOLDERS: none — all sprites; NPC/boss sprites arrive T37–T39
