import { MapPin } from "lucide-react"

/**
 * Compact author block used at every width: one general identity and a
 * one-line description. Light mode uses the same soft grey (zinc-100) as the
 * footer; dark mode stays a dark panel. Desktop only adds a little more
 * spacing and the location.
 */
export function AuthorBio() {
  return (
    <section
      aria-label="About the author"
      className="rounded-2xl border border-zinc-200 bg-zinc-100 p-5 text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 md:mt-16 md:p-6"
    >
      <div className="flex items-center gap-3 md:gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-purple-600 text-base font-bold text-white md:h-14 md:w-14 md:text-lg">
          SO
        </div>
        <div className="min-w-0">
          <div role="heading" aria-level={3} className="font-mono text-lg font-bold leading-tight text-zinc-900 dark:text-white md:text-xl">
            Samson Otori
          </div>
          <div className="mt-0.5 flex flex-wrap items-center gap-x-3 text-[14px] leading-5">
            <span className="text-purple-700 dark:text-purple-300">Cybersecurity Professional</span>
            <span className="hidden items-center gap-1 text-zinc-600 dark:text-zinc-400 md:inline-flex">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              United Kingdom
            </span>
          </div>
        </div>
      </div>
      <div className="mt-3 text-[14px] leading-6 text-zinc-600 dark:text-zinc-400 md:text-[15px]">
        I’m passionate about cybersecurity. On 117 SecOps, I document my projects, share updates from my lab and cover cybersecurity news.
      </div>
    </section>
  )
}
