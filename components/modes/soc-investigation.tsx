"use client"

import Link from "next/link"
import { useRef, useState, type ReactNode } from "react"
import { useWorkspace } from "./soc-shell"
import type { WorkspaceItem } from "@/lib/workspace-index"
import { profile, sortCertifications } from "@/lib/profile"
import { Seven } from "./seven-rig"

// Ratings are quotations of the site's published assessments, never live signals.
// Keep the source slug with each rating so a new article cannot inherit it.
const ratings: Record<string, string> = {
  "cve-2026-105519-iis-configuration-risk": "Critical · Microsoft rating in report",
  "cve-2025-9074-docker-desktop-vulnerability": "9.3/10 · severity in report",
}
export function rating(item: WorkspaceItem) {
  return item.kind === "intel" ? ratings[item.href.split("/")[2]] : undefined
}

export function Signals({ item }: { item: WorkspaceItem }) {
  return <span className="x-signals">
    {rating(item) && <strong>{rating(item)}</strong>}
    <span>{item.kind === "case" ? "Documented" : "Published"}</span>
  </span>
}

export function Evidence({ slug, selected }: { slug?: string; selected?: WorkspaceItem }) {
  const { items, slugIds } = useWorkspace()
  const item = selected ?? items.find(i => i.id === slugIds[slug ?? ""])
  if (!item) return null
  const tokens = new Set(item.chips.map(t => t.toLowerCase()))
  const related = items.filter(i => i.id !== item.id).map(i => ({
    record: i, matches: i.chips.filter(t => tokens.has(t.toLowerCase()))
  })).filter(r => r.matches.length).sort((a,b) => b.matches.length - a.matches.length).slice(0,4)
  const timeline = item.parts?.map(p => ({date:p.date, title:p.title, href:"/projects/"+p.slug+"/"}))
    ?? [{date:item.date, title:item.title, href:item.href}]
  return <section className="x-evidence" aria-label="Investigation context">
    <div className="x-line"><b>{item.id}</b><Signals item={item}/></div>
    {rating(item) && <p>Published assessment only. Check the report for scope and exposure.</p>}
    <details key={item.id} open={timeline.length <= 3}>
      <summary>Publication timeline ({timeline.length})</summary>
      <ol>{[...timeline].sort((a,b)=>a.date.localeCompare(b.date)).map(t =>
        <li key={t.href}><time>{t.date || "Undated"}</time>
          {t.href.split("/")[2] === slug ? <span>{t.title}</span> : <Link href={t.href}>{t.title}</Link>}
        </li>)}</ol>
    </details>
    {related.length > 0 && <details open><summary>Shared tools and tags</summary>
      {related.map(({record,matches}) => <Link className="x-reference" key={record.id} href={record.href}>
        <small>{record.id} / {matches.join(" · ")}</small>{record.title}</Link>)}
    </details>}
  </section>
}

export function RecordSearch({ value, change, count }: {value:string; change:(s:string)=>void; count:number}) {
  return <div className="x-line x-search">
    <input type="search" value={value} onChange={e=>change(e.target.value)} aria-label="Filter by title or ID" placeholder="Filter by title or ID"/>
    <span role="status">{count} matches</span>
    <button onClick={()=>change("")}>Reset search</button>
  </div>
}

export function Desk({title,children}:{title:string;children:ReactNode}) {
  return <section className="x-desk"><span className="soc-eyebrow">117 SecOps / Analyst workspace</span>
    <h1>{title}</h1>{children}
    <Link className="soc-btn" href="/">Return to investigation queue</Link></section>
}

export function Credentials() {
  const certs = sortCertifications(profile.certifications)
  const [year,setYear] = useState("")
  const [index,setIndex] = useState(0)
  const dialog = useRef<HTMLDialogElement>(null)
  const visible = certs.filter(c=>!year || c.year === year)
  const cert = visible[index]
  return <Desk title="Credential register">
    <div className="x-line"><label>Issue year <select value={year} onChange={e=>{setYear(e.target.value);setIndex(0)}}>
      <option value="">All years</option>{Array.from(new Set(certs.map(c=>c.year))).map(y=><option key={y}>{y}</option>)}</select></label>
      <span>{visible.length} credentials</span>
      <button onClick={()=>{setYear("");setIndex(0)}}>Clear filters</button></div>
    <div className="x-register">
      <div>{visible.map((c,i)=><button className="x-reference" key={c.name} aria-pressed={i===index} onClick={()=>setIndex(i)}>
        <small>{c.year} / {c.organization}</small>{c.name}</button>)}</div>
      {cert && <article className="soc-panel" aria-live="polite">
        <span className="soc-eyebrow">Credential evidence / {cert.year}</span>
        <h2>{cert.name}</h2><p>{cert.organization}</p><p>{cert.description}</p>
        <button onClick={()=>dialog.current?.showModal()}><img src={cert.image} alt={cert.name}/>Enlarge certificate</button>
        {cert.certificateUrl && <a className="x-reference" href={cert.certificateUrl}>View credential source ↗</a>}
        <dialog ref={dialog} aria-label={cert.name}><button onClick={()=>dialog.current?.close()}>Close certificate</button>
          <img src={cert.image} alt={cert.name}/></dialog>
      </article>}
    </div>
    <details><summary>Achievements and awards</summary>No entries published yet.</details>
  </Desk>
}

export function ArchivedContact() {
  return <Desk title="Contact directory"><p>The previous contact form is archived. Reach {profile.name} through a published channel.</p>
    {profile.contact.map(c=><a key={c.label} href={c.url} className="x-reference">{c.label} ↗<small>{c.description}</small></a>)}
  </Desk>
}

export function MissingRoute() {
  return <Desk title="404 / Record not found"><Seven pose="pointing" label="Seven pointing to recovery options" height={165}/>
    <p>Check the address or use Quick jump to find a case or report.</p>
    <div className="x-line"><Link href="/projects/">Browse Casebook</Link><Link href="/blog/">Browse intel feed</Link></div>
  </Desk>
}
