import { getCasebookProjects } from "@/lib/casebook"
import { getAllBlogPosts } from "@/lib/blog"
import { profile } from "@/lib/profile"
import { caseIdMap, cleanName, groupCasebook, intelIdMap, team } from "@/components/modes/case-utils"

/**
 * Phase 6E: the SOC Console workspace index.
 *
 * One small, serialisable summary of the real site content (casebook cases and
 * intel reports), built at build time on the server. The workspace shell uses it
 * for quick jump, the rail counts and the contextual status line; the home
 * triage workspace uses it for the queue, the inspector and the activity chart.
 * Nothing here is invented: every number is counted from the projects, builds and
 * blog posts the other pages already show.
 */

export type WorkspaceItem = {
  kind: "case" | "intel"
  /** Case ID (PRJ-6.4, BLD-02, CASE-012) or intel ID (INT-018). Same as the Casebook and the intel feed. */
  id: string
  title: string
  /** First page to open: part 1 of a series, the project or the article. */
  href: string
  /** Newest date in YYYY-MM-DD form ("" when unknown). */
  date: string
  /** Every month (YYYY-MM) this item has a published file in. */
  months: string[]
  /** Team label for cases, category for intel. */
  label: string
  tone: string
  summary: string
  image?: string
  /** Tools for cases, tags for intel (at most 6). */
  chips: string[]
  /** Series parts (cases only, more than one part). */
  parts?: { slug: string; title: string; date: string; part: number }[]
  readTime?: number
}

export type WorkspaceIndex = {
  items: WorkspaceItem[]
  /** Map of project or article slug to the item ID, for the status line on detail pages. */
  slugIds: Record<string, string>
  counts: { cases: number; files: number; intel: number; credentials: number }
  latest: { case: string; intel: string }
  /** Published files per month, oldest first: case files (project parts and builds) and intel reports. */
  activity: { month: string; cases: number; intel: number }[]
  headline: string
}

const day = (value?: string) => (value && /^\d{4}-\d{2}-\d{2}/.test(value) && !value.startsWith("1970") ? value.slice(0, 10) : "")
const clip = (text: string, size: number) => {
  const flat = (text || "").replace(/\s+/g, " ").trim()
  return flat.length > size ? `${flat.slice(0, size - 1).trimEnd()}…` : flat
}

function intelTone(category: string) {
  switch (category.toLowerCase()) {
    case "threats & incidents": return "red"
    case "foundations": return "blue"
    case "tools & technology": return "green"
    case "trends & analysis": return "amber"
    case "resources": return "amber"
    case "ai & automation": return "violet"
    default: return "amber"
  }
}

export async function getWorkspaceIndex(): Promise<WorkspaceIndex> {
  const projects = await getCasebookProjects()
  const entries = groupCasebook(projects)
  const caseIds = caseIdMap(entries)
  const posts = getAllBlogPosts()
  const intelIds = intelIdMap(posts)
  const slugIds: Record<string, string> = {}

  const cases: WorkspaceItem[] = entries.map((entry) => {
    const first = entry.projects[0]
    const newest = [...entry.projects].sort((a, b) => (day(b.date) > day(a.date) ? 1 : -1))[0]
    const id = caseIds.get(entry.name) ?? "CASE"
    const t = team(first)
    entry.projects.forEach((p) => { slugIds[p.slug] = id })
    const tools = Array.from(new Set(entry.projects.flatMap((p) => p.technologies ?? []))).slice(0, 6)
    const months = Array.from(new Set(entry.projects.map((p) => day(p.date).slice(0, 7)).filter(Boolean)))
    return {
      kind: "case",
      id,
      title: cleanName(entry.name),
      href: `/projects/${first.slug}/`,
      date: day(newest?.date) || day(entry.latestDate),
      months,
      label: t.label,
      tone: t.tone,
      summary: clip(first.description, 240),
      image: first.image || undefined,
      chips: tools,
      parts: entry.projects.length > 1
        ? entry.projects.map((p) => ({ slug: p.slug, title: cleanName(p.title), date: day(p.date), part: p.series?.part ?? 1 }))
        : undefined,
    }
  })

  const intel: WorkspaceItem[] = posts.map((post) => {
    const id = intelIds.get(post.slug) ?? "INT"
    slugIds[post.slug] = id
    return {
      kind: "intel",
      id,
      title: post.title,
      href: `/blog/${post.slug}/`,
      date: day(post.date),
      months: day(post.date) ? [day(post.date).slice(0, 7)] : [],
      label: post.category,
      tone: intelTone(post.category),
      summary: clip(post.excerpt, 240),
      image: post.image || undefined,
      chips: (post.tags ?? []).slice(0, 6),
      readTime: post.readTime,
    }
  })

  // Activity: one bucket per month between the first and last published file.
  const tally = new Map<string, { cases: number; intel: number }>()
  const bump = (month: string, key: "cases" | "intel") => {
    if (!month) return
    const row = tally.get(month) ?? { cases: 0, intel: 0 }
    row[key] += 1
    tally.set(month, row)
  }
  projects.forEach((p) => bump(day(p.date).slice(0, 7), "cases"))
  posts.forEach((p) => bump(day(p.date).slice(0, 7), "intel"))
  const known = Array.from(tally.keys()).sort()
  const activity: WorkspaceIndex["activity"] = []
  if (known.length) {
    let [y, m] = known[0].split("-").map(Number)
    const [ly, lm] = known[known.length - 1].split("-").map(Number)
    while (y < ly || (y === ly && m <= lm)) {
      const key = `${y}-${String(m).padStart(2, "0")}`
      activity.push({ month: key, ...(tally.get(key) ?? { cases: 0, intel: 0 }) })
      m += 1
      if (m > 12) { m = 1; y += 1 }
    }
  }

  const items = [...cases, ...intel].sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id))
  const newest = (list: WorkspaceItem[]) => list.map((i) => i.date).filter(Boolean).sort().pop() ?? ""

  return {
    items,
    slugIds,
    counts: { cases: cases.length, files: projects.length, intel: intel.length, credentials: profile.certifications.length },
    latest: { case: newest(cases), intel: newest(intel) },
    activity,
    headline: profile.headline,
  }
}
