"use client"
import { RecordSearch } from "./soc-investigation"

import { useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import { AnimatePresence, MotionConfig, motion } from "framer-motion"
import { ArrowRight, ChevronLeft, ChevronRight, Clock } from "lucide-react"
import { useBlogCategory } from "@/components/blog/useBlogCategory"
import { getAllBlogPosts, getCategoryCounts } from "@/lib/blog"
import { Seven } from "./seven-rig"
import { caseDate, intelIdMap, scrollBehavior } from "./case-utils"

/**
 * Phase 6C: the Blog list in SOC Console mode, laid out as an intel feed.
 *
 * Every article is a report in the feed with an intel ID (INT-nnn, oldest =
 * 001), its category as the source tag, date and read time, all from the real
 * blog data. The newest article is the latest bulletin. Filters, counts and
 * page size (8) match the original Blog page, and every link goes to the same
 * article page. Seven sits in the side panel on alert. Layout reuses the
 * Casebook (.scb-*) styles; motion is Framer Motion with reducedMotion="user".
 *
 * Text uses spans, not <p>, because the site forces `.light p` colours.
 */

const PAGE_SIZE = 8

type Tone = "blue" | "red" | "green" | "amber" | "violet"

function tone(category: string): Tone {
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

export function SocIntelFeed() {
  const posts = getAllBlogPosts()
  const counts = getCategoryCounts()
  const categories = useMemo(() => Object.keys(counts).sort((a, b) => counts[b] - counts[a] || a.localeCompare(b)), [counts])
  const [filter, setFilter] = useBlogCategory(counts)
  const [query, setQuery] = useState("")
  const term = query.trim().toLowerCase()
  const [page, setPage] = useState(1)
  const topRef = useRef<HTMLDivElement | null>(null)
  const moved = useRef(false)

  // Stable intel IDs: oldest article is INT-001.
  const ids = useMemo(() => intelIdMap(posts), [posts])

  const featured = posts[0]
  // Same rule as the original page: "All" lists everything after the featured article.
  const filtered = (filter === "All" ? posts.slice(term ? 0 : 1) : posts.filter(p => p.category === filter)).filter(p => [ids.get(p.slug), p.title].join(" ").toLowerCase().includes(term))
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const current = Math.min(page, totalPages)
  const visible = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)
  const minutes = posts.reduce((n, p) => n + (p.readTime || 0), 0)
  const maxCount = Math.max(1, ...categories.map((c) => counts[c]))

  useEffect(() => {
    if (!moved.current) return
    topRef.current?.scrollIntoView({ behavior: scrollBehavior(), block: "start" })
  }, [filter, current])

  const choose = (value: string) => { moved.current = true; setFilter(value); setPage(1) }
  const goTo = (value: number) => { moved.current = true; setPage(value) }
  const filters = ["All", ...categories]

  return (
    <MotionConfig reducedMotion="user">
      <section className="scb sif" aria-labelledby="sif-title">
        <div className="scb-grid">
          <div className="scb-main">
            <motion.div
              className="soc-panel scb-head"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
            >
              <span className="soc-eyebrow">threat intel / blog</span>
              <h1 id="sif-title" className="scb-title">Intel feed</h1>
              <span className="scb-lede">Cybersecurity insights: practical analysis, incident breakdowns, and defensive security strategies.</span>
              <dl className="scb-metrics">
                <div><dt>reports</dt><dd>{posts.length}</dd></div>
                <div><dt>sources</dt><dd>{categories.length}</dd></div>
                <div><dt>incidents</dt><dd>{counts["Threats & Incidents"] ?? 0}</dd></div>
                <div><dt>read time</dt><dd>{minutes}m</dd></div>
              </dl>
            </motion.div>

            {!term && filter === "All" && featured && (
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.08, ease: "easeOut" }}
              >
                <Link href={`/blog/${featured.slug}/`} className="soc-panel sif-feature" aria-label={`Latest bulletin ${ids.get(featured.slug)}: ${featured.title}`}>
                  <span className="sif-feature-img">
                    <img src={featured.image} alt="" loading="eager" />
                  </span>
                  <span className="sif-feature-body">
                    <span className="sif-feature-top">
                      <span className="sif-flag">latest bulletin</span>
                      <span className="scb-id-code">{ids.get(featured.slug)}</span>
                      <span className={`soc-tag soc-tag-${tone(featured.category)}`}>{featured.category}</span>
                    </span>
                    <span className="sif-feature-title">{featured.title}</span>
                    <span className="sif-feature-desc">{featured.excerpt}</span>
                    <span className="sif-feature-meta">
                      <span>{caseDate(featured.date)}</span>
                      <span className="sif-dot" aria-hidden="true" />
                      <span><Clock size={13} aria-hidden="true" /> {featured.readTime} min read</span>
                    </span>
                    <span className="scb-status-open">read bulletin <ArrowRight size={14} aria-hidden="true" /></span>
                  </span>
                </Link>
              </motion.div>
            )}

            <div ref={topRef} className="scb-anchor" />
            <RecordSearch value={query} count={filtered.length + (!term && filter === "All" && featured ? 1 : 0)} change={s=>{setQuery(s);setPage(1)}}/>
            {!filtered.length && <button className="soc-btn" onClick={()=>{setQuery("");choose("All")}}>No records. Clear filters</button>}
            <div className="scb-filters" role="group" aria-label="Filter reports by source">
              {filters.map((f) => {
                const on = f === filter
                return (
                  <button key={f} type="button" className={`scb-filter${on ? " is-on" : ""}`} aria-pressed={on} onClick={() => choose(f)}>
                    {on && <motion.span layoutId="sif-filter-pill" className="scb-filter-pill" aria-hidden="true" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                    <span className="scb-filter-label">{f}</span>
                    <span className="scb-filter-count">{f === "All" ? posts.length : counts[f]}</span>
                  </button>
                )
              })}
            </div>

            <span className="sif-count">
              {filter === "All" ? "latest reports" : `${filter} reports`} · {filtered.length} {filtered.length === 1 ? "report" : "reports"}
              {totalPages > 1 && ` · page ${current} of ${totalPages}`}
            </span>

            <div className="scb-queue-head" aria-hidden="true">
              <span>report</span><span>summary</span><span>received</span>
            </div>

            <ol className="scb-queue" aria-label={`Reports, page ${current} of ${totalPages}`}>
              <AnimatePresence mode="popLayout" initial={false}>
                {visible.map((post, i) => {
                  const t = tone(post.category)
                  const id = ids.get(post.slug) ?? "INT"
                  return (
                    <motion.li
                      key={post.slug}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0, transition: { duration: 0.28, delay: Math.min(i, 8) * 0.03 } }}
                      exit={{ opacity: 0, transition: { duration: 0.12 } }}
                    >
                      <Link href={`/blog/${post.slug}/`} className="scb-case" aria-label={`${id} ${post.title}`}>
                        <span className={`scb-sev scb-sev-${t}`} aria-hidden="true" />
                        <span className="scb-id">
                          <span className="scb-id-code">{id}</span>
                          <span className={`soc-tag soc-tag-${t}`}>{post.category}</span>
                        </span>
                        <span className="scb-thumb">
                          <img src={post.image || "/images/project-placeholder.svg"} alt="" loading={i < 4 ? "eager" : "lazy"} />
                        </span>
                        <span className="scb-body">
                          <span className="scb-case-title">{post.title}</span>
                          <span className="scb-case-desc">{post.excerpt}</span>
                        </span>
                        <span className="scb-status">
                          <span className="scb-status-state"><Clock size={13} aria-hidden="true" /> {post.readTime} min read</span>
                          <span className="scb-status-date">{caseDate(post.date)}</span>
                          <span className="scb-status-open">read report <ArrowRight size={14} aria-hidden="true" /></span>
                        </span>
                      </Link>
                    </motion.li>
                  )
                })}
              </AnimatePresence>
            </ol>
            {visible.length === 0 && (
              <span className="scb-empty">
                No reports from this source yet.{" "}
                <button type="button" className="sif-reset" onClick={() => choose("All")}>Show all reports</button>
              </span>
            )}

            {totalPages > 1 && (
              <nav className="scb-pages" aria-label="Report pages">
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

          <aside className="scb-side" aria-label="Intel feed summary">
            <div className="soc-panel scb-analyst">
              <span className="soc-eyebrow">analyst on watch</span>
              <span className="scb-analyst-line">Seven is on alert, triaging the incoming reports.</span>
              <div className="scb-seven">
                <Seven pose="alert" label="Seven, on alert over the intel feed" height={230} mobileHeight={190} />
              </div>
            </div>

            <div className="soc-panel scb-teams">
              <span className="soc-eyebrow">reports by source</span>
              <ul className="scb-gauges">
                {categories.map((c) => (
                  <li key={c}>
                    <span className="scb-gauge-label"><span>{c}</span><b>{counts[c]}</b></span>
                    <span className="scb-gauge-track" aria-hidden="true">
                      <motion.span className="scb-gauge-fill" initial={{ width: 0 }} animate={{ width: `${(counts[c] / maxCount) * 100}%` }} transition={{ duration: 0.6, ease: "easeOut" }} />
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {featured && (
              <div className="soc-panel scb-latest">
                <span className="soc-eyebrow">last received</span>
                <span className="scb-latest-id">{ids.get(featured.slug)}</span>
                <span className="scb-latest-title">{featured.title}</span>
                <span className="scb-latest-date">{caseDate(featured.date)}</span>
              </div>
            )}
          </aside>
        </div>
      </section>
    </MotionConfig>
  )
}
