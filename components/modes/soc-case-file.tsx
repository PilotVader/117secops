"use client"

import { useState } from "react"
import Link from "next/link"
import { AnimatePresence, MotionConfig, motion, useScroll } from "framer-motion"
import { ArrowLeft, ArrowRight, ChevronDown, FileText, Image as ImageIcon, Layers } from "lucide-react"
import type { Project, ProjectNavigationItem } from "@/lib/project"
import { Seven } from "./seven-rig"
import { caseDate, cleanName, team as teamOf, type CaseFileInfo } from "./case-utils"

/**
 * Phase 6C: the project detail page in SOC Console mode, laid out as a case file.
 *
 * ProjectClientPage renders these pieces next to the original page parts; CSS
 * (.soc-only / .soc-hide) shows them only in SOC Console. The write-up itself
 * (BlogContentRenderer) and the gallery are shared by every mode, so the page
 * content is never duplicated; in SOC Console they sit inside a report panel.
 *
 *  - SocCaseHead: case bar, title panel (case ID, team, summary, case facts,
 *    actions), Seven thinking, cover evidence, and the briefing (challenge,
 *    solution, results) when the project has one.
 *  - SocCaseAside: case details, series parts, linked cases.
 *  - SocCaseTail: tags and tools, previous and next case, back to casebook.
 *  - SocCaseProgress: a thin reading-progress line under the console header.
 *
 * All data comes from the real project and casebook. Motion is Framer Motion
 * with reducedMotion="user". Text uses spans where the site forces `.light p`
 * colours with !important.
 */

const fadeUp = {
  hidden: { opacity: 0, y: 14 },
  show: (i: number = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut", delay: i * 0.06 } }),
}

function partLabel(info: CaseFileInfo, slug: string) {
  const n = info.parts.findIndex((p) => p.slug === slug)
  return n >= 0 ? `part ${n + 1} of ${info.parts.length}` : ""
}

/* ------------------------------------------------------------------ head */

export function SocCaseHead({ project, info }: { project: Project; info: CaseFileInfo }) {
  const date = caseDate(info.date ?? project.date)
  const evidence = project.images?.length ?? 0
  const part = partLabel(info, project.slug)
  const hasBriefing = Boolean(project.challenge || project.solution || (project.results && project.results.length))
  // Extra team labels from the tags (as on the original page), after the main one.
  const lowerTags = (project.tags || []).map((t) => t.toLowerCase())
  const extraTeams = ["blue team", "red team", "cloud"].filter((k) => lowerTags.includes(k))
    .map((k) => teamOf({ tags: [k] })).filter((t) => t.label !== info.team.label)

  return (
    <MotionConfig reducedMotion="user">
      <div className="pcase-bar" aria-hidden="true">
        <span className="soc-home-pip" />
        <span className="pcase-bar-strong">casebook</span>
        <span className="scb-sep">/</span>
        <span>{info.caseId}</span>
        <span className="pcase-bar-right">status <b>documented</b></span>
      </div>

      <div className="pcase-head">
        <motion.div className="soc-panel pcase-hero" variants={fadeUp} initial="hidden" animate="show">
          <span className="soc-eyebrow">case file / project evidence</span>
          <span className="pcase-ids">
            <span className="pcase-id">{info.caseId}</span>
            <span className={`soc-tag soc-tag-${info.team.tone}`}>{info.team.label}</span>
            {extraTeams.map((t) => <span key={t.label} className={`soc-tag soc-tag-${t.tone}`}>{t.label}</span>)}
            {part && <span className="pcase-part"><Layers size={13} aria-hidden="true" /> {part}</span>}
          </span>
          <h1 className="pcase-title">{project.title}</h1>
          {project.description && <span className="pcase-lede">{project.description}</span>}
          <dl className="pcase-facts">
            {date && <div><dt>opened</dt><dd>{date}</dd></div>}
            {project.author && <div><dt>analyst</dt><dd>{project.author}</dd></div>}
            {project.client && <div><dt>client</dt><dd>{project.client}</dd></div>}
            <div><dt>evidence</dt><dd>{evidence} {evidence === 1 ? "capture" : "captures"}</dd></div>
          </dl>
          <span className="pcase-actions">
            <Link href="/projects/" className="soc-btn soc-btn-ghost"><ArrowLeft size={16} aria-hidden="true" /> Back to casebook</Link>
            <a href="#case-report" className="soc-btn soc-btn-primary"><FileText size={16} aria-hidden="true" /> Read the report</a>
            {evidence > 0 && <a href="#case-evidence" className="soc-btn soc-btn-ghost"><ImageIcon size={16} aria-hidden="true" /> Evidence locker</a>}
          </span>
        </motion.div>

        <motion.div className="soc-panel pcase-analyst" variants={fadeUp} initial="hidden" animate="show" custom={1}>
          <span className="soc-eyebrow">analyst on review</span>
          <span className="pcase-analyst-line">Seven is working through this case file.</span>
          <div className="pcase-seven">
            <Seven pose="thinking" label="Seven, the on-shift analyst, thinking over this case file" height={240} mobileHeight={180} priority />
          </div>
        </motion.div>
      </div>

      <motion.figure className="soc-panel pcase-cover" variants={fadeUp} initial="hidden" animate="show" custom={2}>
        <span className="pcase-cover-label" aria-hidden="true"><span>evidence capture</span><span>{info.caseId} / cover</span></span>
        <img src={project.image || "/placeholder.svg"} alt={project.title} className="pcase-cover-img" />
      </motion.figure>

      {hasBriefing && (
        <section className="pcase-brief" aria-label="Case briefing">
          {project.challenge && (
            <motion.div className="soc-panel pcase-brief-card" variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.3 }}>
              <span className="pcase-brief-num" aria-hidden="true">01</span>
              <h2 className="pcase-h2">Challenge</h2>
              <span className="pcase-brief-text">{project.challenge}</span>
            </motion.div>
          )}
          {project.solution && (
            <motion.div className="soc-panel pcase-brief-card" variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.3 }} custom={1}>
              <span className="pcase-brief-num" aria-hidden="true">02</span>
              <h2 className="pcase-h2">Solution</h2>
              <span className="pcase-brief-text">{project.solution}</span>
            </motion.div>
          )}
          {project.results && project.results.length > 0 && (
            <motion.div className="soc-panel pcase-brief-card" variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.3 }} custom={2}>
              <span className="pcase-brief-num" aria-hidden="true">03</span>
              <h2 className="pcase-h2">Results</h2>
              <ul className="pcase-results">
                {project.results.map((r, i) => <li key={i}>{r}</li>)}
              </ul>
            </motion.div>
          )}
        </section>
      )}
    </MotionConfig>
  )
}

/** Header strip of the shared report panel (SOC Console only). */
export function SocCaseReportHead({ info }: { info: CaseFileInfo }) {
  return (
    <span className="pcase-report-head" aria-hidden="true">
      <span><FileText size={14} /> case notes / full write-up</span>
      <span>{info.caseId}</span>
    </span>
  )
}

/* ----------------------------------------------------------------- aside */

export function SocCaseAside({ project, info, related }: { project: Project; info: CaseFileInfo; related: Project[] }) {
  const [allParts, setAllParts] = useState(false)
  const date = caseDate(info.date ?? project.date)
  const here = info.parts.findIndex((p) => p.slug === project.slug)
  // Long series (up to 31 parts): show the parts around this one, the rest on request.
  const near = info.parts.filter((_, n) => Math.abs(n - here) <= 2)
  const shown = allParts ? info.parts : near

  return (
    <MotionConfig reducedMotion="user">
      <div className="pcase-side">
        <motion.div className="soc-panel" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4, delay: 0.15 }}>
          <span className="soc-eyebrow">case details</span>
          <dl className="pcase-details">
            <div><dt>case</dt><dd className="pcase-mono">{info.caseId}</dd></div>
            <div><dt>team</dt><dd>{info.team.label}</dd></div>
            <div><dt>status</dt><dd className="pcase-ok">documented</dd></div>
            {date && <div><dt>opened</dt><dd>{date}</dd></div>}
            {project.author && <div><dt>analyst</dt><dd>{project.author}</dd></div>}
            {info.position > 0 && <div><dt>queue</dt><dd className="pcase-mono">{info.position} / {info.total}</dd></div>}
            <div><dt>classification</dt><dd>portfolio / public</dd></div>
          </dl>
        </motion.div>

        {info.parts.length > 1 && (
          <motion.div className="soc-panel" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4, delay: 0.22 }}>
            <span className="soc-eyebrow">series / {info.parts.length} parts</span>
            {info.seriesName && <span className="pcase-series-name">{info.seriesName}</span>}
            <ol className="pcase-parts" id="pcase-parts">
              <AnimatePresence initial={false}>
                {shown.map((p) => {
                  const n = info.parts.indexOf(p)
                  const current = p.slug === project.slug
                  return (
                    <motion.li key={p.slug} layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.2 }}>
                      <Link href={`/projects/${p.slug}/`} className={`pcase-part-link${current ? " is-current" : ""}`} aria-current={current ? "page" : undefined}>
                        <span className="pcase-part-num">{String(n + 1).padStart(2, "0")}</span>
                        <span className="pcase-part-title">{cleanName(p.title)}</span>
                      </Link>
                    </motion.li>
                  )
                })}
              </AnimatePresence>
            </ol>
            {info.parts.length > near.length && (
              <button type="button" className="pcase-more" aria-expanded={allParts} aria-controls="pcase-parts" onClick={() => setAllParts((v) => !v)}>
                {allParts ? "Show fewer parts" : `Show all ${info.parts.length} parts`}
                <ChevronDown size={15} aria-hidden="true" className={allParts ? "pcase-flip" : ""} />
              </button>
            )}
          </motion.div>
        )}

        {related.length > 0 && (
          <motion.div className="soc-panel" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4, delay: 0.3 }}>
            <span className="soc-eyebrow">linked cases</span>
            <ul className="pcase-linked">
              {related.map((r) => {
                const t = teamOf(r)
                return (
                  <li key={r.slug}>
                    <Link href={`/projects/${r.slug}/`} className="pcase-linked-item">
                      <span className="pcase-linked-top">
                        <span className="pcase-mono pcase-accent">{info.relatedIds[r.slug] || "CASE"}</span>
                        <span className={`soc-tag soc-tag-${t.tone}`}>{t.label}</span>
                      </span>
                      <span className="pcase-linked-title">{cleanName(r.title)}</span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </motion.div>
        )}
      </div>
    </MotionConfig>
  )
}

/* ------------------------------------------------------------------ tail */

function NavCard({ item, dir, id }: { item: ProjectNavigationItem; dir: "prev" | "next"; id: string }) {
  return (
    <motion.div whileHover={{ y: -2 }} transition={{ duration: 0.15 }}>
      <Link href={`/projects/${item.slug}/`} className={`pcase-nav-card pcase-nav-${dir}`}>
        <span className="pcase-nav-dir">
          {dir === "prev" ? <><ArrowLeft size={14} aria-hidden="true" /> previous case</> : <>next case <ArrowRight size={14} aria-hidden="true" /></>}
        </span>
        <span className="pcase-mono pcase-accent">{id || "CASE"}</span>
        <span className="pcase-nav-title">{cleanName(item.title)}</span>
        {caseDate(item.date) && <span className="pcase-nav-date">{caseDate(item.date)}</span>}
      </Link>
    </motion.div>
  )
}

export function SocCaseTail({ project, info, previous, next }: { project: Project; info: CaseFileInfo; previous?: ProjectNavigationItem; next?: ProjectNavigationItem }) {
  const tags = (project.tags || []).filter(Boolean)
  const tools = (project.technologies || []).filter(Boolean)
  return (
    <MotionConfig reducedMotion="user">
      {(tags.length > 0 || tools.length > 0) && (
        <motion.div className="soc-panel pcase-iocs" variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.3 }}>
          <span className="soc-eyebrow">indicators</span>
          {tags.length > 0 && (
            <span className="pcase-chip-row">
              <span className="pcase-chip-label">tags</span>
              {tags.map((t, i) => <span key={`${t}-${i}`} className="pcase-chip">{t}</span>)}
            </span>
          )}
          {tools.length > 0 && (
            <span className="pcase-chip-row">
              <span className="pcase-chip-label">tools</span>
              {tools.map((t, i) => <span key={`${t}-${i}`} className="pcase-chip pcase-chip-tool">{t}</span>)}
            </span>
          )}
        </motion.div>
      )}

      {(previous || next) && (
        <nav className="pcase-nav" aria-label="Case navigation">
          {previous ? <NavCard item={previous} dir="prev" id={info.relatedIds[previous.slug]} /> : <span />}
          {next ? <NavCard item={next} dir="next" id={info.relatedIds[next.slug]} /> : <span />}
        </nav>
      )}
      <span className="pcase-back">
        <Link href="/projects/" className="soc-btn soc-btn-ghost"><ArrowLeft size={16} aria-hidden="true" /> Back to casebook</Link>
      </span>
    </MotionConfig>
  )
}

/* -------------------------------------------------------------- progress */

/** Reading progress under the console header. Follows the scroll directly (no animation), so it is fine with reduced motion. */
export function SocCaseProgress() {
  const { scrollYProgress } = useScroll()
  return <motion.div className="pcase-progress" style={{ scaleX: scrollYProgress }} aria-hidden="true" />
}
