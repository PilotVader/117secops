"use client"

import { MotionConfig } from "framer-motion"
import { createContext, useContext, useLayoutEffect, useRef, useState } from "react"
import { DEFAULT_MODE, MODES, type SiteMode } from "./mode-settings"

export { MODES, type SiteMode }

function isSiteMode(value?: string | null): value is SiteMode {
  return MODES.includes(value as SiteMode)
}

type ModeContextValue = {
  mode: SiteMode
  setMode: (mode: SiteMode, destination?: string) => void
}

const ModeContext = createContext<ModeContextValue | null>(null)

export function ModeProvider({ children }: { children: React.ReactNode }) {
  // Hydrate the static export identically, then reveal only the matching shell.
  const [selected, setModeState] = useState<SiteMode | null>(null)
  const mode = selected ?? DEFAULT_MODE
  const switched = useRef(false)

  useLayoutEffect(() => {
    const initial = document.documentElement.dataset.mode
    setModeState(isSiteMode(initial) ? initial : DEFAULT_MODE)
    function restore() {
      const query = new URLSearchParams(location.search).get("mode")
      setModeState(isSiteMode(query) ? query : DEFAULT_MODE)
    }
    window.addEventListener("popstate", restore)
    return () => window.removeEventListener("popstate", restore)
  }, [])

  useLayoutEffect(() => {
    if (!selected) return
    document.documentElement.dataset.mode = selected
    if (!switched.current) return
    switched.current = false
    const next = [...document.querySelectorAll<HTMLSelectElement>(".mode-switcher select")]
      .find(el => el.getClientRects().length)
    next?.focus({ preventScroll: true })
  }, [selected])

  const setMode = (next: SiteMode, destination?: string) => {
    if (mode === next) return
    const url = new URL(location.href)
    url.searchParams.set("mode", next)
    // A virtual Terminal folder may differ from the last document in the address bar.
    if (destination && destination !== url.pathname) {
      url.pathname = destination
      url.hash = ""
      location.assign(url)
      return
    }
    history.replaceState(null, "", url)
    switched.current = true
    setModeState(next)
  }

  return (
    <ModeContext.Provider value={{ mode, setMode }}>
      <MotionConfig reducedMotion={mode === "classic" ? "never" : "user"}>
        {children}
      </MotionConfig>
    </ModeContext.Provider>
  )
}

export function useSiteMode() {
  const value = useContext(ModeContext)
  if (!value) throw new Error("useSiteMode must be used inside ModeProvider")
  return value
}
