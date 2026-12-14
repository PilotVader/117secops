import { CyberHero } from "@/components/cyber-hero"
import { CyberFeaturedProjects } from "@/components/cyber-featured-projects"
import { CyberFeaturedBlogPosts } from "@/components/cyber-featured-blog-posts"
import { getSortedProjectsData } from "@/lib/project"
import { getAllBlogPosts } from "@/lib/blog"
import type { Metadata } from "next"
import { ModeHomeMockup } from "@/components/modes/mode-home"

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

  return (
    <div className="min-h-screen bg-background">
      <main>
        <ModeHomeMockup />
        <CyberHero />
        <CyberFeaturedProjects projects={featuredProjects} />
        <CyberFeaturedBlogPosts blogPosts={featuredBlogPosts} />
      </main>
    </div>
  )
}
