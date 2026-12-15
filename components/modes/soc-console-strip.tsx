"use client"

type SocConsoleStripProps = {
  /** Console queue name, e.g. "intel feed" or "casebook". */
  queue: string
  /** Short page label shown next to the queue. */
  title: string
  /** Status text on the right, e.g. "monitored". */
  status?: string
  /** Optional one-line detail, e.g. an item count. */
  detail?: string
  className?: string
}

/**
 * Phase 5A: shared SOC Console page treatment.
 * A slim status strip that sits above existing page content. It renders only in
 * SOC Console mode, so Studio, Terminal, Reader and Classic stay unchanged.
 * Styling lives in the scoped `soc-*` rules in app/globals.css (light and dark aware).
 *
 * Phase 6E: retired. The SOC Console workspace top bar (soc-shell.tsx) now shows
 * the location and real facts for every page, so this strip renders nothing to
 * avoid a repeated status line. The props stay so existing pages compile.
 */
export function SocConsoleStrip(_props: SocConsoleStripProps) {
  return null
}
