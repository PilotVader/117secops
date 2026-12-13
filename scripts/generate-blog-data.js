const fs = require("fs")
const path = require("path")
const matter = require("gray-matter")

// Paths
const blogDirectory = path.join(process.cwd(), "content/blog")
const publicDirectory = path.join(process.cwd(), "public")
const dataDirectory = path.join(publicDirectory, "data")

// Drafts (front matter `draft: true`) are left out of the production data.
// `npm run dev` runs the generators with --include-drafts so drafts can be previewed locally.
const includeDrafts = process.argv.includes("--include-drafts") || process.env.INCLUDE_DRAFTS === "1"
const isDraft = (data) => data.draft === true || data.draft === "true"

// Ensure directories exist
if (!fs.existsSync(blogDirectory)) {
    console.warn("Blog directory does not exist, creating it...")
    fs.mkdirSync(blogDirectory, { recursive: true })
}

if (!fs.existsSync(dataDirectory)) {
    console.warn("Data directory does not exist, creating it...")
    fs.mkdirSync(dataDirectory, { recursive: true })
}

// Get all blog markdown files
const getBlogFiles = () => {
    try {
        const fileNames = fs.readdirSync(blogDirectory)
        return fileNames.filter((fileName) => fileName.endsWith(".md"))
    } catch (error) {
        console.error("Error reading blog files:", error)
        return []
    }
}

// Parse blog data from markdown files
const parseBlogData = async () => {
    const blogFiles = getBlogFiles()

    const blogPosts = await Promise.all(
        blogFiles.map(async (fileName) => {
            const slug = fileName.replace(/\.md$/, "")
            const fullPath = path.join(blogDirectory, fileName)
            const fileContents = fs.readFileSync(fullPath, "utf8")

            const matterResult = matter(fileContents)
            const content = matterResult.content
            const data = matterResult.data

            // Helper to handle array or string fields
            const normalizeArray = (field) => {
                if (!field) return []
                return Array.isArray(field) ? field : [field]
            }

            const normalizedDate = data.date instanceof Date
                ? data.date.toISOString().split("T")[0]
                : (data.date || new Date().toISOString().split("T")[0])

            return {
                slug,
                title: data.title || slug.replace(/-/g, " "),
                excerpt: data.description || data.excerpt || "",
                content: content,
                date: normalizedDate,
                author: data.author || "Samson Otori",
                category: data.category || "General",
                readTime: parseInt(data.readTime || data.read_time || "5", 10), // Default read time if missing
                image: data.image || "/placeholder.svg?height=300&width=600",
                // Optional hero image description from front matter (used as the img alt text).
                ...(data.imageAlt ? { imageAlt: String(data.imageAlt) } : {}),
                tags: normalizeArray(data.tags),
                ...(isDraft(data) ? { draft: true } : {}),
            }
        }),
    )

    const visible = blogPosts.filter((p) => includeDrafts || !p.draft)
    const skipped = blogPosts.length - visible.length
    if (skipped > 0) console.log(`Skipped ${skipped} draft post(s).`)

    // Sort blog posts by date
    return visible.sort((a, b) => {
        const dateA = new Date(a.date).getTime()
        const dateB = new Date(b.date).getTime()
        return dateB - dateA
    })
}

// Main function to generate blog data
const generateBlogData = async () => {
    const posts = await parseBlogData()

    if (posts.length === 0) {
        console.warn("No blog files found. Make sure to add markdown files to content/blog/")
        return
    }

    console.log(`Found ${posts.length} blog files.`)

    // Write blog posts data to JSON file
    fs.writeFileSync(path.join(dataDirectory, "blog-posts.json"), JSON.stringify(posts, null, 2))

    // Category counts, generated from the same posts so it can never drift from the Blog page
    const categories = {}
    posts.forEach((post) => {
        categories[post.category] = (categories[post.category] || 0) + 1
    })
    fs.writeFileSync(path.join(dataDirectory, "blog-categories.json"), JSON.stringify(categories, null, 2))

    console.log("Blog data generated successfully!")
}

// Run the generator
generateBlogData()
