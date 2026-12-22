import Link from "next/link"
import { ArrowRight } from "lucide-react"

// Compact, single-column editorial card used on phones only (callers wrap it in `md:hidden`).
// Desktop cards stay as they were; this keeps the mobile list short and easy to tap.

export interface MobileCompactCardProps {
  /** Small upper-case kicker, e.g. "Write-up" or "Project 6.4" */
  label: string
  title: string
  /** Pre-formatted meta parts, joined with a dot, e.g. ["13 Dec 2026", "8 min read"] */
  meta: string[]
  badge?: { label: string; className: string }
  excerpt?: string
  cta: string
  /** Either navigate to `href` or run `onClick` (used to open a project series). */
  href?: string
  onClick?: () => void
  className?: string
}

const shell =
  "group block w-full rounded-xl border border-border bg-card p-4 text-left shadow-sm transition-colors " +
  "hover:border-primary/40 active:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"

export function MobileCompactCard({ label, title, meta, badge, excerpt, cta, href, onClick, className = "" }: MobileCompactCardProps) {
  const body = (
    <>
      <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-muted-foreground">{label}</p>
      <h3 className="mt-1 text-[17px] font-semibold leading-snug text-foreground break-words group-hover:text-primary">
        {title}
      </h3>
      {meta.length > 0 && (
        <p className="mt-1 text-[13px] text-muted-foreground">
          {meta.map((m, i) => (
            <span key={m}>
              {i > 0 && <span aria-hidden="true" className="mx-1.5">·</span>}
              {m}
            </span>
          ))}
        </p>
      )}
      {badge && (
        <span className={`mt-2 inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${badge.className}`}>
          {badge.label}
        </span>
      )}
      {excerpt && <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">{excerpt}</p>}
      <span className="mt-3 inline-flex min-h-[24px] items-center text-sm font-semibold text-primary">
        {cta}
        <ArrowRight className="ml-1.5 h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
      </span>
    </>
  )

  if (href) {
    return (
      <Link href={href} className={`${shell} ${className}`}>
        {body}
      </Link>
    )
  }
  return (
    <button type="button" onClick={onClick} className={`${shell} ${className}`}>
      {body}
    </button>
  )
}

// ---- shared formatting helpers ----

/** "13 Dec 2026" (UK style, matches the site's locale) */
export function formatCardDate(date?: string) {
  if (!date) return ""
  const d = new Date(date)
  if (Number.isNaN(d.getTime())) return ""
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
}

/** Rough reading time from HTML or Markdown content (200 words per minute). */
export function estimateReadMinutes(content?: string) {
  if (!content) return 0
  const words = content.replace(/<[^>]+>/g, " ").replace(/[#*_`>\[\]()!-]/g, " ").split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(words / 200))
}

/** Light- and dark-safe badge colours for blog categories. */
export function blogBadgeClass(category: string) {
  switch (category.toLowerCase()) {
    case "foundations":
      return "border-blue-600/30 bg-blue-600/10 text-blue-700 dark:text-blue-300"
    case "threats & incidents":
      return "border-red-600/30 bg-red-600/10 text-red-700 dark:text-red-300"
    case "trends & analysis":
      return "border-purple-600/30 bg-purple-600/10 text-purple-700 dark:text-purple-300"
    case "tools & technology":
      return "border-green-600/30 bg-green-600/10 text-green-700 dark:text-green-300"
    case "resources":
      return "border-orange-600/30 bg-orange-600/10 text-orange-700 dark:text-orange-300"
    case "ai & automation":
      return "border-amber-600/30 bg-amber-600/10 text-amber-700 dark:text-amber-300"
    default:
      return "border-border bg-muted/50 text-muted-foreground"
  }
}

/** Light- and dark-safe badge colours for project badges ("Blue Team", "Cloud", ...). */
export function projectBadgeClass(label: string) {
  switch (label) {
    case "Red Team":
      return "border-red-600/30 bg-red-600/10 text-red-700 dark:text-red-300"
    case "Infrastructure":
      return "border-green-600/30 bg-green-600/10 text-green-700 dark:text-green-300"
    case "Cloud":
      return "border-purple-600/30 bg-purple-600/10 text-purple-700 dark:text-purple-300"
    case "Software Development":
      return "border-cyan-600/30 bg-cyan-600/10 text-cyan-700 dark:text-cyan-300"
    case "AI & Agent Systems":
      return "border-amber-600/30 bg-amber-600/10 text-amber-700 dark:text-amber-300"
    default:
      return "border-blue-600/30 bg-blue-600/10 text-blue-700 dark:text-blue-300"
  }
}

/** Short badge label ("Blue", "Infra") to the full one used on the compact card. */
export function fullProjectLabel(label: string) {
  if (label === "Blue") return "Blue Team"
  if (label === "Red") return "Red Team"
  if (label === "Infra") return "Infrastructure"
  return label
}

/** "Project 6.4: Agent-Based ..." -> { label: "Project 6.4", title: "Agent-Based ..." } */
export function splitProjectTitle(title: string, fallbackLabel = "Project log") {
  const m = title.match(/^(Project\s+\d+(?:\.\d+)?)\s*[:–-]?\s*(.+)$/i)
  if (m && m[2].trim()) return { label: m[1], title: m[2].trim() }
  return { label: fallbackLabel, title }
}
