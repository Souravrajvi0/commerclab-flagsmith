/** Catalog search: basic (legacy) and smart (smart_search capability). Pure functions. */

export type SearchableProduct = {
  name: string
  brand: string
  category: string
  description: string
  tags?: string
  rating: number
}

/** Legacy behaviour: case-insensitive substring match on name or brand. */
export function basicSearch<T extends SearchableProduct>(rows: T[], q: string): T[] {
  const needle = q.toLowerCase()
  return rows.filter((r) => r.name.toLowerCase().includes(needle) || r.brand.toLowerCase().includes(needle))
}

function tokens(s: string): string[] {
  return s
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length > 0)
}

/** Levenshtein distance capped at 2 (enough for typo tolerance). */
export function editDistance(a: string, b: string): number {
  if (Math.abs(a.length - b.length) > 2) return 3
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    let diag = prev[0]
    prev[0] = i
    let rowMin = prev[0]
    for (let j = 1; j <= b.length; j++) {
      const tmp = prev[j]
      prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, diag + (a[i - 1] === b[j - 1] ? 0 : 1))
      diag = tmp
      rowMin = Math.min(rowMin, prev[j])
    }
    if (rowMin > 2) return 3
  }
  return prev[b.length]
}

function termScore(term: string, words: string[], weight: number): number {
  let best = 0
  for (const w of words) {
    if (w === term) best = Math.max(best, 3 * weight)
    else if (w.startsWith(term) && term.length >= 2) best = Math.max(best, 2 * weight)
    else if (term.length >= 4 && editDistance(term, w) <= 1) best = Math.max(best, 1.5 * weight)
    else if (term.length >= 6 && editDistance(term, w) <= 2) best = Math.max(best, 1 * weight)
  }
  return best
}

export type SmartHit<T> = { product: T; score: number; matchedFields: string[] }

/**
 * Smart search: every query term must match some field (exact, prefix or small typo).
 * Fields are weighted name > brand/category > tags > description; ties broken by rating.
 */
export function smartSearch<T extends SearchableProduct>(rows: T[], q: string): SmartHit<T>[] {
  const terms = tokens(q)
  if (terms.length === 0) return rows.map((product) => ({ product, score: 0, matchedFields: [] }))
  const hits: SmartHit<T>[] = []
  for (const product of rows) {
    const fields: [string, string[], number][] = [
      ['name', tokens(product.name), 5],
      ['brand', tokens(product.brand), 3],
      ['category', tokens(product.category), 3],
      ['tags', tokens(product.tags || ''), 2],
      ['description', tokens(product.description), 1],
    ]
    let score = 0
    const matched = new Set<string>()
    let allTermsMatched = true
    for (const term of terms) {
      let termBest = 0
      for (const [label, words, weight] of fields) {
        const s = termScore(term, words, weight)
        if (s > 0) matched.add(label)
        termBest = Math.max(termBest, s)
      }
      if (termBest === 0) {
        allTermsMatched = false
        break
      }
      score += termBest
    }
    if (allTermsMatched) hits.push({ product, score, matchedFields: [...matched] })
  }
  return hits.sort((a, b) => b.score - a.score || b.product.rating - a.product.rating)
}
