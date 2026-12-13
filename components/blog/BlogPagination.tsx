"use client"

import { Button } from "@/components/ui/button"

// Blog list pagination. Same pill look as the Projects page pagination;
// on phones every control is at least 44px tall/wide so it is easy to tap.
interface BlogPaginationProps {
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
}

export function BlogPagination({ currentPage, totalPages, onPageChange }: BlogPaginationProps) {
  if (totalPages <= 1) return null

  const pages = Array.from({ length: totalPages }, (_, index) => index + 1)
  const tap = "h-11 min-w-11 md:h-9 md:min-w-0"

  return (
    <nav aria-label="Blog pagination" className="mt-8 md:mt-12 flex justify-center">
      <div className="flex items-center gap-1 md:gap-2 rounded-full border border-border/60 bg-card/40 px-2 md:px-4 py-1 md:py-2 backdrop-blur">
        <Button
          variant="ghost"
          size="sm"
          className={`${tap} hover:bg-primary/10`}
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
            aria-label={`Page ${page}`}
            aria-current={page === currentPage ? "page" : undefined}
            className={`${tap} ${page === currentPage ? "bg-primary text-primary-foreground" : "hover:bg-primary/10"}`}
            onClick={() => onPageChange(page)}
          >
            {page}
          </Button>
        ))}
        <Button
          variant="ghost"
          size="sm"
          className={`${tap} hover:bg-primary/10`}
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          disabled={currentPage === totalPages}
        >
          Next
        </Button>
      </div>
    </nav>
  )
}
