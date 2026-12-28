"use client"

import { SiteCopyright } from "@/components/site-copyright"
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { AnimatePresence, MotionConfig, motion, useMotionValue, useSpring } from "framer-motion"
import {
  ArrowUp, Award, BookOpenText, CornerDownLeft, FolderSearch, Github, LayoutDashboard, Linkedin,
  Menu, Search, UserRound, X, type LucideIcon,
} from "lucide-react"
import { contactUrl } from "@/lib/profile"
import type { WorkspaceIndex, WorkspaceItem } from "@/lib/workspace-index"
import { ModeSwitcher } from "./mode-switcher"
import { ModeToggle } from "@/components/mode-toggle"
import { useSiteMode } from "./mode-context"
import { caseDate, scrollBehavior } from "./case-utils"

/**
 * Phase 6E: the SOC Console workspace shell.
 *
 * Replaces the Phase 6B top header and portfolio footer in SOC Console mode with
 * an EDR/XDR-style workspace:
 *  - a persistent left rail on desktop with grouped navigation (workspace,
 *    investigations, analyst), real counts, and the contact channels;
 *  - a compact top bar with the contextual status of the current page (counted
 *    from real content, no invented telemetry), quick jump, the mode switcher
 *    and the theme button;
 *  - on phones: the same top bar with the mode switcher always visible and an
 *    accessible drawer (dialog, focus trap, Escape, focus returns to the button);
 *  - quick jump (Ctrl/Cmd+K or "/"): searches every route, case and report;
 *  - a pointer reticle and panel spotlight for fine pointers, a tap glow for
 *    touch, and nothing extra for reduced motion.
 * The original header and footer stay in the DOM for the other modes (CSS
 * `.shell-default` / `.shell-soc`), so the no-flash mode script still works.
 */

const LINKEDIN = contactUrl("LinkedIn") ?? "https://www.linkedin.com/in/otori-samson/"
const GITHUB = contactUrl("GitHub") ?? "https://github.com/PilotVader"

/* ---------------------------------------------------------------- data */

const WorkspaceContext = createContext<WorkspaceIndex | null>(null)

export function WorkspaceProvider({ index, children }: { index: WorkspaceIndex; children: ReactNode }) {
  return <WorkspaceContext.Provider value={index}>{children}</WorkspaceContext.Provider>
}

export function useWorkspace() {
  const value = useContext(WorkspaceContext)
  if (!value) throw new Error("useWorkspace must be used inside WorkspaceProvider")
  return value
}

type NavEntry = { href: string; label: string; route: string; icon: LucideIcon; count?: (i: WorkspaceIndex) => number }
const GROUPS: { title: string; items: NavEntry[] }[] = [
  { title: "Workspace", items: [{ href: "/", label: "Overview", route: "Home", icon: LayoutDashboard }] },
  {
    title: "Investigations",
    items: [
      { href: "/projects", label: "Casebook", route: "Projects", icon: FolderSearch, count: (i) => i.counts.cases },
      { href: "/blog", label: "Intel feed", route: "Blog", icon: BookOpenText, count: (i) => i.counts.intel },
    ],
  },
  {
    title: "Analyst",
    items: [
      { href: "/certifications", label: "Credentials", route: "Certifications", icon: Award, count: (i) => i.counts.credentials },
      { href: "/about", label: "Analyst profile", route: "About", icon: UserRound },
    ],
  },
]
const ALL_NAV = GROUPS.flatMap((g) => g.items)

/** "/projects/abc/" -> "/projects"; used to mark the active rail item. */
function section(pathname: string | null) {
  const first = (pathname ?? "/").split("/").filter(Boolean)[0]
  return first ? `/${first}` : "/"
}

/** Contextual status for the current page, from real content only. */
function useLocationStatus(pathname: string | null, index: WorkspaceIndex) {
  // The static 404 page is built at "/_not-found" but served at any unknown URL,
  // so routes outside the known sections only show their path after mount
  // (otherwise the server and browser trails differ and React reports #418).
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  const parts = (pathname ?? "/").split("/").filter(Boolean)
  const nav = ALL_NAV.find((n) => n.href === section(pathname))
  const trail: string[] = ["workspace"]
  let facts: string[] = []
  if (parts.length === 0) {
    trail.push("overview")
    facts = [`${index.counts.cases} cases`, `${index.counts.intel} reports`, index.latest.intel ? `updated ${caseDate(index.latest.intel)}` : ""]
  } else if (parts[0] === "projects") {
    trail.push("casebook")
    if (parts[1]) {
      const id = index.slugIds[parts[1]]
      const item = index.items.find((i) => i.kind === "case" && i.id === id)
      trail.push(id ?? parts[1])
      facts = item ? [item.label, item.parts ? `${item.parts.length} parts` : "single case"] : []
    } else facts = [`${index.counts.cases} cases`, `${index.counts.files} files`, index.latest.case ? `latest ${caseDate(index.latest.case)}` : ""]
  } else if (parts[0] === "blog") {
    trail.push("intel")
    if (parts[1]) {
      const id = index.slugIds[parts[1]]
      const item = index.items.find((i) => i.kind === "intel" && i.id === id)
      trail.push(id ?? parts[1])
      facts = item ? [item.label, item.readTime ? `${item.readTime} min read` : ""] : []
    } else facts = [`${index.counts.intel} reports`, index.latest.intel ? `latest ${caseDate(index.latest.intel)}` : ""]
  } else if (parts[0] === "certifications") {
    trail.push("credentials")
    facts = [`${index.counts.credentials} certifications`]
  } else if (parts[0] === "about") {
    trail.push("analyst")
    facts = [index.headline]
  } else if (mounted) {
    trail.push(...parts.map((p) => (p === "_not-found" || p === "404.html" ? "not found" : p)))
  }
  return { trail, facts: facts.filter(Boolean), nav }
}

/* ---------------------------------------------------------------- rail */

function RailNav({ index, active, onNavigate }: { index: WorkspaceIndex; active: string; onNavigate?: () => void }) {
  return (
    <nav className="sws-nav" aria-label="Main navigation">
      {GROUPS.map((group) => (
        <div key={group.title} className="sws-group">
          <span className="sws-group-title">{group.title}</span>
          <ul>
            {group.items.map((item) => {
              const isActive = active === item.href
              const Icon = item.icon
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`sws-link${isActive ? " is-active" : ""}`}
                    aria-current={isActive ? "page" : undefined}
                    onClick={onNavigate}
                  >
                    {isActive && <motion.span layoutId={onNavigate ? "sws-active-drawer" : "sws-active"} className="sws-link-bg" aria-hidden="true" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
                    <Icon size={16} aria-hidden="true" className="sws-link-icon" />
                    <span className="sws-link-text">
                      <span className="sws-link-label">{item.label}</span>
                      <span className="sws-link-route">{item.route}</span>
                    </span>
                    {item.count && <span className="sws-count">{item.count(index)}</span>}
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </nav>
  )
}

function Channels({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="sws-channels">
      <span className="sws-group-title">Contact</span>
      <div className="sws-channel-row">
        <a href={LINKEDIN} target="_blank" rel="noopener noreferrer" className="sws-channel" onClick={onNavigate}><Linkedin size={15} aria-hidden="true" /> LinkedIn</a>
        <a href={GITHUB} target="_blank" rel="noopener noreferrer" className="sws-channel" onClick={onNavigate}><Github size={15} aria-hidden="true" /> GitHub</a>
      </div>
      <a href={LINKEDIN} target="_blank" rel="noopener noreferrer" className="sws-connect" onClick={onNavigate}>Connect with me</a>
    </div>
  )
}

function Brand() {
  return (
    <Link href="/" className="sws-brand" aria-label="117 SecOps home">
      <img src="/images/117-corporation.png" alt="" aria-hidden="true" width={12} height={30} className="sws-brand-logo" />
      <span className="sws-brand-text">
        <span className="sws-brand-name">117 SecOps</span>
        <span className="sws-brand-sub">analyst workspace</span>
      </span>
    </Link>
  )
}

/* ---------------------------------------------------------------- quick jump */

type JumpRow = { key: string; group: "Routes" | "Cases" | "Intel"; id: string; title: string; meta: string; href: string }

function toRow(item: WorkspaceItem): JumpRow {
  return {
    key: item.href,
    group: item.kind === "case" ? "Cases" : "Intel",
    id: item.id,
    title: item.title,
    meta: [item.label, caseDate(item.date)].filter(Boolean).join(" · "),
    href: item.href,
  }
}

function QuickJump({ open, onClose, index }: { open: boolean; onClose: () => void; index: WorkspaceIndex }) {
  const router = useRouter()
  const [query, setQuery] = useState("")
  const [scope, setScope] = useState<"All" | "Cases" | "Intel">("All")
  const [cursor, setCursor] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLUListElement>(null)

  useEffect(() => {
    if (!open) return
    const origin = document.activeElement
    setQuery("")
    setCursor(0)
    const timer = window.setTimeout(() => inputRef.current?.focus(), 10)
    return () => {
      window.clearTimeout(timer)
      const target = origin instanceof HTMLElement && origin !== document.body && !origin.closest(".sws-drawer") && origin.isConnected
        ? origin : document.querySelector<HTMLButtonElement>(".sws-top-bar .sws-search")
      target?.focus({preventScroll:true})
    }
  }, [open])

  const rows = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean)
    const routes: JumpRow[] = ALL_NAV.map((n) => ({ key: n.href, group: "Routes", id: n.route, title: n.label, meta: n.href, href: n.href }))
    const items = index.items.map(toRow)
    const pool = [...(scope === "All" ? routes : []), ...items.filter((r) => scope === "All" || r.group === scope)]
    if (!words.length) return [...pool.filter((r) => r.group === "Routes"), ...pool.filter((r) => r.group !== "Routes").slice(0, 6)]
    return pool.filter((r) => {
      const hay = `${r.id} ${r.title} ${r.meta}`.toLowerCase()
      return words.every((w) => hay.includes(w))
    }).slice(0, 12)
  }, [query, scope, index])

  useEffect(() => setCursor(0), [query, scope])
  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-row="${cursor}"]`)?.scrollIntoView({ block: "nearest" })
  }, [cursor])

  const go = (row?: JumpRow) => { if (!row) return; onClose(); router.push(row.href) }

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setCursor((c) => Math.min(rows.length - 1, c + 1)) }
    else if (e.key === "ArrowUp") { e.preventDefault(); setCursor((c) => Math.max(0, c - 1)) }
    else if (e.key === "Enter") { e.preventDefault(); go(rows[cursor]) }
    else if (e.key === "Escape") { e.preventDefault(); onClose() }
    else if (e.key === "Tab") {
      // Keep focus inside the dialog: input -> scope buttons -> close -> input.
      const box = (e.currentTarget as HTMLElement)
      const focusables = Array.from(box.querySelectorAll<HTMLElement>("input, button"))
      const i = focusables.indexOf(document.activeElement as HTMLElement)
      const next = e.shiftKey ? (i <= 0 ? focusables.length - 1 : i - 1) : (i + 1) % focusables.length
      e.preventDefault(); focusables[next]?.focus()
    }
  }

  let lastGroup = ""
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="sws-jump-layer" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
          <motion.div
            className="sws-jump soc-skin"
            role="dialog"
            aria-modal="true"
            aria-label="Quick jump"
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            onKeyDown={onKey}
          >
            <div className="sws-jump-head">
              <Search size={16} aria-hidden="true" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search cases, reports and routes"
                aria-label="Search cases, reports and routes"
                role="combobox"
                aria-expanded="true"
                aria-controls="sws-jump-list"
                aria-activedescendant={rows[cursor] ? `sws-jump-${cursor}` : undefined}
                autoComplete="off"
                spellCheck={false}
              />
              <button type="button" className="sws-icon-btn" onClick={onClose} aria-label="Close quick jump"><X size={16} aria-hidden="true" /></button>
            </div>
            <div className="sws-jump-scopes" role="group" aria-label="Filter results">
              {(["All", "Cases", "Intel"] as const).map((s) => (
                <button key={s} type="button" className={`sws-scope${scope === s ? " is-on" : ""}`} aria-pressed={scope === s} onClick={() => { setScope(s); inputRef.current?.focus() }}>{s}</button>
              ))}
              <span className="sws-jump-hint" aria-hidden="true">↑↓ move · <CornerDownLeft size={11} /> open · esc close</span>
            </div>
            <ul id="sws-jump-list" ref={listRef} className="sws-jump-list" role="listbox" aria-label="Results">
              {rows.length === 0 && <li className="sws-jump-empty" role="presentation">No match. Try a case ID such as PRJ-6, a tool, or a category.</li>}
              {rows.map((row, i) => {
                const heading = row.group !== lastGroup ? row.group : ""
                lastGroup = row.group
                return (
                  <li key={row.key + i} role="presentation">
                    {heading && <span className="sws-jump-group" aria-hidden="true">{heading}</span>}
                    <Link
                      id={`sws-jump-${i}`}
                      data-row={i}
                      role="option"
                      aria-selected={i === cursor}
                      href={row.href}
                      className={`sws-jump-row${i === cursor ? " is-on" : ""}`}
                      onMouseEnter={() => setCursor(i)}
                      onClick={onClose}
                      tabIndex={-1}
                    >
                      <span className="sws-jump-id">{row.id}</span>
                      <span className="sws-jump-title">{row.title}</span>
                      <span className="sws-jump-meta">{row.meta}</span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/* ---------------------------------------------------------------- pointer */

/**
 * Pointer reticle and panel spotlight. Fine pointers get a trailing reticle that
 * locks onto links and buttons; panels get a soft light under the pointer. Touch
 * gets a short glow where the finger lands. Reduced motion gets neither.
 */
function PointerLayer() {
  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const sx = useSpring(x, { stiffness: 520, damping: 40, mass: 0.4 })
  const sy = useSpring(y, { stiffness: 520, damping: 40, mass: 0.4 })
  const [fine, setFine] = useState(false)
  const [lock, setLock] = useState(false)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)")
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)")
    const update = () => setFine(finePointer.matches && !reduce.matches)
    update()
    reduce.addEventListener("change", update)
    finePointer.addEventListener("change", update)

    let lit: HTMLElement | null = null
    const spot = (target: EventTarget | null, cx: number, cy: number) => {
      const panel = (target as HTMLElement | null)?.closest?.<HTMLElement>(".soc-panel, .sws-spot")
      if (lit && lit !== panel) lit.classList.remove("is-lit")
      lit = panel ?? null
      if (!panel) return
      const r = panel.getBoundingClientRect()
      panel.style.setProperty("--spot-x", `${cx - r.left}px`)
      panel.style.setProperty("--spot-y", `${cy - r.top}px`)
      panel.classList.add("is-lit")
    }
    const onMove = (e: PointerEvent) => {
      if (reduce.matches || document.documentElement.dataset.mode !== "soc-console") return
      if (e.pointerType === "mouse") {
        x.set(e.clientX); y.set(e.clientY); setVisible(true)
        const t = e.target as HTMLElement | null
        setLock(!!t?.closest?.("a, button, select, input, textarea, [role='option'], summary, label"))
        spot(e.target, e.clientX, e.clientY)
      }
    }
    const onDown = (e: PointerEvent) => {
      if (reduce.matches || e.pointerType === "mouse" || document.documentElement.dataset.mode !== "soc-console") return
      spot(e.target, e.clientX, e.clientY)
      const panel = lit
      if (panel) window.setTimeout(() => panel.classList.remove("is-lit"), 650)
    }
    const onLeave = () => { setVisible(false); if (lit) lit.classList.remove("is-lit"); lit = null }
    window.addEventListener("pointermove", onMove, { passive: true })
    window.addEventListener("pointerdown", onDown, { passive: true })
    document.documentElement.addEventListener("pointerleave", onLeave)
    return () => {
      reduce.removeEventListener("change", update)
      finePointer.removeEventListener("change", update)
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerdown", onDown)
      document.documentElement.removeEventListener("pointerleave", onLeave)
    }
  }, [x, y])

  if (!fine) return null
  return (
    <motion.div className={`sws-reticle${lock ? " is-lock" : ""}${visible ? " is-on" : ""}`} style={{ x: sx, y: sy }} aria-hidden="true">
      <span className="sws-reticle-ring" />
      <span className="sws-reticle-dot" />
    </motion.div>
  )
}

/* ---------------------------------------------------------------- shell */

function useDrawerFocus(open: boolean, close: () => void, panel: React.RefObject<HTMLDivElement | null>, opener: React.RefObject<HTMLButtonElement | null>) {
  useEffect(() => {
    if (!open) return
    const node = panel.current
    const focusables = () => Array.from(node?.querySelectorAll<HTMLElement>("a[href], button, select") ?? []).filter((el) => el.offsetParent !== null)
    window.setTimeout(() => focusables()[0]?.focus(), 30)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); close(); return }
      if (e.key !== "Tab") return
      const list = focusables()
      if (!list.length) return
      const first = list[0]
      const last = list[list.length - 1]
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }
    document.addEventListener("keydown", onKey)
    const button = opener.current
    document.body.style.overflow = "hidden"
    return () => {
      document.removeEventListener("keydown", onKey)
      document.body.style.overflow = ""
      button?.focus()
    }
  }, [open, close, panel, opener])
}

export function SocWorkspaceShell() {
  const index = useWorkspace()
  const { mode } = useSiteMode()
  const pathname = usePathname()
  const active = section(pathname)
  const { trail, facts } = useLocationStatus(pathname, index)
  const [drawer, setDrawer] = useState(false)
  const [jump, setJump] = useState(false)
  const drawerRef = useRef<HTMLDivElement>(null)
  const menuRef = useRef<HTMLButtonElement>(null)
  const closeDrawer = useCallback(() => setDrawer(false), [])
  const closeJump = useCallback(() => setJump(false), [])

  useEffect(() => { setDrawer(false); setJump(false) }, [pathname])
  useDrawerFocus(drawer, closeDrawer, drawerRef, menuRef)

  // Ctrl/Cmd+K or "/" opens quick jump (SOC Console only; never while typing).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (document.documentElement.dataset.mode !== "soc-console") return
      const typing = (e.target as HTMLElement)?.closest?.("input, textarea, select, [contenteditable='true']")
      if ((e.key.toLowerCase() === "k" && (e.ctrlKey || e.metaKey)) || (e.key === "/" && !typing)) {
        e.preventDefault(); setDrawer(false); setJump(true)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      {/* Desktop rail */}
      <aside className="sws-rail soc-skin" aria-label="Workspace">
        <Brand />
        <RailNav index={index} active={active} />
        <div className="sws-rail-foot">
          <Channels />
          <div className="sws-rail-meta">
            <span><SiteCopyright /></span>
            <button type="button" className="sws-top" onClick={() => window.scrollTo({ top: 0, behavior: scrollBehavior() })} aria-label="Back to top"><ArrowUp size={13} aria-hidden="true" /> top</button>
          </div>
        </div>
      </aside>

      {/* Top bar: context, quick jump, mode and theme (desktop and phone) */}
      <header className="sws-top-bar soc-skin">
        <div className="sws-phone-brand"><Brand /></div>
        <div className="sws-context" aria-label="Current location">
          <span className="sws-trail">
            {trail.map((t, i) => (
              <span key={`${t}-${i}`} className={i === trail.length - 1 ? "is-here" : undefined}>{i > 0 && <span className="sws-trail-sep" aria-hidden="true">/</span>}{t}</span>
            ))}
          </span>
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={pathname} className="sws-facts" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.18 }}>
              {facts.map((f) => <span key={f} className="sws-fact">{f}</span>)}
            </motion.span>
          </AnimatePresence>
        </div>
        <div className="sws-tools">
          <button type="button" className="sws-search" onClick={() => setJump(true)} aria-label="Quick jump: search cases, reports and routes" aria-haspopup="dialog" aria-keyshortcuts="Control+K">
            <Search size={15} aria-hidden="true" />
            <span className="sws-search-text">Quick jump</span>
            <kbd className="sws-kbd" aria-hidden="true">Ctrl K</kbd>
          </button>
          <ModeSwitcher />
          <span className="sws-theme"><ModeToggle /></span>
          <button
            ref={menuRef}
            type="button"
            className="sws-menu-btn"
            aria-label={drawer ? "Close navigation" : "Open navigation"}
            aria-expanded={drawer}
            aria-controls="sws-drawer"
            onClick={() => setDrawer((v) => !v)}
          >
            {drawer ? <X size={19} aria-hidden="true" /> : <Menu size={19} aria-hidden="true" />}
          </button>
        </div>
      </header>

      {/* Phone drawer */}
      <AnimatePresence>
        {drawer && mode === "soc-console" && (
          <motion.div className="sws-drawer-layer" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }} onMouseDown={(e) => e.target === e.currentTarget && closeDrawer()}>
            <motion.div
              id="sws-drawer"
              ref={drawerRef}
              className="sws-drawer soc-skin"
              role="dialog"
              aria-modal="true"
              aria-label="Workspace navigation"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 380, damping: 38 }}
            >
              <div className="sws-drawer-head">
                <Brand />
                <button type="button" className="sws-icon-btn" onClick={closeDrawer} aria-label="Close navigation"><X size={18} aria-hidden="true" /></button>
              </div>
              <button type="button" className="sws-search sws-search-wide" onClick={() => { setDrawer(false); setJump(true) }}>
                <Search size={15} aria-hidden="true" /><span className="sws-search-text">Quick jump</span>
              </button>
              <RailNav index={index} active={active} onNavigate={closeDrawer} />
              <Channels onNavigate={closeDrawer} />
              <div className="sws-drawer-foot">
                <span className="sws-theme-row">Theme <ModeToggle /></span>
                <span><SiteCopyright /></span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <QuickJump open={jump && mode === "soc-console"} onClose={closeJump} index={index} />
      {mode === "soc-console" && <PointerLayer />}
    </MotionConfig>
  )
}
