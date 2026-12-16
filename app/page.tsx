import { CyberHero } from "@/components/cyber-hero"
import { CyberFeaturedProjects } from "@/components/cyber-featured-projects"
import { CyberFeaturedBlogPosts } from "@/components/cyber-featured-blog-posts"
import { getSortedProjectsData } from "@/lib/project"
import { getAllBlogPosts } from "@/lib/blog"
import type { Metadata } from "next"
import { ModeHomeMockup, LegacyHome } from "@/components/modes/mode-home"

export const metadata: Metadata = {
  title: 'Home',
  description: '117 SecOps documents hands-on security operations, threat hunting, incident response, and practical cybersecurity projects.',
  openGraph: {
    title: 'Home | 117 SecOps',
    description: '117 SecOps documents hands-on security operations, threat hunting, incident response, and practical cybersecurity projects.',
    url: 'https://www.117secops.com',
  },
  alternates: {
    canonical: 'https://www.117secops.com',
  },
}

export default async function Home() {
  // Get the 3 most recent projects
  const projects = await getSortedProjectsData()
  const featuredProjects = projects.slice(0, 3)
  
  // Get the 3 most recent blog posts
  const blogPosts = getAllBlogPosts()
  const featuredBlogPosts = blogPosts.slice(0, 3)

  // Phase 6A: only the fields the SOC Console home needs, so the client payload stays small.
  const soc = {
    projects: featuredProjects.map(({ slug, title, description, image, category, tags }) => ({ slug, title, description, image, category, tags })),
    posts: featuredBlogPosts.map(({ slug, title, excerpt, date, category, readTime }) => ({ slug, title, excerpt, date, category, readTime })),
    projectCount: projects.length,
    postCount: blogPosts.length,
  }

  return (
    <div className="min-h-screen bg-background">
      {/* A <div>, not <main>: app/layout.tsx already provides the page's <main> (Phase 6E). */}
      <div>
        <ModeHomeMockup soc={soc} />
        {/* The original home sections. Hidden in SOC Console, whose full home (Phase 6A) already
            carries this content; other modes keep them unchanged. See `.home-legacy` in globals.css. */}
        <LegacyHome>
          <CyberHero />
          <CyberFeaturedProjects projects={featuredProjects} />
          <CyberFeaturedBlogPosts blogPosts={featuredBlogPosts} />
        </LegacyHome>
      </div>
    </div>
  )
}
