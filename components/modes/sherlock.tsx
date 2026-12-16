"use client"

import Link from "next/link"
import { useRef, useState, type ReactNode } from "react"
import { motion, useReducedMotion } from "framer-motion"
import { Search } from "lucide-react"
import { profile, sortCertifications, educationLine } from "@/lib/profile"
import type { WorkspaceItem } from "@/lib/workspace-index"
import { caseDate, cleanName, team, type CasebookEntry } from "./case-utils"
import { useWorkspace } from "./soc-shell"
import { Seven } from "./seven-rig"

export function Desk({children}:{children:ReactNode}) {
  const still=useReducedMotion()
  return <motion.div className="sh-desk" initial={still?false:{opacity:.75,y:7}}
    animate={{opacity:1,y:0}} transition={{duration:still?0:.18}}>{children}</motion.div>
}

function Note({children}:{children:ReactNode}) {
  const [pinned,setPinned]=useState(false)
  const [preview,setPreview]=useState(false)
  const still=useReducedMotion()
  return <div className="sh-note"
    onPointerEnter={e=>{if(e.pointerType==="mouse")setPreview(true)}}
    onPointerLeave={()=>setPreview(false)}>
    {!still && <button aria-pressed={pinned} onFocus={e=>{if(e.target.matches(":focus-visible"))setPreview(true)}}
      onBlur={()=>setPreview(false)} onClick={()=>{setPreview(false);setPinned(!pinned)}}>
      <Search aria-hidden size={16}/> {pinned?"Fold note":"Inspect note"}
    </button>}
    <p data-visible={still || pinned || preview}>{children}</p>
  </div>
}

function Board({series}:{series:WorkspaceItem}) {
  const parts=series.parts || []
  const [order,setOrder]=useState(()=>parts.slice(0,3))
  const [selected,select]=useState(order[0])
  const viewer=useRef<HTMLDialogElement>(null)
  function move(index:number,delta:number){
    const next=order.slice()
    next.splice(index+delta,0,...next.splice(index,1))
    setOrder(next)
  }
  if(!selected)return null
  return <section className="sh-board">
    <div className="sh-line"><div><small>Linked exhibits / {series.id}</small>
      <h2>{series.title}</h2></div>
      <button onClick={()=>setOrder(parts.slice(0,3))}>Reset layout</button></div>
    <ol className="sh-thread">{order.map((part,i)=><li key={part.slug} className="sh-paper">
      <button className="sh-pin" onClick={()=>{select(part);viewer.current?.showModal()}}>
        <small>Part {part.part} / {caseDate(part.date)}</small>
        <strong>{cleanName(part.title)}</strong><span>Inspect exhibit ↗</span>
      </button>
      <div className="sh-actions">
        <button disabled={!i} aria-label={"Move part "+part.part+" earlier"} onClick={()=>move(i,-1)}>← Earlier</button>
        <button disabled={i===order.length-1} aria-label={"Move part "+part.part+" later"} onClick={()=>move(i,1)}>Later →</button>
      </div>
    </li>)}</ol>
    <dialog ref={viewer} className="sh-view" aria-label="Linked exhibit">
      <button onClick={()=>viewer.current?.close()}>Close exhibit</button>
      <h2>{selected.title}</h2><p>{caseDate(selected.date)} · Part {selected.part} of {parts.length}</p>
      <Link href={"/projects/"+selected.slug+"/"}>Read case file →</Link>
    </dialog>
  </section>
}

function Toolkit(){
  return <section className="sh-paper"><small>Reference / Skills</small><h2>Toolkit</h2>
    {profile.skills.map(s=><details key={s.name}><summary>{s.name}</summary><p>{s.description}</p></details>)}
  </section>
}

function Log({items}:{items:WorkspaceItem[]}){
  return <div>{items.map(item=><Link key={item.href} className="sh-row" href={item.href}>
    <small>{caseDate(item.date)}</small><strong>{item.title}</strong><span>{item.readTime} min ↗</span>
  </Link>)}</div>
}

export function SherlockHome(){
  const {items,counts}=useWorkspace()
  const series=items.find(i=>i.kind==="case" && (i.parts?.length || 0)>=3)
  return <Desk>
    <section className="sh-cover sh-paper">
      <div><small>117 SecOps / Subject dossier</small><h1>{profile.name}</h1>
        <b className="sh-role">{profile.headline}</b><p>{profile.summary}</p>
        <div className="sh-actions"><Link href="/projects/">Browse {counts.cases} cases →</Link>
          <Link href="/blog/">{counts.intel} reports</Link><Link href="/about/">Profile</Link></div>
        <Note>{counts.files} individual project files, including the parts of each series. The thread connects entries from the same series.</Note>
      </div>
      <figure className="sh-photo">
        <Seven pose="presenting" label="Seven presenting the archive" height={295} mobileHeight={176} priority/>
        <figcaption>Seven / Archive guide</figcaption>
      </figure>
    </section>
    {series && <Board series={series}/>}
    <div className="sh-grid"><section className="sh-paper"><small>Recent reports</small><h2>Logbook</h2>
      <Log items={items.filter(i=>i.kind==="intel").slice(0,4)}/><Link href="/blog/">Full logbook →</Link>
    </section><Toolkit/></div>
  </Desk>
}

function Filters({labels,active,change}:{labels:string[];active:string;change:(label:string)=>void}){
  return <div className="sh-actions" role="group" aria-label="Filter files">{labels.map(l=>
    <button key={l} aria-pressed={active===l} onClick={()=>change(l)}>{l}</button>)}</div>
}

export function SherlockProjects({filterProjects,filters}:{
  filterProjects:(s:string)=>CasebookEntry[]; filters:{value:string;label:string}[]
}){
  const [filter,setFilter]=useState("All")
  const {slugIds}=useWorkspace()
  const cases=filterProjects(filters.find(f=>f.label===filter)?.value || "all")
  return <Desk><header className="sh-paper"><small>117 SecOps / Evidence index</small>
    <h1>Case files</h1><Filters labels={filters.map(f=>f.label)} active={filter} change={setFilter}/>
    <p role="status">{cases.length} project groups</p></header>
    <div className="sh-grid">{cases.map(({projects,name,latestDate})=>{
      const first=projects[0]
      return <article className="sh-paper" key={first.slug}>
        <small>{slugIds[first.slug]} / {team(first).label} / {caseDate(latestDate)}</small>
        <h2><Link href={"/projects/"+first.slug+"/"}>{cleanName(name)} ↗</Link></h2>
        {first.image && <img className="sh-cover-img" loading="lazy" src={first.image} alt=""/>}
        <p>{first.description}</p>
        {!!first.technologies?.length && <Note>{first.technologies.join(" · ")}</Note>}
        {projects.length>1 && <details><summary>{projects.length} linked files</summary>
          {projects.map(p=><Link className="sh-row" key={p.slug} href={"/projects/"+p.slug+"/"}>{cleanName(p.title)}</Link>)}</details>}
      </article>
    })}</div>
  </Desk>
}

export function SherlockWriteups(){
  const {items}=useWorkspace()
  const posts=items.filter(i=>i.kind==="intel")
  const labels=Array.from(new Set(posts.map(i=>i.label)))
  const [active,setActive]=useState("All")
  return <Desk><section className="sh-paper"><small>Report register / {posts.length} entries</small>
    <h1>Logbook</h1><Filters labels={["All",...labels]} active={active} change={setActive}/>
    {labels.filter(l=>active==="All" || active===l).map(label=><section key={label}>
      <h2>{label}</h2><Log items={posts.filter(i=>i.label===label)}/></section>)}
  </section></Desk>
}

export function SherlockProfile(){
  return <Desk>
    <section className="sh-cover sh-paper">
      <div><small>Subject profile / {profile.headline}</small><h1>{profile.name}</h1><p>{profile.summary}</p></div>
      <figure className="sh-photo"><img src="/samson.PNG" alt={profile.name}/><figcaption>Subject photograph</figcaption></figure>
    </section>
    <div className="sh-grid"><section className="sh-paper"><h2>Background</h2>
      {profile.story.map(t=><p key={t}>{t}</p>)}
      <h2>Employment</h2>{profile.experience.map(j=><details key={j.company+j.period}>
        <summary>{j.title} / {j.company}</summary><p>{j.period} · {j.description}</p>
        <ul>{j.achievements.map(a=><li key={a}>{a}</li>)}</ul></details>)}
      <h2>Education</h2>{profile.education.map(e=><details key={e.degree}>
        <summary>{e.degree}</summary><p>{educationLine(e)}</p><p>{e.focus}</p></details>)}
      <Link href="/certifications/">Credential register →</Link>
    </section><div><Toolkit/><section className="sh-paper"><h2>Areas of work</h2>
      {profile.expertise.map(e=><details key={e.area}><summary>{e.area}</summary><p>{e.description}</p><p>{e.skills.join(" · ")}</p></details>)}
    </section></div></div>
  </Desk>
}

export function SherlockCredentials(){
  const [index,setIndex]=useState(0)
  const ref=useRef<HTMLDialogElement>(null)
  const certificates=sortCertifications(profile.certifications)
  return <Desk><header className="sh-paper"><small>Document register</small><h1>Credentials</h1></header>
    <div className="sh-grid">{certificates.map((c,i)=><article className="sh-paper" key={c.name}>
      <span className="sh-stamp">{c.year}</span><small>{c.organization}</small><h2>{c.name}</h2>
      <button className="sh-scan" onClick={()=>{setIndex(i);ref.current?.showModal()}}>
        <img src={c.image} alt={"Enlarge "+c.name}/></button><p>{c.description}</p>
      {c.certificateUrl && <a href={c.certificateUrl}>View credential ↗</a>}
    </article>)}</div>
    <dialog className="sh-view" ref={ref} aria-label="Certificate viewer">
      <button onClick={()=>ref.current?.close()}>Close certificate</button>
      <img src={certificates[index]?.image} alt={certificates[index]?.name}/>
    </dialog>
  </Desk>
}

export function SherlockNotice({title,children}:{title:string;children:ReactNode}){
  return <Desk><section className="sh-paper"><small>File index</small><h1>{title}</h1>{children}<Link href="/">Return to desk →</Link></section></Desk>
}
