"use client"

import Link from "next/link"
import { Activity, ArrowUpRight, BookOpen, Command, FileText, ShieldCheck, TerminalSquare } from "lucide-react"
import { useSiteMode } from "./mode-context"
import { Seven } from "./seven-rig"

const cards = [
  { label: "Projects", value: "61", note: "documented builds", icon: ShieldCheck },
  { label: "Research", value: "18", note: "published field notes", icon: FileText },
  { label: "Status", value: "ONLINE", note: "lab systems nominal", icon: Activity },
]

export function ModeHomeMockup() {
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

  return (
    <main className="mode-home mode-console mx-auto max-w-[1500px] px-4 pb-16 pt-8 md:px-8">
      <section className="console-hero grid gap-6 rounded-2xl p-5 md:grid-cols-[1fr_280px] md:p-8"><div><div className="flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-purple-300"><span className="status-pip" /> analyst console / shift active</div><h1 className="mt-5 max-w-4xl text-4xl font-bold tracking-tight md:text-7xl">Defensive security work, in the open.</h1><p className="mt-5 max-w-2xl text-base leading-7 text-slate-300 md:text-lg">Hands-on projects, incident notes and field research from Samson Otori.</p><div className="mt-8 flex flex-wrap gap-3"><Link className="console-button" href="/projects">Open casebook <ArrowUpRight size={16} /></Link><Link className="console-link" href="/blog">Threat intel / blog</Link></div></div><div className="console-analyst"><div className="text-xs uppercase tracking-widest text-purple-300">on shift</div><div className="mt-5 flex items-center gap-3"><div className="analyst-avatar">SO</div><div><p className="font-semibold">Samson Otori</p><p className="text-xs text-slate-400">Security operations</p></div></div><div className="mt-4 flex justify-center border-t border-white/10 pt-4"><Seven pose="presenting" label="Seven, the on-shift analyst, presenting the console" height={250} priority /></div><div className="mt-2 border-t border-white/10 pt-4 text-xs text-slate-400">Last check <span className="float-right text-green-300">nominal</span></div></div></section>
      <section className="mt-5 grid gap-4 md:grid-cols-3">{cards.map(({ label, value, note, icon: Icon }) => <article key={label} className="console-card"><div className="flex items-center justify-between text-slate-400"><span className="text-xs uppercase tracking-widest">{label}</span><Icon size={17} /></div><p className="mt-5 text-3xl font-bold">{value}</p><p className="mt-1 text-xs text-slate-400">{note}</p></article>)}</section>
      <section className="mt-5 grid gap-4 md:grid-cols-[1.3fr_.7fr]"><article className="console-card"><div className="flex items-center justify-between"><h2 className="font-semibold">Recent activity</h2><span className="text-xs text-purple-300">LIVE FEED</span></div><div className="mt-5 space-y-3 text-sm">{["Agentic monitoring on Linux", "CVE-2026-105519 / IIS configuration risk", "SOC analyst lab notes"].map((item, index) => <div key={item} className="flex items-center gap-3 border-t border-white/10 pt-3"><span className={`severity severity-${index + 1}`} /> <span className="flex-1">{item}</span><span className="text-xs text-slate-500">0{index + 1}m</span></div>)}</div></article><article className="console-card"><div className="flex items-center gap-2"><Command size={17} className="text-purple-300" /><h2 className="font-semibold">Quick routes</h2></div><div className="mt-5 grid gap-2">{[["Projects", "/projects"], ["Blog", "/blog"], ["About", "/about"]].map(([label, href]) => <Link key={href} href={href} className="console-route">{label}<ArrowUpRight size={14} /></Link>)}</div></article></section>
    </main>
  )
}

