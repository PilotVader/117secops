"use client"

import { AnimatePresence, MotionConfig, motion, useMotionValue, useSpring } from "framer-motion"
import { BookOpen, ChevronRight, FolderTree, Github, Menu, Search, Shield, TerminalSquare, UserRound, X } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useCallback, useEffect, useRef, useState } from "react"
import { contactUrl } from "@/lib/profile"
import { useSiteMode } from "./mode-context"
import { useWorkspace } from "./soc-shell"
import { ModeSwitcher } from "./mode-switcher"
import { ModeToggle } from "@/components/mode-toggle"
import { TerminalInterface } from "@/components/terminal-interface"

const LINKEDIN = contactUrl("LinkedIn") ?? "https://www.linkedin.com/in/otori-samson/"
const GITHUB = contactUrl("GitHub") ?? "https://github.com/PilotVader"
const NAV = [
  { href: "/", label: "overview", hint: "triage workspace", icon: TerminalSquare },
  { href: "/projects", label: "casebook", hint: "projects and labs", icon: FolderTree },
  { href: "/blog", label: "field-notes", hint: "intel and research", icon: BookOpen },
  { href: "/about", label: "analyst", hint: "profile and skills", icon: UserRound },
]

function activeRoute(pathname: string | null) {
  if (!pathname || pathname === "/") return "/"
  const first = `/${pathname.split("/").filter(Boolean)[0]}`
  return NAV.some((entry) => entry.href === first) ? first : "/"
}

function PointerFeedback() {
  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const sx = useSpring(x, { stiffness: 520, damping: 42, mass: 0.35 })
  const sy = useSpring(y, { stiffness: 520, damping: 42, mass: 0.35 })
  const [enabled, setEnabled] = useState(false)
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)")
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)")
    const update = () => setEnabled(fine.matches && !reduce.matches)
    update()
    const onMove = (event: PointerEvent) => { if (event.pointerType === "mouse" && document.documentElement.dataset.mode === "terminal") { x.set(event.clientX); y.set(event.clientY) } }
    window.addEventListener("pointermove", onMove, { passive: true })
    reduce.addEventListener("change", update)
    fine.addEventListener("change", update)
    return () => { window.removeEventListener("pointermove", onMove); reduce.removeEventListener("change", update); fine.removeEventListener("change", update) }
  }, [x, y])
  if (!enabled) return null
  return <motion.span className="term-reticle" style={{ x: sx, y: sy }} aria-hidden="true"><i /></motion.span>
}

function TerminalNav({ close }: { close?: () => void }) {
  const pathname = usePathname()
  const active = activeRoute(pathname)
  return <nav className="term-nav" aria-label="Terminal navigation">
    <span className="term-nav-label">directories</span>
    {NAV.map(({ href, label, hint, icon: Icon }) => <Link key={href} href={href} onClick={close} className={`term-nav-link${active === href ? " is-active" : ""}`} aria-current={active === href ? "page" : undefined}><Icon size={15} aria-hidden="true" /><span><b>{label}</b><small>{hint}</small></span><ChevronRight size={13} aria-hidden="true" /></Link>)}
  </nav>
}

export function TerminalWorkspaceShell() {
  const { mode, setMode } = useSiteMode()
  const index = useWorkspace()
  const pathname = usePathname()
  const [drawer, setDrawer] = useState(false)
  const [consoleOpen, setConsoleOpen] = useState(false)
  const opener = useRef<HTMLButtonElement>(null)
  const close = useCallback(() => setDrawer(false), [])
  useEffect(() => { setDrawer(false) }, [pathname])
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (event.key === "/" && !target?.closest("input, textarea, select, [contenteditable='true']")) { event.preventDefault(); setConsoleOpen(true) }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])
  useEffect(() => {
    if (!drawer) return
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") close() }
    document.addEventListener("keydown", onKey)
    document.body.style.overflow = "hidden"
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; opener.current?.focus() }
  }, [drawer, close])
  return <MotionConfig reducedMotion="user"><div className="term-shell"><PointerFeedback />
    <aside className="term-rail" aria-label="Terminal workspace">
      <Link href="/" className="term-brand" aria-label="117 SecOps terminal home"><span className="term-brand-mark">&gt;_</span><span><b>117 SECOPS</b><small>terminal workstation</small></span></Link>
      <TerminalNav />
      <div className="term-rail-status"><span className="term-live-dot" /> session online <span className="term-count">{index.counts.cases + index.counts.intel} objects</span></div>
      <div className="term-rail-links"><a href={LINKEDIN} target="_blank" rel="noopener noreferrer"><UserRound size={14} /> LinkedIn</a><a href={GITHUB} target="_blank" rel="noopener noreferrer"><Github size={14} /> GitHub</a></div>
    </aside>
    <header className="term-topbar"><div className="term-mobile-brand"><span className="term-brand-mark">&gt;_</span><b>117secops</b></div><div className="term-path-trail" aria-label="Current terminal path"><span>samson@117secops</span><i>:</i><strong>~{pathname === "/" ? "" : pathname}</strong><em>$</em></div><div className="term-controls"><button type="button" className="term-quick" onClick={() => setConsoleOpen(true)} aria-label="Open terminal quick search"><Search size={14} /><span>quick search</span><kbd>/</kbd></button><ModeSwitcher /><span className="term-theme"><ModeToggle /></span><button ref={opener} type="button" className="term-menu" onClick={() => setDrawer((value) => !value)} aria-expanded={drawer} aria-controls="terminal-drawer" aria-label={drawer ? "Close terminal navigation" : "Open terminal navigation"}>{drawer ? <X size={18} /> : <Menu size={18} />}</button></div></header>
    <div className="term-workspace-tabs" role="tablist" aria-label="Terminal panels"><Link href="/" role="tab" aria-selected={activeRoute(pathname) === "/"} className={activeRoute(pathname) === "/" ? "is-active" : ""}><span>01</span> shell</Link><Link href="/projects" role="tab" aria-selected={activeRoute(pathname) === "/projects"} className={activeRoute(pathname) === "/projects" ? "is-active" : ""}><span>02</span> casebook</Link><Link href="/blog" role="tab" aria-selected={activeRoute(pathname) === "/blog"} className={activeRoute(pathname) === "/blog" ? "is-active" : ""}><span>03</span> intel</Link><span className="term-workspace-state"><Shield size={13} /> local workspace / read-only</span></div>
    <AnimatePresence>{drawer && mode === "terminal" && <motion.div className="term-drawer-layer" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => event.target === event.currentTarget && close()}><motion.aside id="terminal-drawer" className="term-drawer" role="dialog" aria-modal="true" aria-label="Terminal navigation" initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }} transition={{ type: "spring", stiffness: 380, damping: 38 }}><div className="term-drawer-head"><span>~/117secops</span><button type="button" onClick={close} aria-label="Close terminal navigation"><X size={18} /></button></div><TerminalNav close={close} /><div className="term-drawer-actions"><ModeSwitcher /><ModeToggle /></div><button type="button" className="term-exit" onClick={() => { setMode("classic"); close() }}>exit terminal mode</button></motion.aside></motion.div>}</AnimatePresence>
    <AnimatePresence>{consoleOpen && <TerminalInterface onClose={() => setConsoleOpen(false)} />}</AnimatePresence>
  </div></MotionConfig>
}
