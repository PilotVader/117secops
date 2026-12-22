"use client"

import { useState, useMemo, useRef } from "react"
import { motion } from "framer-motion"
import { BlogCard } from "./BlogCard"
import { CategoryFilter } from "./CategoryFilter"
import { useBlogCategory } from "@/components/blog/useBlogCategory"
import { getAllBlogPosts, getCategoryCounts } from "@/lib/blog"
import type { BlogPost } from "./BlogCard"
import Link from "next/link"
import { Calendar, Clock, ArrowRight } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Breadcrumbs } from "@/components/breadcrumbs"
import { MobileCompactCard, blogBadgeClass, formatCardDate } from "@/components/mobile-compact-card"
import { BlogPagination } from "./BlogPagination"

// Articles per page in the "Latest Articles" list (8 = 4 tidy rows in the 2-column desktop grid).
const POSTS_PER_PAGE = 8

export function BlogHomePage() {
  const [currentPage, setCurrentPage] = useState(1)
  const listTopRef = useRef<HTMLDivElement>(null)

  const allPosts = getAllBlogPosts()
  const categoryCounts = getCategoryCounts()
  const [selectedCategory, setSelectedCategory] = useBlogCategory(categoryCounts)

  const getCategoryColor = (category: string) => {
    switch (category.toLowerCase()) {
      case "foundations":
        return "bg-blue-600/20 text-blue-400 border-blue-600/30"
      case "threats & incidents":
        return "bg-red-600/20 text-red-400 border-red-600/30"
      case "trends & analysis":
        return "bg-purple-600/20 text-purple-400 border-purple-600/30"
      case "tools & technology":
        return "bg-green-600/20 text-green-400 border-green-600/30"
      case "resources":
        return "bg-orange-600/20 text-orange-400 border-orange-600/30"
      case "ai & automation":
        return "bg-amber-600/20 text-amber-400 border-amber-600/30"
      default:
        return "bg-muted/50 text-muted-foreground border-border"
    }
  }

  // Get featured post (most recent)
  const featuredPost = allPosts[0]
  const otherPosts = allPosts.slice(1)

  const filteredPosts = useMemo(() => {
    let filtered = selectedCategory === "All" ? otherPosts : allPosts

    // Filter by category
    if (selectedCategory !== "All") {
      filtered = filtered.filter(post => post.category === selectedCategory)
    }

    return filtered
  }, [allPosts, otherPosts, selectedCategory])

  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / POSTS_PER_PAGE))
  const safePage = Math.min(currentPage, totalPages)
  const paginatedPosts = filteredPosts.slice((safePage - 1) * POSTS_PER_PAGE, safePage * POSTS_PER_PAGE)

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category)
    setCurrentPage(1)
  }

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
    // Bring the reader back to the top of the article list, not the top of the page.
    listTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <motion.section
        className="relative px-4 pt-12 md:px-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="max-w-7xl mx-auto px-6 mb-6">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Blog" }]} />
        </div>
        <div className="container mx-auto py-8 text-center">
          <motion.h1
            className="text-3xl md:text-5xl font-bold tracking-tighter text-gradient"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            Cybersecurity Insights
          </motion.h1>
          <motion.p
            className="text-xl text-muted-foreground max-w-3xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            Practical analysis, incident breakdowns, and defensive security strategies
          </motion.p>
        </div>
      </motion.section>

      {/* Featured Post Section */}
      {selectedCategory === "All" && featuredPost && (
        <motion.section
          className="px-4 md:px-6 py-8 md:py-16"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
        >
          <div className="container mx-auto max-w-7xl">
            <h2 className="text-xl md:text-2xl font-bold mb-4 md:mb-8 text-foreground">Featured Article</h2>
            <Link
              href={`/blog/${featuredPost.slug}/`}
              className="group block relative overflow-hidden rounded-2xl border border-primary/20 bg-card p-1 hover:shadow-2xl transition-all duration-300"
            >
              <div className="relative bg-card rounded-xl overflow-hidden">
                <div className="grid md:grid-cols-2 gap-0">
                  {/* Image */}
                  <div className="relative aspect-video md:aspect-auto overflow-hidden">
                    <img
                      src={featuredPost.image}
                      alt={featuredPost.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>

                  {/* Content (mobile: tighter padding/type so the card is not stretched; md+ unchanged) */}
                  <div className="p-5 md:p-12 flex flex-col justify-center">
                    <Badge variant="outline" className={`w-fit mb-3 md:mb-4 ${getCategoryColor(featuredPost.category)}`}>
                      {featuredPost.category}
                    </Badge>

                    <h3 className="text-xl leading-snug md:leading-[2.5rem] md:text-4xl font-bold text-foreground mb-2 md:mb-4 group-hover:text-primary transition-colors break-words">
                      {featuredPost.title}
                    </h3>

                    <p className="text-sm leading-relaxed md:leading-7 md:text-lg text-muted-foreground mb-3 md:mb-6 line-clamp-2 md:line-clamp-3">
                      {featuredPost.excerpt}
                    </p>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 md:gap-4 text-[13px] md:text-sm text-muted-foreground mb-3 md:mb-6">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        {new Date(featuredPost.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        {featuredPost.readTime} min read
                      </span>
                    </div>

                    <div className="flex items-center text-primary font-semibold group-hover:gap-3 transition-all">
                      Read Article
                      <ArrowRight className="ml-2 h-5 w-5 transform group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          </div>
        </motion.section>
      )}

      {/* Category Filter Section */}
      <motion.section
        className="px-4 md:px-6 mb-8 md:mb-12"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.4 }}
      >
        <div className="container mx-auto max-w-7xl">
          <CategoryFilter
            selectedCategory={selectedCategory}
            onCategoryChange={handleCategoryChange}
            categoryCounts={categoryCounts}
          />
        </div>
      </motion.section>

      {/* Blog Posts Grid */}
      <section className="px-4 md:px-6 pb-20">
        <div className="container mx-auto max-w-7xl">
          {filteredPosts.length === 0 ? (
            <motion.div
              className="text-center py-16"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="text-6xl mb-4">📝</div>
              <h2 className="text-2xl font-bold mb-4 text-slate-900 dark:text-slate-100">
                No posts found in {selectedCategory} category
              </h2>
              <p className="text-slate-600 dark:text-slate-400 mb-6">
                Try selecting a different category or browse all posts.
              </p>
              <button
                onClick={() => handleCategoryChange("All")}
                className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
              >
                View All Posts
              </button>
            </motion.div>
          ) : (
            <>
              <div ref={listTopRef} className="mb-8 scroll-mt-28">
                <h2 className="text-2xl font-bold text-foreground">
                  {selectedCategory === "All" ? "Latest Articles" : `${selectedCategory} Articles`}
                </h2>
                <p className="text-muted-foreground mt-2">
                  {filteredPosts.length} {filteredPosts.length === 1 ? 'article' : 'articles'} found
                  {totalPages > 1 && ` · page ${safePage} of ${totalPages}`}
                </p>
              </div>

              {/* Mobile: compact single-column cards (desktop grid below is unchanged) */}
              <div className="md:hidden space-y-3">
                {paginatedPosts.map((post) => (
                  <MobileCompactCard
                    key={post.slug}
                    href={`/blog/${post.slug}/`}
                    label="Write-up"
                    title={post.title}
                    meta={[formatCardDate(post.date), `${post.readTime} min read`]}
                    badge={{ label: post.category, className: blogBadgeClass(post.category) }}
                    excerpt={post.excerpt}
                    cta="Read article"
                  />
                ))}
              </div>

              <div className="hidden md:grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-4 md:gap-8 items-stretch">
                {paginatedPosts.map((post, index) => (
                  <motion.div
                    key={post.slug}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                  >
                    <Link
                      href={`/blog/${post.slug}/`}
                      className="group block h-full bg-card rounded-xl border border-border overflow-hidden hover:shadow-xl hover:border-primary/50 transition-all duration-300"
                    >
                      {/* Image */}
                        <div className="aspect-video w-full overflow-hidden bg-muted">
                        <img
                          src={post.image}
                          alt={post.title}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>

                      {/* Content */}
                      <div className="p-6 flex flex-col h-[calc(100%-200px)]">
                        <Badge variant="outline" className={`w-fit mb-3 text-xs ${getCategoryColor(post.category)}`}>
                          {post.category}
                        </Badge>

                        <h3 className="text-xl font-bold text-foreground mb-3 line-clamp-2 group-hover:text-primary transition-colors">
                          {post.title}
                        </h3>

                        <p className="text-sm text-muted-foreground mb-4 line-clamp-3 flex-grow">
                          {post.excerpt}
                        </p>

                        <div className="flex items-center justify-between text-xs text-muted-foreground pt-4 border-t border-border">
                          <div className="flex items-center gap-3">
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {new Date(post.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {post.readTime} min
                            </span>
                          </div>

                          <ArrowRight className="h-4 w-4 text-purple-500 transform group-hover:translate-x-1 transition-transform" />
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>

              <BlogPagination currentPage={safePage} totalPages={totalPages} onPageChange={handlePageChange} />
            </>
          )}
        </div>
      </section>
    </div>
  )
}
