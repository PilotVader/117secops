// Terminal Mode checks. Run: npm run test:terminal   (after `npm run prebuild` or `npm run build`)
// Compares the terminal against the same data the pages use. Exits non-zero on any failure.
import fs from "node:fs"
import path from "node:path"
import { createTerminal } from "../lib/terminal/engine.ts"

const root = process.cwd()
const readJson = (p) => JSON.parse(fs.readFileSync(path.join(root, p), "utf8"))
const index = readJson("public/data/terminal-index.json")
// profile.json is read only to build the list of personal strings Terminal Mode must never print.
const profile = readJson("content/site/profile.json")
const projectsJson = readJson("public/data/projects.json")
const buildsJson = readJson("public/data/builds-projects.json")
const postsJson = readJson("public/data/blog-posts.json")
const term = createTerminal(index)

let pass = 0
let fail = 0
const results = []
function check(name, cond, detail = "") {
  if (cond) pass++
  else fail++
  results.push(`${cond ? "PASS" : "FAIL"}  ${name}${detail ? `  — ${detail}` : ""}`)
}
const text = (lines) => lines.map((l) => l.map((s) => s.text).join("")).join("\n")
const exec = (cmd, cwd = []) => term.execute(cmd, { cwd, history: [] })

// ---- what the Projects page shows (same grouping as app/projects/ProjectsClientPage.tsx) ----
const pageProjects = [...projectsJson, ...buildsJson.map((b) => ({ ...b, tags: [b.category, ...(b.techStack || [])] }))]
const cards = (list) => new Set(list.map((p) => (p.series && p.series.name) || p.title)).size
const lowerTags = (p) => (p.tags || []).map((t) => String(t).toLowerCase())
const pageTabs = {
  "blue-team": (p) => p.category === "blue" || lowerTags(p).includes("blue team"),
  "red-team": (p) => p.category === "red" || lowerTags(p).includes("red team"),
  cloud: (p) => ["cloud", "aws", "azure", "gcp"].some((t) => lowerTags(p).includes(t)),
  infrastructure: (p) => p.category === "Infrastructure",
  "software-development": (p) => p.category === "Software Development",
  "ai-agent-systems": (p) => p.category === "AI & Agent Systems",
}
const pageAllCards = cards(pageProjects)

// 1. ls projects
{
  const out = text(exec("ls projects").lines)
  const missing = index.folders.projects.filter((f) => !out.includes(f.name + "/"))
  check("ls projects lists every project folder", missing.length === 0, missing.map((f) => f.name).join(", "))
  check(`ls projects total matches Projects page (${pageProjects.length} write-ups, ${pageAllCards} cards)`, out.includes(`total: ${pageProjects.length} write-ups in ${pageAllCards} projects`))
  for (const [folder, test] of Object.entries(pageTabs)) {
    const want = pageProjects.filter(test)
    const f = index.folders.projects.find((x) => x.name === folder)
    if (want.length === 0) check(`projects/${folder} hidden when the tab is empty`, !f)
    else check(`projects/${folder} = Projects tab (${want.length} write-ups, ${cards(want)} cards)`, f && f.count === want.length && f.cards === cards(want), f ? `${f.count}/${f.cards}` : "missing")
  }
  const unknownFolders = index.folders.projects.filter((f) => !pageTabs[f.name])
  check("no project folder without a matching Projects tab", unknownFolders.length === 0, unknownFolders.map((f) => f.name).join(", "))
}

// 2. ls blog
{
  const out = text(exec("ls blog").lines)
  const cats = [...new Set(postsJson.map((p) => p.category))]
  const slug = (s) => s.toLowerCase().replace(/&/g, " ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")
  const missing = cats.filter((c) => !out.includes(slug(c) + "/"))
  check(`ls blog lists every blog category (${cats.length})`, missing.length === 0, missing.join(", "))
  check(`ls blog total matches Blog page (${postsJson.length} posts)`, out.includes(`total: ${postsJson.length} posts`))
  const catFile = readJson("public/data/blog-categories.json")
  check("blog-categories.json has every real category with counts", cats.every((c) => catFile[c] === postsJson.filter((p) => p.category === c).length) && Object.keys(catFile).length === cats.length, JSON.stringify(catFile))
}

// 3. cd into each folder, cd .., cd ~
{
  const folders = [
    ...index.folders.projects.map((f) => ["projects", f.name]),
    ...index.folders.blog.map((f) => ["blog", f.name]),
    ["certifications"],
    ["about"],
  ]
  let bad = []
  for (const f of folders) {
    const r = exec(`cd ${f.join("/")}`)
    if (r.cwd.join("/") !== f.join("/")) bad.push(f.join("/"))
    const ls = exec("ls", r.cwd)
    if (ls.lines.length === 0 || text(ls.lines).includes("no such")) bad.push(f.join("/") + " (ls)")
    const up = exec("cd ..", r.cwd)
    if (up.cwd.join("/") !== f.slice(0, -1).join("/")) bad.push(f.join("/") + " (cd ..)")
  }
  check(`cd into all ${folders.length} folders, ls, cd ..`, bad.length === 0, bad.join(", "))
  check("cd ~ goes home", exec("cd ~", ["blog", "threats-incidents"]).cwd.length === 0)
  check("cd / goes home", exec("cd /", ["blog", "threats-incidents"]).cwd.length === 0)
  check("cd with no argument goes home", exec("cd", ["blog"]).cwd.length === 0)
  check("cd blog/threats-incidents then pwd", text(exec("pwd", exec("cd blog/threats-incidents").cwd).lines) === "~/blog/threats-incidents")
  check("prompt shape", term.prompt(["blog", "threats-incidents"]) === "user@117secops:~/blog/threats-incidents$", term.prompt(["blog", "threats-incidents"]))
  check("cd projects works from another folder", exec("cd projects", ["blog", "threats-incidents"]).cwd.join("/") === "projects")
  check("cd into a file is refused", text(exec("cd about/bio").lines).includes("not a folder"))
}

// 4. open
{
  const nav = (cmd, cwd) => exec(cmd, cwd).effect
  const first = projectsJson[0]
  let e = nav(`open ${first.slug}`)
  check(`open <project slug> -> /projects/${first.slug}/`, e && e.type === "navigate" && e.route === `/projects/${first.slug}/`, JSON.stringify(e))
  const p64 = projectsJson.find((p) => /^Project 6\.4:/.test(p.title))
  e = nav("open 6.4")
  check("open 6.4 -> Project 6.4 page", e && p64 && e.route === `/projects/${p64.slug}/`, JSON.stringify(e))
  e = nav("open 5.9")
  const p59 = projectsJson.filter((p) => /^Project 5\.9/.test(p.title)).sort((a, b) => a.series.part - b.series.part)[0]
  check("open 5.9 (two parts) -> part 1", e && p59 && e.route === `/projects/${p59.slug}/`, JSON.stringify(e))
  const post = postsJson[0]
  e = nav(`open ${post.slug}`)
  check(`open <post slug> -> /blog/${post.slug}/`, e && e.route === `/blog/${post.slug}/`, JSON.stringify(e))
  for (const page of index.pages) {
    e = nav(`open ${page.slug}`, ["blog", "threats-incidents"])
    check(`open ${page.slug} -> ${page.route}`, e && e.route === page.route, JSON.stringify(e))
  }
  e = nav("open rialwrites")
  check("open build -> /projects/rialwrites/", e && e.route === "/projects/rialwrites/", JSON.stringify(e))
  const r = exec("open wazuh-not-a-thing")
  check("open unknown gives an error, no navigation", !r.effect && text(r.lines).includes("no such"))
}

// 5. cat
{
  const out = text(exec("cat 6.4").lines)
  check("cat 6.4 shows title, date, category, description, link", out.includes("Project 6.4") && out.includes("date:") && out.includes("category:") && out.includes("link: /projects/"))
  const post = postsJson[0]
  const pout = text(exec(`cat ${post.slug}`).lines)
  check("cat <post> shows title, date, category, read time, link", pout.includes(post.title) && pout.includes(post.date) && pout.includes(post.category) && pout.includes("read:") && pout.includes(`/blog/${post.slug}/`))
}

// 6. find
for (const word of ["wazuh", "ransomware", "soc"]) {
  const out = text(exec(`find ${word}`).lines)
  const n = (out.match(/^\d{4}-\d{2}-\d{2} {2}/gm) || []).length
  check(`find ${word} gives results`, n > 0, `${n} hits`)
  results.push(`      find ${word}: ${out.split("\n").filter((l) => /^(Projects|Blog) \(/.test(l)).join(", ")}`)
}

// 7. certs follow the Certifications page; About commands are anonymous summaries
{
  const sorted = [...profile.certifications].sort((a, b) => {
    const ya = parseInt(a.year, 10)
    const yb = parseInt(b.year, 10)
    if (isNaN(ya) || isNaN(yb)) return 0
    return yb - ya
  })
  const out = text(exec("certs").lines)
  const positions = sorted.map((c) => out.indexOf(c.name))
  check("certs = Certifications page (same names, same order, issuer • year)", positions.every((p, i) => p >= 0 && (i === 0 || p > positions[i - 1])) && sorted.every((c) => out.includes(`${c.organization} • ${c.year}`)))
  check("certs print no personal certificate links", !/https?:\/\//.test(out) && index.certifications.every((c) => !("url" in c)))
  const exp = text(exec("experience").lines)
  check("experience = anonymous summary (role count + About link)", exp.includes(`${profile.experience.length} roles`) && exp.includes("About page"), exp)
  const edu = text(exec("education").lines)
  check("education = anonymous summary (qualification count + About link)", edu.includes(`${profile.education.length} qualifications`) && edu.includes("About page"), edu)
  const about = exec("about")
  check("about = 'About this portfolio' with a Site owner label and an About page link", /^About this portfolio\nSite owner: /.test(text(about.lines)) && about.lines.flat().some((x) => x.action?.type === "nav" && x.action.route === "/about/"), text(about.lines).split("\n").slice(0, 2).join(" | "))
  const contact = exec("contact")
  check("contact says links are on the site and has no external links", text(contact.lines).includes("Contact links are available on the site") && !contact.lines.flat().some((x) => x.action?.type === "external"), text(contact.lines))
  const skills = text(exec("skills").lines)
  check("skills keeps the generic skill and expertise topics", [...profile.skills.map((x) => x.name), ...profile.expertise.map((x) => x.area)].every((n) => skills.includes(n)))
  const aboutHtml = path.join(root, "out/about/index.html")
  if (fs.existsSync(aboutHtml)) {
    const html = fs.readFileSync(aboutHtml, "utf8").replace(/<!-- -->/g, "").replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/&quot;/g, '"')
    const notInPage = [...profile.experience.flatMap((j) => [j.title, j.company, j.period, ...j.achievements]), ...profile.education.map((e) => e.degree)].filter((s) => !html.includes(s.replace(/"/g, '"')))
    check("real About page still shows the full profile (unchanged outside Terminal Mode)", notInPage.length === 0 && html.includes(profile.name), notInPage.slice(0, 2).join(" | "))
  }
  const certHtml = path.join(root, "out/certifications/index.html")
  if (fs.existsSync(certHtml)) {
    const html = fs.readFileSync(certHtml, "utf8").replace(/&amp;/g, "&")
    const pos = sorted.map((c) => html.indexOf(c.name))
    check("built Certifications page shows the same certs in the same order", pos.every((p, i) => p >= 0 && (i === 0 || p > pos[i - 1])))
  }
}

// 8. completion, did-you-mean, help, history, easter egg
{
  const st = { cwd: [], history: [] }
  check("tab: 'op' -> 'open '", term.complete("op", st).value === "open ")
  check("tab: 'cd proj' -> 'cd projects/'", term.complete("cd proj", st).value === "cd projects/", term.complete("cd proj", st).value)
  check("tab: 'cd projects/blu' -> 'cd projects/blue-team/'", term.complete("cd projects/blu", st).value === "cd projects/blue-team/", term.complete("cd projects/blu", st).value)
  const c = term.complete("open project-6-4", st)
  check("tab: slug completion for open", c.value.startsWith("open project-6-4-"), c.value)
  check("tab: blog/thr -> blog/threats-incidents/", term.complete("ls blog/thr", st).value === "ls blog/threats-incidents/")
  check("did-you-mean for 'lss'", /Did you mean ls/.test(text(exec("lss").lines)), text(exec("lss").lines))
  check("did-you-mean for 'cd projcts'", /Did you mean projects/.test(text(exec("cd projcts").lines)), text(exec("cd projcts").lines))
  check("did-you-mean for 'open abuot'", /about/.test(text(exec("open abuot").lines)), text(exec("open abuot").lines))
  const help = text(exec("help").lines)
  const want = ["ls", "cd", "pwd", "tree", "open", "cat", "find", "latest", "projects", "blog", "certs", ...(index.videos.length ? ["videos"] : []), "about", "whoami", "experience", "education", "skills", "contact", "help", "clear", "history", "exit"]
  const missing = want.filter((w) => !new RegExp(`(^|\\s|\\()${w}\\b`, "m").test(help))
  check("help lists every command (generated from the registry)", missing.length === 0, missing.join(", "))
  check("whoami is the anonymous visitor", text(exec("whoami").lines).startsWith("user\n"))
  check("latest shows 5 posts + 5 projects", (text(exec("latest").lines).match(/^\d{4}-\d{2}-\d{2}/gm) || []).length === 10)
  check("history lists commands", text(term.execute("history", { cwd: [], history: ["ls", "help"] }).lines).includes("help"))
  check("clear effect", exec("clear").effect?.type === "clear")
  check("exit effect", exec("exit").effect?.type === "exit")
  check(
    "sudo su easter egg is anonymous",
    text(exec("sudo su").lines) === "Nice try! You can never be root.\n Only the site owner can be root.\n But I like how you think — you're thinking like a security professional.",
    text(exec("sudo su").lines),
  )
  check("tree runs", text(exec("tree").lines).includes("projects/"))
  check("ls -l shows date + category", /\d{4}-\d{2}-\d{2} {2}Blue Team/.test(text(exec("ls -l projects/blue-team").lines)))
}

// 9. nothing fake, no drafts in production
{
  const all = JSON.stringify(index)
  check('no "advanced-security-monitoring-tools" in the index', !all.includes("advanced-security-monitoring-tools"))
  const termSrc = fs.readFileSync(path.join(root, "components/terminal-interface.tsx"), "utf8") + fs.readFileSync(path.join(root, "lib/terminal/engine.ts"), "utf8")
  check("no hard-coded project/blog slugs in terminal code", !/advanced-security-monitoring-tools|cybersecurity-tools-showcase|project-6-4-|30-day-soc/.test(termSrc))
  const drafts = [...index.projects, ...index.blog].filter((x) => x.draft)
  if (index.drafts) results.push(`INFO  index built with drafts (local preview): ${drafts.map((d) => d.slug).join(", ") || "none"}`)
  else check("production index has no drafts", drafts.length === 0, drafts.map((d) => d.slug).join(", "))
}

// 10. anonymous identity (no personal name in the terminal's own chrome)
{
  const first = profile.name.split(/\s+/)[0]
  const last = profile.name.split(/\s+/).slice(-1)[0]
  const personal = new RegExp(`${first}|${last}|${profile.handle}`, "i")
  check("prompt is user@117secops:~/projects$", term.prompt(["projects"]) === "user@117secops:~/projects$", term.prompt(["projects"]))
  check("prompt at root is user@117secops:~$", term.prompt([]) === "user@117secops:~$")
  const r = exec("cd blog/threats-incidents")
  check("prompt follows cwd after cd", term.prompt(r.cwd) === "user@117secops:~/blog/threats-incidents$", term.prompt(r.cwd))
  check("welcome text has no personal name", !personal.test(text(term.welcome())), text(term.welcome()).split("\n")[0])
  check("index user is anonymous", index.user.name === "user" && !personal.test(JSON.stringify(index.user)), JSON.stringify(index.user))
  const ui = fs.readFileSync(path.join(root, "components/terminal-interface.tsx"), "utf8")
  check("terminal UI shows no profile name, handle, initials or ID card", !/profile\.(name|handle|idCard|headline)|rotateY|initials/.test(ui))
  const tree = term.treeRows([], [])
  check("tree has no personal name", !personal.test(tree.map((x) => x.name + (x.label || "")).join(" ")))
  check("help has no personal name", !personal.test(text(exec("help").lines)))
}

// 12. command-output redaction: no personal identity anywhere in Terminal Mode
{
  const urlParts = profile.contact.flatMap((c) => [c.url, ...new URL(c.url).pathname.split("/").filter((x) => x.length > 3)])
  const forbidden = [
    ...profile.name.split(/\s+/),
    profile.handle,
    profile.summary,
    ...profile.story,
    ...urlParts,
    // Job titles and training-programme names also appear in real project/blog titles
    // ("SOC Analyst toolkit", "LOG(N) Pacific internship" write-ups), which the terminal must
    // mirror from the Projects/Blog pages, so they are checked below on About-style output only.
    ...profile.experience.flatMap((j) => [j.period, ...j.achievements]),
    ...profile.education.flatMap((e) => [e.degree, e.institution, e.period, e.focus]),
    ...profile.certifications.map((c) => c.certificateUrl).filter(Boolean),
    "linkedin.com/in", "github.com/",
  ].filter(Boolean)
  const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  const leakRe = new RegExp(forbidden.map(esc).join("|"), "i")
  const flat = (lines) => lines.map((l) => l.map((x) => x.text + (x.action ? " " + JSON.stringify(x.action) : "")).join("")).join("\n")
  const leaks = []
  const scan = (where, s) => { const m = s.match(leakRe); if (m) leaks.push(`${where}: "${m[0].slice(0, 40)}"`) }
  // every registered command, with no argument and with its usage example
  for (const c of term.commands) {
    scan(c.name, flat(exec(c.name === "sudo" ? "sudo su" : c.name).lines))
    for (const a of c.aliases || []) scan(a, flat(exec(a).lines))
    scan(`help ${c.name}`, flat(exec(`help ${c.name}`).lines))
  }
  // every file anywhere in the tree (cat + open), every folder (ls -l)
  const allDirs = term.treeRows([], []).length && (() => {
    const keys = new Set([""])
    let grew = true
    while (grew) {
      grew = false
      for (const r of term.treeRows([], keys)) if (r.type === "dir" && !keys.has(r.key)) { keys.add(r.key); grew = true }
    }
    return keys
  })()
  const rows = term.treeRows([], allDirs)
  scan("tree panel", rows.map((r) => `${r.name} ${r.label || ""} ${r.command}`).join("\n"))
  for (const r of rows) {
    const p = r.key.split("/").filter(Boolean)
    if (r.type === "dir") scan(`ls -l ${r.key || "~"}`, flat(exec(`ls -l ${r.key ? "~/" + r.key : "~"}`).lines))
    else { scan(`cat ${r.key}`, flat(exec(`cat ~/${r.key}`).lines)); scan(`open ${r.key}`, flat(exec(`open ~/${r.key}`).lines)) }
  }
  for (const c of index.certifications) scan(`cat ${c.slug}`, flat(exec(`cat ${c.slug}`).lines))
  for (const w of ["bio", "experience", "education", "skills", "contact"]) scan(`cat ${w}`, flat(exec(`cat ${w}`, ["about"]).lines))
  scan("tree", flat(exec("tree").lines))
  scan("find soc", flat(exec("find soc").lines))
  scan("welcome", flat(term.welcome()))
  scan("prompt", term.prompt(["about"]))
  scan("terminal-index.json", JSON.stringify(index))
  const ui = fs.readFileSync(path.join(root, "components/terminal-interface.tsx"), "utf8")
  scan("terminal-interface.tsx (welcome, help, tap row, tree)", ui)
  const roles = [profile.headline, ...Object.values(profile.idCard || {}).filter((v) => !/117secops|^active$/i.test(v)), ...profile.experience.flatMap((j) => [j.title, j.company])]
  const roleRe = new RegExp(roles.map(esc).join("|"), "i")
  const roleLeaks = ["about", "bio", "whoami", "experience", "education", "skills", "contact", "sudo su", "help"].filter((c) => roleRe.test(flat(exec(c).lines)))
  check("about/whoami/experience/education/skills/contact/sudo/help show no identity-tied role or employer", roleLeaks.length === 0 && !roleRe.test(flat(term.welcome())), roleLeaks.join(", "))
  check("UI does not import the personal profile", !/@\/lib\/profile|profile\.json/.test(ui))
  check("engine needs only the anonymous index", createTerminal.length === 1)
  check(`redaction: ${rows.length} tree rows, ${term.commands.length} commands, every file, welcome, help, index and UI print no personal identity (${forbidden.length} strings)`, leaks.length === 0, leaks.slice(0, 5).join(" ; "))
}

// 11. folder tree panel (follows cwd, expandable, clickable through the engine)
{
  const rows0 = term.treeRows([])
  const top = rows0.filter((r) => r.depth === 1).map((r) => r.name)
  const rootDirs = text(exec("ls").lines).match(/^[a-z0-9-]+(?=\/)/gm) || []
  check("tree root = ls root folders", rootDirs.every((d) => top.includes(d)) && top.filter((n) => rows0.find((r) => r.name === n && r.depth === 1).type === "dir").length === rootDirs.length, top.join(", "))
  check("tree root row is current at ~", rows0[0].key === "" && rows0[0].current && rows0.filter((r) => r.current).length === 1)
  check("tree folders start closed", rows0.filter((r) => r.depth === 1 && r.type === "dir").every((r) => !r.expanded) && rows0.every((r) => r.depth <= 1))
  const cwd = ["projects", "blue-team"]
  const rows = term.treeRows(cwd)
  const cur = rows.filter((r) => r.current)
  check("cd projects/blue-team highlights that folder only", cur.length === 1 && cur[0].key === "projects/blue-team")
  check("parents of cwd are open and marked onPath", ["projects"].every((k) => rows.find((r) => r.key === k)?.expanded && rows.find((r) => r.key === k)?.onPath))
  const projFolders = rows.filter((r) => r.depth === 2 && r.key.startsWith("projects/")).map((r) => r.name)
  check("projects branch shows the data-derived folders", JSON.stringify(projFolders) === JSON.stringify(index.folders.projects.map((f) => f.name)), projFolders.join(", "))
  const items = rows.filter((r) => r.key.startsWith("projects/blue-team/"))
  check("current folder lists its items (same count as ls)", items.length === index.folders.projects.find((f) => f.name === "blue-team").count, String(items.length))
  check("blog stays closed when not expanded", rows.find((r) => r.key === "blog")?.expanded === false && !rows.some((r) => r.key.startsWith("blog/")))
  const rows2 = term.treeRows(cwd, ["blog"])
  const blogFolders = rows2.filter((r) => r.depth === 2 && r.key.startsWith("blog/")).map((r) => r.name)
  check("manually expanding blog shows its categories", JSON.stringify(blogFolders) === JSON.stringify(index.folders.blog.map((f) => f.name)), blogFolders.join(", "))
  const certRows = term.treeRows(["certifications"]).filter((r) => r.key.startsWith("certifications/"))
  check("certifications branch lists every certificate", certRows.length === index.certifications.length)
  const aboutRows = term.treeRows(["about"]).filter((r) => r.key.startsWith("about/")).map((r) => r.name)
  check("about branch lists bio/experience/education/skills/contact", aboutRows.join(",") === "bio,experience,education,skills,contact", aboutRows.join(","))
  check("videos folder only when videos exist", rows0.some((r) => r.key === "videos") === index.videos.length > 0)
  const folderRow = rows.find((r) => r.key === "blog")
  const res = term.execute(folderRow.command, { cwd, history: [] })
  check("clicking a tree folder runs cd + ls through the engine", folderRow.command === "cd ~/blog && ls" && res.cwd.join("/") === "blog" && text(res.lines).includes("total: "))
  const item = items[0]
  const res2 = term.execute(item.command, { cwd: [], history: [] })
  check("clicking a tree item runs cat through the engine", item.command.startsWith("cat ~/projects/blue-team/") && text(res2.lines).includes("link: /projects/"), item.command)
  const deep = term.treeRows(["blog", "threats-incidents"])
  check("tree follows a deeper cd (blog/threats-incidents current, blog open)", deep.find((r) => r.current)?.key === "blog/threats-incidents" && deep.find((r) => r.key === "blog").expanded && !deep.find((r) => r.key === "projects").expanded)
  check("tree keys are unique", new Set(rows2.map((r) => r.key)).size === rows2.length)
}

console.log(results.join("\n"))
console.log(`\n${pass} passed, ${fail} failed`)
process.exit(fail ? 1 : 0)
