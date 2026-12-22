"use client"

import { useEffect, useState } from "react"

export function useBlogCategory(counts: Record<string, number>) {
  const [selected, setSelected] = useState("All")

  // Read after hydration so static pages can also open filtered links.
  useEffect(() => {
    const read = () => setSelected(new URLSearchParams(location.search).get("category") || "All")
    read()
    window.addEventListener("popstate", read)
    return () => window.removeEventListener("popstate", read)
  }, [])

  function choose(category: string) {
    const url = new URL(location.href)
    if (category === "All") url.searchParams.delete("category")
    else url.searchParams.set("category", category)
    history.replaceState(history.state, "", url)
    setSelected(category)
  }

  return [Object.prototype.hasOwnProperty.call(counts, selected) ? selected : "All", choose] as const
}
