// Terminal Mode engine: a small, pure command interpreter over the generated site index.
// No React, no "@/" imports, so it can be unit-tested with plain Node (scripts/test-terminal.mjs).
//
// Data comes only from public/data/terminal-index.json (scripts/generate-terminal-index.js).
// Terminal Mode is anonymous: it never prints the site owner's name, handle, employers,
// schools or personal profile links. Those stay on the real site pages.

// ---------- data types ----------

export interface TPage { name: string; slug: string; route: string }
export interface TFolder { name: string; label: string; count: number; cards?: number }
export interface TProject {
  slug: string; title: string; number?: string; category: string; categoryLabel: string
  folders: string[]; tags: string[]; date: string; description: string
  series?: string; part?: number; source: string; route: string; draft?: boolean
}
export interface TPost {
  slug: string; title: string; category: string; folder: string; date: string; year: string
  readTime?: number; excerpt: string; tags: string[]; route: string; draft?: boolean
}
export interface TCert { slug: string; name: string; issuer: string; year: string; description: string; url?: string; route: string }
export interface TVideo { slug: string; title: string; date: string; description: string; url?: string; route: string; draft?: boolean }
export interface TerminalIndex {
  version: number
  drafts?: boolean
  user: { name: string }
  pages: TPage[]
  folders: { projects: TFolder[]; blog: TFolder[] }
  counts: { projects: number; projectCards: number; blog: number; certifications: number; videos: number }
  projects: TProject[]
  blog: TPost[]
  certifications: TCert[]
  videos: TVideo[]
  // Generic, identity-free About summary (counts and topics only).
  about?: TAbout
}

export interface TAbout {
  roles: number
  qualifications: number
  contactLinks: number
  skills: { name: string; description: string }[]
  expertise: { area: string; description: string; skills: string[] }[]
}

// ---------- output types ----------

export type Style = "dim" | "accent" | "folder" | "item" | "error" | "ok" | "head" | "warn"
export type Action =
  | { type: "run"; command: string }
  | { type: "nav"; route: string }
  | { type: "external"; url: string }
export interface Segment { text: string; style?: Style; action?: Action }
export type Line = Segment[]
export type Effect = { type: "navigate"; route: string } | { type: "clear" } | { type: "exit" }
export interface Result { lines: Line[]; cwd: string[]; effect?: Effect }
export interface State { cwd: string[]; history: string[] }

// ---------- helpers ----------

const seg = (text: string, style?: Style, action?: Action): Segment => ({ text, style, action })
const line = (...parts: (Segment | string)[]): Line => parts.map((p) => (typeof p === "string" ? seg(p) : p))
const blank = (): Line => [seg("")]
const run = (command: string, label?: string, style: Style = "accent") => seg(label ?? command, style, { type: "run", command })

/** Edit distance where swapping two neighbouring letters counts as one typo (abuot -> about). */
export function levenshtein(a: string, b: string): number {
  if (a === b) return 0
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)])
  for (let j = 1; j <= b.length; j++) d[0][j] = j
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost)
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1)
    }
  }
  return d[a.length][b.length]
}

/** Closest candidates: same prefix first, then small edit distance. */
export function suggest(input: string, candidates: string[], max = 3): string[] {
  const q = input.toLowerCase()
  if (!q) return []
  const limit = Math.max(1, Math.floor(q.length / 3))
  const scored: { c: string; score: number }[] = []
  for (const c of new Set(candidates)) {
    const lc = c.toLowerCase()
    if (lc === q) continue
    let score: number
    if (lc.startsWith(q) || (q.length >= 3 && lc.includes(q))) score = 0.5
    else {
      const d = levenshtein(q, lc.slice(0, Math.max(q.length, Math.min(lc.length, q.length + 2))))
      const full = levenshtein(q, lc)
      score = Math.min(d, full)
      if (score > limit) continue
    }
    scored.push({ c, score })
  }
  return scored.sort((a, b) => a.score - b.score || a.c.length - b.c.length).slice(0, max).map((s) => s.c)
}

function tokenize(input: string): string[] {
  const out: string[] = []
  const re = /"([^"]*)"|'([^']*)'|(\S+)/g
  let m: RegExpExecArray | null
  while ((m = re.exec(input))) out.push(m[1] ?? m[2] ?? m[3])
  return out
}

function wrapPath(cwd: string[]): string {
  return cwd.length ? `~/${cwd.join("/")}` : "~"
}

// ---------- virtual file system ----------

type FileRef =
  | { kind: "project"; item: TProject }
  | { kind: "post"; item: TPost }
  | { kind: "cert"; item: TCert }
  | { kind: "video"; item: TVideo }
  | { kind: "about"; name: string }
  | { kind: "page"; page: TPage }

type Node =
  | { type: "dir"; path: string[]; label?: string; route?: string }
  | { type: "file"; path: string[]; ref: FileRef }

const ABOUT_FILES = ["bio", "experience", "education", "skills", "contact"] as const

export interface Terminal {
  index: TerminalIndex
  commands: CommandDef[]
  prompt: (cwd: string[]) => string
  execute: (input: string, state: State) => Result
  complete: (input: string, state: State) => { value: string; options: string[] }
  welcome: () => Line[]
  /** Visible rows of the folder-tree panel for the given cwd and manually expanded folders. */
  treeRows: (cwd: string[], expanded?: Iterable<string>) => TreeRow[]
}

/** One row of the folder-tree panel. key is the folder path joined with "/" ("" = root). */
export interface TreeRow {
  key: string
  name: string
  label?: string
  depth: number
  type: "dir" | "file"
  expanded: boolean
  /** this folder is the current directory */
  current: boolean
  /** this folder contains the current directory */
  onPath: boolean
  /** number of entries inside a folder */
  count?: number
  draft?: boolean
  /** terminal command a click runs (always through the engine) */
  command: string
}

/** Anonymous visitor identity used by the prompt. Terminal Mode never shows a personal name. */
export const SITE_USER = "user"
export const SITE_HOST = "117secops"

export interface CommandDef {
  name: string
  usage: string
  description: string
  aliases?: string[]
  hidden?: boolean
  run: (args: string[], state: State, raw: string) => Result
}

export function createTerminal(index: TerminalIndex): Terminal {
  const about: TAbout = index.about ?? { roles: 0, qualifications: 0, contactLinks: 0, skills: [], expertise: [] }
  const prompt = (cwd: string[]) => `${SITE_USER}@${SITE_HOST}:${wrapPath(cwd)}$`

  // Root folders follow the site menu (Home is the root itself). A menu page with
  // no matching content type is shown as a page file that opens that page.
  const CONTENT_DIRS: Record<string, boolean> = {
    projects: true,
    blog: true,
    certifications: true,
    about: true,
    videos: index.videos.length > 0,
  }
  const rootDirs: { name: string; page?: TPage }[] = []
  const rootPages: TPage[] = []
  for (const page of index.pages) {
    if (page.slug === "home") continue
    if (CONTENT_DIRS[page.slug] !== undefined) {
      if (CONTENT_DIRS[page.slug]) rootDirs.push({ name: page.slug, page })
    } else rootPages.push(page)
  }
  for (const name of Object.keys(CONTENT_DIRS)) {
    if (CONTENT_DIRS[name] && !rootDirs.some((d) => d.name === name)) rootDirs.push({ name })
  }
  const pageFor = (slug: string) => index.pages.find((p) => p.slug === slug)
  const routeFor = (slug: string) => pageFor(slug)?.route ?? `/${slug}/`

  const projectsIn = (folder: string) => index.projects.filter((p) => p.folders.includes(folder))
  const postsIn = (folder: string) => index.blog.filter((p) => p.folder === folder)

  /** List children of a directory node. */
  function children(path: string[]): Node[] {
    const [top, sub] = path
    if (path.length === 0) {
      return [
        ...rootDirs.map((d) => ({ type: "dir" as const, path: [d.name], route: d.page?.route ?? routeFor(d.name) })),
        ...rootPages.map((p) => ({ type: "file" as const, path: [p.slug], ref: { kind: "page" as const, page: p } })),
      ]
    }
    if (top === "projects" && path.length === 1)
      return index.folders.projects.map((f) => ({ type: "dir" as const, path: ["projects", f.name], label: f.label, route: routeFor("projects") }))
    if (top === "projects" && path.length === 2)
      return projectsIn(sub).map((p) => ({ type: "file" as const, path: ["projects", sub, p.slug], ref: { kind: "project" as const, item: p } }))
    if (top === "blog" && path.length === 1)
      return index.folders.blog.map((f) => ({ type: "dir" as const, path: ["blog", f.name], label: f.label, route: routeFor("blog") }))
    if (top === "blog" && path.length === 2)
      return postsIn(sub).map((p) => ({ type: "file" as const, path: ["blog", sub, p.slug], ref: { kind: "post" as const, item: p } }))
    if (top === "certifications" && path.length === 1)
      return index.certifications.map((c) => ({ type: "file" as const, path: ["certifications", c.slug], ref: { kind: "cert" as const, item: c } }))
    if (top === "videos" && path.length === 1)
      return index.videos.map((v) => ({ type: "file" as const, path: ["videos", v.slug], ref: { kind: "video" as const, item: v } }))
    if (top === "about" && path.length === 1)
      return ABOUT_FILES.map((n) => ({ type: "file" as const, path: ["about", n], ref: { kind: "about" as const, name: n } }))
    return []
  }

  function nodeAt(path: string[]): Node | undefined {
    if (path.length === 0) return { type: "dir", path: [], route: "/" }
    const parent = path.slice(0, -1)
    const parentNode = nodeAt(parent)
    if (!parentNode || parentNode.type !== "dir") return undefined
    const name = path[path.length - 1].toLowerCase()
    return children(parent).find((c) => c.path[c.path.length - 1].toLowerCase() === name)
  }

  /** Resolve a path argument against cwd. Supports ~, /, .., . and trailing slashes. */
  function resolve(cwd: string[], arg: string): string[] {
    let parts: string[]
    let base: string[]
    if (arg === "~" || arg === "/" || arg.startsWith("~/") || arg.startsWith("/")) {
      base = []
      parts = arg.replace(/^~?\/?/, "").split("/")
    } else {
      base = [...cwd]
      parts = arg.split("/")
    }
    for (const p of parts) {
      if (!p || p === ".") continue
      if (p === "..") base.pop()
      else base.push(p)
    }
    return base
  }

  /** Resolve relative to cwd, then from the root, so `cd projects` works anywhere. */
  function lookup(cwd: string[], arg: string): Node | undefined {
    const direct = nodeAt(resolve(cwd, arg))
    if (direct) return direct
    if (!/^(~|\/|\.)/.test(arg)) return nodeAt(resolve([], arg))
    return undefined
  }

  // ---------- global item lookup (open/cat by slug, number or page name) ----------

  function allNames(): string[] {
    return [
      ...index.projects.map((p) => p.slug),
      ...index.blog.map((p) => p.slug),
      ...index.certifications.map((c) => c.slug),
      ...index.videos.map((v) => v.slug),
      ...index.pages.map((p) => p.slug),
      ...rootDirs.map((d) => d.name),
      ...index.folders.projects.map((f) => f.name),
      ...index.folders.blog.map((f) => f.name),
      ...ABOUT_FILES,
    ]
  }

  function findBySlug(slug: string): FileRef | undefined {
    const s = slug.toLowerCase().replace(/\/$/, "")
    const project = index.projects.find((p) => p.slug === s)
    if (project) return { kind: "project", item: project }
    const post = index.blog.find((p) => p.slug === s)
    if (post) return { kind: "post", item: post }
    const cert = index.certifications.find((c) => c.slug === s)
    if (cert) return { kind: "cert", item: cert }
    const video = index.videos.find((v) => v.slug === s)
    if (video) return { kind: "video", item: video }
    return undefined
  }

  /** Project number like 6.4 or "project 6.4". Returns the matches (one series -> first part). */
  function findByNumber(arg: string): TProject[] {
    const m = /^(?:project[\s-]*)?(\d+(?:\.\d+)*)$/i.exec(arg.trim())
    if (!m) return []
    const matches = index.projects.filter((p) => p.number === m[1])
    if (matches.length <= 1) return matches
    const seriesNames = new Set(matches.map((p) => p.series || p.title))
    if (seriesNames.size === 1) {
      return [...matches].sort((a, b) => (a.part ?? 0) - (b.part ?? 0) || (a.date < b.date ? -1 : 1))
    }
    return matches
  }

  function itemRoute(ref: FileRef): string | undefined {
    switch (ref.kind) {
      case "project":
      case "post":
      case "cert":
      case "video":
        return ref.item.route
      case "about":
        return routeFor("about")
      case "page":
        return ref.page.route
    }
  }

  function refName(ref: FileRef): string {
    switch (ref.kind) {
      case "project":
      case "post":
      case "cert":
      case "video":
        return ref.item.slug
      case "about":
        return ref.name
      case "page":
        return ref.page.slug
    }
  }

  // ---------- rendering ----------

  const nodeName = (n: Node) => n.path[n.path.length - 1]

  function nodeSegment(n: Node): Segment {
    if (n.type === "dir") return run(`cd ${wrapPath(n.path)} && ls`, nodeName(n) + "/", "folder")
    const route = itemRoute(n.ref)
    if (n.ref.kind === "about") return run(n.ref.name, n.ref.name, "item")
    return seg(nodeName(n), "item", route ? { type: "nav", route } : undefined)
  }

  function draftTag(ref: FileRef): Segment[] {
    const draft = (ref.kind === "project" || ref.kind === "post" || ref.kind === "video") && ref.item.draft
    return draft ? [seg("  [draft]", "warn")] : []
  }

  function dirCount(n: Node): string {
    const sub = children(n.path)
    if (n.path[0] === "projects" && n.path.length === 2) {
      const f = index.folders.projects.find((x) => x.name === n.path[1])
      return f ? `${f.count} write-up${f.count === 1 ? "" : "s"} · ${f.cards} project${f.cards === 1 ? "" : "s"}` : `${sub.length}`
    }
    if (n.path[0] === "projects" && n.path.length === 1) return `${index.counts.projects} write-ups · ${index.counts.projectCards} projects`
    if (n.path[0] === "blog" && n.path.length === 1) return `${index.counts.blog} posts`
    if (n.path[0] === "blog") return `${sub.length} ${sub.length === 1 ? "post" : "posts"}`
    return `${sub.length} ${sub.length === 1 ? "item" : "items"}`
  }

  function lsLines(n: Node, long: boolean): Line[] {
    const out: Line[] = []
    const kids = children(n.path)
    if (kids.length === 0) {
      out.push(line(seg("(empty)", "dim")))
      return out
    }
    for (const k of kids) {
      if (k.type === "dir") {
        const label = k.label && k.label.toLowerCase() !== nodeName(k) ? `  ${k.label}` : ""
        out.push(line(nodeSegment(k), seg(`${label}  (${dirCount(k)})`, "dim")))
        continue
      }
      if (!long) {
        out.push(line(nodeSegment(k), ...draftTag(k.ref)))
        continue
      }
      const r = k.ref
      if (r.kind === "project")
        out.push(line(seg(`${r.item.date}  ${r.item.categoryLabel.padEnd(14)} `, "dim"), nodeSegment(k), seg(`  ${r.item.title}`, "dim"), ...draftTag(r)))
      else if (r.kind === "post")
        out.push(line(seg(`${r.item.date}  ${r.item.category.padEnd(14)} `, "dim"), nodeSegment(k), seg(`  ${r.item.title}`, "dim"), ...draftTag(r)))
      else if (r.kind === "cert") out.push(line(seg(`${r.item.year}  ${r.item.issuer}  `, "dim"), nodeSegment(k)))
      else if (r.kind === "video") out.push(line(seg(`${r.item.date}  `, "dim"), nodeSegment(k), seg(`  ${r.item.title}`, "dim")))
      else out.push(line(nodeSegment(k)))
    }
    // Totals so `ls projects` / `ls blog` can be checked against the pages
    if (n.path.length === 1 && n.path[0] === "projects")
      out.push(blank(), line(seg(`total: ${index.counts.projects} write-ups in ${index.counts.projectCards} projects (Projects page: All)`, "ok")))
    else if (n.path.length === 1 && n.path[0] === "blog")
      out.push(blank(), line(seg(`total: ${index.counts.blog} posts in ${index.folders.blog.length} categories (Blog page: All)`, "ok")))
    else if (n.path.length >= 1 && n.path[0] !== "about")
      out.push(line(seg(`${kids.length} ${kids.length === 1 ? "item" : "items"}`, "dim")))
    return out
  }

  function catLines(ref: FileRef): Line[] {
    const linkLine = (route?: string) => (route ? [line(seg("link: ", "dim"), seg(route, "item", { type: "nav", route }))] : [])
    switch (ref.kind) {
      case "project": {
        const p = ref.item
        const out: Line[] = [line(seg(p.title, "head"), ...draftTag(ref))]
        if (p.number) out.push(line(seg("number:   ", "dim"), `Project ${p.number}`))
        if (p.series && p.series !== p.title) out.push(line(seg("series:   ", "dim"), p.series + (p.part !== undefined ? ` (part ${p.part})` : "")))
        out.push(line(seg("date:     ", "dim"), p.date))
        out.push(line(seg("category: ", "dim"), p.categoryLabel))
        if (p.tags.length) out.push(line(seg("tags:     ", "dim"), p.tags.join(", ")))
        if (p.description) out.push(blank(), line(p.description))
        out.push(blank(), ...linkLine(p.route), line(run(`open ${p.slug}`, `→ open ${p.slug}`)))
        return out
      }
      case "post": {
        const p = ref.item
        const out: Line[] = [line(seg(p.title, "head"), ...draftTag(ref))]
        out.push(line(seg("date:     ", "dim"), p.date))
        out.push(line(seg("category: ", "dim"), p.category))
        if (p.readTime) out.push(line(seg("read:     ", "dim"), `${p.readTime} min`))
        if (p.tags.length) out.push(line(seg("tags:     ", "dim"), p.tags.join(", ")))
        if (p.excerpt) out.push(blank(), line(p.excerpt))
        out.push(blank(), ...linkLine(p.route), line(run(`open ${p.slug}`, `→ open ${p.slug}`)))
        return out
      }
      case "cert": {
        const c = ref.item
        const out: Line[] = [line(seg(c.name, "head")), line(seg(`${c.issuer} • ${c.year}`, "dim"))]
        if (c.description) out.push(blank(), line(c.description))
        out.push(blank(), ...linkLine(c.route))
        return out
      }
      case "video": {
        const v = ref.item
        const out: Line[] = [line(seg(v.title, "head")), line(seg("date: ", "dim"), v.date)]
        if (v.description) out.push(blank(), line(v.description))
        out.push(blank(), ...linkLine(v.route))
        return out
      }
      case "about":
        return aboutFile(ref.name)
      case "page":
        return [line(seg(ref.page.name, "head")), ...linkLine(ref.page.route)]
    }
  }

  // ---------- About output: anonymous, site-focused summaries ----------
  // The real About page keeps the full profile. The terminal only points to it.

  const aboutRoute = () => routeFor("about")
  const aboutLink = (label = "About page") => seg(label, "item", { type: "nav", route: aboutRoute() })
  const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

  function bioLines(): Line[] {
    const c = index.counts
    return [
      line(seg("About this portfolio", "head")),
      line(seg("Site owner: ", "dim"), seg("security practitioner", "accent")),
      blank(),
      line(`117 SecOps features projects, lab updates, security news and incident write-ups. Explore ${plural(c.projects, "project write-up", "project write-ups")}, ${plural(c.blog, "blog post", "blog posts")} and ${plural(c.certifications, "certification", "certifications")}.`),
      line(seg("The full profile is on the ", "dim"), aboutLink(), seg(".", "dim")),
      blank(),
      line(seg("more: ", "dim"), run("experience"), seg(" · ", "dim"), run("education"), seg(" · ", "dim"), run("skills"), seg(" · ", "dim"), run("certs"), seg(" · ", "dim"), run("contact")),
    ]
  }

  function experienceLines(): Line[] {
    return [
      line(seg("Experience", "head")),
      line(`${plural(about.roles, "role", "roles")} listed in the site owner's work history.`),
      line(seg("Details are on the ", "dim"), aboutLink(), seg(".", "dim")),
    ]
  }

  function educationLines(): Line[] {
    return [
      line(seg("Education", "head")),
      line(`${plural(about.qualifications, "qualification", "qualifications")} listed in the site owner's education.`),
      line(seg("Details are on the ", "dim"), aboutLink(), seg(".", "dim")),
    ]
  }

  function skillsLines(): Line[] {
    const out: Line[] = [line(seg("Skills", "head"))]
    for (const s of about.skills) out.push(line(seg("  • ", "dim"), seg(s.name, "accent"), seg(` — ${s.description}`, "dim")))
    out.push(blank(), line(seg("Expertise", "head")))
    for (const e of about.expertise) {
      out.push(line(seg("  • ", "dim"), seg(e.area, "accent"), seg(` — ${e.description}`, "dim")), line(seg(`      ${e.skills.join(" · ")}`)))
    }
    return out
  }

  function contactLines(): Line[] {
    return [
      line(seg("Contact", "head")),
      line("Contact links are available on the site."),
      line(seg("see: ", "dim"), aboutLink(aboutRoute())),
    ]
  }

  function certsLines(): Line[] {
    const out: Line[] = [line(seg("Certifications", "head"))]
    for (const c of index.certifications) {
      out.push(blank(), line(seg(c.name, "item", { type: "run", command: `cat ${c.slug}` })), line(seg(`${c.issuer} • ${c.year}`, "dim")))
    }
    out.push(blank(), line(seg(`${index.certifications.length} certifications · `, "dim"), seg(routeFor("certifications"), "item", { type: "nav", route: routeFor("certifications") })))
    return out
  }

  function aboutFile(name: string): Line[] {
    switch (name) {
      case "bio":
        return bioLines()
      case "experience":
        return experienceLines()
      case "education":
        return educationLines()
      case "skills":
        return skillsLines()
      case "contact":
        return contactLines()
    }
    return []
  }

  // ---------- commands ----------

  const ok = (state: State, lines: Line[], effect?: Effect): Result => ({ lines, cwd: state.cwd, effect })
  const err = (state: State, text: string, suggestions: string[] = [], build?: (s: string) => string): Result => {
    const lines: Line[] = [line(seg(text, "error"))]
    if (suggestions.length) {
      const parts: Segment[] = [seg("Did you mean ", "dim")]
      suggestions.forEach((s, i) => {
        if (i) parts.push(seg(i === suggestions.length - 1 ? " or " : ", ", "dim"))
        parts.push(run(build ? build(s) : s, s))
      })
      parts.push(seg("?", "dim"))
      lines.push(parts)
    }
    return ok(state, lines)
  }

  const pathSuggestions = (cwd: string[], arg: string, filter?: (n: Node) => boolean) => {
    const pool = [...children(cwd), ...children([])].filter((n) => !filter || filter(n)).map(nodeName)
    const global = filter ? [] : allNames()
    return suggest(arg.split("/").pop() || arg, [...pool, ...global])
  }

  function doOpen(arg: string, state: State): Result {
    if (!arg) return err(state, "usage: open <project | post | number | page>  e.g. open 6.4, open about")
    const node = lookup(state.cwd, arg)
    if (node) {
      const route = node.type === "dir" ? node.route : itemRoute(node.ref)
      if (route) return ok(state, [line(seg("opening ", "dim"), seg(route, "item"))], { type: "navigate", route })
    }
    const byNumber = findByNumber(arg)
    if (byNumber.length === 1 || (byNumber.length > 1 && new Set(byNumber.map((p) => p.series || p.title)).size === 1)) {
      const p = byNumber[0]
      const lines: Line[] = [line(seg("opening ", "dim"), seg(p.route, "item"))]
      if (byNumber.length > 1) lines.push(line(seg(`Project ${p.number} has ${byNumber.length} parts; opening the first. Others: `, "dim"), ...byNumber.slice(1).flatMap((x, i) => [...(i ? [seg(", ", "dim")] : []), seg(x.slug, "item", { type: "nav", route: x.route })])))
      return ok(state, lines, { type: "navigate", route: p.route })
    }
    if (byNumber.length > 1) {
      return ok(state, [line(seg(`Project ${arg} matches ${byNumber.length} projects:`, "warn")), ...byNumber.map((p) => line(seg(p.slug, "item", { type: "nav", route: p.route }), seg(`  ${p.title}`, "dim")))])
    }
    const bySlug = findBySlug(arg)
    if (bySlug) {
      const route = itemRoute(bySlug)!
      return ok(state, [line(seg("opening ", "dim"), seg(route, "item"))], { type: "navigate", route })
    }
    const page = index.pages.find((p) => p.slug === arg.toLowerCase() || p.name.toLowerCase() === arg.toLowerCase())
    if (page) return ok(state, [line(seg("opening ", "dim"), seg(page.route, "item"))], { type: "navigate", route: page.route })
    return err(state, `open: ${arg}: no such project, post or page`, pathSuggestions(state.cwd, arg), (s) => `open ${s}`)
  }

  function doCat(arg: string, state: State): Result {
    if (!arg) return err(state, "usage: cat <item>  e.g. cat bio, cat 6.4")
    const node = lookup(state.cwd, arg)
    if (node?.type === "dir") return ok(state, [line(seg(`cat: ${arg}: is a folder. Try `, "error"), run(`ls ${arg}`))])
    if (node?.type === "file") return ok(state, catLines(node.ref))
    const byNumber = findByNumber(arg)
    if (byNumber.length) return ok(state, byNumber.flatMap((p, i) => [...(i ? [blank()] : []), ...catLines({ kind: "project", item: p })]))
    const bySlug = findBySlug(arg)
    if (bySlug) return ok(state, catLines(bySlug))
    if ((ABOUT_FILES as readonly string[]).includes(arg.toLowerCase())) return ok(state, aboutFile(arg.toLowerCase()))
    return err(state, `cat: ${arg}: no such item`, pathSuggestions(state.cwd, arg), (s) => `cat ${s}`)
  }

  function doFind(words: string[], state: State): Result {
    const terms = words.map((w) => w.toLowerCase()).filter(Boolean)
    if (!terms.length) return err(state, "usage: find <word>  e.g. find wazuh")
    // match at the start of a word, so "soc" finds "SOC Analyst" but not "associated"
    const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    const patterns = terms.map((t) => new RegExp(`(^|[^a-z0-9])${escape(t)}`, "i"))
    const hit = (text: string) => patterns.every((re) => re.test(text))
    const projects = index.projects.filter((p) => hit([p.title, p.description, p.tags.join(" "), p.number ? `project ${p.number}` : ""].join(" ").toLowerCase()))
    const posts = index.blog.filter((p) => hit([p.title, p.excerpt, p.tags.join(" "), p.category].join(" ").toLowerCase()))
    const q = terms.join(" ")
    if (!projects.length && !posts.length) return ok(state, [line(seg(`find: no projects or posts match "${q}"`, "warn"))])
    const out: Line[] = []
    const LIMIT = 20
    if (projects.length) {
      out.push(line(seg(`Projects (${projects.length})`, "head")))
      for (const p of projects.slice(0, LIMIT)) out.push(line(seg(`${p.date}  `, "dim"), seg(p.slug, "item", { type: "nav", route: p.route }), seg(`  ${p.title}`, "dim"), ...draftTag({ kind: "project", item: p })))
      if (projects.length > LIMIT) out.push(line(seg(`…and ${projects.length - LIMIT} more`, "dim")))
    }
    if (posts.length) {
      if (out.length) out.push(blank())
      out.push(line(seg(`Blog (${posts.length})`, "head")))
      for (const p of posts.slice(0, LIMIT)) out.push(line(seg(`${p.date}  `, "dim"), seg(p.slug, "item", { type: "nav", route: p.route }), seg(`  ${p.title}`, "dim"), ...draftTag({ kind: "post", item: p })))
      if (posts.length > LIMIT) out.push(line(seg(`…and ${posts.length - LIMIT} more`, "dim")))
    }
    return ok(state, out)
  }

  function treeLines(path: string[], depth: number, prefix: string, out: Line[]) {
    const kids = children(path)
    kids.forEach((k, i) => {
      const last = i === kids.length - 1
      const branch = prefix + (last ? "└── " : "├── ")
      if (k.type === "dir") {
        out.push(line(seg(branch, "dim"), nodeSegment(k), seg(`  (${dirCount(k)})`, "dim")))
        if (depth > 1) treeLines(k.path, depth - 1, prefix + (last ? "    " : "│   "), out)
      } else out.push(line(seg(branch, "dim"), nodeSegment(k), ...draftTag(k.ref)))
    })
  }

  const commands: CommandDef[] = [
    {
      name: "ls",
      usage: "ls [-l] [path]",
      description: "list a folder (-l adds date and category)",
      run: (args, state) => {
        const long = args.some((a) => a === "-l" || a === "-la" || a === "-al")
        const target = args.find((a) => !a.startsWith("-")) ?? "."
        const node = lookup(state.cwd, target)
        if (!node) return err(state, `ls: ${target}: no such folder`, pathSuggestions(state.cwd, target, (n) => n.type === "dir"), (s) => `ls ${s}`)
        if (node.type === "file") return ok(state, catLines(node.ref).slice(0, 1).concat([line(seg("(file) try ", "dim"), run(`cat ${nodeName(node)}`), seg(" or ", "dim"), run(`open ${nodeName(node)}`))]))
        return ok(state, lsLines(node, long))
      },
    },
    {
      name: "cd",
      usage: "cd <folder>",
      description: "change folder (cd .., cd ~, cd /)",
      run: (args, state) => {
        const target = args[0] ?? "~"
        const node = lookup(state.cwd, target)
        if (!node) return err(state, `cd: ${target}: no such folder`, pathSuggestions(state.cwd, target, (n) => n.type === "dir"), (s) => `cd ${s}`)
        if (node.type !== "dir") return ok(state, [line(seg(`cd: ${target}: not a folder. Try `, "error"), run(`open ${nodeName(node)}`), seg(" or ", "error"), run(`cat ${nodeName(node)}`))])
        return { lines: [], cwd: node.path }
      },
    },
    { name: "pwd", usage: "pwd", description: "show the current folder", run: (_a, state) => ok(state, [line(wrapPath(state.cwd))]) },
    {
      name: "tree",
      usage: "tree [path]",
      description: "show the folder tree",
      run: (args, state) => {
        const target = args[0] ?? "."
        const node = lookup(state.cwd, target)
        if (!node || node.type !== "dir") return err(state, `tree: ${target}: no such folder`, pathSuggestions(state.cwd, target, (n) => n.type === "dir"), (s) => `tree ${s}`)
        const out: Line[] = [line(seg(wrapPath(node.path), "folder"))]
        treeLines(node.path, node.path.length === 0 ? 2 : 1, "", out)
        return ok(state, out)
      },
    },
    { name: "open", usage: "open <item|page>", description: "open a project, post, number (6.4) or page", run: (args, state) => doOpen(args.join(" "), state) },
    { name: "cat", usage: "cat <item>", description: "show a summary in the terminal", run: (args, state) => doCat(args.join(" "), state) },
    { name: "find", usage: "find <word>", description: "search projects and blog (titles, tags, descriptions)", run: (args, state) => doFind(args, state) },
    {
      name: "latest",
      usage: "latest",
      description: "5 newest posts and 5 newest projects",
      run: (_a, state) => {
        const out: Line[] = [line(seg("Latest posts", "head"))]
        for (const p of index.blog.slice(0, 5)) out.push(line(seg(`${p.date}  `, "dim"), seg(p.slug, "item", { type: "nav", route: p.route }), seg(`  ${p.title}`, "dim")))
        out.push(blank(), line(seg("Latest projects", "head")))
        for (const p of index.projects.slice(0, 5)) out.push(line(seg(`${p.date}  `, "dim"), seg(p.slug, "item", { type: "nav", route: p.route }), seg(`  ${p.title}`, "dim")))
        return ok(state, out)
      },
    },
    {
      name: "projects",
      usage: "projects",
      description: "project categories (same as ls ~/projects)",
      run: (_a, state) => ok(state, lsLines(nodeAt(["projects"])!, false)),
    },
    { name: "blog", usage: "blog", description: "blog categories (same as ls ~/blog)", run: (_a, state) => ok(state, lsLines(nodeAt(["blog"])!, false)) },
    { name: "certs", usage: "certs", aliases: ["certifications"], description: "certifications (same as the Certifications page)", run: (_a, state) => ok(state, certsLines()) },
    {
      name: "videos",
      usage: "videos",
      description: "videos",
      hidden: index.videos.length === 0,
      run: (_a, state) =>
        index.videos.length
          ? ok(state, lsLines(nodeAt(["videos"])!, true))
          : ok(state, [line(seg("No videos published yet.", "dim"))]),
    },
    { name: "about", usage: "about", aliases: ["bio"], description: "about this portfolio", run: (_a, state) => ok(state, bioLines()) },
    {
      name: "whoami",
      usage: "whoami",
      description: "your session",
      run: (_a, state) => ok(state, [line(seg(SITE_USER, "accent")), line(seg("anonymous visitor on ", "dim"), seg(`${SITE_HOST}.com`, "dim"), seg(" · for the site owner's profile type ", "dim"), run("about"))]),
    },
    { name: "experience", usage: "experience", description: "experience summary (details on the About page)", run: (_a, state) => ok(state, experienceLines()) },
    { name: "education", usage: "education", description: "education summary (details on the About page)", run: (_a, state) => ok(state, educationLines()) },
    { name: "skills", usage: "skills", description: "skills and expertise", run: (_a, state) => ok(state, skillsLines()) },
    { name: "contact", usage: "contact", description: "where to find contact links", run: (_a, state) => ok(state, contactLines()) },
    {
      name: "help",
      usage: "help",
      description: "this list",
      run: (_a, state) => {
        const visible = commands.filter((c) => !c.hidden)
        const width = Math.max(...visible.map((c) => c.usage.length)) + 2
        const out: Line[] = [line(seg("Commands", "head"))]
        for (const c of visible) {
          const alias = c.aliases?.length ? ` (also: ${c.aliases.join(", ")})` : ""
          out.push(line(run(c.name, c.usage.padEnd(width)), seg(c.description + alias, "dim")))
        }
        out.push(blank(), line(seg("Tab completes commands, folders and names. ↑/↓ walks history. Click or tap any item.", "dim")))
        return ok(state, out)
      },
    },
    { name: "clear", usage: "clear", description: "clear the screen", run: (_a, state) => ok(state, [], { type: "clear" }) },
    {
      name: "history",
      usage: "history",
      description: "commands you ran",
      run: (_a, state) => ok(state, state.history.length ? state.history.map((h, i) => line(seg(`${String(i + 1).padStart(4)}  `, "dim"), run(h, h, "item"))) : [line(seg("(no history yet)", "dim"))]),
    },
    { name: "exit", usage: "exit", description: "close Terminal Mode", run: (_a, state) => ok(state, [line(seg("Bye.", "dim"))], { type: "exit" }) },
    {
      name: "sudo",
      usage: "sudo",
      description: "",
      hidden: true,
      run: (args, state) => {
        if (args.join(" ").trim() === "su")
          return ok(state, [
            line(seg("Nice try! You can never be root.", "error")),
            line(seg(" Only the site owner can be root.", "error")),
            line(seg(" But I like how you think — you're thinking like a security professional.", "error")),
          ])
        return err(state, `sudo: permission denied`)
      },
    },
  ]

  const commandNames = () => commands.flatMap((c) => [c.name, ...(c.aliases ?? [])])
  const findCommand = (name: string) => commands.find((c) => c.name === name || c.aliases?.includes(name))

  function executeOne(input: string, state: State): Result {
    const tokens = tokenize(input.trim())
    if (!tokens.length) return ok(state, [])
    const [name, ...args] = tokens
    const cmd = findCommand(name.toLowerCase())
    if (cmd) return cmd.run(args, state, input)
    // Bare item names: a folder cds, an item opens its summary
    const node = lookup(state.cwd, name)
    if (node && tokens.length === 1) {
      if (node.type === "dir") return { lines: lsLines(node, false), cwd: node.path }
      return ok(state, catLines(node.ref))
    }
    const visible = commands.filter((c) => !c.hidden)
    return err(state, `${name}: command not found`, suggest(name.toLowerCase(), visible.flatMap((c) => [c.name, ...(c.aliases ?? [])])), (s) => [s, ...args].join(" "))
  }

  function execute(input: string, state: State): Result {
    // support "a && b" (used by clickable folders: cd x && ls)
    const parts = input.split("&&").map((p) => p.trim()).filter(Boolean)
    let cur: State = { ...state }
    const lines: Line[] = []
    let effect: Effect | undefined
    for (const p of parts) {
      const r = executeOne(p, cur)
      if (r.effect?.type === "clear") lines.length = 0
      else lines.push(...r.lines)
      cur = { ...cur, cwd: r.cwd }
      if (r.effect) effect = r.effect
      if (r.effect?.type === "navigate" || r.effect?.type === "exit") break
      if (r.lines.some((l) => l.some((s) => s.style === "error"))) break
    }
    return { lines, cwd: cur.cwd, effect }
  }

  // ---------- tab completion ----------

  function complete(input: string, state: State): { value: string; options: string[] } {
    const endsWithSpace = /\s$/.test(input)
    const tokens = input.trim() ? input.trim().split(/\s+/) : []
    const commonPrefix = (xs: string[]) => {
      if (!xs.length) return ""
      let p = xs[0]
      for (const x of xs) while (!x.toLowerCase().startsWith(p.toLowerCase())) p = p.slice(0, -1)
      return p
    }
    // completing the command name
    if (tokens.length === 0 || (tokens.length === 1 && !endsWithSpace)) {
      const word = tokens[0] ?? ""
      const opts = commands.filter((c) => !c.hidden).flatMap((c) => [c.name, ...(c.aliases ?? [])]).filter((n) => n.startsWith(word.toLowerCase())).sort()
      if (opts.length === 1) return { value: opts[0] + " ", options: [] }
      const cp = commonPrefix(opts)
      return { value: cp.length > word.length ? cp : input, options: opts }
    }
    const cmd = tokens[0].toLowerCase()
    const word = endsWithSpace ? "" : tokens[tokens.length - 1]
    const head = endsWithSpace ? input : input.slice(0, input.length - word.length)
    const slash = word.lastIndexOf("/")
    const dirPart = slash >= 0 ? word.slice(0, slash + 1) : ""
    const namePart = slash >= 0 ? word.slice(slash + 1) : word
    const dirNode = dirPart ? lookup(state.cwd, dirPart) : nodeAt(state.cwd)
    const dirOnly = cmd === "cd" || cmd === "tree"
    const candidates: string[] = []
    if (dirNode && dirNode.type === "dir") {
      for (const k of children(dirNode.path)) {
        if (dirOnly && k.type !== "dir") continue
        candidates.push(nodeName(k) + (k.type === "dir" ? "/" : ""))
      }
    }
    // also root folders when typing a bare name (cd projects from anywhere)
    if (!dirPart) for (const k of children([])) if (!dirOnly || k.type === "dir") candidates.push(nodeName(k) + (k.type === "dir" ? "/" : ""))
    // open / cat / find also complete any slug or page name
    if (!dirPart && (cmd === "open" || cmd === "cat")) candidates.push(...allNames().filter((n) => !rootDirs.some((d) => d.name === n)))
    const opts = [...new Set(candidates)].filter((c) => c.toLowerCase().startsWith(namePart.toLowerCase())).sort()
    if (opts.length === 1) return { value: head + dirPart + opts[0] + (opts[0].endsWith("/") ? "" : " "), options: [] }
    const cp = commonPrefix(opts)
    return { value: cp.length > namePart.length ? head + dirPart + cp : input, options: opts }
  }

  function welcome(): Line[] {
    return [
      line(seg(`${SITE_HOST}.com terminal`, "head"), seg(`  · signed in as ${SITE_USER} (visitor)`, "dim")),
      line(seg(`${index.counts.projects} project write-ups · ${index.counts.blog} blog posts · ${index.certifications.length} certifications`, "dim")),
      line(seg("Try ", "dim"), run("help"), seg(", ", "dim"), run("ls"), seg(", ", "dim"), run("latest"), seg(", ", "dim"), run("find wazuh"), seg(" or ", "dim"), run("open 6.4")),
      ...(index.drafts ? [line(seg("Local preview: drafts are included.", "warn"))] : []),
    ]
  }

  // ---------- folder tree panel ----------

  function treeRows(cwd: string[], expanded: Iterable<string> = []): TreeRow[] {
    const open = new Set(expanded)
    const cwdKey = cwd.join("/")
    const rows: TreeRow[] = []
    const isDraft = (n: Node) => n.type === "file" && (n.ref.kind === "project" || n.ref.kind === "post" || n.ref.kind === "video") && !!n.ref.item.draft
    const walk = (path: string[], depth: number) => {
      for (const n of children(path)) {
        const key = n.path.join("/")
        if (n.type === "dir") {
          const onPath = cwdKey === key || cwdKey.startsWith(key + "/")
          const isOpen = onPath || open.has(key)
          rows.push({
            key, name: nodeName(n), label: n.label, depth, type: "dir", expanded: isOpen,
            current: cwdKey === key, onPath, count: children(n.path).length, command: `cd ${wrapPath(n.path)} && ls`,
          })
          if (isOpen) walk(n.path, depth + 1)
        } else {
          rows.push({ key, name: nodeName(n), depth, type: "file", expanded: false, current: false, onPath: false, draft: isDraft(n) || undefined, command: `cat ${wrapPath(n.path)}` })
        }
      }
    }
    rows.push({ key: "", name: "~", depth: 0, type: "dir", expanded: true, current: cwd.length === 0, onPath: true, count: children([]).length, command: "cd ~ && ls" })
    walk([], 1)
    return rows
  }

  return { index, commands, prompt, execute, complete, welcome, treeRows }
}
