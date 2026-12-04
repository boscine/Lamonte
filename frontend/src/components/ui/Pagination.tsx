import { cn } from '@/utils/helpers'
import { ChevronLeft, ChevronRight } from 'lucide-react'

interface PaginationProps {
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
  pageSize: number
  onPageSizeChange: (size: number) => void
  showTotal?: boolean
  totalItems?: number
}

export function Pagination({ currentPage, totalPages, onPageChange, pageSize, onPageSizeChange, showTotal, totalItems }: PaginationProps) {
  if (totalPages <= 1) return null

  const pages = getPageNumbers(currentPage, totalPages)

  return (
    <div className="flex items-center gap-2">
      {showTotal && totalItems && (
        <span className="text-sm text-slate-500 mr-2">
          {totalItems} items
        </span>
      )}

      <select
        value={pageSize}
        onChange={(e) => onPageSizeChange(Number(e.target.value))}
        className="input w-auto py-1.5 text-sm"
        aria-label="Items per page"
      >
        {[10, 25, 50, 100].map((size) => (
          <option key={size} value={size}>{size} per page</option>
        ))}
      </select>

      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="btn btn-outline btn-sm p-2"
        aria-label="Previous page"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>

      <div className="flex items-center gap-1">
        {pages.map((page) => (
          <button
            key={page}
            onClick={() => typeof page === 'number' && onPageChange(page)}
            className={cn(
              'w-8 h-8 rounded-lg text-sm font-medium transition-colors',
              page === '...' ? 'text-slate-400 cursor-default' :
              page === currentPage ? 'bg-primary-600 text-white' :
              'text-slate-600 hover:bg-slate-100'
            )}
            disabled={page === '...'}
            aria-label={page === '...' ? 'More pages' : `Page ${page}`}
            aria-current={page === currentPage ? 'page' : undefined}
          >
            {page}
          </button>
        ))}
      </div>

      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="btn btn-outline btn-sm p-2"
        aria-label="Next page"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  )
}

function getPageNumbers(currentPage: number, totalPages: number): (number | '...')[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1)
  }

  const pages: (number | '...')[] = []
  const delta = 2

  pages.push(1)

  if (currentPage - delta > 2) {
    pages.push('...')
  }

  const start = Math.max(2, currentPage - delta)
  const end = Math.min(totalPages - 1, currentPage + delta)

  for (let i = start; i <= end; i++) {
    pages.push(i)
  }

  if (currentPage + delta < totalPages - 1) {
    pages.push('...')
  }

  pages.push(totalPages)

  return pages
}