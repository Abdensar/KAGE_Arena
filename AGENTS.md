# AGENTS — KAGE_Arena (Steering Behaviors, Master 2 Miage IA2)

## START HERE
1. Read HANDOFF.md (current state + next task id).
2. Read TASKS.md (atomic checklist; tick boxes = progress %).
3. Execute ONLY the next unchecked task. Read ONLY the @file(s) that task names.

## HARD RULES
- One task = one file. Never edit files outside the current task.
- Do NOT read other files "for context" unless the task says so.
- After finishing a task: STOP and report. Use "Visible now" + "Deferred (task id)"; never claim a visual you did not verify.
- PASS is visual-only on http://localhost:8001. Backend-only tasks are code checkpoints, not PASS gates; say so, then STOP.
- Update HANDOFF.md (<=10 lines) and tick the task box ONLY after a real PASS (or the user-approved harness exception).
- Never jump phases. Never batch multiple tasks in one reply.
- Entities extend Vehicle; base behaviors live in Vehicle. force = desired - velocity.
- P0–P5 use labeled placeholder shapes; real LPC sprites arrive in P6.
- Exception to 'one task = one file': when a task creates a new file in entities/ or systems/, also add its <script src='...'></script> tag to index.html. This is part of the same task. Do not edit index.html for any other reason.

## PASS & GIT
- At phase end, after user PASS: inspect status/diff, stage intended files, commit locally with `Pxx complete: ...`. Never push before T44.
- On request, commit handoffs only with a clear scope; never commit temp files or secrets.

## STACK
p5.js (CDN), plain JS classes, 1 class per file. Folder: KAGE_Arena/
