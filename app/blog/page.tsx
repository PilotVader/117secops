"use client"

import { SocConsoleStrip } from "@/components/modes/soc-console-strip"

import { BlogHomePage } from "@/components/blog/BlogHomePage"
import PageTransition from "@/components/page-transition"

export default function BlogPage() {
  return (
    <PageTransition>
      <SocConsoleStrip queue="intel feed" title="Blog / field notes" status="live" className="pt-8" />
      <BlogHomePage />
    </PageTransition>
  )
}
