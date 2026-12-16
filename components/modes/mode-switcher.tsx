"use client"

import { useSiteMode, type SiteMode } from "./mode-context"

const labels: Record<SiteMode, string> = {
  "soc-console": "SOC Console",
  studio: "Studio",
  terminal: "Terminal",
  reader: "Sherlock Investigator",
  classic: "Classic",
}

export function ModeSwitcher({ destination }: { destination?: string }) {
  const { mode, setMode } = useSiteMode()

  return (
    <label className="mode-switcher inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-semibold tracking-wide">
      <span className="sr-only">Choose site mode</span>
      <span aria-hidden="true">VIEW</span>
      <select
        value={mode}
        onChange={(event) => setMode(event.target.value as SiteMode, destination)}
        className="bg-transparent outline-none"
        aria-label="Choose site mode"
      >
        {Object.entries(labels).map(([value, label]) => (
          <option key={value} value={value}>{label}</option>
        ))}
      </select>
    </label>
  )
}

