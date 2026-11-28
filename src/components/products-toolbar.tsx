'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { FormEvent, useState } from 'react'

export function ProductsToolbar({
  categories,
  activeCategory,
  query,
}: {
  categories: string[]
  activeCategory?: string
  query?: string
}) {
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

  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <form onSubmit={onSearch} className="flex w-full max-w-md gap-2">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search happy finds…"
          className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm text-stone-900 shadow-sm placeholder:text-stone-400 focus:border-sky-300 focus:outline-none focus:ring-2 focus:ring-sky-200"
        />
        <button type="submit" className="btn-secondary shrink-0">
          Search
        </button>
      </form>
      <div className="flex flex-wrap gap-2">
        <Link
          href="/products"
          className={`chip ${!activeCategory ? 'border-sky-300 bg-sky-50 text-sky-800' : ''}`}
        >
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