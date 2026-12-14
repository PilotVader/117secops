"use client"

// Phase 2 pilot entry point, kept for compatibility. Phase 3 replaced the pilot rig with the
// data-driven layered rig in seven-rig.tsx (the pilot's pupils sat below the real eyes).
import { Seven, type SevenPoseId } from "./seven-rig"

type SevenPilotProps = { className?: string; label?: string; pose?: SevenPoseId }

export function SevenPilot({ className = "", label = "Seven, waving", pose = "waving" }: SevenPilotProps) {
  return <Seven pose={pose} label={label} className={className} height={240} />
}
