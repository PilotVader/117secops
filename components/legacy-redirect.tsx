"use client"
import { Desk } from "@/components/modes/soc-investigation"
import { useSiteMode } from "@/components/modes/mode-context"

import { SocConsoleStrip } from "@/components/modes/soc-console-strip"
import { StudioNotice } from "@/components/modes/studio"
import { TerminalPrompt } from "@/components/modes/terminal-prompt"
import { ReaderHeading } from "@/components/modes/reader-heading"

import { useEffect } from "react"

export function LegacyRedirect({ destination, label }: { destination: string; label: string }) {
  useEffect(() => {
    window.location.replace(destination)
  }, [destination])

  const { mode } = useSiteMode()
  if (mode === "studio") return <StudioNotice title="Page moved"><a className="ink-part" href={destination}>Continue to {label}</a></StudioNotice>
  if (mode === "soc-console") return <Desk title="Record moved"><a href={destination}>Continue to {label}</a></Desk>
  return (
    <>
      <SocConsoleStrip queue="redirect" title={`Moved to ${label}`} status="forwarding" className="pt-8" />
      <TerminalPrompt path="~" command={`cd ${destination}`} output={`moved: now at ${label}`} className="pt-8" />
      <ReaderHeading section="Moved" title={`This page now lives at ${label}.`} className="pt-8" />
      <p className="p-8 text-center">This page has moved to <a className="underline" href={destination}>{label}</a>.</p>
    </>
  )
}
