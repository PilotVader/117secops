"use client"

import { motion } from "framer-motion"
import Image from "next/image"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { Project } from "@/lib/project"

interface SeriesCardProps {
  seriesName: string
  projects: Project[]
  index: number
  openLightbox: (images: Array<{ src: string; alt: string }>, startIndex?: number) => void
  openSeriesModal: (seriesName: string, projects: Project[]) => void
}

export function SeriesCard({ seriesName, projects, index, openLightbox, openSeriesModal }: SeriesCardProps) {
  const firstProject = projects[0]
  const isRed = firstProject.category === "red"
  const isInfrastructure = firstProject.category === "Infrastructure"
  const accentColor = isRed ? "red" : isInfrastructure ? "green" : "blue"
  const totalParts = projects.length
  const displaySeriesName = seriesName
    .replace(/^((Project\s+\d+(?:\.\d+)?):?\s*)\1/i, "$1")
    .replace(/\s{2,}/g, " ")
    .trim()

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
    >
      <Card 
        className={`cyber-border bg-card/50 backdrop-blur-sm rounded-lg overflow-hidden transition-cyber min-h-[500px] ${
          firstProject.category === "red"
            ? ""
            : firstProject.category === "Infrastructure"
            ? ""
            : ""
        }`}
      >
        <div className="flex flex-col h-full">
          <div 
            className="relative h-[200px] cursor-pointer" 
            onClick={() => openLightbox([{ src: firstProject.image || "/images/project-placeholder.svg", alt: firstProject.title }])}
          >
            <Image
              src={firstProject.image || "/images/project-placeholder.svg"}
              alt={firstProject.title}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
            <div 
              className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0"
            />
          </div>
          
          <CardHeader className="p-6">
            <CardTitle 
              className={`text-base font-semibold mb-2 font-mono
                ${isRed 
                  ? "text-red-500" 
                  : isInfrastructure
                    ? "text-green-500"
                    : "text-blue-500"}`}
            >
              {displaySeriesName}
            </CardTitle>
            <CardDescription className="text-sm line-clamp-2">
              {firstProject.description}
            </CardDescription>
          </CardHeader>
          <CardContent className="px-6 pb-6 mt-3 flex-1">
            {/* Team badges just under image area when used in grid cards */}
            <div className="flex items-center gap-2 mb-3">
              {(() => {
                const normalizedTags = (firstProject.tags || []).map((t) => t.toLowerCase())
                const labels: string[] = []
                if (normalizedTags.includes("blue team")) labels.push("Blue Team")
                if (normalizedTags.includes("red team")) labels.push("Red Team")
                const fallback =
                  firstProject.category === "red"
                    ? "Red Team"
                    : firstProject.category === "Infrastructure"
                      ? "Infrastructure"
                      : "Blue Team"
                const toCat = (label: string) => (label === "Red Team" ? "red" : label === "Infrastructure" ? "Infrastructure" : "blue")
                const finalLabels = labels.length > 0 ? labels.slice(0, 2) : [fallback]
                return finalLabels.map((label) => (
                  <span key={label} className="text-xs px-2 py-1 bg-gray-100 dark:bg-muted/50 rounded border border-gray-200 dark:border-border text-gray-800 dark:text-muted-foreground">
                    {label}
                  </span>
                ))
              })()}
            </div>

            <div className="flex flex-wrap gap-1.5 mb-3">
              {firstProject.tags?.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className="text-xs px-2 py-1 bg-gray-100 dark:bg-muted/50 rounded border border-gray-200 dark:border-border text-gray-800 dark:text-muted-foreground"
                >
                  {tag}
                </span>
              ))}
              {firstProject.tags && firstProject.tags.length > 3 && (
                <span className="text-xs px-2 py-1 bg-gray-100 dark:bg-muted/50 rounded border border-gray-200 dark:border-border text-gray-800 dark:text-muted-foreground">
                  +{firstProject.tags.length - 3} more
                </span>
              )}
            </div>
            
            <p className="text-sm text-muted-foreground">
              {totalParts} {totalParts === 1 ? 'Part' : 'Parts'}
            </p>
            
            <ul className="mt-2 space-y-1">
              {projects.slice(0, 2).map((project) => (
                <li key={project.slug} className="text-xs text-muted-foreground font-mono">
                  {project.title.includes("Part ") ? project.title : `Part ${project.series?.part}: ${project.title}`}
                </li>
              ))}
              {totalParts > 2 && (
                <li className="text-xs text-muted-foreground font-medium font-mono">
                  +{totalParts - 2} more {totalParts - 2 === 1 ? 'part' : 'parts'}
                </li>
              )}
            </ul>
          </CardContent>
          <CardFooter className="p-6 pt-0">
            <Button
              className={`w-full text-xs shadow-lg
                ${isRed 
                  ? "bg-red-600 shadow-red-500/10" 
                  : isInfrastructure
                    ? "bg-green-600 shadow-green-500/10"
                    : "bg-blue-600 shadow-blue-500/10"}`}
              size="sm"
              onClick={() => openSeriesModal(seriesName, projects)}
            >
              View Series Details
            </Button>
          </CardFooter>
        </div>
      </Card>
    </motion.div>
  )
}
