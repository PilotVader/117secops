"use client"

import { useEffect } from "react"

export function LegacyRedirect({ destination, label }: { destination: string; label: string }) {
  useEffect(() => {
    window.location.replace(destination)
  }, [destination])

  return <p className="p-8 text-center">This page has moved to <a className="underline" href={destination}>{label}</a>.</p>
}
