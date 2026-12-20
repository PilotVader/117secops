# SITE.md — 117secops.com

Handover file for the Website Agent. Read this before every job on this site.
Last updated 16 December 2026 for the five-mode release.

## 1. What this site is

- **Site:** https://www.117secops.com — Samson Otori's cybersecurity portfolio, blog and project write-ups.
- **Who it's for:** recruiters, employers and colleagues, and people learning cybersecurity.
- **Owner:** Samson. Refer to him as Samson in any notes, commits or messages.
- **Repo:** https://github.com/PilotVader/117secops (public, default branch `main`).
- **Local copy on Samson's PC:** `C:\Projects\117secops`
- **Hosting:** Hostinger (Apache). The site is a **static export**: `npm run build` creates the `out/` folder and those files are what Hostinger serves. `.htaccess` in the repo root handles routing.
- **Sister site:** RialWrites (https://rialwrites.com) is also managed by the Website agent and has its own SITE.md in its own repo. It is also listed on this site as a Build (`content/builds/rialwrites.md`).
- **Not on Vercel.** Ignore Vercel references in the code; some images are still hosted on Vercel Blob (see section 6).

## 2. Who Samson is (keep the site in line with this)

Source: his LinkedIn, December 2026.

- **Current role:** Cybersecurity Professional, Tailor Made Technologies (full-time, UK), Jul 2026 to present. Work covers SIEM/EDR/IDS monitoring and investigation, client incident reports, security guidance, and Cyber Essentials / Cyber Essentials Plus assessments.
- **SOC Analyst (internship), MYDFIR**, Jan 2026 to Jun 2026, remote (Canada). Defender XDR, Sentinel, Splunk, Sysmon, Windows Event Logs, incident reports.
- **Cyber Security Analyst (internship), LOG(N) Pacific**, Aug 2025 to Dec 2025, remote. Vulnerability management, DISA STIG compliance with Tenable, PowerShell remediation, EDR threat hunting, custom MDE rules, NSG hardening, Azure Workbooks.
- **Earlier roles** (already on the About page): Softdroom (May 2022 to Oct 2023), Transmission Company of Nigeria (Jun 2021 to Apr 2022), Versuspay / Reelin (Mar 2020 to May 2021), HiiT plc internship (2018).
- **Education:** MSc Cybersecurity, Edge Hill University, **completed with distinction** (the site still says "2024 - Present"). BSc Computer Science, Veritas University, Abuja.
- **Certifications:** ISC2 CC, Microsoft SC-900, ISO/IEC 27001:2022 Lead Auditor, plus the IBM and Google IT Support certificates already on the site.
- **Positioning:** SOC / detection engineering / incident response first; also offensive security (pentest, red team) and AI / agent security.
- **Links:** LinkedIn https://www.linkedin.com/in/otori-samson/ , GitHub https://github.com/PilotVader
- **YouTube:** 117 SecOps channel — cybersecurity explained in plain English. Its host is a cartoon character used on the channel's thumbnails.

## 3. How the code is laid out

### Five modes

Fresh visits and reloads start in Classic, ignoring earlier saved preferences. A valid mode query overrides this. The switcher updates the URL, and client-side navigation keeps the active shell. See `components/modes/mode-settings.ts`, `mode-context.tsx` and `site-shell.tsx`.

- Classic uses `components/cyber-hero.tsx` and the original page sections. The hero links to Projects and Blog.
- Under `components/modes/`, SOC Console uses `soc-*.tsx`, Studio uses `studio*.tsx`, and Sherlock Investigator uses `sherlock*.tsx`. Their query values are `soc-console`, `studio` and `reader`.
- Terminal uses `?mode=terminal` and the dedicated desktop. Seven uses `seven-rig.tsx`.
- Add posts and projects once through the content sources below. Rebuild the generated indexes with `npm run build` and check the new route in all five modes.
- Production leaves NEXT_PUBLIC_SITE_ENV unset. Only the redesign branch preview workflow sets it to preview and applies crawler blocking.


Next.js 15 (App Router), TypeScript, Tailwind, Framer Motion, Radix UI. `output: 'export'`, `trailingSlash: true`, images unoptimised.

| What | Where |
|---|---|
| Pages | `app/` (`about`, `blog`, `blog/[slug]`, `projects`, `projects/[slug]`, `portfolio`, `builds`, `builds/[slug]`, `firewall`, home = `app/page.tsx` + `app/HomeClientPage.tsx`) |
| Header / navigation (desktop + mobile menu) | `components/cyber-header.tsx` |
| Terminal Mode | `components/modes/terminal-shell.tsx` (screen) + `lib/terminal/engine.ts` (commands); reads `public/data/terminal-index.json` |
| Project write-ups | `content/projects/*.md` (62 files) |
| Blog posts | `content/blog/*.md` **and** `public/data/blog-posts.json` (see warning below) |
| Builds | `content/builds/*.md` (only `rialwrites.md`) |
| Certificates | `content/site/profile.json` (`certifications`), shown by `app/portfolio/page.tsx` and the terminal |
| About page text, jobs, education, skills, contact links | `content/site/profile.json` (shared by the About page and the header through `lib/profile.ts`; the terminal gets only counts and generic skill topics via the index) |
| Menu items | `content/site/navigation.json` (header and terminal folders) |
| Generated data | `public/data/*.json`, made by `scripts/generate-project-data.js`, `generate-blog-data.js`, `generate-builds-data.js`, `generate-terminal-index.js` |
| Images | `public/` (plus some on Vercel Blob) |

### Warnings the agent must know

1. **Blog source is now canonical.** The OpenClaw post now has a source file at `content/blog/openclaw-explained-2026.md`; the generator produces 15 blog records and must be run on every build.
2. **All data generators run automatically.** `package.json` `prebuild` runs the project, blog and builds generators, then `generate-terminal-index.js`, before every build. `predev` runs the same generators with `--include-drafts` for local preview.
3. **Nothing in Terminal Mode is hard-coded (keep it that way).** The terminal reads only `public/data/terminal-index.json` (a small index, about 70 KB; it never loads the full `projects.json` or `profile.json`). Folders mirror the menu (`navigation.json`); project folders mirror the Projects page tabs and blog folders mirror the blog categories, with names taken from the data. A new post or project appears in `ls`, `find`, `open` and tab completion on the next build with no terminal code change. `npm run test:terminal` checks the terminal against the pages' data.
   - **Adding a new section** (for example Videos): add its data to `scripts/generate-terminal-index.js` (the index already has an empty `videos` list that turns on a `videos/` folder when filled) and add the page to `navigation.json`. Don't add lists to the terminal component.
   - **Terminal desktop** uses the samson@kali prompt. Its file browser and child document windows share the same content routes.
   - **Profile facts** (jobs, education, certifications, contact links) are edited once in `content/site/profile.json`; the About page, the Certifications page and the header read it. The command engine summaries omit personal details even though the desktop identifies Samson. The commands `about`, `experience`, `education` and `contact` print short summaries that point to the About page, never the name, handle, employers, schools, dates or profile links (`npm run test:terminal` scans every command for them).
4. **Drafts:** a project, build or post with `draft: true` in its front matter shows up locally (`npm run dev` / `predev`, marked `[draft]` in the terminal) but is left out of the production build: pages, JSON and terminal index. Note: `predev` writes drafts into the tracked `public/data/*.json`; `prebuild` rewrites them without drafts, so don't commit data files straight after a dev run with drafts present; run `npm run prebuild` first.
5. **Build checks are switched off.** `next.config.mjs` ignores TypeScript and ESLint errors during build. A build passing does not prove the code is fine — open the built pages and check them.

## 4. How a change goes live (the only allowed way)

1. Make the change on a **new branch** (`content/...` for content, `fix/...` or `feat/...` for code). Never commit straight to `main`.
2. Run `npm install` (first time) and `npm run build`. It must finish without errors, and `out/` must contain the changed pages.
3. Open a pull request on GitHub with a plain-English summary and before/after screenshots for any visual change.
4. Send Samson a short Telegram message: what changed, the link, screenshots. **Nothing goes live without Samson's yes.** A one-word reply ("yes", "go") is enough. Don't ask him for figures or technical choices he doesn't need to make.
5. On his yes, merge to `main`.
6. Deploy to Hostinger (see section 5).
7. Open the live pages on desktop **and mobile width**, confirm the change is there and nothing else broke, then tell Samson it's live.

If any step fails, stop and fix it, or tell Samson. Never move to the next step with an earlier step unresolved.

## 5. Deployment to Hostinger

- **Current:** pushes to `main` trigger the GitHub Actions workflow in `.github/workflows/deploy-hostinger.yml`. It runs `npm ci && npm run build` on GitHub's Linux runner, then uploads the generated `out/` folder to Hostinger over SSH. The old Hostinger pull webhook is disabled.
- **Security:** the Hostinger deploy credentials are stored **only as GitHub repository environment secrets**. The workflow uses a deploy-only key, strict host-key checking, a `public_html` path guard and no destructive deletion by default.
- **Security rule:** the agent never holds Samson's Hostinger account login or password. Samson creates the FTP/SFTP deploy account in Hostinger and enters it into GitHub secrets himself. GitHub access for the agent is a fine-grained token limited to this repo (and the RialWrites repo, for rialwrites.com), not his whole account.

## 6. Open to-do list (in priority order)

Coding items go to the **Dev agent** as clearly written tasks. The Website agent reviews and tests the result before it goes to Samson.

**Bugs**
1. **Mobile menu:** users report that tapping a page in the hamburger menu (e.g. About) does nothing. Reproduce on a real phone-sized viewport against the live site and the local build, find the cause, fix it. Top priority. [Dev]
2. Project titles render twice ("Project 6.4Project 6.4:") on the Projects page. [Dev]
3. "Options →" text and the "Toggle theme" control appear without working. Make them work or remove them. [Dev]
4. Image paths with spaces (e.g. `MDE VS TOR.png`): rename the files and update the references. [Website]
5. Placeholder-looking thumbnails (`hq720.jpg` on 6.2, `Zero-day-red.jpg` on the 5.4 ransomware project): replace them. [Website]
6. Move every image on Vercel Blob (`*.blob.vercel-storage.com`) into `public/` and update the links (5 files reference it). [Website]

**Content and structure (Samson has decided these)**
7. Remove the **ReadMe** link (it goes to `/firewall`) from the desktop and mobile headers. [Website]
8. Rename **Portfolio → Certifications** (nav label, page title, URL `/certifications` with a redirect from `/portfolio`). Add ISC2 CC. Check SC-900 and ISO 27001 are there. Hide the **Achievements** tab until there are real achievements (it currently shows "COMING SOON" placeholders). [Website + Dev for the redirect]
9. **About page:** add Tailor Made Technologies, MYDFIR and LOG(N) Pacific (section 2). Mark the MSc completed with distinction. Change "security analyst in training" to his current level. Cut "My Mission" to two lines. Fix job titles whose bullet points describe internships. Keep his real photo on About. [Website]
10. Fold **Builds into Projects:** add an "AI & Builds" category to the Projects filters, move RialWrites there, redirect `/builds` to it. Add new AI projects there over time (the Orchestrator and mission control). [Dev, then Website for content]
11. Fix branding: use "117 SecOps" consistently in the header, footer and copyright (currently "Samson's" in places). Make the footer "Areas of Expertise" and tagline match his positioning (section 2). [Website]
12. Show years on all blog dates. Fix the misleading slugs (the MOVEit post ends in `2026`, but the incident was 2023). Keep redirects if a slug changes. [Website]
13. Remove the stale "NEW" badge on "Check Out My Blog". [Website]

**New features**
14. **Videos section:** show the latest 117 SecOps YouTube videos on the home page (and a Videos page), pulled automatically from the channel's RSS feed at build time. Show them as thumbnails that play on the site when clicked. Use the cartoon host there. [Dev]
15. **Terminal Mode rebuild:** reads the generated JSON, so `ls`/`cd projects`, `blog`, `certs` always list everything. **Approved for the five-mode release.** [Dev]
16. **Automatic deployment** to Hostinger (section 5). **DONE**: GitHub Actions builds and deploys `out/` over SSH on pushes to `main`. [Dev + Samson]
17. **Redesign:** better colours and layout. Show Samson a mockup before building it. [Dev]

## 7. Automated blog pipeline (planned)

1. The Orchestrator runs a scheduled job (two or three times a week) to research a current threat, incident or technique and draft a post with proper source links, plus a short LinkedIn version.
2. The draft goes to Samson on Telegram. He approves it or asks for changes.
3. On approval, the Website agent adds `content/blog/<slug>.md` (matching the existing front-matter format), regenerates the data, and follows section 4.
4. The posts must read in Samson's voice and every factual claim must have a source. An incorrect post hurts his professional credibility more than a missed week.

Project write-ups follow the same route: Samson sends notes and screenshots, the Website agent drafts the `content/projects/*.md` entry, and Samson approves it.

## 8. Rules

- Never commit to `main` directly. Never publish without Samson's yes.
- Never store passwords, tokens or keys in the repo. Secrets live in GitHub secrets only.
- Content work (text, posts, projects, images, data files) the Website agent does itself. Changes to components, pages, styling, build or deploy go to the Dev agent as a written task.
- Keep this file current: update section 6 when an item is done, and add new findings.
