"use client"

import { useState, type KeyboardEvent } from "react"
import Link from "next/link"
import { AnimatePresence, MotionConfig, motion } from "framer-motion"
import { ArrowRight, Award, Github, GraduationCap, Linkedin } from "lucide-react"
import { profile, educationLine, sortCertifications } from "@/lib/profile"
import { Seven, type SevenPoseId } from "./seven-rig"

/**
 * Phase 6E: the About page in SOC Console mode, as an analyst profile.
 *
 * All content comes from content/site/profile.json (the same data the original
 * About page, the Certifications page and Terminal Mode use): identity card,
 * summary, story, service history (selectable, keyboard friendly), expertise
 * matrix, skills, education, credentials summary and contact channels.
 * Seven (approved poses only) reacts to the section in focus.
 */

const certs = sortCertifications(profile.certifications)

function expertisePose(area: string): SevenPoseId {
  const a = area.toLowerCase()
  if (a.includes("offensive")) return "alert"
  if (a.includes("defensive")) return "on-guard"
  return "thinking"
}

export function SocAbout() {
  const [job, setJob] = useState(0)
  const [area, setArea] = useState(0)
  const [pose, setPose] = useState<SevenPoseId>("presenting")
  const [line, setLine] = useState("Seven is introducing the analyst.")
  const current = profile.experience[job]
  const expertise = profile.expertise[area]

  const react = (next: SevenPoseId, text: string) => { setPose(next); setLine(text) }
  const rest = () => react("presenting", "Seven is introducing the analyst.")

  const onJobKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const step = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0
    if (!step) return
    e.preventDefault()
    const next = (i + step + profile.experience.length) % profile.experience.length
    setJob(next)
    ;(e.currentTarget.parentElement?.parentElement?.querySelectorAll<HTMLButtonElement>("button")[next])?.focus()
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="sab mx-auto max-w-[1400px] px-4 pb-16 pt-5 md:px-6">
        <div className="sab-top">
          <motion.section className="soc-panel sab-id" aria-labelledby="sab-title" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
            <span className="soc-eyebrow">analyst profile / about me</span>
            <h1 id="sab-title" className="sab-name">{profile.name}</h1>
            <span className="sab-headline">{profile.headline}</span>
            <span className="sab-summary">{profile.summary}</span>
            <Link className="x-reference" href="/archived/get-in-touch/">Open contact directory</Link>
            <dl className="sab-card">
              <div><dt>role</dt><dd>{profile.idCard.role}</dd></div>
              <div><dt>specialty</dt><dd>{profile.idCard.specialty}</dd></div>
              <div><dt>portfolio</dt><dd>{profile.idCard.portfolio}</dd></div>
              <div><dt>status</dt><dd className="sab-ok">{profile.idCard.status}</dd></div>
            </dl>
            <span className="soc-actions" onPointerEnter={() => react("phone", "Seven is ready to put you through.")} onPointerLeave={rest}>
              {profile.contact.map((c) => (
                <a key={c.label} className={`soc-btn${c.label === "LinkedIn" ? " soc-btn-primary" : ""}`} href={c.url} target="_blank" rel="noopener noreferrer"
                  onFocus={() => react("phone", "Seven is ready to put you through.")} onBlur={rest}>
                  {c.label === "GitHub" ? <Github size={15} aria-hidden="true" /> : <Linkedin size={15} aria-hidden="true" />}
                  {c.label === "LinkedIn" ? "Connect on LinkedIn" : "View GitHub"}
                </a>
              ))}
            </span>
          </motion.section>

          <aside className="soc-panel sth-seven" aria-label="Seven, the analyst on watch">
            <span className="soc-eyebrow">analyst on watch</span>
            <div className="sth-seven-stage">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={pose} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25 }}>
                  <Seven pose={pose} label={`Seven, ${pose} pose`} height={250} mobileHeight={190} priority />
                </motion.div>
              </AnimatePresence>
            </div>
            <span className="sth-seven-line" aria-live="polite">{line}</span>
          </aside>
        </div>

        <div className="sab-grid">
          {/* Service history */}
          <section className="soc-panel sab-history" aria-labelledby="sab-history-title" onPointerEnter={() => react("thinking", `Seven is reading the ${current.company} record.`)} onPointerLeave={rest}>
            <div className="sth-panel-head">
              <span><span className="soc-eyebrow">service history</span><h2 id="sab-history-title" className="soc-panel-title">Experience</h2></span>
              <span className="sab-count">{profile.experience.length} roles</span>
            </div>
            <div className="sab-history-body">
              <ul className="sab-jobs" aria-label="Roles">
                {profile.experience.map((j, i) => (
                  <li key={`${j.company}-${j.period}`}>
                    <button type="button" className={`sab-job${i === job ? " is-on" : ""}`} aria-pressed={i === job} aria-controls="sab-job-detail"
                      tabIndex={i === job ? 0 : -1} onClick={() => setJob(i)} onKeyDown={(e) => onJobKey(e, i)}
                      onFocus={() => react("thinking", `Seven is reading the ${j.company} record.`)}>
                      {i === job && <motion.span layoutId="sab-job-mark" className="sth-row-mark" aria-hidden="true" />}
                      <span className="sab-job-period">{j.period}</span>
                      <span className="sab-job-title">{j.title}</span>
                      <span className="sab-job-company">{j.company}</span>
                    </button>
                  </li>
                ))}
              </ul>
              <div id="sab-job-detail" className="sab-job-detail" aria-live="polite">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div key={job} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }}>
                    <span className="sth-id">{current.period}</span>
                    <span className="sab-detail-title">{current.title}</span>
                    <span className="sab-detail-company">{current.company}</span>
                    <span className="sab-text">{current.description}</span>
                    {current.achievements.length > 0 && (
                      <ul className="sab-bullets">{current.achievements.map((a) => <li key={a}>{a}</li>)}</ul>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </section>

          {/* Story */}
          <section className="soc-panel sab-story" aria-labelledby="sab-story-title">
            <span className="soc-eyebrow">case notes</span>
            <h2 id="sab-story-title" className="soc-panel-title">My story</h2>
            <div className="sab-story-text">{profile.story.map((p, i) => <span key={i} className="sab-text">{p}</span>)}</div>
          </section>

          {/* Expertise matrix */}
          <section className="soc-panel sab-expertise" aria-labelledby="sab-exp-title">
            <span className="soc-eyebrow">capability matrix</span>
            <h2 id="sab-exp-title" className="soc-panel-title">Skills &amp; expertise</h2>
            <span className="sth-scopes sab-areas" role="group" aria-label="Expertise area">
              {profile.expertise.map((e, i) => (
                <button key={e.area} type="button" className={`sth-scope${i === area ? " is-on" : ""}`} aria-pressed={i === area}
                  onClick={() => { setArea(i); react(expertisePose(e.area), `Seven is checking ${e.area.toLowerCase()}.`) }}>
                  {i === area && <motion.span layoutId="sab-area-pill" className="sth-scope-pill" aria-hidden="true" />}
                  <span className="sth-scope-text">{e.area}</span>
                </button>
              ))}
            </span>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={area} className="sab-area" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
                <span className="sab-text">{expertise.description}</span>
                <span className="sth-chips">{expertise.skills.map((s) => <span key={s} className="sth-chip">{s}</span>)}</span>
              </motion.div>
            </AnimatePresence>
            <ul className="sab-skills" aria-label="Core skills">
              {profile.skills.map((s) => (
                <li key={s.name} className="sab-skill sws-spot"><span className="sab-skill-name">{s.name}</span><span className="sab-skill-desc">{s.description}</span></li>
              ))}
            </ul>
          </section>

          {/* Education and credentials */}
          <section className="soc-panel sab-edu" aria-labelledby="sab-edu-title">
            <span className="soc-eyebrow">training record</span>
            <h2 id="sab-edu-title" className="soc-panel-title">Education</h2>
            <ul className="sab-edu-list">
              {profile.education.map((e) => (
                <li key={e.degree}>
                  <GraduationCap size={16} aria-hidden="true" />
                  <span><span className="sab-edu-degree">{e.degree}</span><span className="sab-edu-line">{educationLine(e)}</span><span className="sab-edu-focus">{e.focus}</span></span>
                </li>
              ))}
            </ul>
            <div className="sab-creds">
              <span className="sab-creds-head"><Award size={15} aria-hidden="true" /> {certs.length} verified credentials</span>
              <ul>{certs.slice(0, 4).map((c) => <li key={c.name}><span>{c.name}</span><span className="sab-edu-line">{c.organization} · {c.year}</span></li>)}</ul>
              <Link className="soc-panel-more" href="/certifications">Open credentials <ArrowRight size={14} aria-hidden="true" /></Link>
            </div>
          </section>
        </div>
      </div>
    </MotionConfig>
  )
}
