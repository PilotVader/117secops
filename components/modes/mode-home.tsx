"use client"

import Link from "next/link"
import { Activity, ArrowUpRight, BookOpen, FileText, ShieldCheck, TerminalSquare } from "lucide-react"
import { useSiteMode } from "./mode-context"
import { Seven } from "./seven-rig"
import { SocHome, type SocHomeData } from "./soc-home"

const cards = [
  { label: "Projects", value: "61", note: "documented builds", icon: ShieldCheck },
  { label: "Research", value: "18", note: "published field notes", icon: FileText },
  { label: "Status", value: "ONLINE", note: "lab systems nominal", icon: Activity },
]

/**
 * `soc` carries the real home data (featured projects and posts, counts) for the
 * Phase 6A SOC Console home. Other modes do not use it yet.
 */
export function ModeHomeMockup({ soc }: { soc?: SocHomeData }) {
  const { mode } = useSiteMode()

  if (mode === "classic") return null

  if (mode === "studio") {
    return (
      <main className="mode-home mode-studio mx-auto max-w-7xl px-5 pb-20 pt-10 md:px-8 md:pt-16">
        <section className="studio-hero grid items-end gap-6 rounded-[2rem] p-7 md:grid-cols-[1fr_auto] md:p-14">
          <div>
          <p className="text-sm font-bold uppercase tracking-[0.24em]">117 SecOps / Studio</p>
          <h1 className="mt-5 max-w-4xl text-5xl font-black tracking-tight md:text-8xl">Security work, explained like a human.</h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 md:text-xl">A practical portfolio of labs, investigations and lessons from building a defensive security practice.</p>
          <div className="mt-9 flex flex-wrap gap-3"><Link className="studio-button" href="/projects">Explore projects <ArrowUpRight size={16} /></Link><Link className="studio-quiet" href="/blog">Read the field notes</Link></div>
          </div>
          <Seven pose="waving" label="Seven waving hello" height={360} mobileHeight={220} priority />
        </section>
        <section className="mt-8 grid gap-5 md:grid-cols-3">{cards.map(({ label, value, note, icon: Icon }) => <article key={label} className="studio-card"><Icon size={22} /><p className="mt-8 text-sm font-semibold uppercase tracking-widest">{label}</p><p className="mt-2 text-4xl font-black">{value}</p><p className="mt-2 opacity-70">{note}</p></article>)}</section>
      </main>
    )
  }

  if (mode === "terminal") {
    return (
      <main className="mode-home mode-terminal mx-auto max-w-[1500px] px-4 pb-16 pt-8 font-mono">
        <div className="terminal-topbar"><span className="terminal-dot" /><span>samson@117secops:~</span><span className="ml-auto opacity-60">MODE: TERMINAL</span></div>
        <section className="terminal-desktop mt-4 grid min-h-[620px] gap-6 p-6 md:grid-cols-[180px_1fr]">
          <aside className="space-y-5 text-center text-xs"><div className="desktop-icon"><TerminalSquare size={32} />terminal</div><div className="desktop-icon"><BookOpen size={32} />blog</div><div className="desktop-icon"><ShieldCheck size={32} />projects</div><div className="hidden pt-6 md:block"><Seven pose="on-guard" label="Seven keeping watch over the terminal" height={190} /></div></aside>
          <div className="terminal-window self-center"><div className="terminal-window-head">117secops-console <span aria-hidden="true">○ ○ ○</span></div><div className="p-5 text-sm leading-8"><p><span className="text-green-400">samson@117secops</span>:~$ whoami</p><p className="text-cyan-300">cybersecurity professional / builder / learner</p><p><span className="text-green-400">samson@117secops</span>:~$ cat welcome.txt</p><p className="text-slate-300">Build carefully. Document honestly. Defend what matters.</p><p><span className="text-green-400">samson@117secops</span>:~$ <span className="animate-pulse">_</span></p></div></div>
        </section>
      </main>
    )
  }

  if (mode === "reader") {
    return <main className="mode-home mode-reader mx-auto max-w-3xl px-6 pb-24 pt-12"><p className="text-sm font-semibold uppercase tracking-[0.22em]">117 SecOps</p><h1 className="mt-8 text-5xl font-bold tracking-tight md:text-7xl">Practical security work, documented.</h1><p className="mt-8 text-xl leading-9">Projects, research and lessons from building a defensive security practice in public.</p><div className="mt-12 border-t pt-8"><Link className="underline underline-offset-4" href="/projects">Browse projects</Link><span className="mx-3 opacity-40">/</span><Link className="underline underline-offset-4" href="/blog">Read research</Link></div></main>
  }

  // Phase 6A: the SOC Console home is now one full composed page (components/modes/soc-home.tsx).
  // A <div>, not <main>, because app/page.tsx already provides the page's <main>.
  return (
    <div className="mode-home mode-console">
      <SocHome projects={soc?.projects ?? []} posts={soc?.posts ?? []} projectCount={soc?.projectCount ?? 0} postCount={soc?.postCount ?? 0} />
    </div>
  )
}

