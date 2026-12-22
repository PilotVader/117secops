"use client"

import { Button } from "@/components/ui/button"
import { motion } from "framer-motion"
import { Shield, TrendingUp, Wrench, BookOpen, AlertTriangle, Zap, Sparkles } from "lucide-react"

export interface CategoryFilterProps {
  selectedCategory: string
  onCategoryChange: (category: string) => void
  categoryCounts: { [key: string]: number }
}

const categories = [
  { id: "All", label: "All", icon: Shield },
  { id: "Foundations", label: "Foundations", icon: BookOpen },
  { id: "Threats & Incidents", label: "Threats & Incidents", icon: AlertTriangle },
  { id: "Trends & Analysis", label: "Trends & Analysis", icon: TrendingUp },
  { id: "Tools & Technology", label: "Tools & Technology", icon: Wrench },
  { id: "Resources", label: "Resources", icon: Zap },
  { id: "AI & Automation", label: "AI & Automation", icon: Sparkles },
]

export function CategoryFilter({ selectedCategory, onCategoryChange, categoryCounts }: CategoryFilterProps) {
  const getCategoryIcon = (categoryId: string) => {
    const category = categories.find(cat => cat.id === categoryId)
    if (category) {
      const IconComponent = category.icon
      return <IconComponent className="w-4 h-4" />
    }
    return null
  }

  const getCategoryColor = (categoryId: string) => {
    switch (categoryId) {
      case "Foundations":
        return "hover:bg-blue-600/20 hover:text-blue-400 hover:border-blue-600/30"
      case "Threats & Incidents":
        return "hover:bg-red-600/20 hover:text-red-400 hover:border-red-600/30"
      case "Trends & Analysis":
        return "hover:bg-purple-600/20 hover:text-purple-400 hover:border-purple-600/30"
      case "Tools & Technology":
        return "hover:bg-green-600/20 hover:text-green-400 hover:border-green-600/30"
      case "Resources":
        return "hover:bg-orange-600/20 hover:text-orange-400 hover:border-orange-600/30"
      case "AI & Automation":
        return "hover:bg-cyan-600/20 hover:text-cyan-400 hover:border-cyan-600/30"
      default:
        return "hover:bg-primary/20 hover:text-primary hover:border-primary/30"
    }
  }

  const getActiveCategoryColor = (categoryId: string) => {
    if (selectedCategory !== categoryId) return ""
    
    switch (categoryId) {
      case "Foundations":
        return "bg-blue-600/20 text-blue-400 border-blue-600/30"
      case "Threats & Incidents":
        return "bg-red-600/20 text-red-400 border-red-600/30"
      case "Trends & Analysis":
        return "bg-purple-600/20 text-purple-400 border-purple-600/30"
      case "Tools & Technology":
        return "bg-green-600/20 text-green-400 border-green-600/30"
      case "Resources":
        return "bg-orange-600/20 text-orange-400 border-orange-600/30"
      case "AI & Automation":
        return "bg-cyan-600/20 text-cyan-400 border-cyan-600/30"
      default:
        return "bg-primary/20 text-primary border-primary/30"
    }
  }

  const getPostCount = (categoryId: string) => {
    if (categoryId === "All") {
      return Object.values(categoryCounts).reduce((sum, count) => sum + count, 0)
    }
    return categoryCounts[categoryId] || 0
  }

  return (
    <motion.div
      // Mobile: tidy 2-column grid of full-width, 44px-tall buttons ("All" spans both columns).
      // md+: the original centred, wrapping row.
      className="grid grid-cols-2 gap-2 mb-6 md:flex md:flex-wrap md:justify-center md:gap-3 md:mb-8"
      role="group"
      aria-label="Filter articles by category"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.2 }}
    >
      {categories.map((category) => {
        const postCount = getPostCount(category.id)
        return (
          <Button
            key={category.id}
            variant="outline"
            size="sm"
            className={`
              cyber-border bg-card/30 text-foreground transition-all duration-300
              ${selectedCategory === category.id ? getActiveCategoryColor(category.id) : ''}
              ${getCategoryColor(category.id)}
              md:hover:scale-105
              h-11 w-full min-w-0 justify-start px-2 md:px-3 md:h-9 md:w-auto md:justify-center
              ${category.id === "All" ? "col-span-2" : ""}
            `}
            aria-pressed={selectedCategory === category.id}
            onClick={() => onCategoryChange(category.id)}
          >
            {/* Icons hidden on phones so full category names fit without "…". */}
            <span className="hidden md:inline-flex" aria-hidden="true">{getCategoryIcon(category.id)}</span>
            <span className="min-w-0 text-left text-[13px] whitespace-normal leading-tight md:ml-2 md:text-sm md:whitespace-nowrap">{category.label}</span>
            <span className="ml-auto pl-1.5 md:ml-2 md:pl-0">
              <span className="block px-1.5 md:px-2 py-1 bg-muted/50 rounded-full text-xs">{postCount}</span>
            </span>
          </Button>
        )
      })}
    </motion.div>
  )
}
