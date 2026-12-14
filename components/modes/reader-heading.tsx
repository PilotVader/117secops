"use client"

import { useSiteMode } from "./mode-context"

type ReaderHeadingProps = {
  /** Small section label, e.g. "Field notes". Shown as "§ Field notes". */
  section: string
  /** Calm one-line page title in the document voice. */
  title: string
  /** Optional standfirst (one short sentence under the title). */
  dek?: string
  /** Optional quiet metadata line, e.g. "10 min read". */
  meta?: string
  className?: string
}

/**
 * Phase 5D: shared Reader page treatment.
 * A quiet document-style heading: a section mark, a serif title, an optional
 * standfirst and a small metadata line, set between thin rules on a paper
 * (light) or warm ink (dark) panel. No motion, no art: Reader is the calm,
 * text-first mode, and Seven stays hidden here by design.
 *
 * It sits above existing page content and renders only in Reader mode, so
 * SOC Console, Studio, Terminal and Classic stay unchanged. It uses <p> rather
 * than headings so each page keeps its own heading outline. Styling lives in
 * the scoped `reader-*` rules in app/globals.css.
 */
export function ReaderHeading({ section, title, dek, meta, className = "" }: ReaderHeadingProps) {
  const { mode } = useSiteMode()
  if (mode !== "reader") return null

  return (
    <div className={`reader-wrap px-4 ${className}`}>
      <div className="reader-doc mx-auto max-w-3xl" role="note" aria-label={`${section}: ${title}`}>
        <p className="reader-kicker">
          <span aria-hidden="true">§ </span>
          {section}
        </p>
        <p className="reader-title">{title}</p>
        {dek && <p className="reader-dek">{dek}</p>}
        {meta && <p className="reader-meta">{meta}</p>}
      </div>
    </div>
  )
}
