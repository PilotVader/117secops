"use client"

import Link from "next/link"
import { MotionConfig, motion } from "framer-motion"
import { ArrowLeft, ArrowRight, Calendar, Clock, FileText } from "lucide-react"
import { BlogContentRenderer } from "@/components/blog-content-renderer"
import { TableOfContents } from "@/components/table-of-contents"
import { Seven } from "./seven-rig"
import { caseDate } from "./case-utils"
import type { BlogPost } from "@/components/blog/BlogCard"

function tone(category: string) {
  switch (category.toLowerCase()) {
    case "incidents": return "red"
    case "foundations": return "blue"
    case "insights": return "green"
    case "ai & automation": return "violet"
    default: return "amber"
  }
}

export function SocArticle({ post, allPosts }: { post: BlogPost; allPosts: BlogPost[] }) {
  const index = allPosts.findIndex((item) => item.slug === post.slug)
  const id = `INT-${String(Math.max(1, allPosts.length - index)).padStart(3, "0")}`
  const related = allPosts.filter((item) => item.category === post.category && item.slug !== post.slug).slice(0, 3)
  const previous = allPosts[index + 1]
  const next = allPosts[index - 1]

  return (
    <MotionConfig reducedMotion="user">
      <article className="soc-article soc-skin" aria-labelledby="soc-article-title">
        <div className="soc-article-bar" aria-hidden="true">
          <span><span className="soc-home-pip" /> intel feed / report</span>
          <span>{id} <b>published</b></span>
        </div>
        <div className="soc-article-grid">
          <main className="soc-article-main">
            <motion.header className="soc-panel soc-article-head" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .4 }}>
              <span className="soc-eyebrow">field report / {caseDate(post.date)}</span>
              <div className="soc-article-tags"><span className={`soc-tag soc-tag-${tone(post.category)}`}>{post.category}</span><span className="soc-article-id">{id}</span></div>
              <h1 id="soc-article-title" className="soc-article-title">{post.title}</h1>
              <p className="soc-article-lede">{post.excerpt}</p>
              <div className="soc-article-meta"><span><Calendar size={14} /> {caseDate(post.date)}</span><span><Clock size={14} /> {post.readTime} min read</span><span><FileText size={14} /> analyst report</span></div>
            </motion.header>
            {post.image && <motion.figure className="soc-panel soc-article-cover" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: .5, delay: .08 }}><img src={post.image} alt={post.imageAlt || post.title} /><figcaption>{id} / primary evidence capture</figcaption></motion.figure>}
            <section id="soc-report" className="soc-panel soc-article-report">
              <div className="soc-article-report-head"><span>case notes / full report</span><span>{post.category}</span></div>
              <div className="soc-article-content"><TableOfContents content={post.content} /><div className="prose prose-lg dark:prose-invert max-w-none"><BlogContentRenderer content={post.content} groupId="soc-article" /></div></div>
              {post.tags?.length ? <div className="soc-article-chips"><span>indicators</span>{post.tags.map((tag) => <span key={tag}>{tag}</span>)}</div> : null}
            </section>
            <nav className="soc-article-nav" aria-label="Article navigation">
              {previous ? <Link href={`/blog/${previous.slug}/`}><ArrowLeft size={15} /> <span>previous report<strong>{previous.title}</strong></span></Link> : <span />}
              {next ? <Link href={`/blog/${next.slug}/`} className="next"><span>next report<strong>{next.title}</strong></span> <ArrowRight size={15} /></Link> : <span />}
            </nav>
            {related.length > 0 && <section className="soc-article-related"><span className="soc-eyebrow">related reports</span>{related.map((item) => <Link key={item.slug} href={`/blog/${item.slug}/`}><span className="soc-article-id">{item.category}</span><span>{item.title}</span><ArrowRight size={14} /></Link>)}</section>}
          </main>
          <aside className="soc-article-side" aria-label="Report context">
            <div className="soc-panel soc-article-analyst"><span className="soc-eyebrow">analyst on watch</span><span>Seven is reviewing this field report.</span><Seven pose="alert" label="Seven, the on-shift analyst reviewing this report" height={220} mobileHeight={170} /></div>
            <div className="soc-panel soc-article-brief"><span className="soc-eyebrow">report brief</span><dl><div><dt>classification</dt><dd>portfolio / public</dd></div><div><dt>source</dt><dd>117 SecOps field notes</dd></div><div><dt>status</dt><dd className="pcase-ok">documented</dd></div><div><dt>reading</dt><dd>{post.readTime} minutes</dd></div></dl><a href="#soc-report" className="soc-btn soc-btn-primary">Read full report <ArrowRight size={15} /></a></div>
          </aside>
        </div>
      </article>
    </MotionConfig>
  )
}
