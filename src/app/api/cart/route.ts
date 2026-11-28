import { NextRequest, NextResponse } from 'next/server'
import { randomUUID } from 'crypto'
import { db } from '@/lib/db/client'
import { cartItems } from '@/lib/db/schema'
import { cookies } from 'next/headers'
import { publicOrigin } from '@/lib/request-origin'

export function GET(req: NextRequest) {
  return NextResponse.redirect(new URL('/cart', publicOrigin(req)))
}

export async function POST(req: NextRequest) {
  const form = await req.formData().catch(() => null)
  const json = form ? null : await req.json().catch(() => ({}))
  const productId = String(form?.get('productId') || json?.productId || '')
  if (!productId) return NextResponse.json({ error: 'productId required' }, { status: 400 })

  const cookieStore = await cookies()
  let cartId = cookieStore.get('cl_cart')?.value
  if (!cartId) cartId = randomUUID()

  db.insert(cartItems)
    .values({ id: randomUUID(), cartId, productId, quantity: 1 })
    .run()

  const res = NextResponse.redirect(new URL('/cart', publicOrigin(req)))
  res.cookies.set('cl_cart', cartId, { httpOnly: true, path: '/' })
  return res
}