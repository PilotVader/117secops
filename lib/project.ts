import fs from "fs"
import path from "path"
import matter from "gray-matter"
import { remark } from "remark"
import html from "remark-html"
import { cache } from "react"
import buildsProjects from "@/public/data/builds-projects.json"

const projectsDirectory = path.join(process.cwd(), "content/projects")
const dataDirectory = path.join(process.cwd(), "public/data")

export interface Project {
  slug: string
  title: string
  description: string
  date?: string
  author?: string
  client?: string
  challenge?: string
  solution?: string
  results?: string[]
  category?: "red" | "blue" | "Infrastructure" | "AI & Builds" | "Software Development" | "AI & Agent Systems"
  source?: "project" | "build"
  tags?: string[]
  content: string
  image?: string
  technologies?: string[]
  images?: { src: string; alt: string }[]
  series?: {
    name: string
    part: number
    totalParts?: number
  }
}

// Make this function handle directory not existing
export async function getAllProjectSlugs() {
  try {
    // Check if we're in production and have pre-generated data
    if (process.env.NODE_ENV === "production" && fs.existsSync(path.join(dataDirectory, "projects.json"))) {
      const projectsData = JSON.parse(fs.readFileSync(path.join(dataDirectory, "projects.json"), "utf8"))
      return projectsData.map((project: Project) => ({
        slug: project.slug,
      }))
    }

    // Otherwise, read from the projects directory
    if (!fs.existsSync(projectsDirectory)) {
      console.warn("Projects directory does not exist:", projectsDirectory)
      fs.mkdirSync(projectsDirectory, { recursive: true })
      return []
    }

    const fileNames = fs.readdirSync(projectsDirectory)

    // Filter out non-markdown files
    const markdownFiles = fileNames.filter((fileName) => fileName.endsWith(".md"))

    return markdownFiles.map((fileName) => {
      return {
        slug: fileName.replace(/\.md$/, ""),
      }
    })
  } catch (error) {
    console.error("Error reading projects directory:", error)
    return []
  }
}

export const getSortedProjectsData = cache(async (): Promise<Project[]> => {
  try {
    // Check if we're in production and have pre-generated data
    if (process.env.NODE_ENV === "production" && fs.existsSync(path.join(dataDirectory, "projects.json"))) {
      return JSON.parse(fs.readFileSync(path.join(dataDirectory, "projects.json"), "utf8"))
    }

    // Check if directory exists
    if (!fs.existsSync(projectsDirectory)) {
      console.warn("Projects directory does not exist:", projectsDirectory)
      fs.mkdirSync(projectsDirectory, { recursive: true })
      return []
    }

    // Get file names under /content/projects
    const fileNames = fs.readdirSync(projectsDirectory)

    // Filter out non-markdown files
    const markdownFiles = fileNames.filter((fileName) => fileName.endsWith(".md"))

    if (markdownFiles.length === 0) {
      // If no markdown files exist, return empty array
      return []
    }

    const allProjectsData = await Promise.all(
      markdownFiles.map(async (fileName) => {
        // Remove ".md" from file name to get slug
        const slug = fileName.replace(/\.md$/, "")

        // Read markdown file as string
        const fullPath = path.join(projectsDirectory, fileName)
        const fileContents = fs.readFileSync(fullPath, "utf8")

        // Use gray-matter to parse the post metadata section
        const matterResult = matter(fileContents)

        // Process content to HTML
        const processedContent = await remark().use(html).process(matterResult.content)
        const contentHtml = processedContent.toString()

        // Apply defaults and handle flexible data formats
        const data = matterResult.data

        // Handle results - could be string, array, or missing
        let results: string[] = []
        if (data.results) {
          if (Array.isArray(data.results)) {
            results = data.results
          } else if (typeof data.results === "string") {
            results = [data.results]
          }
        }

        // Handle technologies - could be string, array, or missing
        let technologies: string[] = []
        if (data.technologies) {
          if (Array.isArray(data.technologies)) {
            technologies = data.technologies
          } else if (typeof data.technologies === "string") {
            technologies = [data.technologies]
          }
        }

        // Handle tags - could be string, array, or missing
        let tags: string[] = []
        if (data.tags) {
          if (Array.isArray(data.tags)) {
            tags = data.tags
          } else if (typeof data.tags === "string") {
            tags = [data.tags]
          }
        }

        // Handle images for lightbox
        let images: { src: string; alt: string }[] = []
        if (data.images) {
          if (Array.isArray(data.images)) {
            images = data.images
          } else if (typeof data.images === "object") {
            images = [data.images]
          }
        }

        // Extract images from content if not explicitly defined
        if (images.length === 0) {
          // Simple regex to find markdown image syntax
          const imageRegex = /!\[(.*?)\]\((.*?)\)/g
          let match
          while ((match = imageRegex.exec(matterResult.content)) !== null) {
            images.push({
              alt: match[1] || "Project image",
              src: match[2] || "/placeholder.svg",
            })
          }
        }

        // Combine the data with the slug and apply defaults
        return {
          slug,
          title: data.title || slug.replace(/-/g, " "),
          description: data.description || "",
          date: data.date || new Date().toISOString().split("T")[0],
          author: data.author || "Samson Otori",
          client: data.client || "Personal Project",
          challenge: data.challenge || "",
          solution: data.solution || "",
          results,
          category: data.category === "Infrastructure" ? "Infrastructure" as const : (data.category === "red" ? "red" as const : "blue" as const),
          tags,
          content: contentHtml,
          image: data.image || "/placeholder.svg?height=300&width=600",
          technologies,
          images,
          series: data.series,
        }
      }),
    )

    // Sort projects by date
    return allProjectsData.sort((a, b) => {
      if (a.date < b.date) {
        return 1
      } else {
        return -1
      }
    })
  } catch (error) {
    console.error("Error getting sorted projects data:", error)
    return []
  }
})

export async function getProjectData(slug: string): Promise<Project | null> {
  try {
    // Check if we're in production and have pre-generated data
    if (process.env.NODE_ENV === "production" && fs.existsSync(path.join(dataDirectory, "projects-map.json"))) {
      const projectsMap = JSON.parse(fs.readFileSync(path.join(dataDirectory, "projects-map.json"), "utf8"))
      return projectsMap[slug] || null
    }

    const fullPath = path.join(projectsDirectory, `${slug}.md`)

    // Check if file exists
    if (!fs.existsSync(fullPath)) {
      console.warn(`Project not found: ${slug}`)
      return null
    }

    const fileContents = fs.readFileSync(fullPath, "utf8")

    // Use gray-matter to parse the post metadata section
    const matterResult = matter(fileContents)

    // Pass raw markdown content to let BlogContentRenderer handle custom components
    const contentHtml = matterResult.content

    // Apply defaults and handle flexible data formats
    const data = matterResult.data

    // Handle results - could be string, array, or missing
    let results: string[] = []
    if (data.results) {
      if (Array.isArray(data.results)) {
        results = data.results
      } else if (typeof data.results === "string") {
        results = [data.results]
      }
    }

    // Handle technologies - could be string, array, or missing
    let technologies: string[] = []
    if (data.technologies) {
      if (Array.isArray(data.technologies)) {
        technologies = data.technologies
      } else if (typeof data.technologies === "string") {
        technologies = [data.technologies]
      }
    }

    // Handle tags - could be string, array, or missing
    let tags: string[] = []
    if (data.tags) {
      if (Array.isArray(data.tags)) {
        tags = data.tags
      } else if (typeof data.tags === "string") {
        tags = [data.tags]
      }
    }

    // Handle images for lightbox
    let images: { src: string; alt: string }[] = []
    if (data.images) {
      if (Array.isArray(data.images)) {
        images = data.images
      } else if (typeof data.images === "object") {
        images = [data.images]
      }
    }

    // Extract images from content if not explicitly defined
    if (images.length === 0) {
      // Simple regex to find markdown image syntax
      const imageRegex = /!\[(.*?)\]\((.*?)\)/g
      let match
      while ((match = imageRegex.exec(matterResult.content)) !== null) {
        images.push({
          alt: match[1] || "Project image",
          src: match[2] || "/placeholder.svg",
        })
      }
    }

    // Combine the data with the slug and apply defaults
    return {
      slug,
      title: data.title || slug.replace(/-/g, " "),
      description: data.description || "",
      date: data.date || new Date().toISOString().split("T")[0],
      author: data.author || "Samson Otori",
      client: data.client || "Personal Project",
      challenge: data.challenge || "",
      solution: data.solution || "",
      results,
      category: data.category === "Infrastructure" ? "Infrastructure" as const : (data.category === "red" ? "red" as const : "blue" as const),
      tags,
      content: contentHtml,
      image: data.image || "/placeholder.svg?height=300&width=600",
      technologies,
      images,
      series: data.series,
    }
  } catch (error) {
    console.error(`Error getting project data for slug ${slug}:`, error)
    return null
  }
}

// Helper function to get all projects as a map for static generation
export async function getProjectsMap(): Promise<Record<string, Project>> {
  // Check if we're in production and have pre-generated data
  if (process.env.NODE_ENV === "production" && fs.existsSync(path.join(dataDirectory, "projects-map.json"))) {
    return JSON.parse(fs.readFileSync(path.join(dataDirectory, "projects-map.json"), "utf8"))
  }

  const projects = await getSortedProjectsData()
  const projectsMap: Record<string, Project> = {}

  for (const project of projects) {
    projectsMap[project.slug] = project
  }

  return projectsMap
}

// Helper function to group projects by series
export function groupProjectsBySeries(projects: Project[]): {
  series: Record<string, Project[]>;
  standalone: Project[];
} {
  const seriesMap: Record<string, Project[]> = {};
  const standalone: Project[] = [];

  projects.forEach(project => {
    if (project.series?.name) {
      if (!seriesMap[project.series.name]) {
        seriesMap[project.series.name] = [];
      }
      seriesMap[project.series.name].push(project);
    } else {
      standalone.push(project);
    }
  });

  // Sort projects within each series by part number
  Object.values(seriesMap).forEach(seriesProjects => {
    seriesProjects.sort((a, b) => (a.series?.part || 0) - (b.series?.part || 0));
  });

  return { series: seriesMap, standalone };
}

// Get related projects based on category and tags
export function getRelatedProjects(currentSlug: string, limit: number = 3): Project[] {
  try {
    let projects: Project[] = []
    
    // Check if we're in production and have pre-generated data
    if (process.env.NODE_ENV === "production" && fs.existsSync(path.join(dataDirectory, "projects.json"))) {
      projects = JSON.parse(fs.readFileSync(path.join(dataDirectory, "projects.json"), "utf8"))
    } else {
      // Otherwise, read from the projects directory
      if (!fs.existsSync(projectsDirectory)) {
        return []
      }
      
      const fileNames = fs.readdirSync(projectsDirectory)
      const projectFiles = fileNames.filter((fileName) => fileName.endsWith(".md"))
      
      projects = projectFiles.map((fileName) => {
        const slug = fileName.replace(/\.md$/, "")
        const fullPath = path.join(projectsDirectory, fileName)
        const fileContents = fs.readFileSync(fullPath, "utf8")
        const matterResult = matter(fileContents)
        
        return {
          slug,
          title: matterResult.data.title || slug.replace(/-/g, " "),
          description: matterResult.data.description || "",
          date: matterResult.data.date || new Date().toISOString().split("T")[0],
          author: matterResult.data.author || "Samson Otori",
          client: matterResult.data.client || "Personal Project",
          challenge: matterResult.data.challenge || "",
          solution: matterResult.data.solution || "",
          results: matterResult.data.results || [],
          category: matterResult.data.category === "Infrastructure" ? "Infrastructure" as const : (matterResult.data.category === "red" ? "red" as const : "blue" as const),
          tags: matterResult.data.tags || [],
          content: matterResult.content,
          image: matterResult.data.image || "/placeholder.svg?height=300&width=600",
          technologies: matterResult.data.technologies || [],
          images: matterResult.data.images || [],
          series: matterResult.data.series,
        }
      })
    }
    
    // Find the current project
    const currentProject = projects.find(p => p.slug === currentSlug)
    if (!currentProject) return []
    
    // Filter out the current project and find related ones
    const otherProjects = projects.filter(p => p.slug !== currentSlug)
    
    // Score projects based on category and tag similarity
    const scoredProjects = otherProjects.map(project => {
      let score = 0
      
      // Category match gets high score
      if (project.category === currentProject.category) {
        score += 10
      }
      
      // Tag matches get medium score
      const currentTags = (currentProject.tags || []).map(t => t.toLowerCase())
      const projectTags = (project.tags || []).map(t => t.toLowerCase())
      const commonTags = currentTags.filter(tag => projectTags.includes(tag))
      score += commonTags.length * 3
      
      // Series match gets high score
      if (currentProject.series?.name && project.series?.name && 
          currentProject.series.name === project.series.name) {
        score += 15
      }
      
      return { project, score }
    })
    
    // Sort by score and return the top projects
    return scoredProjects
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map(item => item.project)
      
  } catch (error) {
    console.error("Error getting related projects:", error)
    return []
  }
}

// Get project category counts
export function getProjectCategoryCounts(): { [key: string]: number } {
  try {
    let projects: Project[] = []
    
    // Check if we're in production and have pre-generated data
    if (process.env.NODE_ENV === "production" && fs.existsSync(path.join(dataDirectory, "projects.json"))) {
      projects = JSON.parse(fs.readFileSync(path.join(dataDirectory, "projects.json"), "utf8"))
    } else {
      // Otherwise, read from the projects directory
      if (!fs.existsSync(projectsDirectory)) {
        return {}
      }
      
      const fileNames = fs.readdirSync(projectsDirectory)
      const projectFiles = fileNames.filter((fileName) => fileName.endsWith(".md"))
      
      projects = projectFiles.map((fileName) => {
        const slug = fileName.replace(/\.md$/, "")
        const fullPath = path.join(projectsDirectory, fileName)
        const fileContents = fs.readFileSync(fullPath, "utf8")
        const matterResult = matter(fileContents)
        
        return {
          slug,
          title: matterResult.data.title || slug.replace(/-/g, " "),
          description: matterResult.data.description || "",
          date: matterResult.data.date || new Date().toISOString().split("T")[0],
          author: matterResult.data.author || "Samson Otori",
          client: matterResult.data.client || "Personal Project",
          challenge: matterResult.data.challenge || "",
          solution: matterResult.data.solution || "",
          results: matterResult.data.results || [],
          category: matterResult.data.category === "Infrastructure" ? "Infrastructure" as const : (matterResult.data.category === "red" ? "red" as const : "blue" as const),
          tags: matterResult.data.tags || [],
          content: matterResult.content,
          image: matterResult.data.image || "/placeholder.svg?height=300&width=600",
          technologies: matterResult.data.technologies || [],
          images: matterResult.data.images || [],
          series: matterResult.data.series,
        }
      })
    }
    
    // Count projects by category
    const categoryCounts: { [key: string]: number } = {}

    // Builds are part of the Projects journal too, so include them in the
    // sidebar totals alongside markdown-backed projects. Avoid double-counting
    // if a build is later promoted into content/projects.
    const projectSlugs = new Set(projects.map((project) => project.slug))
    const buildProjects: Project[] = buildsProjects
      .filter((build) => !projectSlugs.has(build.slug))
      .map((build) => ({
        slug: build.slug,
        title: build.title,
        description: build.summary,
        date: "2026-12-12",
        author: "Samson Otori",
        client: "117 SecOps",
        category: build.slug === "rialwrites" ? "Software Development" : "AI & Agent Systems",
        tags: [build.slug === "rialwrites" ? "Software Development" : "AI & Agent Systems", ...build.techStack],
        content: build.content,
        image: build.image,
        technologies: build.techStack,
        images: [],
        source: "build",
      }))
    projects = [...projects, ...buildProjects]
    
    // Add "All" category with total count
    categoryCounts["All"] = projects.length
    
    // Count by specific categories - check both category field and tags
    projects.forEach(project => {
      const category = project.category || "blue"
      const tags = (project.tags || []).map(t => t.toLowerCase())
      
      // Determine the primary category based on category field and tags
      let primaryCategory = "Blue Team"
      
      if (category === "Software Development" || tags.includes("software development")) {
        primaryCategory = "Software Development"
      } else if (category === "AI & Agent Systems" || tags.includes("ai & agent systems")) {
        primaryCategory = "AI & Agent Systems"
      } else if (category === "red" || tags.includes("red team")) {
        primaryCategory = "Red Team"
      } else if (category === "Infrastructure" || tags.includes("infrastructure")) {
        primaryCategory = "Infrastructure"
      } else if (tags.includes("cloud") || tags.includes("aws") || tags.includes("azure") || tags.includes("gcp")) {
        primaryCategory = "Cloud"
      }
      
      categoryCounts[primaryCategory] = (categoryCounts[primaryCategory] || 0) + 1
    })
    
    return categoryCounts
    
  } catch (error) {
    console.error("Error getting project category counts:", error)
    return {}
  }
}

// Get oldest projects
export function getOldestProjects(currentSlug: string, excludeSlugs: string[] = [], limit: number = 3): Project[] {
  try {
    let projects: Project[] = []
    
    // Check if we're in production and have pre-generated data
    if (process.env.NODE_ENV === "production" && fs.existsSync(path.join(dataDirectory, "projects.json"))) {
      projects = JSON.parse(fs.readFileSync(path.join(dataDirectory, "projects.json"), "utf8"))
    } else {
      // Otherwise, read from the projects directory
      if (!fs.existsSync(projectsDirectory)) {
        return []
      }
      
      const fileNames = fs.readdirSync(projectsDirectory)
      const projectFiles = fileNames.filter((fileName) => fileName.endsWith(".md"))
      
      projects = projectFiles.map((fileName) => {
        const slug = fileName.replace(/\.md$/, "")
        const fullPath = path.join(projectsDirectory, fileName)
        const fileContents = fs.readFileSync(fullPath, "utf8")
        const matterResult = matter(fileContents)
        
        return {
          slug,
          title: matterResult.data.title || slug.replace(/-/g, " "),
          description: matterResult.data.description || "",
          date: matterResult.data.date || new Date().toISOString().split("T")[0],
          author: matterResult.data.author || "Samson Otori",
          client: matterResult.data.client || "Personal Project",
          challenge: matterResult.data.challenge || "",
          solution: matterResult.data.solution || "",
          results: matterResult.data.results || [],
          category: matterResult.data.category === "Infrastructure" ? "Infrastructure" as const : (matterResult.data.category === "red" ? "red" as const : "blue" as const),
          tags: matterResult.data.tags || [],
          content: matterResult.content,
          image: matterResult.data.image || "/placeholder.svg?height=300&width=600",
          technologies: matterResult.data.technologies || [],
          images: matterResult.data.images || [],
          series: matterResult.data.series,
        }
      })
    }
    
    // Filter out the current project and excluded projects, then sort by date (oldest first)
    return projects
      .filter(p => p.slug !== currentSlug && !(excludeSlugs || []).includes(p.slug))
      .sort((a, b) => new Date(a.date || "").getTime() - new Date(b.date || "").getTime())
      .slice(0, limit)
      
  } catch (error) {
    console.error("Error getting oldest projects:", error)
    return []
  }
}

// Get newest projects
export function getNewestProjects(currentSlug: string, excludeSlugs: string[] = [], limit: number = 3): Project[] {
  try {
    let projects: Project[] = []
    
    // Check if we're in production and have pre-generated data
    if (process.env.NODE_ENV === "production" && fs.existsSync(path.join(dataDirectory, "projects.json"))) {
      projects = JSON.parse(fs.readFileSync(path.join(dataDirectory, "projects.json"), "utf8"))
    } else {
      // Otherwise, read from the projects directory
      if (!fs.existsSync(projectsDirectory)) {
        return []
      }
      
      const fileNames = fs.readdirSync(projectsDirectory)
      const projectFiles = fileNames.filter((fileName) => fileName.endsWith(".md"))
      
      projects = projectFiles.map((fileName) => {
        const slug = fileName.replace(/\.md$/, "")
        const fullPath = path.join(projectsDirectory, fileName)
        const fileContents = fs.readFileSync(fullPath, "utf8")
        const matterResult = matter(fileContents)
        
        return {
          slug,
          title: matterResult.data.title || slug.replace(/-/g, " "),
          description: matterResult.data.description || "",
          date: matterResult.data.date || new Date().toISOString().split("T")[0],
          author: matterResult.data.author || "Samson Otori",
          client: matterResult.data.client || "Personal Project",
          challenge: matterResult.data.challenge || "",
          solution: matterResult.data.solution || "",
          results: matterResult.data.results || [],
          category: matterResult.data.category === "Infrastructure" ? "Infrastructure" as const : (matterResult.data.category === "red" ? "red" as const : "blue" as const),
          tags: matterResult.data.tags || [],
          content: matterResult.content,
          image: matterResult.data.image || "/placeholder.svg?height=300&width=600",
          technologies: matterResult.data.technologies || [],
          images: matterResult.data.images || [],
          series: matterResult.data.series,
        }
      })
    }
    
    // Filter out the current project and excluded projects, then sort by date (newest first)
    return projects
      .filter(p => p.slug !== currentSlug && !(excludeSlugs || []).includes(p.slug))
      .sort((a, b) => new Date(b.date || "").getTime() - new Date(a.date || "").getTime())
      .slice(0, limit)
      
  } catch (error) {
    console.error("Error getting newest projects:", error)
    return []
  }
}

export interface ProjectNavigationItem {
  slug: string
  title: string
  description?: string
  image?: string
  date?: string
  category?: Project["category"]
  series?: Project["series"]
}

export async function getAdjacentProjects(slug: string): Promise<{ previous?: ProjectNavigationItem; next?: ProjectNavigationItem }> {
  const projects = await getSortedProjectsData()
  if (!projects.length) {
    return {}
  }

  const index = projects.findIndex((project) => project.slug === slug)
  if (index === -1) {
    return {}
  }

  const currentProject = projects[index]

  const toNavigationItem = (project?: Project): ProjectNavigationItem | undefined => {
    if (!project) return undefined
    return {
      slug: project.slug,
      title: project.title,
      description: project.description,
      image: project.image,
      date: project.date,
      category: project.category,
      series: project.series,
    }
  }

  let previous: Project | undefined
  let next: Project | undefined

  if (currentProject.series?.name) {
    const seriesProjects = projects
      .filter((project) => project.series?.name === currentProject.series?.name)
      .sort((a, b) => {
        const partA = a.series?.part ?? 0
        const partB = b.series?.part ?? 0
        return partA - partB
      })

    const seriesIndex = seriesProjects.findIndex((project) => project.slug === slug)

    if (seriesIndex > 0) {
      previous = seriesProjects[seriesIndex - 1]
    }
    if (seriesIndex < seriesProjects.length - 1) {
      next = seriesProjects[seriesIndex + 1]
    }

    if (!previous && index > 0) {
      previous = projects[index - 1]
    }
    if (!next && index < projects.length - 1) {
      next = projects[index + 1]
    }
  } else {
    if (index > 0) {
      previous = projects[index - 1]
    }
    if (index < projects.length - 1) {
      next = projects[index + 1]
    }
  }

  return {
    previous: toNavigationItem(previous),
    next: toNavigationItem(next),
  }
}
