import { db } from '@/lib/db/client'
import { products } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'

/**
 * Locally generated, category-matched demo product artwork (SVG). Replaces unrelated random
 * stock photos so electronics look like electronics, books like books, etc. No external assets.
 */

const PALETTE: Record<string, [string, string, string]> = {
  Electronics: ['#e0f2fe', '#bae6fd', '#0369a1'],
  Fashion: ['#fce7f3', '#fbcfe8', '#be185d'],
  Home: ['#fef3c7', '#fde68a', '#b45309'],
  Beauty: ['#f3e8ff', '#e9d5ff', '#7e22ce'],
  Sports: ['#dcfce7', '#bbf7d0', '#15803d'],
  Books: ['#ffedd5', '#fed7aa', '#c2410c'],
}

const ICON: Record<string, string> = {
  Electronics:
    '<rect x="200" y="150" width="200" height="270" rx="28" fill="none" stroke="C" stroke-width="16"/><rect x="226" y="184" width="148" height="190" rx="8" fill="C" opacity=".18"/><circle cx="300" cy="398" r="9" fill="C"/>',
  Fashion:
    '<path d="M235 160 L300 190 L365 160 L440 215 L405 275 L375 258 L375 430 L225 430 L225 258 L195 275 L160 215 Z" fill="C" opacity=".22" stroke="C" stroke-width="14" stroke-linejoin="round"/>',
  Home:
    '<path d="M170 300 L300 180 L430 300" fill="none" stroke="C" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/><rect x="205" y="290" width="190" height="140" rx="10" fill="C" opacity=".2" stroke="C" stroke-width="14"/><rect x="275" y="350" width="50" height="80" fill="C"/>',
  Beauty:
    '<rect x="255" y="150" width="90" height="50" rx="10" fill="C"/><rect x="225" y="200" width="150" height="230" rx="36" fill="C" opacity=".22" stroke="C" stroke-width="14"/><circle cx="300" cy="315" r="34" fill="none" stroke="C" stroke-width="10"/>',
  Sports:
    '<circle cx="300" cy="300" r="130" fill="C" opacity=".18" stroke="C" stroke-width="14"/><path d="M170 300 H430 M300 170 V430 M208 208 Q300 300 208 392 M392 208 Q300 300 392 392" fill="none" stroke="C" stroke-width="10"/>',
  Books:
    '<path d="M300 200 Q240 165 175 180 V420 Q240 405 300 440 Q360 405 425 420 V180 Q360 165 300 200 Z" fill="C" opacity=".2" stroke="C" stroke-width="14" stroke-linejoin="round"/><path d="M300 200 V440" stroke="C" stroke-width="10"/>',
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params
  const slug = file.replace(/\.svg$/, '')
  const p = db.select().from(products).where(eq(products.slug, slug)).get()
  const category = p?.category && PALETTE[p.category] ? p.category : 'Home'
  const [bg1, bg2, ink] = PALETTE[category]
  const icon = (ICON[category] || ICON.Home).replace(/="C"/g, `="${ink}"`)
  const name = esc(p?.name ?? 'CommerceLab')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" height="600">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${bg1}"/><stop offset="1" stop-color="${bg2}"/></linearGradient></defs>
<rect width="600" height="600" fill="url(#g)"/>
${icon}
<text x="300" y="520" text-anchor="middle" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="34" font-weight="700" fill="${ink}">${name}</text>
<text x="300" y="560" text-anchor="middle" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="20" fill="${ink}" opacity=".7">${esc(category)} · demo image</text>
</svg>`
  return new Response(svg, {
    headers: { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'public, max-age=86400' },
  })
}
