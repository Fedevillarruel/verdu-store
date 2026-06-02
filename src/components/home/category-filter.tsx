'use client'

import { cn } from '@/lib/utils'
import { ScrollArea } from '@/components/ui/scroll-area'

interface Category {
  id: string
  label: string
  emoji: string
}

interface CategoryFilterProps {
  categories: Category[]
  active: string
  onChange: (id: string) => void
}

export function CategoryFilter({ categories, active, onChange }: CategoryFilterProps) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 scrollbar-none">
      {categories.map((cat) => (
        <button
          key={cat.id}
          onClick={() => onChange(cat.id)}
          className={cn(
            'flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium',
            'whitespace-nowrap transition-all duration-150',
            active === cat.id
              ? 'bg-primary text-white shadow-sm shadow-primary/30'
              : 'bg-muted text-muted-foreground hover:bg-muted/70 hover:text-foreground'
          )}
        >
          <span>{cat.emoji}</span>
          {cat.label}
        </button>
      ))}
    </div>
  )
}
