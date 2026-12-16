"use client"

import { Sparkles } from "lucide-react"
import { useSiteMode } from "./mode-context"

type StudioBannerProps = {
  /** Small label above the title, e.g. "journal". Shown as "studio / journal". */
  eyebrow: string
  /** Friendly page line in the Studio voice. */
  title: string
  /** Optional one-line note under the title. */
  note?: string
  /** Optional pill on the right, e.g. "Journal" or a read time. */
  chip?: string
  className?: string
}

/**
 * Phase 5B: shared Studio page treatment.
 * A warm, rounded editorial banner (lilac to butter, matching the Studio home hero)
 * that sits above existing page content. It renders only in Studio mode, so
 * SOC Console, Terminal, Reader and Classic stay unchanged.
 * Styling lives in the scoped `studio-banner*` rules in app/globals.css (light and dark aware).
 */
export function StudioBanner({ eyebrow, title, note, chip, className = "" }: StudioBannerProps) {
  const { mode } = useSiteMode()
  if (mode !== "studio") return null

  return (
    <div className={`studio-banner-wrap px-4 ${className}`}>
      <div className="studio-banner mx-auto max-w-7xl" role="note" aria-label={`Studio: ${title}`}>
        <div className="studio-banner-copy">
          <span className="studio-banner-eyebrow">
            <Sparkles size={14} aria-hidden="true" /> studio / {eyebrow}
          </span>
          <span className="studio-banner-title">{title}</span>
          {note && <span className="studio-banner-note">{note}</span>}
        </div>
        {chip && <span className="studio-banner-chip">{chip}</span>}
      </div>
    </div>
  )
}
