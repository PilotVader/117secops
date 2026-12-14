# 117 SecOps Modes Redesign: Project Log

Every agent reads this file before starting any task on this project, and updates it when the task ends (plan section 9.2). If a session resets, continue from here. Never redo finished work.

- **Plan:** [MODES_REDESIGN_PLAN.md](<C:\Projects\117secops-reference\MODES_REDESIGN_PLAN.md>) (local file on Samson's PC: `C:\Projects\117secops-reference\MODES_REDESIGN_PLAN.md`)
- **Working branch:** `redesign/modes` (small pieces go on `modes/<piece>` branches and merge back here)
- **Rollback point:** tag `v1-before-modes` = `main` at `9b203229e275a0e15ebf4a2ce8d80dd568e0d0cb`
- **Protected until Phase 6 launch:** `main`, the tag `v1-before-modes`, and `SITE.md` on `main`

## Current phase

**Phase 0: Safety setup** (in progress)

## Done

| Date | Item | Who |
|---|---|---|
| 2026-12-14 | Checked that the working tree was clean and that local `main` = `origin/main` (`9b20322`) | Dev |
| 2026-12-14 | Tagged `main` as `v1-before-modes` (annotated) and pushed the tag | Dev |
| 2026-12-14 | Created `redesign/modes` from `v1-before-modes` and pushed it | Dev |
| 2026-12-14 | Created this log (`MODES_PROJECT.md`) | Dev |
| 2026-12-14 | Saved the approved plan, with section 9 (Saving and continuity) added, to the reference path | Dev |

## In progress

- Nothing at the moment. Waiting for the next Phase 0 assignment.

## Next (Phase 0, still to do)

1. "Before" screenshots of every live page at desktop and phone width (Site Manager).
2. Set up the preview site `preview.117secops.com` served from `redesign/modes`, with noindex (`X-Robots-Tag` header and `robots.txt` disallow). Samson adds any Hostinger or GitHub settings himself; Dev gives him the exact steps.
3. Show Samson the preview working (it should look identical to the live site).
4. After Samson approves: tag `modes-phase-0` and push the tag.

## Decisions approved by Samson

| Date | Decision |
|---|---|
| 2026-12-14 | Modes redesign plan approved (see the plan file). |
| 2026-12-14 | Phase 0 execution authorised. No deploy or publishing yet. |
| 2026-12-14 | Saving and continuity rules (plan section 9) adopted. |

## Open problems

- None.
