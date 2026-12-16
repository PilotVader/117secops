"use client"

import Link from "next/link"
import type { Project, ProjectNavigationItem } from "@/lib/project"
import type { BlogPost } from "@/components/blog/BlogCard"
import { BlogContentRenderer } from "@/components/blog-content-renderer"
import { TableOfContents } from "@/components/table-of-contents"
import { ImageGallery } from "@/components/ui/image-gallery"
import { AuthorBio } from "@/components/author-bio"
import { caseDate, type CaseFileInfo } from "./case-utils"
import { StudioLink, Tags } from "./studio"

function StoryHead({ archive, title, intro, meta, image, alt }: {
  archive:"projects"|"blog"; title:string; intro:string; meta:string[]; image?:string; alt?:string
}) {
  return <header className="ink-story-head">
    <Link className="ink-part" href={"/"+archive+"/"}>← All {archive==="blog"?"writeups":"projects"}</Link>
    <span className="ink-label">{meta.filter(Boolean).join(" / ")}</span>
    <h1>{title}</h1><p>{intro}</p>
    {image && <img src={image} alt={alt || title}/>}
  </header>
}

export function StudioProject({ project:p, info, previous, next, related, oldest, newest }: {
  project:Project; info:CaseFileInfo; previous?:ProjectNavigationItem; next?:ProjectNavigationItem
  related:Project[]; oldest:Project[]; newest:Project[]
}) {
  return <article className="ink ink-story">
    <StoryHead archive="projects" title={p.title} intro={p.description} image={p.image}
      meta={[info.team.label,caseDate(info.date || p.date),p.author || "",p.client || ""]}/>
    <Tags values={[...p.tags ?? [],...p.technologies ?? []]}/>
    {info.parts.length>1 && <details><summary>{info.seriesName} / {info.parts.length} parts</summary>
      {info.parts.map(part=><Link className="ink-part" aria-current={part.slug===p.slug?"page":undefined}
        key={part.slug} href={"/projects/"+part.slug+"/"}>{part.title}</Link>)}</details>}
    <div className="ink-method">
      {p.challenge && <div><h2>Challenge</h2><p>{p.challenge}</p></div>}
      {p.solution && <div><h2>Method</h2><p>{p.solution}</p></div>}
      {!!p.results?.length && <div><h2>Outcomes</h2><ul>{p.results.map((r,i)=><li key={i}>{r}</li>)}</ul></div>}
    </div>
    <section id="case-report" className="ink-copy">
      <BlogContentRenderer content={p.content.replace(/^# (?=Part 1\b)/m,"## ")} groupId={"project-"+p.slug}/>
    </section>
    {!!p.images?.length && <section id="case-evidence"><h2>Project gallery</h2>
      <ImageGallery images={p.images}/>
      <details><summary>Image captions</summary><ol>{p.images.map((img,i)=><li key={i}>{img.alt || img.src.split("/").pop()}</li>)}</ol></details>
    </section>}
    <nav className="ink-actions" aria-label="Neighbouring projects">
      {previous && <StudioLink href={"/projects/"+previous.slug+"/"}>Previous / {previous.title}</StudioLink>}
      {next && <StudioLink href={"/projects/"+next.slug+"/"}>Next / {next.title}</StudioLink>}
    </nav>
    {[{heading:"Related projects",list:related},{heading:"Newer work",list:newest},{heading:"Earlier work",list:oldest}].map(({heading,list})=>
      list.length>0 && <details key={heading}><summary>{heading}</summary>
        {list.map(item=><Link key={item.slug} className="ink-part" href={"/projects/"+item.slug+"/"}>{item.title}</Link>)}</details>)}
  </article>
}

export function StudioArticle({post,related,share}:{post:BlogPost;related:BlogPost[];share:Record<string,()=>void>}) {
  return <article className="ink ink-story">
    <StoryHead archive="blog" title={post.title} image={post.image} alt={post.imageAlt} intro={post.excerpt}
      meta={[post.category,caseDate(post.date),post.readTime+" min read","Samson Otori"]}/>
    <div className="ink-copy">
      <details><summary>In this writeup</summary><TableOfContents content={post.content}/></details>
      <BlogContentRenderer content={post.content}/>
      <Tags values={post.tags || []}/>
      <div className="ink-actions">Share {Object.entries(share).map(([name,open])=>
        <button key={name} onClick={open} aria-label={"Share on "+name}>{name}</button>)}</div>
      <AuthorBio/>
    </div>
    {related.length>0 && <section><h2>More in <em>{post.category}</em></h2>
      {related.map(r=><Link className="ink-part" key={r.slug} href={"/blog/"+r.slug+"/"}>{r.title} ↗</Link>)}</section>}
  </article>
}
