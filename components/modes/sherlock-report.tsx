"use client"

import Link from "next/link"
import { useRef, useState } from "react"
import type { Project, ProjectNavigationItem } from "@/lib/project"
import type { BlogPost } from "@/components/blog/BlogCard"
import { BlogContentRenderer } from "@/components/blog-content-renderer"
import { TableOfContents } from "@/components/table-of-contents"
import { AuthorBio } from "@/components/author-bio"
import { caseDate, type CaseFileInfo } from "./case-utils"
import { Desk } from "./sherlock"

function Evidence({images}:{images:NonNullable<Project["images"]>}){
  const [index,setIndex]=useState(0)
  const dialog=useRef<HTMLDialogElement>(null)
  const caption=(n:number)=>"Exhibit "+(n+1)+" / "+(images[n].alt || images[n].src.split("/").pop())
  return <details id="case-evidence"><summary>Evidence register ({images.length})</summary>
    <ol>{images.map((img,i)=><li key={i}>
      <button onClick={()=>{setIndex(i);dialog.current?.showModal()}}>{caption(i)}</button>
    </li>)}</ol>
    <dialog className="sh-view" ref={dialog} aria-label="Evidence viewer">
      <div className="sh-actions"><button onClick={()=>dialog.current?.close()}>Return to register</button>
        <button disabled={!index} onClick={()=>setIndex(index-1)}>Previous</button>
        <button disabled={index===images.length-1} onClick={()=>setIndex(index+1)}>Next</button></div>
      <img src={images[index].src} alt={images[index].alt}/>
      <a href={images[index].src} target="_blank" rel="noopener noreferrer">{caption(index)} ↗</a>
    </dialog>
  </details>
}

export function SherlockProject({project:p,info,previous,next,related,oldest,newest}:{
  project:Project; info:CaseFileInfo; previous?:ProjectNavigationItem; next?:ProjectNavigationItem
  related:Project[]; oldest:Project[]; newest:Project[]
}){
  return <Desk><div className="sh-case">
    <aside className="sh-paper">
      <Link href="/projects/">← Case files</Link>
      <img className="sh-guide" src="/images/modes/seven/seven-thinking-still.webp" alt="Seven reviewing evidence"/>
      <small>{info.caseId} / {info.team.label}</small>
      {info.parts.length>1 && <details><summary>{info.seriesName} ({info.parts.length})</summary>
        {info.parts.map(part=><Link className="sh-row" aria-current={part.slug===p.slug?"page":undefined}
          key={part.slug} href={"/projects/"+part.slug+"/"}>{part.title}</Link>)}</details>}
      {!!p.images?.length && <Evidence images={p.images}/>}
      <p>{Array.from(new Set([...(p.technologies || []),...(p.tags || [])])).join(" · ")}</p>
      <a href="#case-report">Jump to report ↓</a>
    </aside>
    <article className="sh-paper sh-text">
      <small>{[caseDate(info.date || p.date),p.author,p.client].filter(Boolean).join(" / ")}</small>
      <h1>{p.title}</h1><p>{p.description}</p>
      {p.image && <img src={p.image} alt={p.title}/>}
      {p.challenge && <><h2>Challenge</h2><p>{p.challenge}</p></>}
      {p.solution && <><h2>Method</h2><p>{p.solution}</p></>}
      {!!p.results?.length && <><h2>Outcomes</h2><ul>{p.results.map((r,i)=><li key={i}>{r}</li>)}</ul></>}
      <section id="case-report"><BlogContentRenderer content={p.content.replace(/^# (?=Part 1\b)/m,"## ")} groupId={"project-"+p.slug}/></section>
      {previous && <Link className="sh-row" href={"/projects/"+previous.slug+"/"}>Previous / {previous.title}</Link>}
      {next && <Link className="sh-row" href={"/projects/"+next.slug+"/"}>Next / {next.title}</Link>}
      {[["Related",related],["Earlier",oldest],["Newer",newest]].map(([label,list])=>
        Array.isArray(list) && !!list.length && <details key={String(label)}><summary>{String(label)} cases</summary>
          {list.map(item=><Link key={item.slug} className="sh-row" href={"/projects/"+item.slug+"/"}>{item.title}</Link>)}</details>)}
    </article>
  </div></Desk>
}

export function SherlockArticle({post,related,share}:{post:BlogPost;related:BlogPost[];share:Record<string,()=>void>}){
  return <Desk><article className="sh-paper sh-text">
    <Link href="/blog/">← Logbook</Link>
    <small>{post.category} / {caseDate(post.date)} / {post.readTime} min / Samson Otori</small>
    <h1>{post.title}</h1><p>{post.excerpt}</p>
    {post.image && <img src={post.image} alt={post.imageAlt || post.title}/>}
    <details><summary>Report contents</summary><TableOfContents content={post.content}/></details>
    <BlogContentRenderer content={post.content}/>
    <p>{post.tags?.join(" · ")}</p>
    <div className="sh-actions">Share {Object.entries(share).map(([label,open])=>
      <button key={label} onClick={open} aria-label={"Share on "+label}>{label}</button>)}</div>
    <AuthorBio/>
    {!!related.length && <h2>Related reports</h2>}
    {related.map(r=><Link key={r.slug} className="sh-row" href={"/blog/"+r.slug+"/"}>{r.title}</Link>)}
  </article></Desk>
}
