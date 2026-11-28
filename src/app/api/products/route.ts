import { NextResponse } from 'next/server'
import { db } from '@/lib/db/client'
import { products } from '@/lib/db/schema'

export async function GET(request: Request) {
  const url = new URL(request.url)
  const category = url.searchParams.get('category')
  const q = url.searchParams.get('q')
  let rows = db.select().from(products).all()
  if (category) rows = rows.filter((r) => r.category === category)
  if (q) {
    const needle = q.toLowerCase()
    rows = rows.filter((r) => r.name.toLowerCase().includes(needle) || r.description.toLowerCase().includes(needle))
  }
  return NextResponse.json({ count: rows.length, results: rows })
}