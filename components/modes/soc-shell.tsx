"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { AnimatePresence, MotionConfig, motion } from "framer-motion"
import { ArrowUp, Github, Linkedin, Menu, X } from "lucide-react"
import { navItems, contactUrl } from "@/lib/profile"
import { ModeSwitcher } from "./mode-switcher"
import { ModeToggle } from "@/components/mode-toggle"
import { scrollBehavior } from "./case-utils"

/**
 * Phase 6B: the SOC Console site shell (header and footer).
 *
 * Rendered on every page next to the original CyberHeader and Footer; CSS in
 * app/globals.css shows this pair only in SOC Console mode (also the default
 * before a mode is chosen) and the original pair in every other mode, so the
 * inline no-flash script picks the right shell before the first paint.
 *
 * Same links, labels and controls as the original shell (Home, Blog, Projects,
 * Certifications, About, the mode switcher, the theme button, Connect with me,
 * LinkedIn, GitHub, back to top); only the look and the motion change.
 * Motion uses Framer Motion with reducedMotion="user", so visitors who ask for
 * less motion get instant changes.
 */

const LINKEDIN = "https://www.linkedin.com/in/otori-samson/"
const GITHUB = "https://github.com/PilotVader"

/** "/projects/abc/" -> "/projects"; used to mark the active tab. */
function section(pathname: string | null) {
  const first = (pathname ?? "/").split("/").filter(Boolean)[0]
  return first ? `/${first}` : "/"
}

/** Console path shown under the tabs, e.g. "~/casebook/project-6-4". */
function consolePath(pathname: string | null) {
  const parts = (pathname ?? "/").split("/").filter(Boolean)
  const names: Record<string, string> = { projects: "casebook", blog: "intel", certifications: "credentials", about: "analyst" }
  if (parts.length === 0) return "~/console"
  return "~/" + [names[parts[0]] ?? parts[0], ...parts.slice(1)].join("/")
}

/** UTC clock, rendered only after mount so the server HTML and the browser agree. */
function useUtcClock() {
  const [now, setNow] = useState<string | null>(null)
  useEffect(() => {
    const tick = () => {
      const d = new Date()
      setNow(`${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}`)
    }
    tick()
    const id = window.setInterval(tick, 15000)
    return () => window.clearInterval(id)
  }, [])
  return now
}

export function SocHeader() {
  const pathname = usePathname()
  const active = section(pathname)
  const clock = useUtcClock()
  const [open, setOpen] = useState(false)

  // Close the phone menu after navigation and on Escape.
  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open])

  return (
    <MotionConfig reducedMotion="user">
      <motion.header
        className="soc-shell soc-skin soc-header"
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
      >
        <div className="soc-header-bar">
          <Link href="/" className="soc-brand" aria-label="117 SecOps home">
            <img src="/images/117-corporation.png" alt="" aria-hidden="true" width={14} height={36} className="soc-brand-logo" />
            <span className="soc-brand-text">
              <span className="soc-brand-name">117 SecOps</span>
              <span className="soc-brand-sub">analyst console</span>
            </span>
          </Link>

          <nav className="soc-tabs" aria-label="Main navigation">
            <ul>
              {navItems.map((item, i) => {
                const isActive = active === item.href
                return (
                  <li key={item.href}>
                    <Link href={item.href} className={`soc-tab${isActive ? " is-active" : ""}`} aria-current={isActive ? "page" : undefined}>
                      <span className="soc-tab-num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                      {item.name}
                      {isActive && <motion.span layoutId="soc-tab-active" className="soc-tab-line" aria-hidden="true" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>

          <div className="soc-header-tools">
            <span className="soc-shift" aria-hidden="true"><span className="soc-home-pip" />on shift</span>
            <span className="soc-clock" aria-label={clock ? `UTC time ${clock}` : undefined}>{clock ? `${clock} UTC` : "--:-- UTC"}</span>
            <ModeSwitcher />
            <ModeToggle />
            <a className="soc-connect" href={contactUrl("LinkedIn") ?? LINKEDIN} target="_blank" rel="noopener noreferrer">Connect with me</a>
          </div>

          <div className="soc-header-phone">
            <ModeSwitcher />
            <button
              type="button"
              className="soc-menu-btn"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="soc-mobile-nav"
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
            </button>
          </div>
        </div>

        <div className="soc-header-sub">
          <span className="soc-header-path" aria-hidden="true"><span className="soc-header-user">samson@117secops</span>:{consolePath(pathname)}</span>
          <span className="soc-header-status">lab systems <b>nominal</b></span>
        </div>

        <AnimatePresence initial={false}>
          {open && (
            <motion.nav
              id="soc-mobile-nav"
              className="soc-mobile-nav"
              aria-label="Main navigation"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
            >
              <ul>
                {navItems.map((item, i) => {
                  const isActive = active === item.href
                  return (
                    <motion.li key={item.href} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.03 * i }}>
                      <Link href={item.href} className={`soc-mobile-link${isActive ? " is-active" : ""}`} aria-current={isActive ? "page" : undefined} onClick={() => setOpen(false)}>
                        <span className="soc-tab-num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                        {item.name}
                      </Link>
                    </motion.li>
                  )
                })}
              </ul>
              <div className="soc-mobile-tools">
                <ModeToggle />
                <a className="soc-connect" href={contactUrl("LinkedIn") ?? LINKEDIN} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)}>Connect with me</a>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </motion.header>
    </MotionConfig>
  )
}

export function SocFooter() {
  const year = new Date().getFullYear()
  return (
    <footer className="soc-shell soc-skin soc-footer">
      <div className="soc-footer-inner">
        <div className="soc-footer-grid">
          <div className="soc-footer-brand">
            <span className="soc-eyebrow">end of shift report</span>
            <span className="soc-footer-name">Samson&apos;s Portfolio</span>
            <span className="soc-footer-copy">Cybersecurity professional building, breaking, and securing digital systems.</span>
          </div>
          <nav aria-label="Footer navigation" className="soc-footer-nav">
            <span className="soc-eyebrow">routes</span>
            <ul>
              {navItems.map((item) => (
                <li key={item.href}><Link href={item.href}>{item.name}</Link></li>
              ))}
            </ul>
          </nav>
          <div className="soc-footer-links">
            <span className="soc-eyebrow">channels</span>
            <div className="soc-footer-icons">
              <a href={LINKEDIN} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><Linkedin size={18} aria-hidden="true" /></a>
              <a href={GITHUB} target="_blank" rel="noopener noreferrer" aria-label="GitHub"><Github size={18} aria-hidden="true" /></a>
            </div>
          </div>
        </div>
        <div className="soc-footer-bar">
          <span className="soc-footer-state"><span className="soc-home-pip" aria-hidden="true" />systems nominal</span>
          <span>&copy; {year} 117SecOps</span>
          <button type="button" className="soc-top-btn" aria-label="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: scrollBehavior() })}>
            <ArrowUp size={16} aria-hidden="true" /> top
          </button>
        </div>
      </div>
    </footer>
  )
}
