"use client"

import { SiteCopyright } from "@/components/site-copyright"
import { useEffect, useRef, type ReactNode } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ArrowUpRight, Fingerprint, Menu, Sparkles, X } from "lucide-react"
import { motion, useMotionValue, useReducedMotion } from "framer-motion"
import { Seven } from "./seven-rig"
import { ModeToggle } from "@/components/mode-toggle"
import { navItems, profile } from "@/lib/profile"
import { useSiteMode } from "./mode-context"
import { ModeSwitcher } from "./mode-switcher"
import { SocWorkspaceShell } from "./soc-shell"
import { TerminalWorkspaceShell } from "./terminal-shell"

const fileNames: Record<string, string> = {
  Home: "Index", Projects: "Cases", Blog: "Reports", Certifications: "Credentials", About: "Profile"
}

function Links({ files, close }: { files: boolean; close?: () => void }) {
  const path = usePathname()
  return <nav aria-label={files ? "File index" : "Studio navigation"}>
    {navItems.map(({ href, name }, i) => {
      const current = files ? (path === href || path === href + "/" || (href !== "/" && path?.startsWith(href.replace(/\/$/, "") + "/"))) : path === href || (href !== "/" && path?.startsWith(href + "/"))
      return <Link key={href} href={href} onClick={close} aria-current={current ? "page" : undefined}>
        {files && <small aria-hidden="true">0{i + 1}</small>}
        {files ? fileNames[name] ?? name : name === "Blog" ? "Writeups" : name}
      </Link>
    })}
  </nav>
}

function Channels({ close }: { close?: () => void }) {
  return <div className="edition-links">
    {profile.contact.map(({ label, url }) => <a key={url} href={url} target="_blank" rel="noopener noreferrer" onClick={close}>
      {label}<ArrowUpRight size={16} aria-hidden="true"/>
    </a>)}
  </div>
}

function EditionHeader({ files }: { files: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const close = () => dialog.current?.close()
  const Mark = files ? Fingerprint : Sparkles
  const path = usePathname()
  useEffect(close, [path])
  return <header className="edition-head">
    <div className="edition-bar">
      <Link className="edition-logo" href="/" aria-label="117 SecOps home">
        <Mark aria-hidden="true"/><span>117 SecOps</span>
      </Link>
      <Links files={files}/>
      <ModeSwitcher/>
      <ModeToggle/>
      <button className="edition-menu" aria-label="Open navigation" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}><Menu/></button>
    </div>
    <dialog ref={dialog} className="edition-drawer" aria-label="Site navigation" onClick={e => {
      if (e.target === e.currentTarget) close()
    }}>
      <div>
        <div className="edition-tools"><strong>{files ? "Investigator’s index" : "Explore Studio"}</strong>
          <ModeToggle/><button aria-label="Close navigation" onClick={close}><X/></button>
        </div>
        <Links files={files} close={close}/>
        <Channels close={close}/>
      </div>
    </dialog>
  </header>
}

function EditionFooter({ files }: { files: boolean }) {
  return <footer className="edition-foot">
    <div>
      <div><small>{files ? "117 SECOPS / CORRESPONDENCE" : "117 SecOps Studio"}</small>
        <p>{files ? "Tip line · Contact Samson" : "Let’s talk security."}</p>
        <div className="mt-3 text-xs"><SiteCopyright /></div>
      </div>
      {!files && <span className="ink-wave"><Seven pose="waving" label="Seven waving goodbye" height={124} mobileHeight={98}/></span>}
      <Channels/>
    </div>
  </footer>
}

// A small accent follows fine pointers only. The native cursor always remains visible.
function PointerAccent() {
  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    function hide() { x.set(-100) }
    function move(e: PointerEvent) {
      if (e.pointerType !== "mouse" || !(e.target instanceof Element)) return hide()
      if (document.documentElement.dataset.mode==="reader" && !e.target.closest(".sh-note")) return hide()
      x.set(e.clientX - 12)
      y.set(e.clientY - 12)
      ref.current?.toggleAttribute("data-link", !!e.target.closest("a,button,select,summary"))
    }
    window.addEventListener("pointermove", move)
    document.documentElement.addEventListener("pointerleave", hide)
    return () => {
      window.removeEventListener("pointermove", move)
      document.documentElement.removeEventListener("pointerleave", hide)
    }
  }, [x, y])
  return <motion.span ref={ref} aria-hidden="true" className="edition-pointer" style={{ x, y }}/>
}

export function SiteShell({ children, classicHeader, classicFooter }: {
  children: ReactNode; classicHeader: ReactNode; classicFooter: ReactNode
}) {
  const { mode } = useSiteMode()
  const path = usePathname()
  const reduced = useReducedMotion()
  const files = mode === "reader"
  const edition = files || mode === "studio"
  return <div data-shell={mode} className="flex min-h-screen flex-col">
    {mode === "classic" && <div className="shell-default">{classicHeader}</div>}
    {mode === "soc-console" && <div className="shell-soc"><SocWorkspaceShell/></div>}
    {edition && <EditionHeader key={mode} files={files}/>}
    {edition && !reduced && <>
      <PointerAccent/>
      <motion.div key={mode + path} aria-hidden="true" className="edition-turn"
        initial={files ? { opacity: .22 } : { scaleX: 1 }}
        animate={files ? { opacity: 0 } : { scaleX: 0 }}
        transition={{ duration: files ? .18 : .22, ease: "easeOut" }}/>
    </>}
    <TerminalWorkspaceShell>{children}</TerminalWorkspaceShell>
    {edition && <EditionFooter files={files}/>}
    {mode === "classic" && <div className="shell-default">{classicFooter}</div>}
  </div>
}
