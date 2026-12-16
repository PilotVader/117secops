"use client"

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react"
import Link from "next/link"
import { AnimatePresence, MotionConfig, motion } from "framer-motion"
import { ArrowRight, ArrowUpRight, BookOpenText, FolderSearch, ShieldCheck, Terminal, X, Zap } from "lucide-react"
import { Seven } from "./seven-rig"
import { Evidence, Signals, rating, RecordSearch } from "./soc-investigation"
import { useSiteMode } from "./mode-context"
import { useReducedMotion } from "framer-motion"
import { useWorkspace } from "./soc-shell"
import { caseDate } from "./case-utils"
import type { WorkspaceItem } from "@/lib/workspace-index"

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

function Inspector({ item, compact = false }: { item: WorkspaceItem; compact?: boolean }) {
  const isCase = item.kind === "case"
  const parts = item.parts ?? []
  return (
    <div className={`sth-insp${compact ? " is-compact" : ""}`}>
      <div className="x-line">
        <Seven pose={isCase?"thinking":"alert"} label="Seven reviewing the record" height={98} mobileHeight={78}/>
        <div className="sth-insp-head">
        <span className="sth-id">{item.id}</span>
        <span className="sth-kind">{isCase ? "case" : "intel report"}</span>
        <span className={`soc-tag soc-tag-${item.tone}`}>{item.label}</span>
      </div>
      </div><span className="sth-insp-title">{item.title}</span>
      <dl className="sth-facts">
        <div><dt>{isCase ? "last update" : "published"}</dt><dd>{caseDate(item.date) || "not dated"}</dd></div>
        <div><dt>{isCase ? "files" : "reading"}</dt><dd>{isCase ? (parts.length ? `${parts.length} parts` : "1 file") : `${item.readTime ?? "?"} min`}</dd></div>
      </dl>
      {item.image && (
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
      <Evidence selected={item}/>
    </div>
  )
}

export function SocHome(_legacy: Partial<SocHomeData> = {}) {
  const { items, activity, counts, latest } = useWorkspace()
  const {setMode} = useSiteMode()
  const [scope, setScope] = useState<Scope>("All")
  const [month, setMonth] = useState<string | null>(null)
  const [selectedId, setSelectedId] = useState<string>(items[0]?.id ?? "")
  const [limit, setLimit] = useState(PAGE)
  const [query,setQuery] = useState("")
  const [rated,setRated] = useState(false)
  const mobile = useRef<HTMLDialogElement>(null)
  const [reviewed,setReviewed] = useState<string[]>([])
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem("soc-reviewed") || "[]")
      if (Array.isArray(saved)) setReviewed(items.filter(i => saved.includes(i.id)).map(i => i.id))
    } catch { /* Storage may be disabled. Review marks then last until navigation. */ }
  }, [items])
  const toggleReview = (id:string) => {
    const next = reviewed.includes(id) ? reviewed.filter(entry => entry !== id) : [...reviewed,id]
    setReviewed(next)
    try { sessionStorage.setItem("soc-reviewed", JSON.stringify(next)) } catch { /* Keep in memory. */ }
    if (pending) mobile.current?.close()
  }
  const [pending,setPending] = useState(false)
  const sheet = useRef<HTMLDialogElement>(null)
  const inspector = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  const clear = () => { setScope("All"); setMonth(null); setQuery(""); setRated(false); setPending(false) }
  const [peek, setPeek] = useState<string | null>(null)
  const listRef = useRef<HTMLUListElement>(null)

  const matches = useMemo(() => items.filter(i =>
    (!month || i.months.includes(month)) && (!rated || rating(i)) &&
    (!pending || !reviewed.includes(i.id)) &&
    [i.title,i.id,i.label,...i.chips].join(" ").toLowerCase().includes(query.trim().toLowerCase())
  ),[items,month,rated,query,pending,reviewed])
  const byScope = (s:Scope) => matches.filter(i => s==="All" || i.kind === (s==="Cases" ? "case" : "intel"))
  const filtered = byScope(scope)
  const visible = filtered.slice(0, limit)
  const selected = visible.find(i => i.id===selectedId) ?? visible[0] ?? null
  const review = selected && <button className="soc-btn" aria-pressed={reviewed.includes(selected.id)}
    onClick={()=>toggleReview(selected.id)}>
    {reviewed.includes(selected.id) ? "Undo review" : "Mark reviewed"}</button>
  const controls = <>
    <label><input type="checkbox" checked={rated} onChange={e=>setRated(e.target.checked)}/> Reported severity only</label>
    <label><input type="checkbox" checked={pending} onChange={e=>setPending(e.target.checked)}/> Unreviewed only</label>
    <button onClick={clear}>Clear filters</button>
  </>
  useEffect(()=>{if(inspector.current) inspector.current.scrollTop=0},[selected?.id])
  const max = Math.max(1, ...activity.map((a) => a.cases + a.intel))
  const activeMonths = activity.filter((a) => a.cases + a.intel > 0).length
  const peekRow = activity.find((a) => a.month === (peek ?? month))
  const scopeCount = (s:Scope) => byScope(s).length
  useEffect(()=>setLimit(PAGE),[scope,month,query,rated,pending])
  const select = (item:WorkspaceItem) => setSelectedId(item.id)
  const onRowKey = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const step = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : e.key === "Home" ? -index : e.key === "End" ? visible.length - 1 - index : 0
    if (!step) return
    e.preventDefault()
    const next = visible[Math.max(0, Math.min(visible.length - 1, index + step))]
    if (!next) return
    select(next)
    listRef.current?.querySelector<HTMLButtonElement>(`[data-id="${next.id}"]`)?.focus()
  }

  const year0 = activity[0]?.month.slice(0, 4)

  return (
    <MotionConfig reducedMotion="user">
      <div className="soc-home sth mx-auto max-w-[1400px] px-4 pb-16 pt-5 md:px-6">
        <div className="x-line x-head">
          <h1>Alert queue</h1>
          <span>Published investigations / {reviewed.length} reviewed in this tab</span>
          <details><summary>Analyst briefing</summary>
            <strong>Defensive security work, in the open.</strong>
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
              <button type="button" className="soc-btn soc-btn-ghost" onClick={() => setMode("terminal")}>
                <Terminal size={16} aria-hidden="true" /> Open terminal
              </button>
            </div>
          </details>
        </div>

        {/* Activity: real publishing history, month by month */}
        <section className="soc-panel sth-activity" aria-labelledby="sth-activity-title" onPointerLeave={()=>setPeek(null)}>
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
                  onClick={() => { setMonth(on ? null : a.month) }}
                  onPointerEnter={() => setPeek(a.month)}
                  onFocus={() => { setPeek(a.month) }}
                  onBlur={() => { setPeek(null) }}
                >
                  <span className="sth-bar-col" aria-hidden="true">
                    <motion.span className="sth-bar-intel" style={{ height: `${(a.intel / max) * 100}%` }} initial={reduced ? false : { scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ delay: 0.015 * i, duration: 0.35 }} />
                    <motion.span className="sth-bar-case" style={{ height: `${(a.cases / max) * 100}%` }} initial={reduced ? false : { scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ delay: 0.015 * i, duration: 0.35 }} />
                  </span>
                  <span className="sth-bar-label" aria-hidden="true">{yearMark ? a.month.slice(0, 4) : ""}</span>
                </button>
              )
            })}
          </div>
          <details><summary>Monthly data table</summary>
            <table><thead><tr><th>Month</th><th>Case files</th><th>Reports</th></tr></thead>
              <tbody>{activity.map(a=><tr key={a.month}><th scope="row">{monthName(a.month)}</th><td>{a.cases}</td><td>{a.intel}</td></tr>)}</tbody>
            </table>
          </details>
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
            <RecordSearch value={query} count={filtered.length} change={setQuery}/>
            <div className="x-line x-filters">{controls}</div>
            <button className="soc-btn x-mobile" onClick={()=>sheet.current?.showModal()}>Filters ({Number(rated)+Number(pending)})</button>
            <dialog className="x-sheet" ref={sheet} aria-label="Queue filters">
              {controls}<button className="soc-btn" onClick={()=>sheet.current?.close()}>Show {filtered.length} matches</button>
            </dialog>
            {!filtered.length && <button className="soc-btn" onClick={clear}>No matches. Clear filters</button>}
            <span className="sth-queue-hint">{filtered.length} items{month ? ` in ${monthName(month)}` : ""}, newest first. Use the arrow keys to move through the queue.</span>
            <ul className="sth-list" ref={listRef} aria-label="Investigation queue items">
              <AnimatePresence initial={false}>
                {visible.map((item, i) => {
                  const on = selected?.id === item.id
                  return (
                    <motion.li key={item.id} layout={reduced ? false : "position"} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : 0.18 }}>
                      <button
                        type="button"
                        data-id={item.id}
                        className={`sth-row${on ? " is-on" : ""}`}
                        aria-pressed={on}
                        aria-controls="sth-inspector x-mobile-inspector"
                        tabIndex={on || (!selected && i === 0) ? 0 : -1}
                        onClick={() => {select(item); if(window.matchMedia("(max-width: 1023px)").matches) mobile.current?.showModal()}}
                        onFocus={() => { if (!on) select(item) }}
                        onKeyDown={(e) => onRowKey(e, i)}
                      >
                        {on && <motion.span layoutId="sth-row-mark" className="sth-row-mark" aria-hidden="true" />}
                        <span className={`sth-sev sth-sev-${item.tone}`} aria-hidden="true" />
                        <span className="sth-row-id">{item.id}</span>
                        <span className="sth-row-main">
                          <Signals item={item}/>{on && <small>Selected</small>} {reviewed.includes(item.id) && <small>Reviewed</small>}
                          <span className="sth-row-title">{item.title}</span>
                          <span className="sth-row-meta">
                            {item.kind === "case" ? <FolderSearch size={12} aria-hidden="true" /> : <BookOpenText size={12} aria-hidden="true" />}
                            {item.label}<span aria-hidden="true">·</span>{caseDate(item.date) || "not dated"}
                          </span>
                        </span>
                      </button>
                    </motion.li>
                  )
                })}
              </AnimatePresence>
            </ul>
            {filtered.length > limit && (
              <button type="button" className="sth-more-btn" onClick={() => setLimit((n) => n + PAGE)}>Show {Math.min(PAGE, filtered.length - limit)} more ({filtered.length - limit} left)</button>
            )}
          </section>

          <dialog id="x-mobile-inspector" className="x-sheet" ref={mobile} aria-label="Record inspector">
            <button className="soc-btn" onClick={()=>mobile.current?.close()}>Back to queue</button>
            {selected && <Inspector key={selected.id} item={selected} compact/>}
            {review}
          </dialog>
          <aside ref={inspector} id="sth-inspector" className="soc-panel sth-inspector" aria-label="Inspector" aria-live="polite">
            <div className="x-line"><span className="soc-eyebrow">Investigation</span>{review}</div>
            <AnimatePresence mode="wait" initial={false}>
              {selected ? (
                <motion.div key={selected.id} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} transition={{ duration: reduced ? 0 : 0.14 }}>
                  <Inspector item={selected} />
                </motion.div>
              ) : (
                <span className="sth-insp-summary">Nothing in this view. Clear the month filter or change the scope.</span>
              )}
            </AnimatePresence>
          </aside>
        </div>


      </div>
    </MotionConfig>
  )
}
