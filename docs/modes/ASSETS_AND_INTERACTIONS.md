# 117 SecOps | Assets and interactions for five modes

15 December 2026 · Design specification for `redesign/modes` · Baseline `e8f4da8`

Samson approved the five directions. This document proposes the detailed layouts, filenames, timings and review sequence. It does not authorise implementation, artwork generation, publication or deployment. The current preview remains the Terminal review build. See [project decisions](../../MODES_PROJECT.md).

## One archive, five ways to explore it

A visitor should be able to open the same project, inspect an image, read the findings, switch styles and continue in the same project. Home is a destination in every mode. A mode owns the whole experience from navigation to contact, including loading, empty, error and return states.

| Visible name | Stable mode key | Primary action on Home | Where a project opens |
| --- | --- | --- | --- |
| SOC Console | `soc-console` | Select a record and inspect its context | Case file in the analyst workspace |
| Studio | `studio` | Explore featured work and writeups | Illustrated project spread |
| Terminal | `terminal` | Type a command or open a directory | Child window above the shell |
| Sherlock Investigator | `reader` | Follow evidence from a case index | Dossier with an evidence index |
| Classic | `classic` | Use the existing site navigation | Existing project page |

**Compatibility decision proposed for the rename.** Replace the visible Reader label, including accessible names, in the next authorised build. Keep `?mode=reader`, `data-mode="reader"` and saved `117secops-mode=reader` working. Do not add a sixth mode. Retain query override, then saved choice, then SOC Console as default. Only a deliberate switch writes the preference. Preserve pathname, other query values, fragment, series part and article anchor. Switching from an in-memory folder should resolve to the corresponding archive. Back must never trap visitors between modes.

**Content contract.** Read navigation and profile from `content/site/navigation.json` and `content/site/profile.json`. Use the existing workspace index, project and post sources, series order, media captions, certification records and contact URLs. `public/data/terminal-index.json` is the generated shell index. Do not hand-edit exports. Count groups, individual entries and writeups separately. At baseline there are 28 project groups, 62 project entries and 18 posts. Derive every displayed total at build or query time. A publication date is not an incident date. Omit unknown values and label lab or synthetic work as recorded in its source.

Preserve `/`, `/projects/`, `/blog/`, both detail families, `/about/` and `/certifications/`. Keep existing contact destinations, build pages, legacy links and the real 404 recovery action. Skills can open the appropriate profile section without inventing a new public route. Retain full prose, ordered steps, code, figures, galleries, series navigation, author, dates, sharing and external sources wherever provided. Use one main landmark, one primary heading and unique anchors. Never mount five interactive copies of an article.

## 1. SOC Console | Analyst workspace

**Composition.** Use Splunk, Defender and Sentinel as interaction references for an XDR workspace that brings related records together. Group navigation in a persistent left rail, with scope, search and view controls above the work area. Home pairs an activity histogram with a triage queue and a detail inspector. A selected month filters the queue, selecting a row updates the inspector, and Open case follows the real URL. Give every filter a visible reset. Show an empty result with Clear filters. Use labelled dates and an accessible table alternative to the chart.

**Appearance and assets.** Flat graphite `#0B1421` planes, raised `#142235` inspector, pale `#E5EFF9` text, cyan `#58D6F5` selection and amber `#F4C46C` emphasis. Light theme uses `#F4F7FB` and `#142235` with deep blue controls. Inter for interface and prose, tabular numbers and monospace IDs. Use small rail glyphs and a subtle grid only behind the chart. Seven sits in the inspector, thinking for projects, alert for writeups and presenting on the profile. Change pose on selection, never on every pointer movement.

**Content.** Projects become the Casebook, details retain report and gallery. Blog becomes the intel feed and articles become reports. About presents experience and skills, certifications show verified credential details, contact sits in the rail. Errors include a route back to the queue. No portfolio footer, artificial alerts, uptime, risk scores or simulated monitoring.

**Interaction.** Highlight one row on hover or focus, mark selection with a rule and text. Ctrl/Cmd+K opens quick jump, arrows move through results, Enter opens and Escape restores focus. Animate inspector changes over 140 ms. On phones keep the mode selector and drawer visible, move filters to a sheet and open the inspector as a full-width step. Back restores selection and scroll. Reduced motion swaps content instantly, with static bars and still Seven. Keep search shortcuts, chart handlers and rail spacing within SOC.

## 2. Studio | Creative portfolio

**Composition.** A compact brand, centred pill navigation and visible style controls frame a split introduction. Place the name, short profile and two real links on the left, a large presenting Seven and a few topic stickers on the right. Follow with crossing skill ribbons, real totals, selected work and a contact band. Use smaller waving Seven anchored to the contact band. Never cover links or float a second character over the hero.

**Appearance and assets.** Keep the 117 Studio lilac `#E9DBFF`, butter `#FFE984`, violet `#6826BE` and ink `#211631` identity. Use warm paper `#FFF9EE` or dark plum `#211631` with pale text. Use a heavy rounded system display face with Inter fallback, mixed-weight headings and plain Inter body text. Reuse project imagery, original stickers and ribbon ends. Let flat colour and generous spacing separate sections.

**Content.** Alternate project spreads with summary, image and tags beside method and outcome. Open the complete project with a captioned gallery. Group writeups by actual category, then show dated linked rows and an editorial article. About pairs the profile with credentials and current work drawn from published data. Skills use expandable focus rows and grouped tools. End with real contact links.

**Interaction.** A small pointer ring expands on links without hiding the native cursor. A colour fill sweeps across a linked row on hover or focus. Seven's gaze follows fine pointers. Use a short 220 ms colour wipe between sections with content immediately operable. Enter follows links, Space toggles disclosures. Touch uses pressed states, tap-to-expand and a single-column hero, then full-width spreads. No hover-only labels. Reduced motion removes ring tracking, ribbon motion, wipes and gaze. Keep the rounded typography, ticker, colours and pointer local to Studio.

## 3. Terminal | Simulated Kali workstation

**Composition.** A narrow system bar places the 117 launcher under its left anchor, numbered destinations, mode controls and a real clock above the desktop. Position app icons along the sides, a large movable shell in the centre and open tasks below. Use the existing folded-wing wallpaper and low-opacity vertical green ASCII streams behind opaque windows. Keep all horizontal texture off text. Anchor the green Seven rig inside the shell above the bottom hint line. Reserve room for it and keep the command line visible as history grows.

**Appearance and assets.** Desktop `#030C17`, window `#071323`, pale text `#D0DFED`, cyan paths `#60CAFF` and green prompt `#54FFC1`. Use a local monospace stack with Consolas and monospace fallback. Keep Terminal dark while preserving the visitor's theme when leaving. Use the 14 existing vectors below. No new wallpaper, dragon or operator art.

**Content and windows.** Start with `samson@kali`, simulated OS and shell, real profile, role and archive counts. Show a two-line prompt, editable inline cursor, history and output. Directory navigation updates the parent path, title and listing. Use `ls -l`, counts, dated links, descriptions, tags and `cd ..`. Project summaries include modules, tools and source links when available. Open project details, About and writeups in offset child windows. Preserve the shell and draft behind them. Give each reader a path, metadata, scrollable body, code, captioned inline images and Back. Keep certificates, skills, socials and card reachable.

**Interaction.** Clicking blank space focuses the prompt without stealing text selection. Up/Down recalls history, Tab completes a match, Ctrl+L clears and Ctrl+Space launches apps. Keep an ordinary keyboard exit. Commands and icons open identical content. Limit commands to the local simulation. Drag by title, resize by grip or arrows, provide named close, minimize, maximize and restore controls. A task button raises its window. Close removes that task, minimize keeps it, Back restores the directory at its prior scroll. Reopening must not duplicate documents. Use a 140 ms window fade. On phones offer a launcher drawer, visible mode control and stacked readers with a reachable parent task. No drag required. Reduced motion stops rain, fades, blinking and gaze. Release global keys, timers and effects on exit.

**Gap to review.** At `e8f4da8` folders also open over the shell. The reference uses the main prompt for folders. Agree that change before rebuilding folder navigation. Keep Samson's requested child document behaviour.

## 4. Sherlock Investigator | Cases, evidence and reports

**Composition.** Transform Reader into an investigator's desk while keeping its comfortable reading measure. The header is a file index with Cases, Reports, Profile, Credentials and the mode selector. Home opens a subject folder beside a pinned portrait, then a short board of linked exhibits, skill notes, report log and contact strip. Use presenting Seven in the portrait and a small thinking still in the evidence margin. Keep the reading column free of characters. No branded detective costume or new likeness.

**Appearance and assets.** Walnut `#241D19` surround, ivory paper `#FAEFD5`, dark ink `#30241B`, oxblood `#8B2635` stamps and ochre `#F3CA58` tabs. Dark reading uses `#272321` and `#F8EFD9`. Use Georgia for headings and long text, compact uppercase Inter for tabs and monospace for exhibit references. Aim for 65–75 characters per line. Confine paper grain to margins. Use original pins, thread, tab and stamp assets, with semantic text rendered separately.

**Content.** A project is a case. Its actual screenshots, diagrams and links are evidence, its method and outcome form the report. Number exhibits by source order, link them to captions and provide a return link. Use series order for related files. Blog categories form the logbook, each post a dated report. About becomes the subject profile, certifications the document register, skills the toolkit and contact the correspondence tab. Do not invent crimes, suspects, verdicts, redactions or verification stamps.

**Interaction.** A magnifier highlights annotations on paper only. Hover, focus or tap reveals the same optional note. Keep critical facts visible. Pinned cards may move within the board, with lines anchored to actual relationships. Provide Move earlier/later and Reset layout controls plus an ordered list. Enter opens an exhibit, Escape closes the viewer and returns to its pin. Use 180 ms paper settles and a single stamp reveal. On phones replace the board with a vertical case index and a collapsible evidence list. Reduced motion removes tilt, tracing, typing and torch tracking. Show static notes, connectors and stills. Never apply desk textures, drag handlers or magnifier cursors to other modes.

## 5. Classic | Preservation baseline

**Composition and content.** Preserve the existing CyberHeader, hero, cards, article layout, galleries, navigation, theme control, footer and routes. Use current hero images, logos, backgrounds, Inter typography and the existing light/dark colour tokens unchanged. No new wallpaper, rig, dock, inspector or dossier. Only the common selector's Reader option changes its visible name when the rename is authorised.

**Interaction.** Keep current pointer, hover, focus, transitions, keyboard order, touch targets, mobile menu and breakpoints. Retain existing reduced-motion behaviour and inject no new motion. Check the same page against the pre-change Classic capture in both themes. Log inherited defects separately. No new global resets, asset requests, keyboard listeners or scroll locks from other modes may remain active.

## Asset register

### Existing approved or in-use material

| Repository location | Contents and use |
| --- | --- |
| `public/images/modes/seven/` | 17 WebPs. `seven-{pose}-{body,still}.webp` for alert, idle, on-guard, phone, pointing, presenting, thinking and waving, plus `seven-waving-hand.webp`. Use body and rig for normal motion, matching still for reduced motion. |
| `components/modes/seven-rig.json` and `seven-rig.tsx` in that directory | Existing eye, hand and pose definitions. Preserve proportions and anchors. Give informative figures useful labels and hide decorative repeats from assistive technology. |
| `public/images/modes/terminal/` | 14 SVGs. `wallpaper.svg` and `wing.svg` for the environment. `folders.svg`, `blog.svg`, `readme.svg`, `credentials.svg`, `skills.svg`, `socials.svg` and `card.svg` for files. `shell.svg`, `desktop.svg`, `launcher.svg`, `controls.svg` and `status.svg` for controls. See [Terminal inventory](TERMINAL_ASSETS.md). |
| `public/images/hero/`, `public/images/blog/`, `public/images/projects/`, `public/images/builds/`, `public/images/soc-automation/` and existing certificate PNGs | Retain original media, attribution, resolution and aspect ratios. Reference existing files rather than cloning screenshots for each mode. No extra Classic assets. |

### Required local originals for a future approved build

Paths below are proposed under `public/images/modes/`. No assets are created in this documentation change. Use SVG for scalable shapes and PNG for small seamless textures. Keep words, dates, measurements, links and counts in accessible HTML. Review at actual desktop and phone sizes before wiring.

| Folder | Files to make | Acceptance check |
| --- | --- | --- |
| `soc/` | `workspace-icons.svg`, `chart-grid.svg` | Distinct queue, report, case and credential glyphs at 16 and 20 px. Grid remains behind plotted data. |
| `studio/` | `topic-stickers.svg`, `ribbon-ends.svg`, `contact-edge.svg` | Original shapes frame real text and leave room for Seven at both widths. |
| `sherlock/` | `desk-grain.png`, `folder-tabs.svg`, `evidence-pin.svg`, `stamp-ring.svg`, `magnifier.svg` | Seamless desk tile, clear silhouettes and legible text without texture. Draw connecting lines from actual pin positions. |
| Terminal and Classic | None | Reuse existing assets. Render rain dynamically behind the shell only. |

**Excluded.** No extraction or tracing of the reference site's character, portrait, wallpaper, dragon, logos, cursor, illustrations, typography files, recordings, copy, code or project data. No vendor branding, product screenshots used as UI, fictional telemetry, paid generation or replacement Samson rig. A future personal likeness needs separate direction and approval. Use original local work and existing approved material only. Record source, rights, dimensions, byte size, light/dark variants and fallback for each future addition.

## Build sequence and sign-off

1. **Direction review now.** Samson reviews this specification, the Reader compatibility choice, Terminal directory behaviour and proposed asset list. Leave Phase 7A untagged. No code, generated artwork or preview change in this step.
2. **Baseline and asset proof after authorisation.** Capture Classic and each current mode on the same routes. Verify content counts, missing media and known issues. Review a local asset sheet plus one desktop and one phone composition for each changed mode. Keep new assets out of unrelated modes.
3. **Terminal first.** Complete the existing review cycle. Demonstrate shell to directory to child report, minimize, task restore, Back and close with draft intact. Check direct links and mobile keyboard. Obtain Samson's acceptance before checkpointing.
4. **SOC Console next.** Retain approved workspace work. Review remaining routes, inspector, real-data filtering, touch and keyboard selection. Verify empty states and report navigation before moving on.
5. **Studio then Sherlock Investigator.** Review each independently. First show Home, navigation, an archive and a full document. Then prove all remaining routes, contact, mobile and reduced motion. Apply the Reader label change only with the agreed compatibility tests. Obtain separate approval for each mode.
6. **Classic regression and release gate.** Compare all five against their baselines. Classic stays unchanged. Submit evidence and unresolved issues to Samson. An approved preview or checkpoint does not grant permission to merge, deploy to production or touch lab.

### Evidence required at each later review

- Test 1440 × 900 and 390 × 844, both saved themes, motion on and reduced. Check initial load and live resize, keyboard only, pointer, touch and zoom. State when touch is emulated. Preserve visible focus, usable touch targets, contrast and sensible reading order.
- Exercise home, both lists, single and series projects, article with images, profile, certifications, contact, moved links and 404. Compare text, destinations, counts and media against the same source. Check no page overflow, obscured controls, broken assets, duplicate IDs, hydration warnings or extra landmarks.
- Switch modes on a deep link and back. Verify refresh, query override, saved preference, history and return focus. Confirm the old mode releases timers, shortcuts, audio if any, cursor, portals and scroll locks. Scope styles by mode. Respect reduced motion explicitly in each new shell.
- Run relevant tests and local build before requesting any deployment. For authorised preview work only, check noindex, robots rules and cache-busted URLs. Supply screenshots, a short interaction recording, commit, test results and remaining gaps. Update the project log after each task. Checkpoint only after explicit approval.

## Reference notes

[rewantth.dev](https://rewantth.dev/) and Samson's 4:53 desktop recording informed behaviour. Studio appears from 0:00, Detective from 2:11, Kali from 3:41 and Studio Skills again at 4:48. The window overlap around 4:26–4:34 and the supplied Kali photo informed the parent/child model. The recording did not demonstrate mobile. Phone layouts here are proposals for 117 SecOps.
