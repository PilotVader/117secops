"use client"

import { SocConsoleStrip } from "@/components/modes/soc-console-strip"
import { StudioBanner } from "@/components/modes/studio-banner"
import { TerminalPrompt } from "@/components/modes/terminal-prompt"
import { ReaderHeading } from "@/components/modes/reader-heading"

import { useEffect } from "react"

export function LegacyRedirect({ destination, label }: { destination: string; label: string }) {
  useEffect(() => {
    window.location.replace(destination)
  }, [destination])

  return (
    <>
      <SocConsoleStrip queue="redirect" title={`Moved to ${label}`} status="forwarding" className="pt-8" />
      <StudioBanner eyebrow="moved" title={`This page now lives at ${label}`} chip="Redirect" className="pt-8" />
      <TerminalPrompt path="~" command={`cd ${destination}`} output={`moved: now at ${label}`} className="pt-8" />
      <ReaderHeading section="Moved" title={`This page now lives at ${label}.`} className="pt-8" />
      <p className="p-8 text-center">This page has moved to <a className="underline" href={destination}>{label}</a>.</p>
    </>
  )
}
