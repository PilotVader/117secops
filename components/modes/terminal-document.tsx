"use client"

import type { ReactNode } from "react"
import { BlogContentRenderer } from "@/components/blog-content-renderer"

export function Prompt({ path, command }: { path: string; command?: string }) {
  return <div className="tty-prompt">
    ┌──(<strong>samson㉿kali</strong>)-[~{path}]
    {command && <div>└─$ <span>{command}</span></div>}
  </div>
}

// Both readers use the site's renderer so embedded evidence and code stay intact.
export function TerminalDocument({ title, meta, content, image, slug, children }: {
  title: string
  meta: string[]
  content: string
  image?: string
  slug: string
  children?: ReactNode
}) {
  return <article className="shell-paper">
    <header>
      <h1>{title}</h1>
      <p>{meta.filter(Boolean).join("  ·  ")}</p>
    </header>
    {image && <img className="shell-cover" alt={title} src={image}/>}
    <BlogContentRenderer content={content} groupId={slug}/>
    {children}
    <footer>── end of file ──</footer>
  </article>
}
