"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import { AnimatePresence, MotionConfig, motion } from "framer-motion"
import { ArrowRight, ChevronLeft, ChevronRight, Layers } from "lucide-react"
import type { Project } from "@/lib/project"
import { Seven } from "./seven-rig"

/**
 * Phase 6B: the Projects page in SOC Console mode, laid out as a casebook.
 *
 * Every project (or project series) is a case in a queue: case ID, team,
 * status, tools and date, all taken from the real project data. The filters,
 * counts and page size (12) are the same as the original Projects page, and
 * the links go to the same project pages; a series opens the same parts list
 * (ProjectSeriesModal) as before. Seven sits in the side panel as the analyst
 * reviewing the cases. Motion is Framer Motion with reducedMotion="user".
 *
 * Text uses spans, not <p>, because the site forces `.light p` colours with
 * !important; the console palette comes from the .soc-skin variables.
 */

export interface CasebookEntry {
  name: string
  projects: Project[]
  latestDate: string
}

export const CASEBOOK_FILTERS: { value: string; label: string }[] = [
  { value: "all", label: "All" },
  { value: "blue", label: "Blue Team" },
  { value: "red", label: "Red Team" },
  { value: "Cloud", label: "Cloud" },
  { value: "Infrastructure", label: "Infrastructure" },
  { value: "Software Development", label: "Software Development" },
  { value: "AI & Agent Systems", label: "AI & Agent Systems" },
]

const PAGE_SIZE = 12
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

/** "2026-03-07..." -> "07 Mar 2026", parsed by hand so the server and browser agree. */
function caseDate(value?: string) {
  const m = value?.match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (!m || m[1] === "1970") return ""
  return `${m[3]} ${MONTHS[Number(m[2]) - 1] ?? ""} ${m[1]}`
}

function cleanName(name: string) {
  return name.replace(/^((Project\s+\d+(?:\.\d+)?):?\s*)\1/i, "$1").replace(/\s{2,}/g, " ").trim()
}

/** Team label and colour for the first part of a case. */
function team(project: Project): { label: string; tone: string } {
  const tags = (project.tags || []).map((t) => t.toLowerCase())
  if (project.category === "red" || tags.includes("red team")) return { label: "Red Team", tone: "red" }
  if (project.category === "blue" || tags.includes("blue team")) return { label: "Blue Team", tone: "blue" }
  if (project.category === "Infrastructure") return { label: "Infrastructure", tone: "green" }
  if (project.category === "AI & Agent Systems") return { label: "AI & Agents", tone: "amber" }
  if (project.category === "Software Development") return { label: "Software", tone: "violet" }
  if (tags.includes("cloud") || tags.includes("aws") || tags.includes("azure") || tags.includes("gcp")) return { label: "Cloud", tone: "violet" }
  return { label: project.category || "Project", tone: "violet" }
}

interface SocCasebookProps {
  entries: CasebookEntry[]
  filterEntries: (filter: string) => CasebookEntry[]
  onOpenSeries: (name: string, projects: Project[]) => void
}

export function SocCasebook({ entries, filterEntries, onOpenSeries }: SocCasebookProps) {
  const [filter, setFilter] = useState("all")
  const [page, setPage] = useState(1)
  const topRef = useRef<HTMLDivElement | null>(null)
  const moved = useRef(false)

  // Stable case IDs: "Project 6.4" -> PRJ-6.4, builds -> BLD-nn, others -> CASE-nnn (oldest is 001).
  const caseIds = useMemo(() => {
    const ids = new Map<string, string>()
    let builds = entries.filter((e) => e.projects[0]?.source === "build").length
    entries.forEach((entry, index) => {
      const num = cleanName(entry.name).match(/^Project\s+(\d+(?:\.\d+)?)/i)
      if (num) ids.set(entry.name, `PRJ-${num[1]}`)
      else if (entry.projects[0]?.source === "build") ids.set(entry.name, `BLD-${String(builds--).padStart(2, "0")}`)
      else ids.set(entry.name, `CASE-${String(entries.length - index).padStart(3, "0")}`)
    })
    return ids
  }, [entries])

  const counts = useMemo(() => {
    const out: Record<string, number> = {}
    CASEBOOK_FILTERS.forEach((f) => { out[f.value] = filterEntries(f.value).length })
    return out
    // filterEntries is derived from entries in the parent
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entries])

  const filtered = useMemo(() => filterEntries(filter), [filter, entries]) // eslint-disable-line react-hooks/exhaustive-deps
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const current = Math.min(page, totalPages)
  const visible = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)

  const docs = entries.reduce((n, e) => n + e.projects.length, 0)
  const builds = entries.filter((e) => e.projects[0]?.source === "build").length
  const series = entries.filter((e) => e.projects.length > 1).length
  const latest = entries[0]
  const maxCount = Math.max(1, ...CASEBOOK_FILTERS.slice(1).map((f) => counts[f.value] ?? 0))

  // Bring the queue back into view after a filter or page change (not on first load).
  useEffect(() => {
    if (!moved.current) return
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
  }, [filter, current])

  const choose = (value: string) => { moved.current = true; setFilter(value); setPage(1) }
  const goTo = (value: number) => { moved.current = true; setPage(value) }

  return (
    <MotionConfig reducedMotion="user">
      <section className="scb" aria-labelledby="scb-title">
        <div className="scb-bar" aria-hidden="true">
          <span className="soc-home-pip" />
          <span className="scb-bar-strong">casebook</span>
          <span className="scb-sep">/</span>
          <span>all operations</span>
          <span className="scb-bar-right">queue <b>{entries.length} cases</b></span>
        </div>

        <div className="scb-grid">
          <div className="scb-main">
            <motion.div
              className="soc-panel scb-head"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
            >
              <span className="soc-eyebrow">case management / projects</span>
              <h1 id="scb-title" className="scb-title">Casebook</h1>
              <span className="scb-lede">My Project Journal: security experiments, tutorial recreations &amp; original builds, documenting my hands-on progress.</span>
              <dl className="scb-metrics">
                <div><dt>cases</dt><dd>{entries.length}</dd></div>
                <div><dt>write-ups</dt><dd>{docs}</dd></div>
                <div><dt>series</dt><dd>{series}</dd></div>
                <div><dt>builds</dt><dd>{builds}</dd></div>
              </dl>
            </motion.div>

            <div ref={topRef} className="scb-anchor" />
            <div className="scb-filters" role="group" aria-label="Filter cases by team">
              {CASEBOOK_FILTERS.map((f) => {
                const on = f.value === filter
                return (
                  <button key={f.value} type="button" className={`scb-filter${on ? " is-on" : ""}`} aria-pressed={on} onClick={() => choose(f.value)}>
                    {on && <motion.span layoutId="scb-filter-pill" className="scb-filter-pill" aria-hidden="true" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                    <span className="scb-filter-label">{f.label}</span>
                    <span className="scb-filter-count">{counts[f.value] ?? 0}</span>
                  </button>
                )
              })}
            </div>

            <div className="scb-queue-head" aria-hidden="true">
              <span>case</span><span>details</span><span>status</span>
            </div>

            <ol className="scb-queue" aria-label={`Cases, page ${current} of ${totalPages}`}>
              <AnimatePresence mode="popLayout" initial={false}>
                {visible.map((entry, i) => {
                  const first = entry.projects[0]
                  const parts = entry.projects.length
                  const t = team(first)
                  const id = caseIds.get(entry.name) ?? "CASE"
                  const title = cleanName(entry.name)
                  const tags = (first.tags || []).filter(Boolean).slice(0, 3)
                  const date = caseDate(entry.latestDate)
                  const body = (
                    <>
                      <span className={`scb-sev scb-sev-${t.tone}`} aria-hidden="true" />
                      <span className="scb-id">
                        <span className="scb-id-code">{id}</span>
                        <span className={`soc-tag soc-tag-${t.tone}`}>{t.label}</span>
                      </span>
                      <span className="scb-thumb">
                        <img src={first.image || "/images/project-placeholder.svg"} alt="" loading={i < 4 ? "eager" : "lazy"} />
                      </span>
                      <span className="scb-body">
                        <span className="scb-case-title">{title}</span>
                        <span className="scb-case-desc">{first.description}</span>
                        {tags.length > 0 && (
                          <span className="scb-tools">
                            {tags.map((tag, n) => <span key={`${tag}-${n}`} className="scb-tool">{tag}</span>)}
                          </span>
                        )}
                      </span>
                      <span className="scb-status">
                        <span className="scb-status-state">{parts > 1 ? <><Layers size={13} aria-hidden="true" /> series · {parts} parts</> : "documented"}</span>
                        {date && <span className="scb-status-date">{date}</span>}
                        <span className="scb-status-open">{parts > 1 ? "open parts" : "open case"} <ArrowRight size={14} aria-hidden="true" /></span>
                      </span>
                    </>
                  )
                  return (
                    <motion.li
                      key={entry.name}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0, transition: { duration: 0.28, delay: Math.min(i, 8) * 0.03 } }}
                      exit={{ opacity: 0, transition: { duration: 0.12 } }}
                    >
                      {parts > 1 ? (
                        <button type="button" className="scb-case" onClick={() => onOpenSeries(entry.name, entry.projects)} aria-label={`${id} ${title}: open the ${parts} parts`}>
                          {body}
                        </button>
                      ) : (
                        <Link href={`/projects/${first.slug}/`} className="scb-case" aria-label={`${id} ${title}`}>
                          {body}
                        </Link>
                      )}
                    </motion.li>
                  )
                })}
              </AnimatePresence>
            </ol>
            {visible.length === 0 && <span className="scb-empty">No cases in this queue yet.</span>}

            {totalPages > 1 && (
              <nav className="scb-pages" aria-label="Case pages">
                <button type="button" className="scb-page" onClick={() => goTo(Math.max(1, current - 1))} disabled={current === 1} aria-label="Previous page">
                  <ChevronLeft size={16} aria-hidden="true" /> prev
                </button>
                {Array.from({ length: totalPages }, (_, n) => n + 1).map((n) => (
                  <button key={n} type="button" className={`scb-page${n === current ? " is-on" : ""}`} onClick={() => goTo(n)} aria-current={n === current ? "page" : undefined} aria-label={`Page ${n}`}>
                    {String(n).padStart(2, "0")}
                  </button>
                ))}
                <button type="button" className="scb-page" onClick={() => goTo(Math.min(totalPages, current + 1))} disabled={current === totalPages} aria-label="Next page">
                  next <ChevronRight size={16} aria-hidden="true" />
                </button>
              </nav>
            )}
          </div>

          <aside className="scb-side" aria-label="Case review summary">
            <div className="soc-panel scb-analyst">
              <span className="soc-eyebrow">analyst on review</span>
              <span className="scb-analyst-line">Seven is reading through the open cases.</span>
              <div className="scb-seven">
                <Seven pose="thinking" label="Seven, the on-shift analyst, thinking over the casebook" height={230} mobileHeight={190} />
              </div>
            </div>

            <div className="soc-panel scb-teams">
              <span className="soc-eyebrow">cases by team</span>
              <ul className="scb-gauges">
                {CASEBOOK_FILTERS.slice(1).map((f) => {
                  const n = counts[f.value] ?? 0
                  return (
                    <li key={f.value}>
                      <span className="scb-gauge-label"><span>{f.label}</span><b>{n}</b></span>
                      <span className="scb-gauge-track" aria-hidden="true">
                        <motion.span className="scb-gauge-fill" initial={{ width: 0 }} animate={{ width: `${(n / maxCount) * 100}%` }} transition={{ duration: 0.6, ease: "easeOut" }} />
                      </span>
                    </li>
                  )
                })}
              </ul>
            </div>

            {latest && (
              <div className="soc-panel scb-latest">
                <span className="soc-eyebrow">latest update</span>
                <span className="scb-latest-id">{caseIds.get(latest.name)}</span>
                <span className="scb-latest-title">{cleanName(latest.name)}</span>
                <span className="scb-latest-date">{caseDate(latest.latestDate)}</span>
              </div>
            )}
          </aside>
        </div>
      </section>
    </MotionConfig>
  )
}
