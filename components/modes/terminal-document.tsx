"use client"

import { profile, educationLine, sortCertifications } from "@/lib/profile"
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

// Render the same public records without mounting the portfolio's animated canvas.
export function TerminalProfile({certificates,launch}:{
  certificates:boolean
  launch:(id:string)=>void
}) {
  if(certificates) return <article className="kprofile shell-paper">
    <h1>Certifications</h1>
    {sortCertifications(profile.certifications).map(cert=><section key={cert.name}>
      <h2>{cert.name}</h2>
      <p>{cert.organization} · {cert.year}</p>
      <p>{cert.description}</p>
      <details>
        <summary>View certificate</summary>
        <img src={cert.image} alt={cert.name}/>
      </details>
      {cert.certificateUrl && <a href={cert.certificateUrl} target="_blank" rel="noopener noreferrer">Verify credential ↗</a>}
    </section>)}
  </article>
  return <article className="kprofile shell-paper">
    <h1>{profile.name} · {profile.headline}</h1>
    <p>{profile.summary}</p>
    {profile.story.map(line=><p key={line}>{line}</p>)}
    <h2>Experience</h2>
    {profile.experience.map(job=><details key={job.company+job.period}>
      <summary>{job.period} · {job.title} / {job.company}</summary>
      <p>{job.description}</p>
      <ul>{job.achievements.map(item=><li key={item}>{item}</li>)}</ul>
    </details>)}
    <h2>Education</h2>
    {profile.education.map(item=><details key={item.degree}>
      <summary>{item.degree} · {educationLine(item)}</summary><p>{item.focus}</p>
    </details>)}
    <h2>Areas of work</h2>
    {profile.expertise.map(item=><details key={item.area}>
      <summary>{item.area}</summary><p>{item.description}</p><p>{item.skills.join(" · ")}</p>
    </details>)}
    <div className="kpaths">
      <button onClick={()=>launch("skills")}>skills.md</button>
      <button onClick={()=>launch("/certifications/")}>certificates/</button>
      <button onClick={()=>launch("socials")}>socials.md</button>
    </div>
  </article>
}
