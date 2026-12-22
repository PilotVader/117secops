"use client"
import { Evidence } from "./soc-investigation"

import Link from "next/link"
import { MotionConfig, motion } from "framer-motion"
import { ArrowLeft, ArrowRight, Calendar, Clock, Facebook, FileText, Linkedin, X as XIcon } from "lucide-react"
import { BlogContentRenderer } from "@/components/blog-content-renderer"
import { TableOfContents } from "@/components/table-of-contents"
import { AuthorBio } from "@/components/author-bio"
import { Seven } from "./seven-rig"
import { caseDate, intelIdMap } from "./case-utils"
import type { BlogPost } from "@/components/blog/BlogCard"

function tone(category: string) {
  switch (category.toLowerCase()) {
    case "threats & incidents": return "red"
    case "foundations": return "blue"
    case "tools & technology": return "green"
    case "trends & analysis": return "amber"
    case "resources": return "amber"
    case "ai & automation": return "violet"
    default: return "amber"
  }
}

/**
 * Phase 6D SOC Console article, revised in Phase 6E:
 *  - the report ID comes from the shared intelIdMap, so it matches the intel feed,
 *    quick jump and the home queue (same-date posts no longer disagree);
 *  - no nested <main> (the site layout owns <main>) and no repeated status bar
 *    (the workspace top bar shows the location);
 *  - the report body and table of contents render only when `active` is true
 *    (SOC Console), so the page never holds two copies of the content or its
 *    heading IDs; the body is built on the client in both layouts, so nothing
 *    is lost from the static HTML;
 *  - share buttons (same targets as the original article) and the author block.
 */
export function SocArticle({ post, allPosts, active }: { post: BlogPost; allPosts: BlogPost[]; active: boolean }) {
  const index = allPosts.findIndex((item) => item.slug === post.slug)
  const id = intelIdMap(allPosts).get(post.slug) ?? "INT"
  const related = allPosts.filter((item) => item.category === post.category && item.slug !== post.slug).slice(0, 3)
  const previous = allPosts[index + 1]
  const next = allPosts[index - 1]
  const incident = post.category.toLowerCase() === "threats & incidents"

  const pageUrl = () => (typeof window !== "undefined" ? window.location.href.split("?")[0] : `https://117secops.com/blog/${post.slug}/`)
  const share = (target: "x" | "linkedin" | "facebook") => {
    const url = encodeURIComponent(pageUrl())
    const href =
      target === "x" ? `https://twitter.com/intent/tweet?url=${url}&text=${encodeURIComponent(post.title)}`
      : target === "linkedin" ? `https://www.linkedin.com/sharing/share-offsite/?url=${url}`
      : `https://www.facebook.com/sharer/sharer.php?u=${url}`
    window.open(href, "_blank", "noopener,noreferrer")
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="soc-article soc-skin">
        <div className="soc-article-grid">
          <div className="soc-article-main">
            <motion.header className="soc-panel soc-article-head" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .4 }}>
              <span className="soc-eyebrow">intel report / {caseDate(post.date)}</span>
              <div className="soc-article-tags"><span className={`soc-tag soc-tag-${tone(post.category)}`}>{post.category}</span><span className="soc-article-id">{id}</span></div>
              <h1 id="soc-article-title" className="soc-article-title">{post.title}</h1>
              <p className="soc-article-lede">{post.excerpt}</p>
              <div className="soc-article-meta"><span><Calendar size={14} aria-hidden="true" /> {caseDate(post.date)}</span><span><Clock size={14} aria-hidden="true" /> {post.readTime} min read</span><span><FileText size={14} aria-hidden="true" /> Samson Otori</span></div>
              <div className="soc-article-share" role="group" aria-label="Share this report">
                <span>share</span>
                <button type="button" onClick={() => share("x")} aria-label="Share on X (Twitter)"><XIcon size={16} aria-hidden="true" /></button>
                <button type="button" onClick={() => share("linkedin")} aria-label="Share on LinkedIn"><Linkedin size={16} aria-hidden="true" /></button>
                <button type="button" onClick={() => share("facebook")} aria-label="Share on Facebook"><Facebook size={16} aria-hidden="true" /></button>
              </div>
            </motion.header>
            {post.image && <motion.figure className="soc-panel soc-article-cover" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: .5, delay: .08 }}><img src={post.image} alt={post.imageAlt || post.title} /><figcaption>{id} / cover image</figcaption></motion.figure>}
            <section id="soc-report" className="soc-panel soc-article-report" aria-label="Full report">
              <div className="soc-article-report-head"><span>full report</span><span>{post.category}</span></div>
              {active && (
                <div className="soc-article-content"><TableOfContents content={post.content} /><div className="prose prose-lg dark:prose-invert max-w-none"><BlogContentRenderer content={post.content} groupId="soc-article" /></div></div>
              )}
              {post.tags?.length ? <div className="soc-article-chips"><span>tags</span>{post.tags.map((tag) => <span key={tag}>{tag}</span>)}</div> : null}
              <div className="soc-article-author"><AuthorBio /></div>
            </section>
            <nav className="soc-article-nav" aria-label="Article navigation">
              {previous ? <Link href={`/blog/${previous.slug}/`}><ArrowLeft size={15} aria-hidden="true" /> <span>previous report<strong>{previous.title}</strong></span></Link> : <span />}
              {next ? <Link href={`/blog/${next.slug}/`} className="next"><span>next report<strong>{next.title}</strong></span> <ArrowRight size={15} aria-hidden="true" /></Link> : <span />}
            </nav>
            {related.length > 0 && <section className="soc-article-related" aria-label="Related reports"><span className="soc-eyebrow">related reports</span>{related.map((item) => <Link key={item.slug} href={`/blog/${item.slug}/`}><span className="soc-article-id">{item.category}</span><span>{item.title}</span><ArrowRight size={14} aria-hidden="true" /></Link>)}</section>}
          </div>
          <aside className="soc-article-side" aria-label="Report context">
            <Evidence slug={post.slug}/>
            <div className="soc-panel soc-article-analyst"><span className="soc-eyebrow">analyst on watch</span><span>{incident ? "Seven is flagging this incident write-up." : "Seven is reading this field report."}</span><Seven pose={incident ? "alert" : "thinking"} label={incident ? "Seven, alert pose" : "Seven, thinking pose"} height={220} mobileHeight={170} /></div>
            <div className="soc-panel soc-article-brief"><span className="soc-eyebrow">report brief</span><dl><div><dt>report</dt><dd>{id}</dd></div><div><dt>category</dt><dd>{post.category}</dd></div><div><dt>published</dt><dd>{caseDate(post.date)}</dd></div><div><dt>reading</dt><dd>{post.readTime} minutes</dd></div></dl><a href="#soc-report" className="soc-btn soc-btn-primary">Read full report <ArrowRight size={15} aria-hidden="true" /></a></div>
          </aside>
        </div>
      </div>
    </MotionConfig>
  )
}
