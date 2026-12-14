"use client"

import { SocConsoleStrip } from "@/components/modes/soc-console-strip"
import { StudioBanner } from "@/components/modes/studio-banner"

import { BlogHomePage } from "@/components/blog/BlogHomePage"
import PageTransition from "@/components/page-transition"

export default function BlogPage() {
  return (
    <PageTransition>
      <SocConsoleStrip queue="intel feed" title="Blog / field notes" status="live" className="pt-8" />
      <StudioBanner eyebrow="journal" title="Field notes from the lab" note="Write-ups, incident breakdowns and defensive strategy." chip="Journal" className="pt-8" />
      <BlogHomePage />
    </PageTransition>
  )
}
