"use client"

import { useState } from "react"
import Link from "next/link"
import { Activity, ArrowRight, ArrowUpRight, BookOpen, FileText, ShieldCheck, Terminal, Zap } from "lucide-react"
import { Seven } from "./seven-rig"
import { TerminalInterface } from "@/components/terminal-interface"

/** Minimal, serialisable project fields the home needs (passed from the server page). */
export type SocHomeProject = {
  slug: string
  title: string
  description: string
  image?: string
  category?: string
  tags?: string[]
}

/** Minimal, serialisable blog post fields the home needs. */
export type SocHomePost = {
  slug: string
  title: string
  excerpt: string
  date: string
  category: string
  readTime: number
}

export type SocHomeData = {
  projects: SocHomeProject[]
  posts: SocHomePost[]
  projectCount: number
  postCount: number
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

/**
 * "2026-05-14" -> "14 May 2026". Parsed by hand (not toLocaleDateString) so the
 * server render and the browser always agree, whatever the visitor's timezone.
 */
function formatDate(date: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(date ?? "")
  if (!m) return date ?? ""
  return `${Number(m[3])} ${MONTHS[Number(m[2]) - 1] ?? ""} ${m[1]}`
}

/** Same team label rule as the original featured-projects section (first label only). */
function teamLabel(project: SocHomeProject) {
  const tags = (project.tags ?? []).map((t) => t.toLowerCase())
  if (tags.includes("blue team")) return "Blue Team"
  if (tags.includes("red team")) return "Red Team"
  if (tags.includes("cloud")) return "Cloud"
  if (project.category === "red") return "Red Team"
  if (project.category === "Infrastructure") return "Infrastructure"
  return "Blue Team"
}

function teamTone(label: string) {
  if (label === "Red Team") return "soc-tag-red"
  if (label === "Infrastructure") return "soc-tag-green"
  if (label === "Cloud") return "soc-tag-amber"
  return "soc-tag-blue"
}

const ROLES = ["Cybersecurity Analyst", "SOC Analyst", "Security Engineer"]
const BADGES = [
  { label: "Security Specialist", icon: ShieldCheck },
  { label: "SOC Analyst", icon: Terminal },
  { label: "Threat Hunter", icon: Zap },
]
const ROUTES: [string, string][] = [
  ["Projects", "/projects"],
  ["Blog", "/blog"],
  ["Certifications", "/certifications"],
  ["About", "/about"],
]

/**
 * Phase 6A: full SOC Console home.
 * One composed analyst-console page that carries all of the home content
 * (intro, roles, welcome text, the three actions including the terminal
 * overlay, featured projects and featured posts) instead of the earlier
 * mock-up stacked above the original sections. Counts and the latest-note
 * date come from the real data. Seven keeps the "presenting" pose and the
 * cursor-following eyes. Styling: scoped `soc-home*` rules in app/globals.css.
 */
export function SocHome({ projects, posts, projectCount, postCount }: SocHomeData) {
  const [showTerminal, setShowTerminal] = useState(false)
  const latest = posts[0]

  const metrics = [
    { label: "Projects", value: String(projectCount), note: "documented builds", icon: ShieldCheck },
    { label: "Field notes", value: String(postCount), note: "published write-ups", icon: FileText },
    { label: "Latest note", value: latest ? formatDate(latest.date) : "n/a", note: latest ? latest.category : "", icon: BookOpen, small: true },
    { label: "Status", value: "ONLINE", note: "lab systems nominal", icon: Activity, ok: true },
  ]

  return (
    <div className="soc-home mx-auto max-w-[1400px] px-4 pb-16 pt-6 md:px-8">
      <div className="soc-home-bar" role="status" aria-label="Console status: shift active, lab systems nominal">
        <span className="soc-home-pip" aria-hidden="true" />
        <span className="soc-home-bar-strong">Shift active</span>
        <span className="soc-home-bar-sep" aria-hidden="true">/</span>
        <span>117 SecOps analyst console</span>
        <span className="soc-home-bar-right">lab systems <b>nominal</b></span>
      </div>

      <div className="soc-home-grid">
        {/* Hero: who and what */}
        <section className="soc-panel soc-hero" aria-labelledby="soc-home-title">
          <span className="soc-eyebrow">analyst console / shift active</span>
          <h1 id="soc-home-title" className="soc-hero-title">Defensive security work, in the open.</h1>
          <div className="soc-hero-intro">
            Hi, I&apos;m <strong>Samson Otori</strong>
            <span className="soc-hero-roles">
              {ROLES.map((role) => (
                <span key={role} className="soc-role">{role}</span>
              ))}
            </span>
          </div>
          <div className="soc-hero-copy">
            Welcome to my portfolio site, where I document my journey through cybersecurity experiments, projects, and
            learning experiences.
          </div>
          <ul className="soc-badges" aria-label="Focus areas">
            {BADGES.map(({ label, icon: Icon }) => (
              <li key={label} className="soc-badge"><Icon size={13} aria-hidden="true" />{label}</li>
            ))}
          </ul>
          <div className="soc-actions">
            <Link className="soc-btn soc-btn-primary" href="/projects">Explore my work <ArrowUpRight size={16} aria-hidden="true" /></Link>
            <Link className="soc-btn" href="/blog">Check out my blog</Link>
            <button type="button" className="soc-btn soc-btn-ghost" onClick={() => setShowTerminal(true)}>
              <Terminal size={16} aria-hidden="true" /> Open terminal
            </button>
          </div>
        </section>

        {/* Analyst on shift, with Seven */}
        <aside className="soc-panel soc-analyst" aria-label="Analyst on shift">
          <span className="soc-eyebrow">on shift</span>
          <div className="soc-analyst-id">
            <span className="soc-avatar" aria-hidden="true">SO</span>
            <span>
              <span className="soc-analyst-name">Samson Otori</span>
              <span className="soc-analyst-role">Security operations</span>
            </span>
          </div>
          <div className="soc-analyst-seven">
            <Seven pose="presenting" label="Seven, the on-shift analyst, presenting the console" height={260} mobileHeight={200} priority />
          </div>
          <dl className="soc-checks">
            <div><dt>Last check</dt><dd className="soc-ok">nominal</dd></div>
            <div><dt>Lab systems</dt><dd className="soc-ok">online</dd></div>
          </dl>
        </aside>

        {/* Metrics */}
        <section className="soc-metrics" aria-label="Site at a glance">
          {metrics.map(({ label, value, note, icon: Icon, small, ok }) => (
            <div key={label} className="soc-panel soc-metric">
              <span className="soc-metric-head"><span>{label}</span><Icon size={16} aria-hidden="true" /></span>
              <span className={`soc-metric-value${small ? " soc-metric-value-sm" : ""}${ok ? " soc-ok" : ""}`}>{value}</span>
              <span className="soc-metric-note">{note}</span>
            </div>
          ))}
        </section>

        {/* Casebook: featured projects */}
        <section className="soc-panel soc-casebook" aria-labelledby="soc-casebook-title">
          <div className="soc-panel-head">
            <h2 id="soc-casebook-title" className="soc-panel-title">Casebook</h2>
            <span className="soc-panel-kicker">featured projects</span>
          </div>
          <span className="soc-panel-blurb">Hands-on experiments and documented learning experiences from my cybersecurity journey</span>
          <ul className="soc-cases">
            {projects.map((project) => {
              const label = teamLabel(project)
              return (
                <li key={project.slug}>
                  <Link className="soc-case" href={`/projects/${project.slug}`}>
                    <span className="soc-case-thumb" aria-hidden="true">
                      <img src={project.image || "/images/project-placeholder.svg"} alt="" loading="lazy" decoding="async" />
                    </span>
                    <span className="soc-case-body">
                      <span className={`soc-tag ${teamTone(label)}`}>{label}</span>
                      <span className="soc-case-title">{project.title}</span>
                      <span className="soc-case-desc">{project.description}</span>
                    </span>
                    <ArrowUpRight className="soc-case-arrow" size={16} aria-hidden="true" />
                  </Link>
                </li>
              )
            })}
          </ul>
          <Link className="soc-panel-more" href="/projects">View all operations <ArrowRight size={15} aria-hidden="true" /></Link>
        </section>

        {/* Intel feed: featured posts */}
        <section className="soc-panel soc-intel" aria-labelledby="soc-intel-title">
          <div className="soc-panel-head">
            <h2 id="soc-intel-title" className="soc-panel-title">Intel feed</h2>
            <span className="soc-panel-kicker">featured posts</span>
          </div>
          <span className="soc-panel-blurb">Insights, research, and lessons from my cybersecurity journey</span>
          <ul className="soc-feed">
            {posts.map((post, i) => (
              <li key={post.slug}>
                <Link className="soc-feed-item" href={`/blog/${post.slug}`}>
                  <span className={`soc-sev soc-sev-${i + 1}`} aria-hidden="true" />
                  <span className="soc-feed-body">
                    <span className="soc-feed-meta">
                      <span className="soc-tag soc-tag-violet">{post.category}</span>
                      <span>{formatDate(post.date)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{post.readTime} min read</span>
                    </span>
                    <span className="soc-feed-title">{post.title}</span>
                    <span className="soc-feed-excerpt">{post.excerpt}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <Link className="soc-panel-more" href="/blog">View all blog posts <ArrowRight size={15} aria-hidden="true" /></Link>
        </section>

        {/* Quick routes */}
        <nav className="soc-panel soc-routes" aria-label="Quick routes">
          <span className="soc-eyebrow">quick routes</span>
          <ul>
            {ROUTES.map(([label, href]) => (
              <li key={href}><Link className="soc-route" href={href}>{label}<ArrowUpRight size={14} aria-hidden="true" /></Link></li>
            ))}
          </ul>
        </nav>
      </div>

      {showTerminal && <TerminalInterface onClose={() => setShowTerminal(false)} />}
    </div>
  )
}
