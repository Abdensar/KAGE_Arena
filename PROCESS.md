# KAGE_Arena Task Approval Process

## How to Approve Each Task

### 1. Task Execution
- One task = ONE file only
- Read the target file first, then implement changes
- Do NOT edit files outside the current task scope

### 2. Verification
- **Syntax check**: `node --check <filename>.js` must pass
- **E2E tests**: Run `node "$env:TEMP\opencode\kage-e2e.mjs" --smoke` — all 18/18 must pass
- **Visual check** (when required): Start server via `npm start` or `http-server`, visit http://localhost:8001

### 3. Approval Signals
- **PASS** = Task approved (code checkpoint or visual gate)
- **Deferred (task id)** = Not yet ready, moved to later phase
- I will report: `Visible now / Deferred (task id)`

### 4. HANDOFF.md Updates
- Updated ONLY after real PASS
- Format: `STATUS: P8x complete...; NEXT TASK: Txx`
- `DONE: T01–Txx (all passed)`

### 5. Visual Gates
- Marked `VISUAL GATE` in TASKS.md
- Require localhost:8001 verification
- Report: `Visible now` if visual works, `Deferred` if not

### 6. Code Checkpoints
- Marked `code checkpoint` in TASKS.md
- NO localhost required for approval
- `node --check` + e2e tests sufficient

### 7. Moving to Next Task
- Tick completed task box in TASKS.md
- Update HANDOFF.md with new next task
- Do NOT batch multiple tasks in one reply

### 8. Git Commits
- After user PASS: `git add .`, `git commit -m "Pxx complete: ..."`
- Never push before T44