"use client"

import { SherlockHome } from "./sherlock"
import { useSiteMode } from "./mode-context"
import { StudioHome } from "./studio"
import { SocHome, type SocHomeData } from "./soc-home"


export function LegacyHome({children}:{children:React.ReactNode}) {
  return ["studio","reader"].includes(useSiteMode().mode) ? null : <div className="home-legacy">{children}</div>
}

export function ModeHomeMockup({ soc }: { soc?: SocHomeData }) {
  const { mode } = useSiteMode()

  if (mode === "classic") return null

  if (mode === "studio") return <StudioHome/>
  if (mode === "terminal") return null

  if (mode === "reader") return <SherlockHome/>

  // Phase 6A: the SOC Console home is now one full composed page (components/modes/soc-home.tsx).
  // A <div>, not <main>, because app/page.tsx already provides the page's <main>.
  return (
    <div className="mode-home mode-console">
      <SocHome projects={soc?.projects ?? []} posts={soc?.posts ?? []} projectCount={soc?.projectCount ?? 0} postCount={soc?.postCount ?? 0} />
    </div>
  )
}

