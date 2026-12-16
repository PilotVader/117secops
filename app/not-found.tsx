"use client"
import { MissingRoute } from "@/components/modes/soc-investigation"

import { SocConsoleStrip } from "@/components/modes/soc-console-strip"
import { StudioNotice } from "@/components/modes/studio"
import { SherlockNotice } from "@/components/modes/sherlock"
import { TerminalPrompt } from "@/components/modes/terminal-prompt"
import { ReaderHeading } from "@/components/modes/reader-heading"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { motion } from "framer-motion"
import PageTransition from "@/components/page-transition"
import { useSiteMode } from "@/components/modes/mode-context"
import { Seven } from "@/components/modes/seven-rig"

export default function NotFound() {
  const { mode } = useSiteMode()
  if (mode === "reader") return <SherlockNotice title="404 / File not found"><p>We could not find this page. Try the project collection or head home.</p></SherlockNotice>
  if (mode === "studio") return <StudioNotice title="404 / Off the page."><p>We could not find this page. Try the project collection or head home.</p></StudioNotice>
  if (mode === "soc-console") return <MissingRoute/>
  const showSeven = mode !== "classic"
  return (
    <PageTransition>
      <SocConsoleStrip queue="triage" title="404 / route not found" status="unresolved" className="pt-8" />
      <TerminalPrompt path="~" command="cd requested-page" output="bash: cd: requested-page: No such file or directory" error className="pt-8" />
      <ReaderHeading section="Not found" title="This page is not in the archive." dek="Check the address, or go back to the home page." className="pt-8" />
      <div className="container flex flex-col items-center justify-center min-h-[70vh] px-4 md:px-6 py-12 text-center">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <h1 className="text-6xl md:text-8xl font-bold text-primary mb-4">404</h1>
        </motion.div>
        {showSeven && <Seven pose="pointing" label="Seven pointing the way back" height={210} mobileHeight={170} className="mb-6" priority />}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <h2 className="text-2xl md:text-3xl font-bold mb-4">Page Not Found</h2>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
        >
          <p className="text-muted-foreground mb-8 max-w-md mx-auto">
            The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.
          </p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
        >
          <Button asChild>
            <Link href="/">Return to Home</Link>
          </Button>
        </motion.div>
      </div>
    </PageTransition>
  )
}
