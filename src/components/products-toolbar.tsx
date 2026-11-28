'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { FormEvent, useState } from 'react'

export type ToolbarProps = {
  categories: string[]
  activeCategory?: string
  query?: string
  /** 'tiles' = category_navigation_v2, 'chips' = legacy */
  variant?: 'chips' | 'tiles'
  counts?: Record<string, number>
  smartSearch?: boolean
}

const TILE_ICON: Record<string, string> = {
  Electronics: '⌁',
  Fashion: '◇',
  Home: '⌂',
  Beauty: '✿',
  Sports: '◎',
  Books: '▤',
}

export function ProductsToolbar({ categories, activeCategory, query, variant = 'chips', counts, smartSearch }: ToolbarProps) {
  const router = useRouter()
  const params = useSearchParams()
  const [q, setQ] = useState(query || '')

  function onSearch(e: FormEvent) {
    e.preventDefault()
    const next = new URLSearchParams(params.toString())
    if (q.trim()) next.set('q', q.trim())
    else next.delete('q')
    router.push(`/products?${next.toString()}`)
  }

  const searchForm = (
    <form onSubmit={onSearch} className="flex w-full max-w-md gap-2">
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={smartSearch ? 'Search name, brand, category, description…' : 'Search happy finds…'}
        className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm text-stone-900 shadow-sm placeholder:text-stone-400 focus:border-sky-300 focus:outline-none focus:ring-2 focus:ring-sky-200"
      />
      <button type="submit" className="btn-secondary shrink-0">
        Search
      </button>
    </form>
  )

  if (variant === 'tiles') {
    const total = counts ? Object.values(counts).reduce((a, b) => a + b, 0) : undefined
    const tile = (href: string, label: string, count: number | undefined, active: boolean, icon: string) => (
      <Link
        key={label}
        href={href}
        className={`flex flex-col gap-1 rounded-2xl border p-4 transition ${
          active ? 'border-sky-400 bg-sky-50 shadow-md shadow-sky-100' : 'border-stone-200 bg-white hover:border-sky-200 hover:bg-sky-50/40'
        }`}
      >
        <span className="text-2xl text-sky-600">{icon}</span>
        <span className="text-sm font-semibold text-stone-900">{label}</span>
        {count !== undefined && <span className="text-xs text-stone-500">{count} products</span>}
      </Link>
    )
    return (
      <div data-testid="category-navigation-v2" className="space-y-5">
        {searchForm}
        <nav className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {tile('/products', 'All', total, !activeCategory, '✦')}
          {categories.map((cat) =>
            tile(`/products?category=${encodeURIComponent(cat)}`, cat, counts?.[cat], activeCategory === cat, TILE_ICON[cat] || '•'),
          )}
        </nav>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      {searchForm}
      <div className="flex flex-wrap gap-2">
        <Link href="/products" className={`chip ${!activeCategory ? 'border-sky-300 bg-sky-50 text-sky-800' : ''}`}>
          All
        </Link>
        {categories.map((cat) => (
          <Link
            key={cat}
            href={`/products?category=${encodeURIComponent(cat)}`}
            className={`chip ${activeCategory === cat ? 'border-sky-300 bg-sky-50 text-sky-800' : ''}`}
          >
            {cat}
          </Link>
        ))}
      </div>
    </div>
  )
}
