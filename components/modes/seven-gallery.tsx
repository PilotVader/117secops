"use client"

import { Seven, SEVEN_POSES } from "./seven-rig"

// Preview-only gallery: every pose from seven-rig.json, with live eyes, blink and motion.
export function SevenGallery() {
  return (
    <section className="mx-auto max-w-6xl px-5 pb-20 pt-6">
      <h1 className="text-3xl font-bold tracking-tight md:text-5xl">Seven: pose set</h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">Move the pointer (or tap on a phone): every pose's eyes follow it. Each pose blinks; Waving waves. With reduced motion turned on, the untouched still artwork is shown instead.</p>
      <div className="mt-8 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
        {SEVEN_POSES.map((pose) => (
          <figure key={pose.id} className="flex flex-col items-center rounded-2xl border bg-card p-4">
            <div className="flex h-[300px] w-full items-end justify-center"><Seven pose={pose.id} label={`Seven, ${pose.planPose}`} height={280} mobileHeight={210} /></div>
            <figcaption className="mt-3 text-center text-sm"><span className="font-semibold">{pose.id}</span><br /><span className="text-xs text-muted-foreground">{pose.planPose}</span></figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}
