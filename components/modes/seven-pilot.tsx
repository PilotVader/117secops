"use client"

import { useRef, type PointerEvent } from "react"
import { motion, useMotionValue, useSpring } from "framer-motion"

type SevenPilotProps = { className?: string; label?: string }

export function SevenPilot({ className = "", label = "Seven, pilot rig" }: SevenPilotProps) {
  const frameRef = useRef<HTMLDivElement>(null)
  const x = useSpring(useMotionValue(0), { stiffness: 260, damping: 24, mass: 0.35 })
  const y = useSpring(useMotionValue(0), { stiffness: 260, damping: 24, mass: 0.35 })

  const followPointer = (event: PointerEvent<HTMLDivElement>) => {
    const frame = frameRef.current?.getBoundingClientRect()
    if (!frame) return
    const nx = (event.clientX - (frame.left + frame.width / 2)) / (frame.width / 2)
    const ny = (event.clientY - (frame.top + frame.height * 0.32)) / (frame.height * 0.32)
    const limit = 9
    x.set(Math.max(-1, Math.min(1, nx)) * limit)
    y.set(Math.max(-1, Math.min(1, ny)) * limit)
  }

  const resetEyes = () => { x.set(0); y.set(0) }

  return (
    <div ref={frameRef} className={`relative aspect-[1792/2400] w-full max-w-[180px] overflow-hidden rounded-xl ${className}`} onPointerMove={followPointer} onPointerLeave={resetEyes} role="img" aria-label={label}>
      <img src="/images/modes/seven/A01-seven-body.png" alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover" />
      <motion.span className="absolute left-[43.2%] top-[31.9%] h-[3.1%] w-[3.1%] rounded-full bg-[#0b1117] shadow-[0_0_0_2px_rgba(255,255,255,.18)]" style={{ x, y }} aria-hidden="true"><span className="absolute left-[24%] top-[16%] h-[24%] w-[24%] rounded-full bg-white/80" /></motion.span>
      <motion.span className="absolute left-[51.8%] top-[31.9%] h-[3.1%] w-[3.1%] rounded-full bg-[#0b1117] shadow-[0_0_0_2px_rgba(255,255,255,.18)]" style={{ x, y }} aria-hidden="true"><span className="absolute left-[24%] top-[16%] h-[24%] w-[24%] rounded-full bg-white/80" /></motion.span>
    </div>
  )
}

