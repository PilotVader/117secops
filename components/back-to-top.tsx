"use client"

import { ArrowUp } from "lucide-react"

// Small round "back to top" control used in the mobile footer.
export function BackToTop({ className = "" }: { className?: string }) {
  return (
    <button
      type="button"
      aria-label="Back to top"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className={`inline-flex h-11 w-11 items-center justify-center rounded-full bg-zinc-900/10 text-zinc-800 transition-colors hover:bg-purple-600 hover:text-white dark:bg-white/10 dark:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 ${className}`}
    >
      <ArrowUp className="h-5 w-5" aria-hidden="true" />
    </button>
  )
}
