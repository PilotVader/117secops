# 117 SecOps Modes Redesign: Project Log

Every agent reads this file before starting any task on this project, and updates it when the task ends (plan section 9.2). If a session resets, continue from here. Never redo finished work.

- **Plan:** [MODES_REDESIGN_PLAN.md](<C:\Projects\117secops-reference\MODES_REDESIGN_PLAN.md>) (local file on Samson's PC: `C:\Projects\117secops-reference\MODES_REDESIGN_PLAN.md`)
- **Working branch:** `redesign/modes` (small pieces go on `modes/<piece>` branches and merge back here)
- **Rollback point:** tag `v1-before-modes` = `main` at `9b203229e275a0e15ebf4a2ce8d80dd568e0d0cb`
- **Protected until Phase 6 launch:** `main`, the tag `v1-before-modes`, and `SITE.md` on `main`

## Current phase

**Phase 2: Seven pilot** (in progress; started 2026-12-14)

## Done

| Date | Item | Who |
|---|---|---|
| 2026-12-14 | Checked that the working tree was clean and that local `main` = `origin/main` (`9b20322`) | Dev |
| 2026-12-14 | Tagged `main` as `v1-before-modes` (annotated) and pushed the tag | Dev |
| 2026-12-14 | Created `redesign/modes` from `v1-before-modes` and pushed it | Dev |
| 2026-12-14 | Created this log (`MODES_PROJECT.md`) | Dev |
| 2026-12-14 | Saved the approved plan, with section 9 (Saving and continuity) added, to the reference path | Dev |
| 2026-12-14 | Phase 0D: preview deploy prepared (not deployed). See "Preview deployment" below | Dev |
| 2026-12-14 | Phase 0E: Samson reviewed the live preview and approved the Phase 0 checkpoint | Hermes |
| 2026-12-14 | Created and pushed the annotated `modes-phase-0` checkpoint tag on `redesign/modes` | Hermes |
| 2026-12-14 | Phase 1 foundation: added shared mode state, no-flash mode selection, header switcher, and static home concepts for SOC Console, Studio, Terminal, Reader, and Classic | Hermes |
| 2026-12-14 | Phase 1 mockup extension: added the SOC Console case-file shell to project pages and documented the five creative directions | Hermes |
| 2026-12-14 | Fixed mobile mode switching: the selector is now visible in the always-visible mobile header instead of only inside the opened menu | Hermes |
| 2026-12-14 | Phase 1 approved by Samson after preview review; began the Seven pilot with the existing A01 pose | Hermes |
| 2026-12-14 | Seven pilot rig: copied the approved A01 body asset into the repo, added separate pupil overlays, cursor-follow behaviour, and a data-driven rig manifest | Hermes |
| 2026-12-14 | Seven pilot build and preview validation passed: page and body asset return HTTP 200, the pilot asset is referenced by the SOC Console home, and noindex remains active | Hermes |

## Preview deployment (Phase 0D)

- **Workflow:** `.github/workflows/deploy-preview.yml`. Runs only on pushes to `redesign/modes` and uses the GitHub environment `preview`, which only `redesign/modes` may use. It cannot run for `main`.
- **Build:** `NEXT_PUBLIC_SITE_ENV=preview npm run build`, then `node scripts/preview-noindex.mjs out`.
  - Every page gets `<meta name="robots" content="noindex, nofollow, nocache">`.
  - `out/robots.txt` is `User-agent: *` / `Disallow: /`.
  - `out/.htaccess` is the repo `.htaccess` unchanged (all rewrites kept), plus `X-Robots-Tag "noindex, nofollow, noarchive"`.
  - The script fails the build if any page is still indexable.
- **Production unaffected:** a normal build still outputs `index, follow`, and `deploy-hostinger.yml` is untouched.
- **Upload safety:**
  - It reads only the `preview` environment's settings:
    - secret `HOSTINGER_SSH_PRIVATE_KEY` (dedicated key `modes-preview-2026-12-14`);
    - `HOSTINGER_SSH_HOST`, `HOSTINGER_SSH_PORT`, `HOSTINGER_SSH_USER` and `HOSTINGER_REMOTE_PATH`, each as a secret or a variable;
    - variable `HOSTINGER_SSH_FINGERPRINT`.
  - Server identity (updated 2026-12-14): the server's key is read with `ssh-keyscan` at run time and used only if its fingerprint equals `HOSTINGER_SSH_FINGERPRINT`. No known_hosts secret is needed. Expected value: `SHA256:Ib/xOuoGk3YDjAulZ3y1nOGvmGkAbUKZMPyNguwFaiQ` (checked by Dev against 82.29.185.61:65002).
  - It refuses a target path without "preview" in it, or containing "..".
  - It never deletes files on the server (no `--delete`).
  - It uploads the preview `.htaccess`.
- **Off switch:** the upload job is skipped until the repository variable `PREVIEW_DEPLOY_ENABLED` = `true`. Until then each push only builds and checks.

## In progress

- First preview deployment completed 2026-12-14 after correcting the Hostinger SSH absolute path to `/home/u918921040/domains/117secops.com/public_html/preview`. The initial upload reached Hostinger but `/public_html/preview` did not exist from the SSH home.

## Next (Phase 2, still to do)

1. "Before" screenshots of every live page at desktop and phone width (Site Manager).
2. Done 2026-12-14 (Samson): Hostinger subdomain `preview.117secops.com`, Cloudflare DNS, and the dedicated SSH key `modes-preview-2026-12-14`.
3. Done 2026-12-14: preview-only SSH secret, Hostinger connection variables, pinned fingerprint variable, and repository variable `PREVIEW_DEPLOY_ENABLED=true` configured. Remote path corrected to the full Hostinger domain path after the first rsync attempt.
4. Done 2026-12-14: preview deployed and checked at `https://preview.117secops.com/`; HTTP 200, article route HTTP 200, `X-Robots-Tag` noindex header, noindex meta tag, and `robots.txt` Disallow `/` verified.
5. Done 2026-12-14: Samson reviewed `https://preview.117secops.com/` and approved the Phase 0 checkpoint.
6. Done 2026-12-14: annotated tag `modes-phase-0` created on the approved `redesign/modes` commit and pushed.
7. Done 2026-12-14: Phase 1A/1B foundation, five home concepts, one SOC Console project case shell, and creative direction notes are on `redesign/modes`.
8. Done 2026-12-14: preview build, deployment, noindex, root routes, project route, and mobile switcher markup checks passed. Full visual review by Samson is the remaining Phase 1 gate.
9. Done 2026-12-14: Samson approved the Phase 1 preview and requested the next stage.
10. Done 2026-12-14: A01 layered-eye pilot build and preview checks passed on the SOC Console home.
11. Show Samson the pilot and await approval before creating the remaining poses.

## Decisions approved by Samson

| Date | Decision |
|---|---|
| 2026-12-14 | Modes redesign plan approved (see the plan file). |
| 2026-12-14 | Phase 0 execution authorised. No deploy or publishing yet. |
| 2026-12-14 | Saving and continuity rules (plan section 9) adopted. |
| 2026-12-14 | Live noindex preview reviewed and Phase 0 checkpoint approved; keep `lab.117secops.com` unchanged. |
| 2026-12-14 | Phase 1 implementation started: first-time default is SOC Console; `?mode=` and local choice select among SOC Console, Studio, Terminal, Reader, and Classic. |
| 2026-12-14 | Phase 1 preview approved; Phase 2 starts with one Seven pose pilot before any full pose set. |

## Open problems

- None.
