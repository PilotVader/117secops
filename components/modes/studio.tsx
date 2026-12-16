"use client"

import Link from "next/link"
import { useRef, useState, type ReactNode } from "react"
import { ArrowUpRight, ArrowRight, Pause, Play } from "lucide-react"
import { motion, useReducedMotion } from "framer-motion"
import { profile, sortCertifications } from "@/lib/profile"
import type { WorkspaceItem } from "@/lib/workspace-index"
import { useWorkspace } from "./soc-shell"
import { Seven } from "./seven-rig"
import { caseDate, cleanName, team, type CasebookEntry } from "./case-utils"

export function Tags({ values }: { values: string[] }) {
  return <div className="ink-tags">{Array.from(new Set(values.filter(Boolean))).map(v=><span key={v}>{v}</span>)}</div>
}

export function StudioLink({ href, children }: { href:string; children:ReactNode }) {
  return <Link href={href} className="ink-link">{children}<ArrowUpRight size={19} aria-hidden/></Link>
}

function Rows({items}: {items:WorkspaceItem[]}) {
  return <div>{items.map(i=><Link className="ink-row" key={i.href} href={i.href}>
    <time>{caseDate(i.date)}</time><strong>{i.title}</strong>
    <span>{i.readTime ? i.readTime+" min" : i.label}<ArrowUpRight aria-hidden/></span>
  </Link>)}</div>
}

function Ribbons() {
  const [paused,setPaused] = useState(false)
  const reduced = useReducedMotion()
  return <div className="ink-ribbons" data-paused={paused || !!reduced}>
    {[profile.expertise.map(e=>e.area),["117 SecOps","Lab notes","Projects","Writeups"]].map((words,i)=>
      <div key={i} className="ink-tape" aria-hidden="true">
        {[0,1].map(n=><div key={n}>{[...words,...words].map((word,j)=><span key={j}>{word}</span>)}</div>)}
      </div>)}
    {!reduced && <button aria-label={paused?"Play ribbons":"Pause ribbons"} onClick={()=>setPaused(!paused)}>
      {paused?<Play size={16}/>:<Pause size={16}/>}</button>}
  </div>
}

export function StudioHome() {
  const {items,counts} = useWorkspace()
  const projects = items.filter(i=>i.kind==="case").slice(0,2)
  return <div className="ink">
    <section className="ink-hero">
      <div><span className="ink-label">117 SecOps / {profile.headline}</span>
        <h1>Samson<br/><em>Otori.</em></h1>
        <p>{profile.summary}</p>
        <div className="ink-actions"><StudioLink href="/projects/">Projects</StudioLink><StudioLink href="/blog/">Writeups</StudioLink></div>
      </div>
      <div className="ink-stage">
        <Seven pose="presenting" label="Seven presenting the lab notebook" height={465} mobileHeight={320} priority/>
        <img className="ink-laptop" src="/images/modes/studio/laptop.svg" alt=""/>
        <b>Detection</b><b>Cloud security</b><b>Lab notes</b>
      </div>
      <aside className="ink-index" aria-label="Studio picks">
        <span className="ink-label">From the desk</span>
        {[...projects, items.find(i=>i.kind==="intel")].map((item,index)=>item && (
          <Link key={item.href} href={item.href}>
            <small>0{index+1} / {item.kind==="intel" ? "Writeup" : "Project"} <ArrowUpRight size={16} aria-hidden="true"/></small>
            <strong>{item.title}</strong>
          </Link>
        ))}
      </aside>
    </section>
    <Ribbons/>
    <div className="ink-counts">{[[counts.cases,"Project groups"],[counts.files,"Project entries"],[counts.intel,"Writeups"],[counts.credentials,"Certificates"]].map(([n,label])=>
      <div key={label}><strong>{n}</strong>{label}</div>)}</div>
    <h2>Selected <em>projects</em></h2>
    {projects.map(i=><article key={i.href} className="ink-sheet">
      <Cover href={i.href} title={i.title} image={i.image}/>
      <div><span className="ink-label">{i.label}</span><h3>{i.title}</h3><p>{i.summary}</p><Tags values={i.chips}/>
        <StudioLink href={i.href}>Read project</StudioLink></div>
    </article>)}
    <h2>Latest <em>writeups</em></h2>
    <Rows items={items.filter(i=>i.kind==="intel").slice(0,4)}/>
    <div className="ink-actions"><StudioLink href="/blog/">All writeups</StudioLink><StudioLink href="/about/">About Samson</StudioLink></div>
  </div>
}

function Cover({href,title,image}:{href:string;title:string;image?:string}) {
  return image ? <Link className="ink-cover" href={href} aria-label={"Open "+title}><img src={image} alt="" loading="lazy"/></Link> : null
}

function Filters({labels,active,choose}:{labels:string[];active:string;choose:(s:string)=>void}) {
  return <div className="ink-actions" role="group" aria-label="Filter by topic">
    {labels.map(s=><button key={s} aria-pressed={active===s} onClick={()=>choose(s)}>{s}</button>)}
  </div>
}

export function StudioWriteups() {
  const {items} = useWorkspace()
  const posts = items.filter(i=>i.kind==="intel")
  const groups = Array.from(new Set(posts.map(p=>p.label)))
  const [filter,setFilter] = useState("All")
  return <div className="ink"><span className="ink-label">{posts.length} writeups</span>
    <h1>Field <em>notes.</em></h1>
    <Filters labels={["All",...groups]} active={filter} choose={setFilter}/>
    {groups.filter(g=>filter==="All" || g===filter).map(g=><section key={g}>
      <h2>{g}</h2><Rows items={posts.filter(i=>i.label===g)}/>
    </section>)}
  </div>
}

// Older entries store methods and conclusions in the writeup rather than front matter.
// Use only published headings and plain paragraphs. Never infer an outcome from a title.
function SheetNotes({project}: {project:CasebookEntry["projects"][number]}) {
  const sections = (project.content || "").split(/^##\s+/m).slice(1).map(section => {
    const [title,...lines] = section.split("\n")
    return {title:title.replace(/^\d+\.\s*/, "").trim(), body:lines.join("\n").trim()}
  })
  const method = sections.filter(s => !/^(the mission|introduction|overview|conclusion|references|important link|summary)/i.test(s.title))
    .map(s=>s.title).filter(t=>t && !/[<>\[\]*]/.test(t)).slice(0,3)
  const conclusion = sections.find(s=>/^(conclusion|results|outcomes|findings)\b/i.test(s.title))?.body.split(/\n\s*\n/)[0]
  const outcomes = project.results?.length ? project.results :
    conclusion && /^[A-Z]/.test(conclusion) && !/[<>\[\]*]/.test(conclusion) ? [conclusion] : []
  return <>
    {(project.solution || method.length>0) && <details><summary>Method</summary>
      {project.solution ? <p>{project.solution}</p> : <ol>{method.map((m,i)=><li key={i}>{m}</li>)}</ol>}
    </details>}
    {outcomes.length>0 && <details><summary>Outcomes</summary>{outcomes.map((r,n)=><p key={n}>{r}</p>)}</details>}
  </>
}

export function StudioProjects({filterProjects,filters}:{
  filterProjects:(s:string)=>CasebookEntry[]; filters:{value:string;label:string}[]
}) {
  const [filter,setFilter] = useState("All")
  const [limit,setLimit] = useState(6)
  const reduced = useReducedMotion()
  const entries = filterProjects(filters.find(i=>i.label===filter)?.value ?? "all")
  return <div className="ink"><span className="ink-label">From the lab</span><h1>Project <em>sheets.</em></h1>
    <Filters labels={filters.map(f=>f.label)} active={filter} choose={s=>{setFilter(s);setLimit(6)}}/>
    <p role="status">{entries.length} project groups</p>
    {!entries.length && <button className="ink-link" onClick={()=>setFilter("All")}>Clear filters</button>}
    {entries.slice(0,limit).map(({name,projects,latestDate},i)=>{
      const first = projects[0]
      const href = "/projects/"+first.slug+"/"
      return <motion.article key={name} className="ink-sheet" initial={reduced?false:{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{duration:reduced?0:.22}}>
        <div><Cover href={href} title={name} image={first.image}/>
          <Tags values={Array.from(new Set(projects.flatMap(p=>p.technologies ?? []))).slice(0,6)}/></div>
        <div><span className="ink-label">{String(i+1).padStart(2,"0")} / {team(first).label} / {caseDate(latestDate)}</span>
          <h2>{cleanName(name)}</h2><p>{first.description}</p>
          <SheetNotes project={first}/>
          {projects.length>1 && <details><summary>All {projects.length} parts</summary>
            {projects.map(p=><Link className="ink-part" key={p.slug} href={"/projects/"+p.slug+"/"}>{cleanName(p.title)}</Link>)}</details>}
          <StudioLink href={href}>{projects.length>1?"Start series":"Read project"}</StudioLink>
        </div>
      </motion.article>
    })}
    {entries.length>limit && <button className="ink-link" onClick={()=>setLimit(limit+6)}>More projects <ArrowRight aria-hidden/></button>}
  </div>
}

function Certificates() {
  const certs = sortCertifications(profile.certifications)
  const [index,setIndex] = useState(0)
  const dialog = useRef<HTMLDialogElement>(null)
  const active = certs[index]
  if (!active) return null
  return <div className="ink-certs">
    {certs.map((c,i)=><article key={c.name}>
      <button aria-label={"Enlarge "+c.name} onClick={()=>{setIndex(i);dialog.current?.showModal()}}>
        <img src={c.image} alt={c.name} loading="lazy"/></button>
      <span className="ink-label">{c.year} / {c.organization}</span><h3>{c.name}</h3>
      <p>{c.description}</p>{c.certificateUrl && <a className="ink-part" href={c.certificateUrl}>View credential ↗</a>}
    </article>)}
    <dialog ref={dialog} aria-label={active.name}><button className="ink-link" onClick={()=>dialog.current?.close()}>Close certificate</button>
      <img src={active.image} alt={active.name}/></dialog>
  </div>
}

export function StudioCredentials() {
  return <div className="ink"><span className="ink-label">Learning record</span><h1>Certifi<em>cates.</em></h1><Certificates/>
    <details><summary>Achievements and awards</summary>No entries published yet.</details></div>
}

export function StudioProfile() {
  const {items} = useWorkspace()
  return <div className="ink">
    <section className="ink-sheet ink-profile">
      <img src="/samson.PNG" alt="Portrait of Samson Otori"/>
      <div><span className="ink-label">{profile.headline}</span><h1>{profile.name}</h1>
        <p>{profile.summary}</p>{profile.story.map(s=><p key={s}>{s}</p>)}</div>
    </section>
    <h2>Recent <em>activity</em></h2><Rows items={items.slice(0,4)}/>
    <h2>Focus &amp; <em>tools</em></h2>
    {profile.expertise.map(e=><details key={e.area}><summary>{e.area}</summary><p>{e.description}</p><Tags values={e.skills}/></details>)}
    <h2>Practical skills</h2>
    {profile.skills.map(s=><details key={s.name}><summary>{s.name}</summary><p>{s.description}</p></details>)}
    <h2>Experience</h2>
    {profile.experience.map(j=><details key={j.company+j.period}><summary>{j.title} / {j.company}</summary>
      <b>{j.period}</b><p>{j.description}</p><ul>{j.achievements.map(a=><li key={a}>{a}</li>)}</ul></details>)}
    <h2>Education</h2>
    {profile.education.map(e=><article key={e.degree}><h3>{e.degree}</h3><p>{[e.institution,e.period,e.note,e.focus].filter(Boolean).join(" · ")}</p></article>)}
    <h2>Certificates</h2><Certificates/>
    <StudioLink href="/certifications/">Learning record</StudioLink>
  </div>
}

export function StudioNotice({title,children}:{title:string;children:ReactNode}) {
  return <div className="ink"><h1>{title}</h1>{children}<div className="ink-actions"><StudioLink href="/">Studio home</StudioLink>
    <StudioLink href="/projects/">Projects</StudioLink></div></div>
}
