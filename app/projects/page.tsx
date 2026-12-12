import { getSortedProjectsData } from "@/lib/project"
import ProjectsClientPage from "./ProjectsClientPage"
import type { Metadata } from "next"
import buildsProjects from "@/public/data/builds-projects.json"

export const metadata: Metadata = {
  title: 'Projects',
  description: 'Hands-on cybersecurity projects including SIEM/XDR deployments (Wazuh, Elastic), threat hunting scenarios, malware analysis, incident response, and security infrastructure lab experiments. Practical security engineering documentation.',
  openGraph: {
    title: 'Projects | 117 SecOps',
    description: 'Hands-on cybersecurity projects including SIEM/XDR deployments, threat hunting, malware analysis, and security infrastructure experiments.',
    url: 'https://www.117secops.com/projects',
  },
  alternates: {
    canonical: 'https://www.117secops.com/projects',
  },
}

export default async function ProjectsPage() {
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

  return <ProjectsClientPage initialProjects={[...projects, ...builds]} />
}
