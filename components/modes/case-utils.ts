import type { Project } from "@/lib/project"

/**
 * Shared SOC Console case helpers (Phase 6C).
 *
 * The Casebook (projects list) and the case file (project detail page) both use
 * these, so a project gets the same case ID, team, date and title on both pages.
 * Pure functions only: safe on the server and in the browser.
 */

export interface CasebookEntry {
  name: string
  projects: Project[]
  latestDate: string
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

/** "2026-03-07..." -> "07 Mar 2026", parsed by hand so the server and browser agree. */
export function caseDate(value?: string) {
  const m = value?.match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (!m || m[1] === "1970") return ""
  return `${m[3]} ${MONTHS[Number(m[2]) - 1] ?? ""} ${m[1]}`
}

/** "Project 6.4: Project 6.4: Title" -> "Project 6.4: Title". */
export function cleanName(name: string) {
  return name.replace(/^((Project\s+\d+(?:\.\d+)?):?\s*)\1/i, "$1").replace(/\s{2,}/g, " ").trim()
}

/** Team label and colour tone for a project. */
export function team(project: Pick<Project, "tags" | "category">): { label: string; tone: string } {
  const tags = (project.tags || []).map((t) => t.toLowerCase())
  if (project.category === "red" || tags.includes("red team")) return { label: "Red Team", tone: "red" }
  if (project.category === "blue" || tags.includes("blue team")) return { label: "Blue Team", tone: "blue" }
  if (project.category === "Infrastructure") return { label: "Infrastructure", tone: "green" }
  if (project.category === "AI & Agent Systems") return { label: "AI & Agents", tone: "amber" }
  if (project.category === "Software Development") return { label: "Software", tone: "violet" }
  if (tags.includes("cloud") || tags.includes("aws") || tags.includes("azure") || tags.includes("gcp")) return { label: "Cloud", tone: "violet" }
  return { label: project.category || "Project", tone: "violet" }
}

/**
 * Group projects into casebook entries (a series is one entry), newest first.
 * Same rules as the original Projects page.
 */
export function groupCasebook(projects: Project[]): CasebookEntry[] {
  const map = new Map<string, Project[]>()
  projects.forEach((project) => {
    const name = project.series?.name || project.title
    const normalised: Project = project.series
      ? project
      : { ...project, series: { name, part: 1, totalParts: 1 } }
    if (!map.has(name)) map.set(name, [])
    map.get(name)!.push(normalised)
  })
  const entries = Array.from(map.entries()).map(([name, grouped]) => ({
    name,
    projects: [...grouped].sort((a, b) => (a.series?.part || 0) - (b.series?.part || 0)),
    latestDate: grouped.reduce((latest, p) => {
      const d = p.date ? new Date(p.date).toISOString() : latest
      return d > latest ? d : latest
    }, "1970-01-01T00:00:00.000Z"),
  }))
  return entries.sort((a, b) => (a.latestDate < b.latestDate ? 1 : -1))
}

/** Stable case IDs: "Project 6.4" -> PRJ-6.4, builds -> BLD-nn, others -> CASE-nnn (oldest is 001). */
export function caseIdMap(entries: CasebookEntry[]) {
  const ids = new Map<string, string>()
  let builds = entries.filter((e) => e.projects[0]?.source === "build").length
  entries.forEach((entry, index) => {
    const num = cleanName(entry.name).match(/^Project\s+(\d+(?:\.\d+)?)/i)
    if (num) ids.set(entry.name, `PRJ-${num[1]}`)
    else if (entry.projects[0]?.source === "build") ids.set(entry.name, `BLD-${String(builds--).padStart(2, "0")}`)
    else ids.set(entry.name, `CASE-${String(entries.length - index).padStart(3, "0")}`)
  })
  return ids
}

/**
 * Stable intel IDs for blog posts: the oldest article is INT-001. Ties on the same
 * date are broken by slug, so the intel feed, the article page and the workspace
 * index always give a post the same ID (Phase 6E: one shared rule).
 */
export function intelIdMap(posts: { slug: string; date: string }[]) {
  const map = new Map<string, string>()
  const oldestFirst = [...posts].sort((a, b) => a.date.localeCompare(b.date) || a.slug.localeCompare(b.slug))
  oldestFirst.forEach((p, i) => map.set(p.slug, `INT-${String(i + 1).padStart(3, "0")}`))
  return map
}

/** Jump instead of gliding when the visitor asks for reduced motion. */
export function scrollBehavior(): ScrollBehavior {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
}

/** Case information for the SOC Console case file (project detail page). */
export interface CaseFileInfo {
  caseId: string
  /** Team and opened date as listed in the Casebook (builds use their build date). */
  team: { label: string; tone: string }
  date?: string
  /** Series name when the case has more than one part. */
  seriesName?: string
  parts: { slug: string; title: string; part: number; date?: string }[]
  /** Place in the casebook queue, newest first (1-based), and queue size. */
  position: number
  total: number
  /** Case IDs for linked projects (related, previous, next), by slug. */
  relatedIds: Record<string, string>
}
