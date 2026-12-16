"use client"

import { SocIntelFeed } from "@/components/modes/soc-intel-feed"
import { StudioWriteups } from "@/components/modes/studio"
import { SherlockWriteups } from "@/components/modes/sherlock"
import { useSiteMode } from "@/components/modes/mode-context"
import { TerminalPrompt } from "@/components/modes/terminal-prompt"
import { ReaderHeading } from "@/components/modes/reader-heading"

import { BlogHomePage } from "@/components/blog/BlogHomePage"
import PageTransition from "@/components/page-transition"

export default function BlogPage() {
  const { mode } = useSiteMode()
  if (mode === "reader") return <SherlockWriteups/>
  if (mode === "studio") return <StudioWriteups/>
  return (
    <PageTransition>
      {/* Phase 6C: SOC Console gets the full intel feed; the other modes keep the original blog list. */}
      <div className="soc-only soc-skin px-4 pt-6 pb-20 md:px-6 md:pt-8">
        <SocIntelFeed />
      </div>
      <TerminalPrompt path="~/blog" command="ls field-notes/ --sort=newest" output="write-ups  incident-breakdowns  defensive-strategy" className="pt-8" />
      <ReaderHeading section="Field notes" title="Research, write-ups and lessons, in reading order." dek="Newest first. Each entry is written to be read from start to finish." className="pt-8" />
      <div className="soc-hide">
        <BlogHomePage />
      </div>
    </PageTransition>
  )
}
