import { getSortedProjectsData, type Project } from "@/lib/project"
import buildsProjects from "@/public/data/builds-projects.json"

/**
 * Every case on the Projects page: the markdown projects plus the builds.
 * Shared by the Projects page and the project detail page (Phase 6C), so the
 * SOC Console case IDs match on both.
 */
export async function getCasebookProjects(): Promise<Project[]> {
  const projects = await getSortedProjectsData()
  const builds = buildsProjects.map((build) => ({
    slug: build.slug,
    title: build.title,
    description: build.summary,
    // date and category come from scripts/generate-builds-data.js (shared with Terminal Mode)
    date: build.date,
    author: "Samson Otori",
    client: "117 SecOps",
    category: build.category as "Software Development" | "AI & Agent Systems",
    tags: [build.category, ...build.techStack],
    content: build.content,
    image: build.image,
    technologies: build.techStack,
    source: "build" as const,
  }))
  return [...projects, ...builds]
}
