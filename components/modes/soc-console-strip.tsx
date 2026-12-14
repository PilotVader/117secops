"use client"

import { ShieldAlert } from "lucide-react"
import { useSiteMode } from "./mode-context"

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
 */
export function SocConsoleStrip({ queue, title, status = "monitored", detail, className = "" }: SocConsoleStripProps) {
  const { mode } = useSiteMode()
  if (mode !== "soc-console") return null

  return (
    <div className={`soc-strip-wrap px-4 ${className}`}>
      <div className="soc-strip mx-auto max-w-7xl" role="note" aria-label={`SOC Console: ${queue}, ${title}`}>
        <span className="soc-strip-label">
          <ShieldAlert size={14} aria-hidden="true" /> soc console / {queue}
        </span>
        <span className="soc-strip-title">{title}</span>
        {detail && <span className="soc-strip-detail">{detail}</span>}
        <span className="soc-strip-status">
          <span className="soc-pip" aria-hidden="true" /> status: {status}
        </span>
      </div>
    </div>
  )
}
