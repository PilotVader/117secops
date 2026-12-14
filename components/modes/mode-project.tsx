"use client"

import Link from "next/link"
import { ArrowLeft, ExternalLink, ShieldAlert } from "lucide-react"
import type { Project } from "@/lib/project"
import { useSiteMode } from "./mode-context"
import { Seven } from "./seven-rig"

export function ModeProjectMockup({ project }: { project: Project }) {
  const { mode } = useSiteMode()
  if (mode !== "soc-console") return null

  return (
    <section className="mode-project-console mx-auto mb-8 max-w-7xl rounded-2xl p-5 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4 text-xs uppercase tracking-[0.18em] text-slate-400">
        <span className="flex items-center gap-2"><ShieldAlert size={16} className="text-purple-300" /> case file / project evidence</span>
        <span className="text-green-300">status: documented</span>
      </div>
      <div className="grid gap-7 pt-7 md:grid-cols-[1fr_280px]">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-purple-300">CASE / {project.category || "SECOPS"}</p>
          <h1 className="mt-4 max-w-4xl text-3xl font-bold tracking-tight text-white md:text-6xl">{project.title}</h1>
          <p className="mt-5 max-w-3xl text-base leading-7 text-slate-300">{project.description}</p>
          <div className="mt-7 flex flex-wrap gap-2">{project.tags.slice(0, 5).map((tag) => <span key={tag} className="rounded-full border border-purple-400/30 bg-purple-400/10 px-3 py-1 text-xs text-purple-200">{tag}</span>)}</div>
        </div>
        <aside className="rounded-xl border border-white/10 bg-slate-950/60 p-5 text-sm text-slate-300"><p className="text-xs uppercase tracking-widest text-slate-500">analyst notes</p><dl className="mt-5 space-y-4"><div><dt className="text-xs text-slate-500">owner</dt><dd className="mt-1 text-white">Samson Otori</dd></div><div><dt className="text-xs text-slate-500">evidence</dt><dd className="mt-1 text-white">{project.images?.length || 0} captured artefacts</dd></div><div><dt className="text-xs text-slate-500">classification</dt><dd className="mt-1 text-green-300">portfolio / public</dd></div></dl><div className="mt-5 border-t border-white/10 pt-4"><Seven pose="thinking" label="Seven reviewing the case file" height={170} /></div></aside>
      </div>
      <div className="mt-7 flex flex-wrap gap-3"><Link href="/projects" className="console-button"><ArrowLeft size={16} /> Back to casebook</Link><a href="#project-evidence" className="console-link"><ExternalLink size={15} /> Open evidence</a></div>
    </section>
  )
}

