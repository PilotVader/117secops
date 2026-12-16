"use client"

import { SocCasebook, CASEBOOK_FILTERS } from "@/components/modes/soc-casebook"
import { StudioProjects } from "@/components/modes/studio"
import { SherlockProjects } from "@/components/modes/sherlock"
import { useSiteMode } from "@/components/modes/mode-context"
import { TerminalPrompt } from "@/components/modes/terminal-prompt"
import { ReaderHeading } from "@/components/modes/reader-heading"

import { useMemo, useState, useEffect, useRef } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import Image from "next/image"
import Link from "next/link"
import PageTransition from "@/components/page-transition"
import { motion } from "framer-motion"
import { fadeIn, staggerContainer } from "@/lib/animations"
import { ProjectLightbox } from "@/components/project-lightbox"
import { ProjectSeriesModal } from "@/components/project-series-modal"
import type { Project } from "@/lib/project"
import { Shield, Terminal, Zap, ArrowRight, Cloud } from "lucide-react"
import { Breadcrumbs } from "@/components/breadcrumbs"
import {
  MobileCompactCard,
  estimateReadMinutes,
  formatCardDate,
  fullProjectLabel,
  projectBadgeClass,
  splitProjectTitle,
} from "@/components/mobile-compact-card"

const ITEMS_PER_PAGE = 12

// Phone-only sizing for the project filter tabs: 44px tall, wrapping labels. md+ keeps the default trigger.
const mobileTab = "min-h-[44px] whitespace-normal text-center leading-tight md:min-h-0 md:whitespace-nowrap md:leading-5"

interface SeriesEntry {
  name: string
  projects: Project[]
  latestDate: string
}

export default function ProjectsClientPage({ initialProjects }: { initialProjects: Project[] }) {
  const { mode } = useSiteMode()
  const [projects] = useState<Project[]>(initialProjects)
  const [isLightboxOpen, setIsLightboxOpen] = useState(false)
  const [lightboxImages, setLightboxImages] = useState<Array<{ src: string; alt: string }>>([])
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [selectedSeries, setSelectedSeries] = useState<Project[]>([])
  const [isSeriesModalOpen, setIsSeriesModalOpen] = useState(false)
  const [selectedSeriesName, setSelectedSeriesName] = useState("")

  const [activeCategory, setActiveCategory] = useState("all")
  const [currentPage, setCurrentPage] = useState(1)
  const topRef = useRef<HTMLDivElement | null>(null)

  const seriesEntries = useMemo<SeriesEntry[]>(() => {
    const map = new Map<string, Project[]>()

    projects.forEach((project) => {
      const seriesName = project.series?.name || project.title
      const seriesPart = project.series?.part ?? 1
      const totalParts = project.series?.totalParts ?? 1

      const normalizedProject: Project = project.series
        ? project
        : {
          ...project,
          series: {
            name: seriesName,
            part: seriesPart,
            totalParts,
          },
        }

      if (!map.has(seriesName)) {
        map.set(seriesName, [])
      }

      map.get(seriesName)!.push(normalizedProject)
    })

    const entries: SeriesEntry[] = Array.from(map.entries()).map(([name, groupedProjects]) => {
      const sortedByPart = [...groupedProjects].sort(
        (a, b) => (a.series?.part || 0) - (b.series?.part || 0)
      )

      const latestDate = groupedProjects.reduce((latest, project) => {
        const projectDate = project.date ? new Date(project.date).toISOString() : latest
        return projectDate > latest ? projectDate : latest
      }, "1970-01-01T00:00:00.000Z")

      return {
        name,
        projects: sortedByPart,
        latestDate,
      }
    })

    return entries.sort((a, b) => (a.latestDate < b.latestDate ? 1 : -1))
  }, [projects])

  // Function to open lightbox
  const openLightbox = (images: Array<{ src: string; alt: string }>, startIndex = 0) => {
    setLightboxImages(images)
    setCurrentImageIndex(startIndex)
    setIsLightboxOpen(true)
  }

  // Function to open series modal
  const openSeriesModal = (seriesName: string, seriesProjects: Project[]) => {
    setSelectedSeries(seriesProjects)
    setSelectedSeriesName(seriesName)
    setIsSeriesModalOpen(true)
  }

  // Filter projects by category (also consider tags like "Blue Team" / "Red Team")
  const filterProjects = (category: string) => {
    if (category === "all") {
      return seriesEntries
    }

    const matchesCategory = (project: Project) => {
      if (category === "Infrastructure") {
        return project.category === "Infrastructure"
      }
      if (category === "red") {
        const tags = (project.tags || []).map((t) => t.toLowerCase())
        return project.category === "red" || tags.includes("red team")
      }
      if (category === "blue") {
        const tags = (project.tags || []).map((t) => t.toLowerCase())
        return project.category === "blue" || tags.includes("blue team")
      }
      if (category === "Cloud") {
        const tags = (project.tags || []).map((t) => t.toLowerCase())
        return tags.includes("cloud") || tags.includes("aws") || tags.includes("azure") || tags.includes("gcp")
      }
      if (category === "AI & Builds") {
        return project.category === "AI & Builds" || project.category === "AI & Agent Systems" || project.category === "Software Development"
      }
      if (category === "Software Development" || category === "AI & Agent Systems") {
        return project.category === category
      }
      return project.category === category
    }

    return seriesEntries.filter((entry) => entry.projects.some(matchesCategory))
  }

  const filteredEntries = useMemo(() => filterProjects(activeCategory), [activeCategory, seriesEntries])

  useEffect(() => {
    setCurrentPage(1)
  }, [activeCategory])

  useEffect(() => {
    const totalPages = Math.max(1, Math.ceil(filteredEntries.length / ITEMS_PER_PAGE))
    if (currentPage > totalPages) {
      setCurrentPage(totalPages)
    }
  }, [filteredEntries, currentPage])

  useEffect(() => {
    if (typeof window === "undefined" || mode === "studio" || mode === "reader") return

    if (topRef.current) {
      topRef.current.scrollIntoView({ behavior: "smooth", block: "start" })
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" })
    }
  }, [currentPage, activeCategory])

  const paginatedEntries = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE
    const end = start + ITEMS_PER_PAGE
    return filteredEntries.slice(start, end)
  }, [filteredEntries, currentPage])

  const totalPages = Math.max(1, Math.ceil(filteredEntries.length / ITEMS_PER_PAGE))

  if (mode === "reader") return <SherlockProjects filters={CASEBOOK_FILTERS} filterProjects={filterProjects}/>
  if (mode === "studio") return <StudioProjects filters={CASEBOOK_FILTERS} filterProjects={filterProjects}/>
  return (
    <PageTransition>
      {/* Phase 6B: SOC Console (and the default before a mode is set) shows the casebook; other modes keep the original page below. */}
      <div className="soc-only soc-skin px-4 pt-6 md:px-6 md:pt-8">
        <SocCasebook entries={seriesEntries} filterEntries={filterProjects} onOpenSeries={openSeriesModal} />
      </div>
      <div className="soc-hide">
      <TerminalPrompt path="~/projects" command="ls -la casebook/" output="builds  labs  investigations" className="pt-8" />
      <ReaderHeading section="Projects" title="The project archive, as plain documents." dek="Builds, labs and investigations, each written up in full." className="pt-8" />
      <div ref={topRef} className="px-4 pt-12">
        <div className="max-w-7xl mx-auto px-6">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Projects" }]} />
        </div>
      </div>
      <div className="container mx-auto px-4 md:px-6 py-8">
        <motion.div
          className="flex flex-col items-center text-center space-y-4 mb-12"
          variants={staggerContainer}
          initial="initial"
          animate="animate"
        >
          <motion.h1 className="text-3xl md:text-5xl font-bold tracking-tighter text-gradient" variants={fadeIn}>
            My Project Journal
          </motion.h1>
          <motion.p className="text-xl text-muted-foreground max-w-3xl" variants={fadeIn}>
            Security experiments, tutorial recreations & original builds – documenting my hands-on progress
          </motion.p>
        </motion.div>

        <Tabs
          value={activeCategory}
          onValueChange={(value) => setActiveCategory(value)}
          className="w-full mb-12"
        >
          <motion.div
            className="flex justify-center mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
          >
            {/* Mobile: every filter visible in a 2-column grid (no hidden, sideways-scrolling tabs).
                md+: the original single scrolling row. */}
            <TabsList className="border border-primary/20 w-full grid grid-cols-2 gap-1 h-auto md:inline-flex md:h-10 md:gap-0 md:justify-start md:overflow-x-auto">
              <TabsTrigger value="all" className={mobileTab + " col-span-2"}>All</TabsTrigger>
              <TabsTrigger value="blue" className={mobileTab}>Blue Team</TabsTrigger>
              <TabsTrigger value="red" className={mobileTab}>Red Team</TabsTrigger>
              <TabsTrigger value="Cloud" className={mobileTab}>Cloud</TabsTrigger>
              <TabsTrigger value="Infrastructure" className={mobileTab}>Infrastructure</TabsTrigger>
              <TabsTrigger value="Software Development" className={mobileTab}>Software Development</TabsTrigger>
              <TabsTrigger value="AI & Agent Systems" className={mobileTab}>AI &amp; Agent Systems</TabsTrigger>
            </TabsList>
          </motion.div>

          {["all", "blue", "red", "Cloud", "Infrastructure", "Software Development", "AI & Agent Systems"].map((category) => {
            const isActive = category === activeCategory
            const allCategoryEntries = isActive ? filteredEntries : filterProjects(category)
            const categoryEntries = isActive ? paginatedEntries : allCategoryEntries.slice(0, ITEMS_PER_PAGE)
            const categoryTotalPages = Math.max(1, Math.ceil(allCategoryEntries.length / ITEMS_PER_PAGE))

            return (
              <TabsContent key={category} value={category} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-4 md:gap-8 items-stretch">
                  {categoryEntries.map((entry, index) => (
                    <SeriesCard
                      key={entry.name}
                      seriesName={entry.name}
                      projects={entry.projects}
                      index={index}
                      openLightbox={openLightbox}
                      openSeriesModal={openSeriesModal}
                    />
                  ))}
                </div>

                {categoryTotalPages > 1 && isActive && (
                  <PaginationControls
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={(page) => {
                      setCurrentPage(page)
                      window.scrollTo({
                        top: 0,
                        behavior: "smooth",
                      })
                    }}
                  />
                )}
              </TabsContent>
            )
          })}
        </Tabs>
      </div>
      </div>

        {/* Modals (shared by every mode) */}
        <ProjectLightbox
          isOpen={isLightboxOpen}
          onClose={() => setIsLightboxOpen(false)}
          images={lightboxImages}
          currentIndex={currentImageIndex}
          onNext={() => setCurrentImageIndex((prev) => (prev + 1) % lightboxImages.length)}
          onPrev={() => setCurrentImageIndex((prev) => (prev - 1 + lightboxImages.length) % lightboxImages.length)}
        />
        <ProjectSeriesModal
          isOpen={isSeriesModalOpen}
          onClose={() => setIsSeriesModalOpen(false)}
          series={selectedSeries}
          seriesName={selectedSeriesName}
        />
    </PageTransition>
  )
}

interface PaginationControlsProps {
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
}

function PaginationControls({ currentPage, totalPages, onPageChange }: PaginationControlsProps) {
  if (totalPages <= 1) return null

  const pages = Array.from({ length: totalPages }, (_, index) => index + 1)

  return (
    <div className="flex justify-center">
      <div className="flex items-center gap-2 rounded-full border border-border/60 bg-card/40 px-4 py-2 backdrop-blur">
        <Button
          variant="ghost"
          size="sm"
          className="hover:bg-primary/10"
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          disabled={currentPage === 1}
        >
          Previous
        </Button>
        {pages.map((page) => (
          <Button
            key={page}
            variant={page === currentPage ? "default" : "ghost"}
            size="sm"
            className={page === currentPage ? "bg-primary text-primary-foreground" : "hover:bg-primary/10"}
            onClick={() => onPageChange(page)}
          >
            {page}
          </Button>
        ))}
        <Button
          variant="ghost"
          size="sm"
          className="hover:bg-primary/10"
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          disabled={currentPage === totalPages}
        >
          Next
        </Button>
      </div>
    </div>
  )
}

interface SeriesCardProps {
  seriesName: string
  projects: Project[]
  index: number
  openLightbox: (images: Array<{ src: string; alt: string }>, startIndex?: number) => void
  openSeriesModal: (seriesName: string, projects: Project[]) => void
}

function SeriesCard({ seriesName, projects, index, openLightbox, openSeriesModal }: SeriesCardProps) {
  const firstProject = projects[0]
  const totalParts = projects.length
  const displaySeriesName = seriesName
    .replace(/^((Project\s+\d+(?:\.\d+)?):?\s*)\1/i, "$1")
    .replace(/\s{2,}/g, " ")
    .trim()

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

  const getTeamBadges = (project: Project) => {
    const normalizedTags = (project.tags || []).map((t) => t.toLowerCase())
    const teamBadges: string[] = []
    if (normalizedTags.includes("blue team")) teamBadges.push("Blue")
    if (normalizedTags.includes("red team")) teamBadges.push("Red")
    if (normalizedTags.includes("cloud")) teamBadges.push("Cloud")
    if (normalizedTags.includes("aws") || normalizedTags.includes("azure") || normalizedTags.includes("gcp")) {
      if (!teamBadges.includes("Cloud")) teamBadges.push("Cloud")
    }
    if (normalizedTags.includes("software development")) teamBadges.push("Software Development")
    if (normalizedTags.includes("ai & agent systems")) teamBadges.push("AI & Agent Systems")

    return teamBadges.length > 0
      ? teamBadges
      : [
          project.category === "red"
            ? "Red"
            : project.category === "Infrastructure"
              ? "Infra"
              : project.category === "blue"
                ? "Blue"
                : project.category,
        ]
  }

  const labelToCategory = (label: string) =>
    label === "Red" || label === "Red Team" ? "red" :
      label === "Infra" || label === "Infrastructure" ? "Infrastructure" :
        label === "Cloud" ? "cloud" : label

  // Helper to render badges
  const renderBadges = (isMobile: boolean) => {
    const labels = getTeamBadges(firstProject);
    const displayLabels = isMobile ? labels.slice(0, 1) : labels.slice(0, 3);

    return displayLabels.map((label) => {
      // Adjust label for desktop if needed (e.g. "Blue" -> "Blue Team")
      // But for simplicity let's stick to the short ones or simple logic
      const fullLabel = !isMobile && label === "Blue" ? "Blue Team" :
        !isMobile && label === "Red" ? "Red Team" :
          !isMobile && label === "Infra" ? "Infrastructure" : label;

      const cat = labelToCategory(label);

      return (
        <Badge key={label} variant="outline" className={`cyber-border ${isMobile ? 'bg-black/60 backdrop-blur-md text-[10px] px-1.5 py-0 border-opacity-50 h-5' : 'bg-card/30 text-[10px] md:text-xs'}`}>
          <span style={getCategoryColor(cat)} className="flex items-center">
            {getCategoryIcon(cat)}
            <span className="ml-1">{fullLabel}</span>
          </span>
        </Badge>
      )
    })
  }

  return (
    <motion.div
      key={seriesName}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="relative h-full"
    >
      {/* Mobile: compact editorial card, no image. Single projects open directly; series open the parts list. */}
      {(() => {
        const { label, title } = splitProjectTitle(displaySeriesName, firstProject.source === "build" ? "Build log" : "Project log")
        const badge = fullProjectLabel(getTeamBadges(firstProject)[0] || "Blue")
        const latest = projects.reduce<string | undefined>((d, p) => (p.date && (!d || p.date > d) ? p.date : d), undefined)
        const minutes = estimateReadMinutes(firstProject.content)
        const isSeries = totalParts > 1
        return (
          <MobileCompactCard
            className="md:hidden"
            label={label}
            title={title}
            meta={[formatCardDate(latest), isSeries ? `${totalParts} parts` : minutes ? `${minutes} min read` : ""].filter(Boolean)}
            badge={{ label: badge, className: projectBadgeClass(badge) }}
            excerpt={firstProject.description}
            cta={isSeries ? `View ${totalParts} parts` : "View project"}
            {...(isSeries
              ? { onClick: () => openSeriesModal(seriesName, projects) }
              : { href: `/projects/${firstProject.slug}/` })}
          />
        )
      })()}

      <div className="cyber-border bg-card/50 backdrop-blur-sm rounded-lg overflow-hidden h-full hidden md:flex flex-col md:min-h-[500px] cursor-pointer" onClick={() => openSeriesModal(seriesName, projects)}>
        {/* Project Image */}
        <div className="aspect-video relative overflow-hidden">
          {/* Mobile Badge Overlay */}
          <div className="absolute top-2 left-2 z-10 md:hidden flex flex-wrap gap-1">
            {renderBadges(true)}
          </div>

          <Link href={`/projects/${firstProject.slug}/`}>
            <Image
              src={firstProject.image || "/images/project-placeholder.svg"}
              alt={firstProject.title}
              fill
              className="object-cover"
            />
          </Link>
        </div>

        {/* Project Content */}
        <div className="p-3 md:p-6 flex flex-col flex-1">
          {/* Desktop Team Badges */}
          <div className="hidden md:flex items-center gap-2 mb-3">
            {renderBadges(false)}
          </div>

          {/* Title */}
          <h3 className="text-xs md:text-xl font-semibold mb-1 md:mb-3 font-mono text-foreground leading-tight">
            {(() => {
              const projectBoxMatch = displaySeriesName.match(/^(Project\s+\d+(\.\d+)?)/i);
              if (projectBoxMatch) {
                return (
                  <>
                    <span className="block md:hidden">{projectBoxMatch[1]}</span>
                    <span className="hidden md:block">{displaySeriesName}</span>
                  </>
                )
              }
              return <span className="line-clamp-2">{displaySeriesName}</span>
            })()}
          </h3>

          {/* Description - HIDE ON MOBILE */}
          <p className="text-muted-foreground mb-4 line-clamp-2 flex-1 hidden md:block">
            {firstProject.description}
          </p>

          {/* Part Number - HIDE ON MOBILE */}
          <div className="mb-2 md:mb-4 hidden md:block">
            <p className="text-[10px] md:text-sm text-muted-foreground font-mono">
              {totalParts} {totalParts === 1 ? 'Part' : 'Parts'}
            </p>
          </div>

          {/* Tags - HIDE ON MOBILE */}
          {firstProject.tags && firstProject.tags.length > 0 && (
            <div className="hidden md:flex flex-wrap gap-1 mb-2 md:mb-4">
              {firstProject.tags.filter(tag => tag).slice(0, 3).map((tag, tagIndex) => (
                <span
                  key={`${tag}-${tagIndex}`}
                  className="text-[10px] md:text-xs px-1.5 md:px-2 py-0.5 md:py-1 bg-gray-100 dark:bg-muted/50 rounded border border-gray-200 dark:border-border text-gray-800 dark:text-muted-foreground"
                >
                  {tag}
                </span>
              ))}
              {firstProject.tags.filter(tag => tag).length > 3 && (
                <span className="text-[10px] md:text-xs px-1.5 md:px-2 py-0.5 md:py-1 bg-gray-100 dark:bg-muted/50 rounded border border-gray-200 dark:border-border text-gray-800 dark:text-muted-foreground">
                  +{firstProject.tags.filter(tag => tag).length - 3}
                </span>
              )}
            </div>
          )}

          {/* Read More Button - HIDE ON MOBILE */}
          <div className="mt-auto hidden md:block">
            <Button
              variant="outline"
              size="sm"
              className="w-full cyber-border bg-transparent text-foreground hover:bg-purple-600 hover:text-white h-8 text-xs md:h-9 md:text-sm"
              onClick={(e) => {
                e.stopPropagation();
                openSeriesModal(seriesName, projects);
              }}
            >
              <span>View Parts</span>
              <ArrowRight className="w-3 h-3 md:w-4 md:h-4 ml-2" />
            </Button>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
