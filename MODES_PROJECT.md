# 117 SecOps Modes Redesign: Project Log

Every agent reads this file before starting any task on this project, and updates it when the task ends (plan section 9.2). If a session resets, continue from here. Never redo finished work.

- **Plan:** [MODES_REDESIGN_PLAN.md](<C:\Projects\117secops-reference\MODES_REDESIGN_PLAN.md>) (local file on Samson's PC: `C:\Projects\117secops-reference\MODES_REDESIGN_PLAN.md`)
- **Working branch:** `redesign/modes` (small pieces go on `modes/<piece>` branches and merge back here)
- **Rollback point:** tag `v1-before-modes` = `main` at `9b203229e275a0e15ebf4a2ce8d80dd568e0d0cb`
- **Protected until Phase 6 launch:** `main`, the tag `v1-before-modes`, and `SITE.md` on `main`

## Current phase

**Phase 6A: full redesign, home page in SOC Console mode** (built 2026-12-14, preview only, waiting for Samson's review; first page of the page-by-page full redesign, not the launch). Phases 5A (SOC Console, `modes-phase-5a`), 5B (Studio, `modes-phase-5b`), 5C (Terminal, `modes-phase-5c`) and 5D (Reader, `modes-phase-5d`) are closed and approved. This work is the foundation and mode identity, not the final full-site redesign.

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
| 2026-12-14 | Phase 3 (commit `3868930`): eight Seven poses built from approved identity-v4 art (no new generation): waving (A01, hand layer with wrist pivot), idle (A03-redo), presenting (A02-redo), pointing (A15), thinking (T01), alert (A13), on-guard (A14), phone (A16). Each pose has a WebP body with the irises painted out, a WebP still for reduced motion, and eye data in `components/modes/seven-rig.json` (schema v2) | Dev |
| 2026-12-14 | New `components/modes/seven-rig.tsx` (`<Seven pose=…>`): iris, pupil, highlight, lid line and blink drawn as separate layers clipped to each eye; eyes follow the pointer (mouse and touch) and settle after 4 s; random blink; wave and breathe loops; reduced motion shows the still image. `seven-pilot.tsx` now wraps it. Removed the 4.4 MB pilot PNG and old rig JSON | Dev |
| 2026-12-14 | Fixed the pilot bug: pilot pupils sat about 320 px (source scale) below the real eyes, on the hoodie | Dev |
| 2026-12-14 | Placement: Console analyst panel = presenting; Studio hero = waving; Terminal side panel = on-guard (desktop only); project case notes = thinking; 404 = pointing (hidden in Reader and Classic). Reader and Classic unchanged | Dev |
| 2026-12-14 | `/seven/` review gallery with all eight poses: preview builds only, noindex/nofollow; production builds emit only the noindex 404 fallback | Dev |
| 2026-12-14 | Phase 3 checks passed: preview build (95 pages), noindex on 93/93 HTML pages, all Seven assets load, pointer tracking direction verified, desktop and 390 px phone width for all five modes, project page, 404, mode switcher and persistence, production build | Dev |
| 2026-12-14 | Phase 3 preview deployed (run 49385661278, build and upload succeeded). Live checks: `/`, `/seven/`, all tested Seven WebP files HTTP 200; `X-Robots-Tag` noindex, noindex meta, `robots.txt` Disallow `/`; live gallery renders 8 poses and the eyes follow the pointer. Note: the upload does not delete old files, so the retired pilot PNG still exists on the preview server (noindex, unreferenced) | Dev |
| 2026-12-14 | Phase 4 (commit `748eaf1`): fixed the garbled Terminal window header (`â—‹ â—‹ â—‹` → `○ ○ ○`, UTF-8 read as Windows-1252) and marked the decorative dots `aria-hidden`. No other visual, style or pose changes; no other garbled text found in `app/` or `components/` | Dev |
| 2026-12-14 | Phase 4 checks passed. Local preview build: 95 pages, noindex 93/93. Local at 390 px and 1440 px: all five modes, project page, 404, `/seven/` with the same Seven poses and sizes as Phase 3 and no sideways scroll. Switcher updates `?mode=` and storage and keeps the choice after a reload; eyes follow the pointer. Preview run 49388368035 (build and upload succeeded). Live with a cache-busting query: all five modes, Terminal header `○ ○ ○`, poses unchanged, Seven images load, eyes track, choice kept, project page; `X-Robots-Tag`, noindex meta and `robots.txt` still block indexing | Dev |
| 2026-12-14 | Phase 5A (SOC Console across pages): new shared `components/modes/soc-console-strip.tsx`, a slim console status strip (queue, page label, live status pip) shown only in SOC Console mode, styled by new scoped `soc-*` rules at the end of `app/globals.css` (dark and light theme variants, reduced-motion aware, plus a CSS guard so other modes never flash it). Added above the existing content of: blog list (intel feed), blog article (intel report + article title), projects list (casebook), certifications (credentials), about (analyst profile), archived get-in-touch (contact desk), legacy redirects `/builds`, `/firewall` (redirect), and 404 (triage, with Seven pointing). Home (console hero, Seven presenting) and project case file (Seven thinking) already had their SOC Console treatment and are unchanged. No content, routes, pose placements or other modes changed; no new art | Dev |
| 2026-12-14 | Phase 5A checks passed. Preview build OK, noindex 93/93; production build OK (no noindex). Local at 1440 px and 390 px, light and dark: home, blog list, article, projects list, project case, certifications, about, get-in-touch, 404, `/seven/`, all with no sideways scroll; strip present on every page that should have it and readable (light title `#1e293b`, dark title `#f8fafc`). Studio, Terminal, Reader and Classic show no strip. Switcher writes `?mode=` and storage, the choice persists to the next page, and switching back brings the strip back. Seven images load (none broken), eyes follow the pointer on the 404. Legacy redirect HTML carries the strip | Dev |
| 2026-12-14 | Phase 6A (full SOC Console home redesign): new `components/modes/soc-home.tsx` replaces the earlier SOC mock-up and the original home sections with one composed analyst-console page: a status bar (shift active, lab systems nominal), a hero panel with the single h1 "Defensive security work, in the open.", the original intro (Samson Otori, the three roles, the welcome text, the three focus badges) and the original three actions (Explore my work, Check out my blog, Open terminal overlay), an on-shift analyst panel with Seven presenting (eyes follow the pointer), four metric tiles from real data (61 projects, 18 field notes, latest note date and category, status), a Casebook panel with the same three featured projects (team tag, title, description, thumbnail), an Intel feed panel with the same three featured posts (category, date, read time, title, excerpt) and quick routes (Projects, Blog, Certifications, About). `app/page.tsx` passes the real project and post data and wraps the original sections in `.home-legacy`, which is hidden only in SOC Console (and before a mode is chosen, since SOC Console is the default); Studio, Terminal, Reader and Classic homes are unchanged. Styling: scoped `soc-home*` rules at the end of `app/globals.css` (12-column grid on desktop, one column on a phone, light and dark palettes, reduced motion, focus outlines). Also `components/cyber-hero.tsx`: the floating particles now use fixed values instead of `Math.random()`, which removed a home-page hydration mismatch found in a dev check. No new art, no content or route changes | Dev |
| 2026-12-14 | Phase 6A checks passed. Preview build OK, noindex 93/93; production build OK (no noindex in `out/index.html`). Local SOC Console home at 1440 px and 390 px, light and dark: no sideways scroll and nothing wider than the screen, exactly one visible h1, original sections hidden, 4 images and 0 broken, title `#e2e8f0` on dark and `#0f172a` on light, page 1891 px tall on desktop and 3798 px on a phone. Studio, Terminal, Reader and Classic homes at both widths: no SOC home, original sections shown, no sideways scroll. Projects page still shows the SOC strip. Open terminal opens the overlay and Escape closes it. Seven eyes follow the pointer. Switcher to Terminal persists to the next load, and switching back restores the SOC home | Dev |
| 2026-12-14 | Phase 5D closed: Samson reviewed the Reader pages and approved them, and asked to continue to the next stage (relayed by Hermes). Annotated checkpoint tag `modes-phase-5d` created on this approval log commit and pushed; branch clean, `main` still `9b20322` |
| 2026-12-14 | Phase 5D (Reader across pages): new shared `components/modes/reader-heading.tsx`, a calm document heading (a `§ section` mark, a serif title from the system font stack with no download, an optional standfirst and a small metadata line under a thin rule) on a paper panel (light `#fbfaf7`, ink `#27251f`, violet `#5b21b6`) or warm ink panel (dark `#1c1b18`, text `#ece8df`, violet `#c4b5fd`). No motion and no art: Reader stays text-only and Seven stays hidden by design. Shown only in Reader mode via scoped `reader-*` rules at the end of `app/globals.css` (light colours use scoped `!important` to match the site-wide light-theme text rules, phone sizing, and a CSS guard so other modes never flash it). Added above existing content of: blog list (Field notes), article (read time), projects list, project detail (team), certifications, about, archived get-in-touch (Correspondence), legacy redirect (Moved) and 404 (Not found). The existing Reader home now uses the same paper and ink voice (serif headline and standfirst, violet links), CSS only. SOC Console, Studio and Terminal treatments untouched; no content, routes, pose placements or art changed | Dev |
| 2026-12-14 | Phase 5D checks passed. Preview build OK, noindex 93/93; production build OK (no noindex). Local at 1440 px and 390 px, light and dark: home, blog, article, projects, project detail, certifications, about, get-in-touch, 404 (36 views), all with no sideways scroll; heading 753 to 768 px wide on desktop and 336 to 343 px on a phone; light title `#27251f` on `#fbfaf7`, dark title `#ece8df` on `#1c1b18`; no Seven and 0 broken images in Reader. Isolation on blog and 404: each of SOC Console, Studio, Terminal and Reader shows only its own treatment; Classic shows none. Switcher writes `?mode=` and storage, the choice persists to the next page, and switching back restores the SOC strip. Seven eyes still follow the pointer on the SOC Console and Studio homes and the Terminal 404 | Dev |
| 2026-12-14 | Phase 5C closed: Samson reviewed the Terminal pages and approved them, clarifying that this work is the foundation and mode identity, not the final full-site redesign (relayed by Hermes). Annotated checkpoint tag `modes-phase-5c` created on this approval log commit and pushed; branch clean, `main` still `9b20322` |
| 2026-12-14 | Phase 5C (Terminal across pages): new shared `components/modes/terminal-prompt.tsx`, a Kali/Parrot-inspired console window (dark `#0b0f17` pane, title bar with three dots and `samson@117secops: <path>`, a two-line prompt `┌──(samson㉿117secops)-[path]` / `└─$ command` in Kali blue `#367bf0`, a teal output line or red error line, and a blinking cursor that stops for reduced motion). Shown only in Terminal mode, styled by new scoped `term-*` rules at the end of `app/globals.css` (light theme keeps the dark pane with a softer border, phone font size, and a CSS guard so other modes never flash it). Added above existing content of: blog list (`ls field-notes/`), article (`less <slug>.md` + read time), projects list (`ls -la casebook/`), project detail (`cat <slug>/README.md` + team), certifications, about (`whoami`), archived get-in-touch (`./say-hello.sh`), legacy redirect (`cd <destination>`) and 404 (`cd requested-page`, error line; Seven pointing kept). Terminal home desktop (Seven on-guard) unchanged. SOC Console strip and Studio banner untouched; no content, routes, pose placements or art changed | Dev |
| 2026-12-14 | Phase 5C checks passed. Preview build OK, noindex 93/93; production build OK (no noindex). Local at 1440 px and 390 px, light and dark: home (Terminal desktop), blog, article, projects, project detail, certifications, about, get-in-touch, 404, all with no sideways scroll on the page or inside the prompt; window 1254 to 1280 px wide on desktop, 336 to 343 px on a phone; command text `#f8fafc` on `#0b0f17` in both themes. SOC Console shows only its strip, Studio only its banner, Reader and Classic show none, Terminal only the prompt. Switcher writes storage and the choice persists to the next page. Seven images load (none broken); eyes follow the pointer on the Terminal home and the 404 | Dev |
| 2026-12-14 | Phase 5B closed: Samson reviewed the Studio pages and approved them (relayed by Hermes). Annotated checkpoint tag `modes-phase-5b` created on this approval log commit and pushed; branch clean, `main` still `9b20322` | Dev |
| 2026-12-14 | Phase 5B (Studio across pages): new shared `components/modes/studio-banner.tsx`, a warm rounded editorial banner (lilac to butter gradient and purple `#7b34dd` from the Studio home hero, a sparkle eyebrow "studio / …", a friendly page line, optional note and a purple pill). Shown only in Studio mode, styled by new scoped `studio-banner*` rules at the end of `app/globals.css` (light and dark variants, phone sizing, and a CSS guard so other modes never flash it). Added above existing content of: blog list (journal), blog article (field note + read time), projects list (portfolio), project detail (project spotlight + team), certifications, about, archived get-in-touch (say hello), legacy redirect component (moved) and 404 (lost; Seven pointing kept). Studio home hero (Seven waving) unchanged. SOC Console strip untouched; no content, routes, pose placements or art changed | Dev |
| 2026-12-14 | Phase 5B checks passed. Preview build OK, noindex 93/93; production build OK (no noindex). Local at 1440 px and 390 px, light and dark: home (Studio hero), blog, article, projects, project detail, certifications, about, get-in-touch, 404, all with no sideways scroll; banner readable (light title `#291d27`, dark title `#fdf4ff`), 343 px wide on a phone. SOC Console still shows its strip and case file only; Terminal, Reader and Classic show neither. Switcher writes `?mode=` and storage and the choice persists to the next page. Seven images load (none broken); eyes follow the pointer on the Studio home | Dev |
| 2026-12-14 | Phase 5A closed: Samson reviewed the SOC Console pages and approved them (relayed by Hermes). Annotated checkpoint tag `modes-phase-5a` created on the approval log commit `eb341ce` and pushed; branch clean, `main` still `9b20322` | Dev |
| 2026-12-14 | Phase 4 closed: Samson reviewed the Phase 4 result and approved it (relayed by Hermes). Annotated checkpoint tag `modes-phase-4` created and pushed. Cache recheck at close: `/` and `/?mode=studio` still return the old CDN copies (`x-hcdn-cache-status: HIT`, Last-Modified 18:36 and 19:04 GMT); the cache-busted `/?mode=studio&v=p4close` returns the current build (`DYNAMIC`, 20:52 GMT) | Dev |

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

## Next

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
11. Done 2026-12-14: Samson approved going beyond the pilot; Phase 3 pose set built (see Done).
12. Samson reviews `https://preview.117secops.com/seven/` and the mode homes, then approves or asks for changes to the pose set.
13. Done 2026-12-14: Samson kept the current eight-pose set (no new art) and started Phase 4 polish.
14. Done 2026-12-14: Samson reviewed and approved Phase 4; tag `modes-phase-4` pushed.
15. Still open: clear the stale preview CDN cache (see Open problems). Until then, add a query such as `&v=2` to preview links to see the current build.
16. Done 2026-12-14: Samson chose the next phase; Phase 5A (SOC Console across every page) built on the preview.
17. Done 2026-12-14: Samson approved the SOC Console pages; tag `modes-phase-5a` pushed.
18. Phase 5B built: Samson reviews the Studio pages at `https://preview.117secops.com/blog/?mode=studio&v=p5b` (keep a `v=` query to skip the stale CDN copy) and approves or asks for changes. Done 2026-12-14: Samson approved; tag `modes-phase-5b` pushed.
19. Phase 5C: Terminal across every page. Built and on preview, waiting for Samson's review at https://preview.117secops.com/blog/?mode=terminal&v=p5c . After approval: tag `modes-phase-5c`, then Reader. Done 2026-12-14: Samson approved; tag `modes-phase-5c` pushed.
20. Phase 5D: Reader across every page. Built and on preview, waiting for Samson's review at https://preview.117secops.com/blog/?mode=reader&v=p5d . After approval: tag `modes-phase-5d`, then Classic or the next phase Samson chooses. Done 2026-12-14: Samson approved; tag `modes-phase-5d` pushed.
21. Phase 6A: full redesign of the home page in SOC Console mode. Built; waiting for Samson's review at https://preview.117secops.com/?mode=soc-console&v=p6a (switch the mode back to SOC Console if another mode was saved). After approval, tag `modes-phase-6a`. Proposed next (Phase 6B): the projects list page (Casebook) in SOC Console, then the blog list. The Studio home still shows the old hard-coded counts (61 and 18); fix when Studio gets its full redesign.

## Proposed next phase (Samson approved; Phase 5A started 2026-12-14)

The project's phase numbers have drifted from the plan (section 7). Project Phases 2–3 covered the plan's Seven pilot and full pose set. The Phase 4 polish did a small part of the plan's Phase 5. The mode engine (plan Phase 3) was mostly built in Phase 1. **The plan's Phase 4 has not started:** building each mode across every page, one at a time, with its own approval.

Proposed scope ("Phase 5: build the modes", matching plan Phase 4), preview only, with no new art and no spend:
1. **Decided in Phase 5A:** keep `styles/globals.css` unloaded and restyle from `app/globals.css` with new scoped rules (see Decisions).
2. **SOC Console across every page** (home, blog list and article, projects list and case, certifications, about, 404). Desktop and phone screenshots of each page, then Samson's approval.
3. **Then Studio, then Terminal (desktop), then Reader,** each with the same per-page screenshots and its own approval. Classic stays as the live site.
4. **Housekeeping alongside:**
   - the preview 404 rewrite decision;
   - optional no-cache rule for preview HTML (needs approval);
   - the existing TypeScript errors.

After that come the rest of the plan's Phase 5 polish (Lighthouse, accessibility, security headers, custom cursors, textures) and Phase 6 launch. Both need separate approval.

## Decisions approved by Samson

| Date | Decision |
|---|---|
| 2026-12-14 | Modes redesign plan approved (see the plan file). |
| 2026-12-14 | Phase 0 execution authorised. No deploy or publishing yet. |
| 2026-12-14 | Saving and continuity rules (plan section 9) adopted. |
| 2026-12-14 | Live noindex preview reviewed and Phase 0 checkpoint approved; keep `lab.117secops.com` unchanged. |
| 2026-12-14 | Phase 1 implementation started: first-time default is SOC Console; `?mode=` and local choice select among SOC Console, Studio, Terminal, Reader, and Classic. |
| 2026-12-14 | Phase 1 preview approved; Phase 2 starts with one Seven pose pilot before any full pose set. |
| 2026-12-14 | Proceed beyond the Seven pilot to Phase 3 on `redesign/modes`, preview only; reuse approved art, no generation or spend without a separate approved fal.ai plan (relayed by Hermes). |
| 2026-12-14 | Keep the current eight-pose Seven set and its pose assignments; start Phase 4 polish, preview only, with no new art, fal.ai or spend (relayed by Hermes). |
| 2026-12-14 | Phase 4 result reviewed and approved; close the checkpoint with tag `modes-phase-4`. Any next phase is documented only until Samson gives direction (relayed by Hermes). |
| 2026-12-14 | Continue from Phase 5A: SOC Console across all applicable pages, preview only, using the approved mode foundation and Seven pose set; no new art, spend, merge or production deploy (relayed by Hermes). |
| 2026-12-14 | SOC Console pages (Phase 5A) approved; close with tag `modes-phase-5a` and start Phase 5B Studio across pages, preview only; keep the SOC strip unchanged and mode-isolated; existing art and poses only, no fal.ai, spend, merge or production deploy (relayed by Hermes). |
| 2026-12-14 | Studio pages (Phase 5B) approved; close with tag `modes-phase-5b` and start Phase 5C Terminal across pages, preview only: a distinct Kali/Parrot-inspired terminal-console treatment isolated from the other modes; existing art and poses only, no fal.ai, spend, merge or production deploy (relayed by Hermes). |
| 2026-12-14 | Terminal pages (Phase 5C) approved; close with tag `modes-phase-5c` and start Phase 5D Reader across pages, preview only: a distinct calm reading and document mode, preserving content and routes and isolated from the other modes; existing art and poses only, no fal.ai, spend, merge or production deploy. The modes work so far is the foundation and mode identity, not the final full-site redesign (relayed by Hermes). |
| 2026-12-14 | Reader pages (Phase 5D) approved; close with tag `modes-phase-5d` and start Phase 6A, the first full page-by-page redesign: the home page in SOC Console mode, redesigning the whole page composition (beyond strips and banners) while keeping content, routes, accessibility, mode switching and Seven behaviour; preview only, no new art, spend, main merge or production deploy (relayed by Hermes). Naming: project "Phase 6A" is the full-redesign stage; it is not the plan's Phase 6 launch, so `main` stays protected. |
| 2026-12-14 | Dev decision under that remit (Samson may overrule): the Phase 1 draft `styles/globals.css` stays unimported. Importing it would set Arial over Inter, replace the site's theme colour tokens with grey defaults, repeat the Tailwind base layer, and turn the approved home and case file dark. New mode styling goes into `app/globals.css` as scoped classes with new names (`soc-*`), so the existing `console-*` markup keeps its approved look. |

## Open problems

- **Stale preview CDN cache (needs Samson, found in Phase 4):** Hostinger's CDN (`x-hcdn-cache-status: HIT`, `Cache-Control: max-age=172800`) still serves old copies of `/` (built 18:36 GMT, before Phase 3), `/?mode=soc-console`, `/?mode=studio`, `/?mode=terminal` and `/?mode=reader`. For example, `/?mode=studio` shows no Seven. The server files are current: any extra query, such as `/?mode=studio&v=2`, shows the new build. Fix: Samson purges the CDN cache for `preview.117secops.com` in hPanel (no agent holds the Hostinger login), or the old copies expire within 48 hours. Optional follow-up, needs approval: a `Cache-Control: no-cache` rule for HTML in the preview `.htaccess` so later deploys show at once.
- **Unknown addresses show the home page (existing, preview):** the repo `.htaccess` rewrites every unknown path to `index.html` (HTTP 200), so the Seven 404 page is reached only at `/404.html`. Production returns a real 404, so its server setup differs. Not changed; needs a decision before launch.
- **Missing poses (closed 2026-12-14):** Samson kept the eight-pose set; stand-ins phone (A16) and on-guard (A14) stay. No new art.
- **Mode styles not loaded (closed in Phase 5A):** `styles/globals.css` stays unimported by decision (see Decisions); it is a reference draft only. Later modes reuse ideas from it as scoped rules in `app/globals.css`.
- **React hydration warning #418 (existing, seen in Phase 5B checks; narrowed in Phase 6A):** with the dark theme saved, every page logs #418 on the live preview too (light theme logs none), so it comes from a theme-dependent header render, not from the modes. Phase 6A removed a separate home-page cause (random hero particles). project detail pages log a hydration mismatch in the browser console when the saved mode or theme differs from the server render. It also appears on the Phase 5A build already deployed, so it is not caused by the Studio banner. Pages render correctly. Worth fixing in the plan's Phase 5 polish.
- **Garbled text (Phase 1):** fixed in Phase 4 (`748eaf1`).
- **Type errors (existing):** `next build` skips type checks; `tsc` reports existing errors (for example `mode-project.tsx` `project.tags` possibly undefined, plus blog/project files). The new Seven files add none.
