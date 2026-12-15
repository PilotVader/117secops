"use client"

import { MotionConfig } from "framer-motion"
import { createContext, useContext, useEffect, useState } from "react"

export const MODES = ["soc-console", "studio", "terminal", "reader", "classic"] as const
export type SiteMode = (typeof MODES)[number]

const DEFAULT_MODE: SiteMode = "soc-console"

function isSiteMode(value: string | null): value is SiteMode {
  return !!value && (MODES as readonly string[]).includes(value)
}

type ModeContextValue = {
  mode: SiteMode
  setMode: (mode: SiteMode) => void
}

const ModeContext = createContext<ModeContextValue | null>(null)

export function ModeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<SiteMode>(DEFAULT_MODE)

  useEffect(() => {
    const queryMode = new URLSearchParams(window.location.search).get("mode")
    const savedMode = window.localStorage.getItem("117secops-mode")
    const nextMode = isSiteMode(queryMode) ? queryMode : isSiteMode(savedMode) ? savedMode : DEFAULT_MODE
    setModeState(nextMode)
    document.documentElement.dataset.mode = nextMode
  }, [])

  const setMode = (nextMode: SiteMode) => {
    setModeState(nextMode)
    window.localStorage.setItem("117secops-mode", nextMode)
    document.documentElement.dataset.mode = nextMode
    const url = new URL(window.location.href)
    url.searchParams.set("mode", nextMode)
    window.history.replaceState({}, "", url)
  }

  return (
    <ModeContext.Provider value={{ mode, setMode }}>
      <MotionConfig reducedMotion={mode === "terminal" ? "user" : "never"}>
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

