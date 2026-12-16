"use client"

import Link from "next/link"
import { useSiteMode } from "./mode-context"
import { StudioHome } from "./studio"
import { SocHome, type SocHomeData } from "./soc-home"


export function LegacyHome({children}:{children:React.ReactNode}) {
  return useSiteMode().mode==="studio" ? null : <div className="home-legacy">{children}</div>
}

export function ModeHomeMockup({ soc }: { soc?: SocHomeData }) {
  const { mode } = useSiteMode()

  if (mode === "classic") return null

  if (mode === "studio") return <StudioHome/>
  if (mode === "terminal") return null

  if (mode === "reader") {
    return <div className="mode-home mode-reader mx-auto max-w-3xl px-6 pb-24 pt-12"><p className="text-sm font-semibold uppercase tracking-[0.22em]">117 SecOps</p><h1 className="mt-8 text-5xl font-bold tracking-tight md:text-7xl">Practical security work, documented.</h1><p className="mt-8 text-xl leading-9">Projects, research and lessons from building a defensive security practice in public.</p><div className="mt-12 border-t pt-8"><Link className="underline underline-offset-4" href="/projects">Browse projects</Link><span className="mx-3 opacity-40">/</span><Link className="underline underline-offset-4" href="/blog">Read research</Link></div></div>
  }

  // Phase 6A: the SOC Console home is now one full composed page (components/modes/soc-home.tsx).
  // A <div>, not <main>, because app/page.tsx already provides the page's <main>.
  return (
    <div className="mode-home mode-console">
      <SocHome projects={soc?.projects ?? []} posts={soc?.posts ?? []} projectCount={soc?.projectCount ?? 0} postCount={soc?.postCount ?? 0} />
    </div>
  )
}

