"use client"

import { useState, useEffect } from "react"
import { notFound, useParams } from "next/navigation"
import { Badge } from "@/components/ui/badge"
import PageTransition from "@/components/page-transition"
import Image from "next/image"
import Link from "next/link"
import { ArrowLeft, Calendar, User, Tag, Building, Shield, Terminal, Zap, Cloud } from "lucide-react"
import { BlogContentRenderer } from "@/components/blog-content-renderer"
import { ImageGallery } from "@/components/ui/image-gallery"
import { ProjectSidebar } from "@/components/projects/ProjectSidebar"
import { PostNavigator, type NavigatorItem } from "@/components/navigation/PostNavigator"
import { Breadcrumbs } from "@/components/breadcrumbs"
import { SocCaseAside, SocCaseHead, SocCaseProgress, SocCaseReportHead, SocCaseTail } from "@/components/modes/soc-case-file"
import type { CaseFileInfo } from "@/components/modes/case-utils"
import { StudioProject } from "@/components/modes/studio-story"
import { SherlockProject } from "@/components/modes/sherlock-report"
import { useSiteMode } from "@/components/modes/mode-context"
import { TerminalDocument } from "@/components/modes/terminal-document"
import { TerminalPrompt } from "@/components/modes/terminal-prompt"
import { ReaderHeading } from "@/components/modes/reader-heading"

import type { Project, ProjectNavigationItem } from "@/lib/project"



// Helper functions for category styling
const getCategoryIcon = (category: string) => {
  switch (category) {
    case "red":
      return <Zap className="w-4 h-4" />
    case "Infrastructure":
      return <Shield className="w-4 h-4" />
    case "cloud":
      return <Cloud className="w-4 h-4" />
    default:
      return <Terminal className="w-4 h-4" />
  }
}

const getCategoryColor = (category: string) => {
  switch (category) {
    case "red":
      return { color: '#dc2626' } // red-600
    case "Infrastructure":
      return { color: '#16a34a' } // green-600
    case "cloud":
      return { color: '#7c3aed' } // purple-600
    case "Software Development":
      return { color: '#0891b2' } // cyan-600
    case "AI & Agent Systems":
      return { color: '#d97706' } // amber-600
    default:
      return { color: '#2563eb' } // blue-600
  }
}

interface ProjectClientPageProps {
  projectData: Project
  relatedProjects: Project[]
  oldestProjects: Project[]
  newestProjects: Project[]
  categoryCounts: { [key: string]: number }
  previousProject?: ProjectNavigationItem
  nextProject?: ProjectNavigationItem
  caseInfo: CaseFileInfo
}

export default function ProjectClientPage({ 
  projectData, 
  relatedProjects, 
  oldestProjects,
  newestProjects,
  categoryCounts,
  previousProject,
  nextProject,
  caseInfo,
}: ProjectClientPageProps) {
  const {mode}=useSiteMode()
  const params = useParams()
  const slug = params?.slug

  const [project, setProject] = useState(projectData)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!project && slug) {
      setLoading(true)
      console.error("Project data not available for slug:", slug)
      notFound()
    }
  }, [slug, project])

  if (loading) {
    return <div>Loading...</div>
  }

  if (!project) {
    notFound()
  }

  if (mode==="reader") return <SherlockProject project={project} info={caseInfo} previous={previousProject} next={nextProject} related={relatedProjects} oldest={oldestProjects} newest={newestProjects}/>
  if (mode==="studio") return <StudioProject project={project} info={caseInfo} previous={previousProject} next={nextProject} related={relatedProjects} oldest={oldestProjects} newest={newestProjects}/>
  if (mode==="terminal") return (
    <TerminalDocument title={project.title} content={project.content} image={project.image}
      slug={"project-"+project.slug} meta={[project.date || "", project.category || "project", "Samson Otori"]}>
      {!!project.images?.length && <section><h2>Evidence</h2><ImageGallery images={project.images}/></section>}
    </TerminalDocument>
  )

  // Determine color scheme based on project category
  const colorScheme = project.category === "red" ? "red" : project.category === "Infrastructure" ? "green" : "blue"
  const accent = colorScheme === "red" ? "red" : colorScheme === "green" ? "green" : "blue"

  const mapProjectToNavigatorItem = (item?: ProjectNavigationItem): NavigatorItem | undefined => {
    if (!item) return undefined
    return {
      slug: item.slug,
      title: item.title,
      summary: item.description,
      image: item.image,
      date: item.date,
      seriesName: item.series?.name,
      seriesPart: item.series?.part,
      totalParts: item.series?.totalParts,
    }
  }

  const previousNav = mapProjectToNavigatorItem(previousProject)
  const nextNav = mapProjectToNavigatorItem(nextProject)

  return (
    <>
    {/* Reading progress sits outside PageTransition: a transformed parent would break position: fixed. */}
    <div className="soc-only"><SocCaseProgress /></div>
    <PageTransition>
      {/* Phase 6C: SOC Console (also the default before a mode is set) shows the case file;
          other modes keep the original parts (.soc-hide). The write-up and gallery are shared. */}
      <TerminalPrompt path="~/projects" command={`cat ${project.slug}/README.md`} output={project.category === "red" ? "team: red" : project.category === "blue" ? "team: blue" : `type: ${project.category ?? "project"}`} className="pt-8" />
      <ReaderHeading section="Project notes" title="Case study" meta={project.category === "red" ? "Red team" : project.category === "blue" ? "Blue team" : project.category} className="pt-8" />
      <div className="soc-hide px-4 pt-8">
        <div className="max-w-7xl mx-auto px-6">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Projects", href: "/projects" },
            { label: project.title },
          ]}
        />
        </div>
      </div>
      <div className="pcase container mx-auto px-4 md:px-6 py-8">
        {/* Back Navigation */}
        <Link
          href="/projects/"
          className="soc-hide inline-flex items-center text-purple-600 hover:text-purple-700 mb-8 transition-colors duration-400"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to all projects
        </Link>

        <div className="soc-only pcase-top">
          <SocCaseHead project={project} info={caseInfo} />
        </div>

        <div className="pcase-grid grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Main Content */}
          <div className="pcase-main lg:col-span-3">

          <div className="soc-hide">
          <div className="mb-8">
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">{project.title}</h1>

            <div className="flex flex-wrap gap-4 items-center text-muted-foreground mb-6">
              {project.date && (
                <div className="flex items-center">
                  <Calendar className="mr-2 h-4 w-4" />
                  <span>{project.date}</span>
                </div>
              )}
              {project.author && (
                <div className="flex items-center">
                  <User className="mr-2 h-4 w-4" />
                  <span>{project.author}</span>
                </div>
              )}
              {project.client && (
                <div className="flex items-center">
                  <Building className="mr-2 h-4 w-4" />
                  <span>{project.client}</span>
                </div>
              )}
              {(() => {
                const normalizedTags = (project.tags || []).map((t) => t.toLowerCase())
                const teamBadges: string[] = []
                if (normalizedTags.includes("blue team")) teamBadges.push("Blue Team")
                if (normalizedTags.includes("red team")) teamBadges.push("Red Team")
                if (normalizedTags.includes("cloud")) teamBadges.push("Cloud")
                if (normalizedTags.includes("aws") || normalizedTags.includes("azure") || normalizedTags.includes("gcp")) {
                  if (!teamBadges.includes("Cloud")) teamBadges.push("Cloud")
                }
                if (normalizedTags.includes("software development")) teamBadges.push("Software Development")
                if (normalizedTags.includes("ai & agent systems")) teamBadges.push("AI & Agent Systems")

                const labels = teamBadges.length > 0
                  ? teamBadges
                  : [
                      project.category === "red"
                        ? "Red Team"
                        : project.category === "Infrastructure"
                          ? "Infrastructure"
                          : project.category === "blue"
                            ? "Blue Team"
                            : project.category || "Software Development",
                    ]

                const labelToCategory = (label: string) =>
                  label === "Red Team" ? "red" : label === "Infrastructure" ? "Infrastructure" : label === "Cloud" ? "cloud" : label

                return labels.slice(0, 3).map((label) => {
                  const cat = labelToCategory(label)
                  return (
                    <Badge key={label} variant="outline" className="cyber-border bg-card/30">
                      <span style={getCategoryColor(cat)} className="flex items-center">
                        {getCategoryIcon(cat)}
                        {label}
                      </span>
                    </Badge>
                  )
                })
              })()}
            </div>

            <div className="aspect-video relative rounded-lg overflow-hidden mb-8">
              <Image src={project.image || "/placeholder.svg"} alt={project.title} fill className="object-cover" />
            </div>
          </div>

          <div className="mb-8 space-y-6">
            {project.challenge && (
              <div>
                <h2 className={`text-xl font-bold mb-2 ${
                  colorScheme === "red" 
                    ? "text-red-600" 
                    : colorScheme === "green"
                      ? "text-green-600"
                      : "text-blue-600"
                }`}>
                  Challenge
                </h2>
                <p className="text-muted-foreground">{project.challenge}</p>
              </div>
            )}

            {project.solution && (
              <div>
                <h2 className={`text-xl font-bold mb-2 ${
                  colorScheme === "red" 
                    ? "text-red-600" 
                    : colorScheme === "green"
                      ? "text-green-600"
                      : "text-blue-600"
                }`}>
                  Solution
                </h2>
                <p className="text-muted-foreground">{project.solution}</p>
              </div>
            )}

            {project.results && project.results.length > 0 && (
              <div>
                <h2 className={`text-xl font-bold mb-2 ${
                  colorScheme === "red" 
                    ? "text-red-600" 
                    : colorScheme === "green"
                      ? "text-green-600"
                      : "text-blue-600"
                }`}>
                  Results
                </h2>
                <ul className="list-disc pl-5 text-muted-foreground space-y-1">
                  {project.results.map((result: string, index: number) => (
                    <li key={index}>{result}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          </div>

          <section id="case-report" className="pcase-report" aria-label="Case report">
          <span className="soc-only"><SocCaseReportHead info={caseInfo} /></span>
          {/* Use enhanced BlogContentRenderer with inline gallery support */}
          <BlogContentRenderer
            content={project.content}
            groupId={`project-${project.slug}`}
          />
          </section>

          {/* Project Gallery */}
          {project.images && project.images.length > 0 && (
            <div id="case-evidence" className="pcase-gallery mt-12 mb-8">
              <span className="soc-only soc-eyebrow">evidence locker</span>
              <h2 className={`text-2xl font-bold mb-6 ${
                colorScheme === "red" 
                  ? "text-red-600" 
                  : colorScheme === "green"
                    ? "text-green-600"
                    : "text-blue-600"
              }`}>
                Project Gallery
              </h2>
              <ImageGallery images={project.images} />
            </div>
          )}

          <div className="soc-hide">
          {/* Display tags if available */}
          {project.tags && project.tags.length > 0 && (
            <div className="mt-8 pt-6 border-t">
              <div className="flex items-center flex-wrap gap-2">
                <Tag className={`h-4 w-4 ${
                  colorScheme === "red" 
                    ? "text-red-600" 
                    : colorScheme === "green"
                      ? "text-green-600"
                      : "text-blue-600"
                } mr-2`} />
                {project.tags.map((tag: string, index: number) => (
                  <Badge
                    key={index}
                    variant="secondary"
                    className={`${
                      colorScheme === "red" 
                        ? "bg-red-500/5 text-red-600" 
                        : colorScheme === "green"
                          ? "bg-green-500/5 text-green-600"
                          : "bg-blue-500/5 text-blue-600"
                    }`}
                  >
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Display technologies if available */}
          {project.technologies && project.technologies.length > 0 && (
            <div className="mt-8 pt-6 border-t">
              <div className="flex items-center flex-wrap gap-2">
                <Tag className={`h-4 w-4 ${
                  colorScheme === "red" 
                    ? "text-red-600" 
                    : colorScheme === "green"
                      ? "text-green-600"
                      : "text-blue-600"
                } mr-2`} />
                {project.technologies.map((tech: string, index: number) => (
                  <Badge
                    key={index}
                    variant="secondary"
                    className={`${
                      colorScheme === "red" 
                        ? "bg-red-500/5 text-red-600" 
                        : colorScheme === "green"
                          ? "bg-green-500/5 text-green-600"
                          : "bg-blue-500/5 text-blue-600"
                    }`}
                  >
                    {tech}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          <PostNavigator
            previous={previousNav}
            next={nextNav}
            basePath="/projects"
            accent={accent}
          />
          </div>

          <div className="soc-only pcase-tail">
            <SocCaseTail project={project} info={caseInfo} previous={previousProject} next={nextProject} />
          </div>
          </div>

          {/* Sidebar */}
          <div className="pcase-aside lg:col-span-1">
            <div className="soc-only">
              <SocCaseAside project={project} info={caseInfo} related={relatedProjects} />
            </div>
            <div className="soc-hide">
            <ProjectSidebar
              relatedProjects={relatedProjects}
              oldestProjects={oldestProjects}
              newestProjects={newestProjects}
              categoryCounts={categoryCounts}
            />
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
    </>
  )
}
