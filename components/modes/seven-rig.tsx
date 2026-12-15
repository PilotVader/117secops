"use client"

/**
 * Seven, data-driven layered rig (Phase 3).
 *
 * Every pose in seven-rig.json has:
 *  - a body image with the irises painted out ("empty eyes"),
 *  - per-eye geometry (eye-white ellipse, iris rest point and radius, colours),
 *  - optional extra layers with a pivot (e.g. the waving hand),
 *  - an untouched still image, used for reduced motion.
 * The component draws the iris, pupil and eyelid as separate layers, so the eyes
 * can follow the pointer and blink without any change to the artwork itself.
 */

import { useEffect, useRef, useState, type CSSProperties } from "react"
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from "framer-motion"
import rig from "./seven-rig.json"

export type SevenPoseId = "waving" | "idle" | "presenting" | "pointing" | "thinking" | "alert" | "on-guard" | "phone"

type Eye = (typeof rig.poses)[number]["eyes"][number]
type Pose = (typeof rig.poses)[number]

const ASSET_BASE = "/images/modes/seven/"
const POSES = rig.poses as Pose[]

export const SEVEN_POSES: { id: SevenPoseId; label: string; planPose: string }[] = POSES.map((pose) => ({
  id: pose.id as SevenPoseId,
  label: pose.id,
  planPose: pose.plan_pose,
}))

const pct = (value: number, total: number) => `${(value / total) * 100}%`

// A dark ring at the edge of the eye ellipse, faded out below the middle: reads as the upper lid and scales with the figure.
const LID_LINE: CSSProperties = {
  background: "radial-gradient(ellipse 50% 50% at 50% 50%, transparent 80%, rgba(20,14,12,.9) 92%)",
  WebkitMaskImage: "linear-gradient(to bottom, #000 35%, transparent 60%)",
  maskImage: "linear-gradient(to bottom, #000 35%, transparent 60%)",
}

type SevenProps = {
  pose: SevenPoseId
  label: string
  className?: string
  /** Figure height in CSS pixels; width follows the pose's aspect ratio, so every pose shows Seven at the same scale. */
  height?: number
  /** Optional smaller height below 768 px wide (phones). */
  mobileHeight?: number
  /** Load eagerly when the figure is above the fold. */
  priority?: boolean
}

export function Seven({ pose: poseId, label, className = "", height = 300, mobileHeight, priority = false }: SevenProps) {
  const pose = POSES.find((item) => item.id === poseId) ?? POSES[0]
  const [W, H] = pose.canvas
  const frameRef = useRef<HTMLDivElement>(null)
  // Wait until mounted before using the reduced-motion setting: the static HTML is
  // always the animated rig, so the first browser render must match it (no #418).
  const prefersReducedMotion = useReducedMotion()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  const reduceMotion = mounted && prefersReducedMotion

  // Normalised look direction (-1..1). Springs smooth the movement.
  const spring = { stiffness: 220, damping: 22, mass: 0.4 }
  const lookX = useSpring(useMotionValue(0), spring)
  const lookY = useSpring(useMotionValue(0), spring)
  // 0 = eyes rest where the artist drew them, 1 = eyes follow the pointer. Sprung, so the switch is smooth.
  const engaged = useSpring(useMotionValue(0), { stiffness: 120, damping: 20 })
  const [blink, setBlink] = useState(false)

  // Follow the pointer anywhere on the page; on phones a tap counts as a pointer event.
  useEffect(() => {
    if (reduceMotion) return
    let idleTimer: number | undefined
    const update = (clientX: number, clientY: number) => {
      if (document.hidden) return
      const frame = frameRef.current?.getBoundingClientRect()
      if (!frame) return
      const eye = pose.eyes[0]
      const eyeX = frame.left + ((pose.eyes[0].cx + pose.eyes[1].cx) / 2 / W) * frame.width
      const eyeY = frame.top + (eye.cy / H) * frame.height
      const dx = clientX - eyeX
      const dy = clientY - eyeY
      const angle = Math.atan2(dy, dx)
      const reach = Math.min(1, Math.hypot(dx, dy) / 260)
      lookX.set(Math.cos(angle) * reach)
      lookY.set(Math.sin(angle) * reach)
      engaged.set(1)
      window.clearTimeout(idleTimer)
      idleTimer = window.setTimeout(() => engaged.set(0), 4000)
    }
    const onPointer = (event: PointerEvent) => update(event.clientX, event.clientY)
    window.addEventListener("pointermove", onPointer, { passive: true })
    window.addEventListener("pointerdown", onPointer, { passive: true })
    return () => {
      window.removeEventListener("pointermove", onPointer)
      window.removeEventListener("pointerdown", onPointer)
      window.clearTimeout(idleTimer)
    }
  }, [reduceMotion, pose, W, H, lookX, lookY, engaged])

  // Blink every 3 to 6 seconds; paused while the tab is hidden.
  useEffect(() => {
    if (reduceMotion) return
    let timer: number
    const schedule = () => {
      timer = window.setTimeout(() => {
        if (!document.hidden) {
          setBlink(true)
          window.setTimeout(() => setBlink(false), 150)
        }
        schedule()
      }, 3000 + Math.random() * 3000)
    }
    schedule()
    return () => window.clearTimeout(timer)
  }, [reduceMotion])

  const frameStyle = { aspectRatio: `${W} / ${H}`, "--seven-h": `${height}px`, "--seven-h-mobile": `${mobileHeight ?? height}px` } as CSSProperties

  if (reduceMotion) {
    return (
      <div className={`seven-rig relative ${className}`} style={frameStyle} role="img" aria-label={label}>
        <img src={ASSET_BASE + pose.still} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full" loading={priority ? "eager" : "lazy"} decoding="async" />
      </div>
    )
  }

  return (
    <div ref={frameRef} className={`seven-rig relative ${className}`} style={frameStyle} role="img" aria-label={label} data-pose={pose.id}>
      <div className={`absolute inset-0 ${pose.motion === "breathe" || pose.motion === "wave" ? "seven-breathe" : ""}`}>
        <img src={ASSET_BASE + pose.body} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full" loading={priority ? "eager" : "lazy"} decoding="async" draggable={false} />
        {pose.eyes.map((eye, index) => (
          <SevenEye key={index} eye={eye} W={W} H={H} lookX={lookX} lookY={lookY} engaged={engaged} blink={blink} />
        ))}
        {pose.layers.map((layer) => (
          <img
            key={layer.id}
            src={ASSET_BASE + layer.asset}
            alt=""
            aria-hidden="true"
            draggable={false}
            loading={priority ? "eager" : "lazy"}
            decoding="async"
            className={`absolute inset-0 h-full w-full ${layer.motion === "wave" ? "seven-wave" : ""}`}
            style={{ transformOrigin: `${pct(layer.pivot[0], W)} ${pct(layer.pivot[1], H)}` }}
          />
        ))}
      </div>
    </div>
  )
}

function SevenEye({ eye, W, H, lookX, lookY, engaged, blink }: {
  eye: Eye; W: number; H: number; lookX: MotionValue<number>; lookY: MotionValue<number>; engaged: MotionValue<number>; blink: boolean
}) {
  // The build step paints the eye white over an ellipse 2 px inside (rx, ry); draw exactly that ellipse.
  const rx = eye.rx - 2
  const ry = eye.ry - 2
  const left = eye.cx - rx
  const top = eye.cy - ry
  const width = rx * 2
  const height = ry * 2
  const irisSize = eye.irisR * 2
  // How far the iris may travel from the eye centre, in canvas px, while staying mostly inside the eye.
  const maxX = Math.max(2, rx - eye.irisR * 0.6)
  const maxY = Math.max(1, ry * 0.3)
  // Offsets are expressed as a % of the iris's own size, so they scale with the figure.
  const restX = ((eye.irisX - eye.cx) / irisSize) * 100
  const restY = ((eye.irisY - eye.cy) / irisSize) * 100
  const x = useTransform([lookX, engaged], ([v, e]: number[]) => `${e * ((v * maxX * 100) / irisSize) + (1 - e) * restX}%`)
  const y = useTransform([lookY, engaged], ([v, e]: number[]) => `${e * ((v * maxY * 100) / irisSize) + (1 - e) * restY}%`)

  return (
    <span
      aria-hidden="true"
      className="absolute overflow-hidden rounded-[50%]"
      style={{ left: pct(left, W), top: pct(top, H), width: pct(width, W), height: pct(height, H), background: eye.sclera }}
    >
      <motion.span
        className="absolute rounded-full"
        style={{
          left: pct(rx - eye.irisR, width),
          top: pct(ry - eye.irisR, height),
          width: pct(irisSize, width),
          height: pct(irisSize, height),
          x,
          y,
          background: `radial-gradient(circle at 50% 50%, #0b1210 0 30%, ${eye.iris} 34% 78%, #10241c 82% 100%)`,
        }}
      >
        <span className="absolute left-[22%] top-[16%] h-[26%] w-[26%] rounded-full bg-white/85" />
      </motion.span>
      {/* Upper lid line, following the curve of the eye */}
      <span className="pointer-events-none absolute inset-0 rounded-[50%]" style={LID_LINE} />
      {/* Eyelid: drops from the top for a blink */}
      <span
        className="absolute inset-0 origin-top transition-transform duration-75 ease-out"
        style={{ background: eye.lid, borderBottom: "2px solid #120c0a", transform: `scaleY(${blink ? 1 : 0})` }}
      />
    </span>
  )
}
