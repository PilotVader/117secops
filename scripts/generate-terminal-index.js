// Generates public/data/terminal-index.json: a small index that Terminal Mode loads.
// It is built from the SAME data the pages use, so the terminal can never drift from the site:
//   public/data/projects.json        (scripts/generate-project-data.js)
//   public/data/blog-posts.json      (scripts/generate-blog-data.js)
//   public/data/builds-projects.json (scripts/generate-builds-data.js)
//   public/data/videos.json          (optional, once a Videos section exists)
//   content/site/profile.json        (About / experience / education / skills / certifications)
//   content/site/navigation.json     (site menu)
// Nothing in Terminal Mode is hard-coded. A NEW site section must be added here.
// Run order: after the other generators (see "prebuild" / "predev" in package.json).
const fs = require("fs")
const path = require("path")

const root = process.cwd()
const dataDir = path.join(root, "public", "data")
const includeDrafts = process.argv.includes("--include-drafts") || process.env.INCLUDE_DRAFTS === "1"

const readJson = (file, fallback) => {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"))
  } catch (error) {
    if (fallback !== undefined) return fallback
    throw new Error(`terminal index: cannot read ${path.relative(root, file)}: ${error.message}`)
  }
}

const slugify = (value) =>
  String(value)
    .toLowerCase()
    .replace(/&/g, " ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")

const toDate = (value) => {
  if (!value) return ""
  const s = value instanceof Date ? value.toISOString() : String(value)
  return s.slice(0, 10)
}

// Project descriptions are short (max ~270 chars today); keep them whole so `find` searches all of it.
const shorten = (text, max = 320) => {
  const clean = String(text || "").replace(/\s+/g, " ").trim()
  if (clean.length <= max) return clean
  return clean.slice(0, max - 1).replace(/\s+\S*$/, "") + "…"
}

const isDraft = (item) => item.draft === true || item.draft === "true"
const visible = (item) => includeDrafts || !isDraft(item)

// "Project 6.4: ..." -> "6.4" (title first, then the series name)
const projectNumber = (title, seriesName) => {
  for (const text of [title, seriesName]) {
    const m = /^\s*Project\s+(\d+(?:\.\d+)*)\b/i.exec(text || "")
    if (m) return m[1]
  }
  return undefined
}

// Human label for a project category. Unknown categories are shown as written.
const CATEGORY_LABELS = { blue: "Blue Team", red: "Red Team" }
const categoryLabel = (category) => CATEGORY_LABELS[category] || category

// Folder membership mirrors the tabs on the Projects page (app/projects/ProjectsClientPage.tsx):
// a project is in its own category folder, Blue/Red Team also match on tags, Cloud is a tag view.
const CLOUD_TAGS = ["cloud", "aws", "azure", "gcp"]
const projectFolders = (category, tags) => {
  const lower = tags.map((t) => String(t).toLowerCase())
  const folders = new Set([slugify(categoryLabel(category))])
  if (lower.includes("blue team")) folders.add("blue-team")
  if (lower.includes("red team")) folders.add("red-team")
  if (lower.some((t) => CLOUD_TAGS.includes(t))) folders.add("cloud")
  return [...folders]
}

const projectsRaw = readJson(path.join(dataDir, "projects.json"))
const buildsRaw = readJson(path.join(dataDir, "builds-projects.json"), [])
const postsRaw = readJson(path.join(dataDir, "blog-posts.json"))
const videosRaw = readJson(path.join(dataDir, "videos.json"), [])
const profile = readJson(path.join(root, "content", "site", "profile.json"))
const navigation = readJson(path.join(root, "content", "site", "navigation.json"))

// ---- projects (write-ups + builds), same list as the Projects page ----
const projects = [
  ...projectsRaw.filter(visible).map((p) => {
    const tags = (p.tags || []).filter(Boolean)
    const seriesName = p.series && p.series.name ? p.series.name : undefined
    return {
      slug: p.slug,
      title: p.title,
      number: projectNumber(p.title, seriesName),
      category: p.category,
      categoryLabel: categoryLabel(p.category),
      folders: projectFolders(p.category, tags),
      tags,
      date: toDate(p.date),
      description: shorten(p.description),
      series: seriesName,
      part: p.series && typeof p.series.part === "number" ? p.series.part : undefined,
      source: "project",
      route: `/projects/${p.slug}/`,
      ...(isDraft(p) ? { draft: true } : {}),
    }
  }),
  ...buildsRaw.filter(visible).map((b) => {
    const tags = [b.category, ...(b.techStack || [])].filter(Boolean)
    return {
      slug: b.slug,
      title: b.title,
      number: undefined,
      category: b.category,
      categoryLabel: categoryLabel(b.category),
      folders: projectFolders(b.category, tags),
      tags,
      date: toDate(b.date),
      description: shorten(b.summary),
      series: undefined,
      part: undefined,
      source: "build",
      route: `/projects/${b.slug}/`,
      ...(isDraft(b) ? { draft: true } : {}),
    }
  }),
].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))

// Project page groups write-ups into series cards: series name, else the title.
const cardKey = (p) => p.series || p.title

const projectFolderList = () => {
  const map = new Map()
  for (const p of projects) {
    for (const f of p.folders) {
      if (!map.has(f)) map.set(f, { name: f, label: f === "cloud" ? "Cloud" : null, items: [], cards: new Set() })
      const entry = map.get(f)
      if (!entry.label && slugify(p.categoryLabel) === f) entry.label = p.categoryLabel
      entry.items.push(p)
      entry.cards.add(cardKey(p))
    }
  }
  return [...map.values()]
    .map((f) => ({ name: f.name, label: f.label || f.name, count: f.items.length, cards: f.cards.size }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
}

// ---- blog ----
const blog = postsRaw
  .filter(visible)
  .map((p) => ({
    slug: p.slug,
    title: p.title,
    category: p.category,
    folder: slugify(p.category),
    date: toDate(p.date),
    year: toDate(p.date).slice(0, 4),
    readTime: p.readTime,
    excerpt: shorten(p.excerpt),
    tags: (p.tags || []).filter(Boolean),
    route: `/blog/${p.slug}/`,
    ...(isDraft(p) ? { draft: true } : {}),
  }))
  .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))

const blogFolderList = () => {
  const map = new Map()
  for (const p of blog) {
    if (!map.has(p.folder)) map.set(p.folder, { name: p.folder, label: p.category, count: 0 })
    map.get(p.folder).count++
  }
  return [...map.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
}

// ---- certifications: same order as the Certifications page (newest year first, stable) ----
const certifications = [...(profile.certifications || [])]
  .sort((a, b) => {
    const ya = parseInt(a.year, 10)
    const yb = parseInt(b.year, 10)
    if (isNaN(ya) || isNaN(yb)) return 0
    return yb - ya
  })
  .map((c) => ({
    slug: slugify(c.name),
    name: c.name,
    issuer: c.organization,
    year: c.year,
    description: shorten(c.description),
    route: "/certifications/",
  }))

// ---- videos (optional section) ----
const videos = videosRaw.filter(visible).map((v) => ({
  slug: v.slug || slugify(v.title),
  title: v.title,
  date: toDate(v.date),
  description: shorten(v.description || v.summary),
  url: v.url,
  route: v.route || `/videos/${v.slug || slugify(v.title)}/`,
  ...(isDraft(v) ? { draft: true } : {}),
}))

// ---- pages: the site menu ----
const pages = (navigation.items || []).map((item) => {
  const route = item.href === "/" ? "/" : item.href.replace(/\/?$/, "/")
  return { name: item.name, slug: item.href === "/" ? "home" : slugify(item.name), route }
})

const index = {
  version: 1,
  drafts: includeDrafts,
  // Terminal Mode is anonymous: the prompt user is a generic visitor, never a personal name.
  user: { name: "user" },
  pages,
  folders: { projects: projectFolderList(), blog: blogFolderList() },
  counts: {
    projects: projects.length,
    projectCards: new Set(projects.map(cardKey)).size,
    blog: blog.length,
    certifications: certifications.length,
    videos: videos.length,
  },
  projects,
  blog,
  certifications,
  videos,
  // Identity-free About summary: counts and generic topics only. No name, handle,
  // employers, job titles, schools, dates, certificate links or profile URLs.
  about: {
    roles: (profile.experience || []).length,
    qualifications: (profile.education || []).length,
    contactLinks: (profile.contact || []).length,
    skills: (profile.skills || []).map((s) => ({ name: s.name, description: s.description })),
    expertise: (profile.expertise || []).map((e) => ({ area: e.area, description: e.description, skills: e.skills })),
  },
}

fs.writeFileSync(path.join(dataDir, "terminal-index.json"), JSON.stringify(index, null, 2) + "\n")
console.log(
  `Terminal index generated: ${projects.length} projects (${index.counts.projectCards} cards), ${blog.length} posts, ` +
    `${certifications.length} certifications, ${videos.length} videos${includeDrafts ? " (drafts included)" : ""}.`,
)
