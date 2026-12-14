"use client"

import { SocConsoleStrip } from "@/components/modes/soc-console-strip"
import { StudioBanner } from "@/components/modes/studio-banner"
import { TerminalPrompt } from "@/components/modes/terminal-prompt"
import { ReaderHeading } from "@/components/modes/reader-heading"

import { BlogHomePage } from "@/components/blog/BlogHomePage"
import PageTransition from "@/components/page-transition"

export default function BlogPage() {
  return (
    <PageTransition>
      <SocConsoleStrip queue="intel feed" title="Blog / field notes" status="live" className="pt-8" />
      <StudioBanner eyebrow="journal" title="Field notes from the lab" note="Write-ups, incident breakdowns and defensive strategy." chip="Journal" className="pt-8" />
      <TerminalPrompt path="~/blog" command="ls field-notes/ --sort=newest" output="write-ups  incident-breakdowns  defensive-strategy" className="pt-8" />
      <ReaderHeading section="Field notes" title="Research, write-ups and lessons, in reading order." dek="Newest first. Each entry is written to be read from start to finish." className="pt-8" />
      <BlogHomePage />
    </PageTransition>
  )
}
