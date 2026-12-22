"use client"

import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import Image from "next/image"
import { BlogPost } from "@/components/blog/BlogCard"
import { BookOpen, ArrowRight } from "lucide-react"
import { MobileCompactCard, blogBadgeClass, formatCardDate } from "@/components/mobile-compact-card"

interface CyberFeaturedBlogPostsProps {
  blogPosts: BlogPost[]
}

export function CyberFeaturedBlogPosts({ blogPosts }: CyberFeaturedBlogPostsProps) {
  const getCategoryColor = (category: string) => {
    switch (category.toLowerCase()) {
      case "foundations":
        return { color: '#2563eb' } // blue-600
      case "threats & incidents":
        return { color: '#dc2626' } // red-600
      case "trends & analysis":
        return { color: '#a855f7' } // purple-600
      case "tools & technology":
        return { color: '#16a34a' } // green-600
      case "resources":
        return { color: '#ea580c' } // orange-600
      default:
        return { color: '#2563eb' } // blue-600
    }
  }

  return (
    <section className="py-20 relative overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 matrix-bg opacity-30" />

      <div className="container mx-auto px-6 relative z-10">
        <div className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-4"
          >
            <Badge variant="outline" className="cyber-border bg-card/50 backdrop-blur-sm">
              <BookOpen className="w-3 h-3 mr-1" />
              Featured Posts
            </Badge>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-4xl md:text-6xl font-bold mb-6 font-mono"
          >
            <span className="text-cyber-glow">Cybersecurity</span>
            <br />
            <span className="text-cyber-glow">
              Blog
            </span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-xl text-muted-foreground max-w-3xl mx-auto"
          >
            Insights, research, and lessons from my cybersecurity journey
          </motion.p>
        </div>

        {/* Mobile: compact single-column cards (desktop grid below is unchanged) */}
        <div className="md:hidden space-y-3 mb-10">
          {blogPosts.map((post) => (
            <MobileCompactCard
              key={post.slug}
              href={`/blog/${post.slug}`}
              label="Write-up"
              title={post.title}
              meta={[formatCardDate(post.date), `${post.readTime} min read`]}
              badge={{ label: post.category, className: blogBadgeClass(post.category) }}
              excerpt={post.excerpt}
              cta="Read article"
            />
          ))}
        </div>

        <div className="hidden md:grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-8 mb-12">
          {blogPosts.map((post, index) => (
            <motion.div
              key={post.slug}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="relative h-full"
            >
              <Link href={`/blog/${post.slug}`}>
                <div className="cyber-border bg-card/50 backdrop-blur-sm rounded-lg overflow-hidden h-full flex flex-col min-h-0 md:min-h-[500px] hover:bg-card/70 transition-all duration-300 group cursor-pointer">
                  {/* Blog Image */}
                  <div className="aspect-video relative overflow-hidden">
                    {/* Mobile Badge Overlay */}
                    <div className="absolute top-2 left-2 z-10 md:hidden">
                      <Badge variant="outline" className="cyber-border bg-black/60 backdrop-blur-md text-[10px] px-1.5 py-0 border-opacity-50 h-5">
                        <span style={getCategoryColor(post.category)} className="flex items-center">
                          {post.category}
                        </span>
                      </Badge>
                    </div>

                    <Image
                      src={post.image}
                      alt={post.title}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  </div>

                  {/* Blog Post Content */}
                  <div className="p-2 md:p-6 flex-1 flex flex-col">
                    {/* Desktop Category Badge */}
                    <div className="hidden md:flex items-center gap-1.5 md:gap-2 mb-2 md:mb-3">
                      <Badge variant="outline" className="cyber-border bg-card/30 text-[10px] md:text-xs">
                        <span style={getCategoryColor(post.category)} className="flex items-center">
                          {post.category}
                        </span>
                      </Badge>
                    </div>

                    {/* Title */}
                    <h3 className="text-xs md:text-xl font-semibold mb-1 md:mb-3 font-mono text-foreground group-hover:text-primary transition-colors leading-tight line-clamp-3 md:line-clamp-none">
                      {post.title}
                    </h3>

                    {/* Excerpt - HIDE ON MOBILE */}
                    <p className="text-muted-foreground mb-4 line-clamp-2 flex-1 hidden md:block">
                      {post.excerpt}
                    </p>

                    {/* Tags - HIDE ON MOBILE */}
                    {post.tags && post.tags.length > 0 && (
                      <div className="hidden md:flex flex-wrap gap-1 mb-2 md:mb-4 flex-shrink-0">
                        {post.tags.slice(0, 3).map((tag, tagIndex) => (
                          <span
                            key={`${tag}-${tagIndex}`}
                            className="text-[10px] md:text-xs px-1.5 md:px-2 py-0.5 md:py-1 bg-gray-100 dark:bg-muted/50 rounded border border-gray-200 dark:border-border text-gray-800 dark:text-muted-foreground"
                          >
                            {tag}
                          </span>
                        ))}
                        {post.tags.length > 3 && (
                          <span className="text-[10px] md:text-xs px-1.5 md:px-2 py-0.5 md:py-1 bg-gray-100 dark:bg-muted/50 rounded border border-gray-200 dark:border-border text-gray-800 dark:text-muted-foreground">
                            +{post.tags.length - 3}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Read More Button - HIDE ON MOBILE */}
                    <div className="flex-shrink-0 mt-auto hidden md:block">
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full cyber-border bg-transparent text-foreground hover:bg-purple-600 hover:text-white h-8 text-xs md:h-9 md:text-sm"
                      >
                        <span>Read</span>
                        <ArrowRight className="w-3 h-3 md:w-4 md:h-4 ml-2" />
                      </Button>
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        {/* View All Blog Posts Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="text-center"
        >
          <Link href="/blog">
            <Button
              size="lg"
              className="cyber-border bg-transparent text-foreground hover:bg-purple-600 hover:text-white"
            >
              <BookOpen className="w-5 h-5 mr-2" />
              View All Blog Posts
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </Link>
        </motion.div>
      </div>
    </section>
  )
}
