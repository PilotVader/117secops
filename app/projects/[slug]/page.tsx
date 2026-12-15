import { getProjectData, getAllProjectSlugs, getRelatedProjects, getProjectCategoryCounts, getOldestProjects, getNewestProjects, getAdjacentProjects } from "@/lib/project"
import ProjectClientPage from "./ProjectClientPage"
import { notFound } from "next/navigation"
import type { Metadata } from "next"
import buildsProjects from "@/public/data/builds-projects.json"
import { getCasebookProjects } from "@/lib/casebook"
import { caseIdMap, cleanName, groupCasebook, team } from "@/components/modes/case-utils"
import type { CaseFileInfo } from "@/components/modes/case-utils"

function getBuildProject(slug: string) {
  const build = buildsProjects.find((item) => item.slug === slug)
  if (!build) return null

  return {
    slug: build.slug,
    title: build.title,
    description: build.summary,
    date: "2026-12-12",
    author: "Samson Otori",
    client: "117 SecOps",
    category: "Software Development" as const,
    tags: ["Software Development", ...build.techStack],
    content: build.content,
    image: build.image,
    technologies: build.techStack,
    images: [],
  }
}

/**
 * Phase 6C: SOC Console case information for one project, worked out from the
 * same casebook list as the Projects page so the case ID and series match.
 * Only small fields are sent to the browser (no other project bodies).
 */
async function getCaseFileInfo(slug: string, relatedSlugs: string[]): Promise<CaseFileInfo> {
  const entries = groupCasebook(await getCasebookProjects())
  const ids = caseIdMap(entries)
  const index = entries.findIndex((entry) => entry.projects.some((p) => p.slug === slug))
  const entry = entries[index]
  const idFor = (s: string) => {
    const e = entries.find((item) => item.projects.some((p) => p.slug === s))
    return e ? ids.get(e.name) ?? "" : ""
  }
  const parts = entry && entry.projects.length > 1
    ? entry.projects.map((p, n) => ({ slug: p.slug, title: p.title, part: p.series?.part ?? n + 1, date: p.date }))
    : []
  const listed = entry?.projects.find((p) => p.slug === slug)
  return {
    caseId: entry ? ids.get(entry.name) ?? "CASE" : "CASE",
    team: team(listed ?? {}),
    date: listed?.date,
    seriesName: parts.length ? cleanName(entry!.name) : undefined,
    parts,
    position: index + 1,
    total: entries.length,
    relatedIds: Object.fromEntries(relatedSlugs.map((s) => [s, idFor(s)])),
  }
}

async function getProjectPageData(slug: string) {
  return (await getProjectData(slug)) || getBuildProject(slug)
}

// Generate static params based on markdown files
export async function generateStaticParams() {
  const slugs = await getAllProjectSlugs()
  return [...slugs, ...buildsProjects.map(({ slug }) => ({ slug }))]
}

// Generate metadata for each project
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const projectData = await getProjectPageData(slug)

  if (!projectData) {
    return {
      title: 'Project Not Found',
      description: 'The requested project could not be found.',
    }
  }

  const baseUrl = 'https://www.117secops.com'
  const projectUrl = `${baseUrl}/projects/${slug}`
  const description = projectData.description || `Cybersecurity project: ${projectData.title}`
  
  return {
    title: projectData.title,
    description: description,
    openGraph: {
      title: `${projectData.title} | 117 SecOps`,
      description: description,
      url: projectUrl,
      images: projectData.image ? [projectData.image] : undefined,
      type: 'article',
      publishedTime: projectData.date,
      authors: ['Samson Otori'],
      tags: projectData.tags,
    },
    twitter: {
      card: 'summary_large_image',
      title: projectData.title,
      description: description,
      images: projectData.image ? [projectData.image] : undefined,
    },
    alternates: {
      canonical: projectUrl,
    },
  }
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const projectData = await getProjectPageData(slug)

  if (!projectData) {
    notFound()
  }

  // Fetch all sidebar data on the server side with exclusion logic to prevent duplicates
  const relatedProjects = getRelatedProjects(slug, 3)
  const relatedSlugs = relatedProjects.map(p => p.slug)
  
  const oldestProjects = getOldestProjects(slug, relatedSlugs, 3)
  const oldestSlugs = oldestProjects.map(p => p.slug)
  
  const newestProjects = getNewestProjects(slug, [...relatedSlugs, ...oldestSlugs], 3)
  const categoryCounts = getProjectCategoryCounts()
  const { previous: previousProject, next: nextProject } = await getAdjacentProjects(slug)
  const caseInfo = await getCaseFileInfo(slug, [...relatedSlugs, ...(previousProject ? [previousProject.slug] : []), ...(nextProject ? [nextProject.slug] : [])])

  return (
    <ProjectClientPage 
      projectData={projectData}
      relatedProjects={relatedProjects}
      oldestProjects={oldestProjects}
      newestProjects={newestProjects}
      categoryCounts={categoryCounts}
      previousProject={previousProject}
      nextProject={nextProject}
      caseInfo={caseInfo}
    />
  )
}
