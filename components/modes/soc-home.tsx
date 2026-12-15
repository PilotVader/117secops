"use client"

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react"
import Link from "next/link"
import { AnimatePresence, MotionConfig, motion } from "framer-motion"
import { ArrowRight, ArrowUpRight, BookOpenText, FolderSearch, ShieldCheck, Terminal, X, Zap } from "lucide-react"
import { Seven, type SevenPoseId } from "./seven-rig"
import { TerminalInterface } from "@/components/terminal-interface"
import { useWorkspace } from "./soc-shell"
import { caseDate } from "./case-utils"
import type { WorkspaceItem } from "@/lib/workspace-index"

/**
 * Phase 6E: SOC Console home as a triage workspace.
 *
 * Everything on this page comes from the real site content (the workspace index
 * built from the projects, builds and blog posts at build time):
 *  - the intro panel keeps the original home copy, the three focus badges and the
 *    three actions (Explore my work, Check out my blog, Open terminal);
 *  - an activity chart of published case files and intel reports per month; a
 *    month can be selected to filter the queue;
 *  - an investigation queue of every case and report, newest first, with
 *    All / Cases / Intel scopes and keyboard selection (arrow keys);
 *  - an inspector with the selected item's facts, summary, tools or tags, series
 *    parts and working links;
 *  - Seven (the approved poses only) reacting to what the visitor focuses on.
 * No invented telemetry: no fake alerts, uptime or "systems nominal" claims.
 */

/** Kept for app/page.tsx, which still passes the Phase 6A home data. The workspace index now supplies it. */
export type SocHomeProject = { slug: string; title: string; description: string; image?: string; category?: string; tags?: string[] }
export type SocHomePost = { slug: string; title: string; excerpt: string; date: string; category: string; readTime: number }
export type SocHomeData = { projects: SocHomeProject[]; posts: SocHomePost[]; projectCount: number; postCount: number }

const ROLES = ["Cybersecurity Analyst", "SOC Analyst", "Security Engineer"]
const BADGES = [
  { label: "Security Specialist", icon: ShieldCheck },
  { label: "SOC Analyst", icon: Terminal },
  { label: "Threat Hunter", icon: Zap },
]
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
const monthName = (key: string) => {
  const [y, m] = key.split("-")
  return `${MONTHS[Number(m) - 1] ?? ""} ${y}`
}
const PAGE = 10

type Scope = "All" | "Cases" | "Intel"

/** Which approved Seven pose fits what the visitor is looking at. */
function poseFor(item: WorkspaceItem | null, hint: "chart" | "intro" | null): SevenPoseId {
  if (hint === "chart") return "pointing"
  if (hint === "intro" || !item) return "presenting"
  if (item.kind === "intel") return item.label.toLowerCase() === "incidents" ? "alert" : "thinking"
  if (item.label === "Red Team") return "alert"
  if (item.label === "Blue Team") return "on-guard"
  return "thinking"
}

function sevenLine(item: WorkspaceItem | null, hint: "chart" | "intro" | null, month: string | null) {
  if (hint === "chart") return "Seven is reading the activity chart."
  if (!item) return "Seven is on watch. Pick an item in the queue."
  const what = item.kind === "case" ? `${item.label} case` : `${item.label} report`
  return `Seven is reviewing ${item.id}, a ${what}${month ? ` from ${monthName(month)}` : ""}.`
}

function Inspector({ item, compact = false }: { item: WorkspaceItem; compact?: boolean }) {
  const isCase = item.kind === "case"
  const parts = item.parts ?? []
  return (
    <div className={`sth-insp${compact ? " is-compact" : ""}`}>
      <div className="sth-insp-head">
        <span className="sth-id">{item.id}</span>
        <span className="sth-kind">{isCase ? "case" : "intel report"}</span>
        <span className={`soc-tag soc-tag-${item.tone}`}>{item.label}</span>
      </div>
      <span className="sth-insp-title">{item.title}</span>
      <dl className="sth-facts">
        <div><dt>{isCase ? "last update" : "published"}</dt><dd>{caseDate(item.date) || "not dated"}</dd></div>
        <div><dt>{isCase ? "files" : "reading"}</dt><dd>{isCase ? (parts.length ? `${parts.length} parts` : "1 file") : `${item.readTime ?? "?"} min`}</dd></div>
      </dl>
      {item.image && !compact && (
        <span className="sth-insp-img"><img src={item.image} alt="" loading="lazy" decoding="async" /></span>
      )}
      <span className="sth-insp-summary">{item.summary}</span>
      {item.chips.length > 0 && (
        <span className="sth-chips" aria-label={isCase ? "Tools" : "Tags"}>
          <span className="sth-chips-label">{isCase ? "tools" : "tags"}</span>
          {item.chips.map((c) => <span key={c} className="sth-chip">{c}</span>)}
        </span>
      )}
      {parts.length > 1 && (
        <span className="sth-parts">
          <span className="sth-chips-label">series parts</span>
          {parts.slice(0, 4).map((p) => (
            <Link key={p.slug} href={`/projects/${p.slug}/`} className="sth-part"><span>Part {p.part}</span><ArrowUpRight size={13} aria-hidden="true" /></Link>
          ))}
          {parts.length > 4 && <span className="sth-more">+{parts.length - 4} more parts in the case file</span>}
        </span>
      )}
      <span className="sth-insp-actions">
        <Link className="soc-btn soc-btn-primary" href={item.href}>{isCase ? "Open case file" : "Read report"} <ArrowRight size={15} aria-hidden="true" /></Link>
        <Link className="soc-btn" href={isCase ? "/projects" : "/blog"}>{isCase ? "Casebook" : "Intel feed"}</Link>
      </span>
    </div>
  )
}

export function SocHome(_legacy: Partial<SocHomeData> = {}) {
  const { items, activity, counts, latest } = useWorkspace()
  const [showTerminal, setShowTerminal] = useState(false)
  const [scope, setScope] = useState<Scope>("All")
  const [month, setMonth] = useState<string | null>(null)
  const [selectedId, setSelectedId] = useState<string>(items[0]?.id ?? "")
  const [limit, setLimit] = useState(PAGE)
  const [touched, setTouched] = useState(false)
  const [hint, setHint] = useState<"chart" | "intro" | null>(null)
  const [peek, setPeek] = useState<string | null>(null)
  const listRef = useRef<HTMLUListElement>(null)

  const filtered = useMemo(
    () => items.filter((i) => (scope === "All" || (scope === "Cases" ? i.kind === "case" : i.kind === "intel")) && (!month || i.months.includes(month))),
    [items, scope, month],
  )
  const visible = filtered.slice(0, limit)
  const selected = filtered.find((i) => i.id === selectedId) ?? filtered[0] ?? null
  const max = Math.max(1, ...activity.map((a) => a.cases + a.intel))
  const activeMonths = activity.filter((a) => a.cases + a.intel > 0).length
  const peekRow = activity.find((a) => a.month === (peek ?? month))
  const scopeCount = (s: Scope) => items.filter((i) => (s === "All" || (s === "Cases" ? i.kind === "case" : i.kind === "intel")) && (!month || i.months.includes(month))).length

  useEffect(() => setLimit(PAGE), [scope, month])

  // A deliberate selection wins over a stale hover hint, so Seven reacts to it.
  const select = (item: WorkspaceItem) => { setSelectedId(item.id); setTouched(true); setHint(null) }
  const onRowKey = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const step = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : e.key === "Home" ? -index : e.key === "End" ? visible.length - 1 - index : 0
    if (!step) return
    e.preventDefault()
    const next = visible[Math.max(0, Math.min(visible.length - 1, index + step))]
    if (!next) return
    select(next)
    listRef.current?.querySelector<HTMLButtonElement>(`[data-id="${next.id}"]`)?.focus()
  }

  const pose = poseFor(touched || hint ? selected : null, hint)
  const year0 = activity[0]?.month.slice(0, 4)

  return (
    <MotionConfig reducedMotion="user">
      <div className="soc-home sth mx-auto max-w-[1400px] px-4 pb-16 pt-5 md:px-6">
        <div className="sth-top">
          {/* Intro and profile: original home copy and actions */}
          <motion.section
            className="soc-panel soc-hero"
            aria-labelledby="soc-home-title"
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}
            onPointerEnter={() => setHint("intro")} onPointerLeave={() => setHint(null)}
          >
            <span className="soc-eyebrow">analyst workspace / overview</span>
            <h1 id="soc-home-title" className="soc-hero-title">Defensive security work, in the open.</h1>
            <div className="soc-hero-intro">
              Hi, I&apos;m <strong>Samson Otori</strong>
              <span className="soc-hero-roles">{ROLES.map((role) => <span key={role} className="soc-role">{role}</span>)}</span>
            </div>
            <div className="soc-hero-copy">
              Welcome to my portfolio site, where I document my journey through cybersecurity experiments, projects, and
              learning experiences.
            </div>
            <ul className="soc-badges" aria-label="Focus areas">
              {BADGES.map(({ label, icon: Icon }) => <li key={label} className="soc-badge"><Icon size={13} aria-hidden="true" />{label}</li>)}
            </ul>
            <div className="soc-actions">
              <Link className="soc-btn soc-btn-primary" href="/projects">Explore my work <ArrowUpRight size={16} aria-hidden="true" /></Link>
              <Link className="soc-btn" href="/blog">Check out my blog</Link>
              <button type="button" className="soc-btn soc-btn-ghost" onClick={() => setShowTerminal(true)}>
                <Terminal size={16} aria-hidden="true" /> Open terminal
              </button>
            </div>
          </motion.section>

          {/* Seven reacts to the queue, the chart and the intro */}
          <aside className="soc-panel sth-seven" aria-label="Seven, the analyst on watch">
            <span className="soc-eyebrow">analyst on watch</span>
            <div className="sth-seven-stage">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={pose} initial={{ opacity: 0, y: 10, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6, scale: 0.98 }} transition={{ duration: 0.25 }}>
                  <Seven pose={pose} label={`Seven, ${pose} pose`} height={250} mobileHeight={190} priority />
                </motion.div>
              </AnimatePresence>
            </div>
            <span className="sth-seven-line" aria-live="polite">{sevenLine(touched || hint ? selected : null, hint, month)}</span>
          </aside>
        </div>

        {/* Activity: real publishing history, month by month */}
        <section className="soc-panel sth-activity" aria-labelledby="sth-activity-title" onPointerEnter={() => setHint("chart")} onPointerLeave={() => { setHint(null); setPeek(null) }}>
          <div className="sth-panel-head">
            <span>
              <span className="soc-eyebrow">activity</span>
              <h2 id="sth-activity-title" className="soc-panel-title">Published work by month</h2>
            </span>
            <dl className="sth-kpis">
              <div><dt>cases</dt><dd>{counts.cases}</dd></div>
              <div><dt>case files</dt><dd>{counts.files}</dd></div>
              <div><dt>intel reports</dt><dd>{counts.intel}</dd></div>
              <div><dt>active months</dt><dd>{activeMonths}</dd></div>
            </dl>
          </div>
          <div className="sth-readout" aria-live="polite">
            {peekRow
              ? <><b>{monthName(peekRow.month)}</b> {peekRow.cases} case files · {peekRow.intel} intel reports{month && !peek ? " · queue filtered" : ""}</>
              : <>Latest case {caseDate(latest.case) || "n/a"} · latest report {caseDate(latest.intel) || "n/a"} · select a month to filter the queue</>}
            {month && <button type="button" className="sth-clear" onClick={() => setMonth(null)}><X size={12} aria-hidden="true" /> clear {monthName(month)}</button>}
          </div>
          <div className="sth-chart" role="group" aria-label="Case files and intel reports per month. Select a month to filter the queue.">
            {activity.map((a, i) => {
              const total = a.cases + a.intel
              const on = month === a.month
              const yearMark = a.month.endsWith("-01") || (i === 0 && a.month.slice(0, 4) === year0)
              return (
                <button
                  key={a.month}
                  type="button"
                  className={`sth-bar${on ? " is-on" : ""}${total === 0 ? " is-empty" : ""}`}
                  aria-pressed={on}
                  aria-label={`${monthName(a.month)}: ${a.cases} case files, ${a.intel} intel reports`}
                  disabled={total === 0}
                  onClick={() => { setMonth(on ? null : a.month); setTouched(true) }}
                  onPointerEnter={() => setPeek(a.month)}
                  onFocus={() => { setPeek(a.month); setHint("chart") }}
                  onBlur={() => { setPeek(null); setHint(null) }}
                >
                  <span className="sth-bar-col" aria-hidden="true">
                    <motion.span className="sth-bar-intel" style={{ height: `${(a.intel / max) * 100}%` }} initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ delay: 0.015 * i, duration: 0.35 }} />
                    <motion.span className="sth-bar-case" style={{ height: `${(a.cases / max) * 100}%` }} initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ delay: 0.015 * i, duration: 0.35 }} />
                  </span>
                  <span className="sth-bar-label" aria-hidden="true">{yearMark ? a.month.slice(0, 4) : ""}</span>
                </button>
              )
            })}
          </div>
          <div className="sth-legend" aria-hidden="true"><span><i className="sth-key-case" /> case files</span><span><i className="sth-key-intel" /> intel reports</span></div>
        </section>

        <div className="sth-work">
          {/* Investigation queue */}
          <section className="soc-panel sth-queue" aria-labelledby="sth-queue-title">
            <div className="sth-panel-head">
              <span>
                <span className="soc-eyebrow">triage</span>
                <h2 id="sth-queue-title" className="soc-panel-title">Investigation queue</h2>
              </span>
              <span className="sth-scopes" role="group" aria-label="Queue scope">
                {(["All", "Cases", "Intel"] as Scope[]).map((s) => (
                  <button key={s} type="button" className={`sth-scope${scope === s ? " is-on" : ""}`} aria-pressed={scope === s} onClick={() => setScope(s)}>
                    {scope === s && <motion.span layoutId="sth-scope-pill" className="sth-scope-pill" aria-hidden="true" />}
                    <span className="sth-scope-text">{s} <span className="sth-scope-n">{scopeCount(s)}</span></span>
                  </button>
                ))}
              </span>
            </div>
            <span className="sth-queue-hint">{filtered.length} items{month ? ` in ${monthName(month)}` : ""}, newest first. Use the arrow keys to move through the queue.</span>
            <ul className="sth-list" ref={listRef} aria-label="Investigation queue items">
              <AnimatePresence initial={false}>
                {visible.map((item, i) => {
                  const on = selected?.id === item.id
                  return (
                    <motion.li key={item.id} layout="position" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
                      <button
                        type="button"
                        data-id={item.id}
                        className={`sth-row${on ? " is-on" : ""}`}
                        aria-pressed={on}
                        aria-controls="sth-inspector"
                        tabIndex={on || (!selected && i === 0) ? 0 : -1}
                        onClick={() => select(item)}
                        onFocus={() => { if (!on) select(item) }}
                        onKeyDown={(e) => onRowKey(e, i)}
                      >
                        {on && <motion.span layoutId="sth-row-mark" className="sth-row-mark" aria-hidden="true" />}
                        <span className={`sth-sev sth-sev-${item.tone}`} aria-hidden="true" />
                        <span className="sth-row-id">{item.id}</span>
                        <span className="sth-row-main">
                          <span className="sth-row-title">{item.title}</span>
                          <span className="sth-row-meta">
                            {item.kind === "case" ? <FolderSearch size={12} aria-hidden="true" /> : <BookOpenText size={12} aria-hidden="true" />}
                            {item.label}<span aria-hidden="true">·</span>{caseDate(item.date) || "not dated"}
                          </span>
                        </span>
                      </button>
                      {/* Phones: the inspector opens under the selected row */}
                      {on && (
                        <motion.div className="sth-inline" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} transition={{ duration: 0.22 }}>
                          <Inspector item={item} compact />
                        </motion.div>
                      )}
                    </motion.li>
                  )
                })}
              </AnimatePresence>
            </ul>
            {filtered.length > limit && (
              <button type="button" className="sth-more-btn" onClick={() => setLimit((n) => n + PAGE)}>Show {Math.min(PAGE, filtered.length - limit)} more ({filtered.length - limit} left)</button>
            )}
          </section>

          {/* Inspector (desktop) */}
          <aside id="sth-inspector" className="soc-panel sth-inspector" aria-label="Inspector" aria-live="polite">
            <span className="soc-eyebrow">inspector</span>
            <AnimatePresence mode="wait" initial={false}>
              {selected ? (
                <motion.div key={selected.id} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} transition={{ duration: 0.2 }}>
                  <Inspector item={selected} />
                </motion.div>
              ) : (
                <span className="sth-insp-summary">Nothing in this view. Clear the month filter or change the scope.</span>
              )}
            </AnimatePresence>
          </aside>
        </div>

        {showTerminal && <TerminalInterface onClose={() => setShowTerminal(false)} />}
      </div>
    </MotionConfig>
  )
}
