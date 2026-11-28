import { randomUUID } from 'crypto'
import { NextResponse } from 'next/server'
import { getServerCapabilities } from '@/lib/flagsmith/server-capabilities'

/** Mock premium support ticket. Only available while premium_support is effectively enabled. */
export async function POST(req: Request) {
  const { caps } = await getServerCapabilities()
  if (!caps.premiumSupport) {
    return NextResponse.json({ ok: false, error: 'Premium support is not available right now.' }, { status: 403 })
  }
  const body = await req.json().catch(() => ({}))
  const message = String(body?.message || '').trim().slice(0, 1000)
  if (!message) return NextResponse.json({ ok: false, error: 'Please describe your question.' }, { status: 400 })
  return NextResponse.json({
    ok: true,
    ticketId: `PS-${randomUUID().slice(0, 6).toUpperCase()}`,
    reply: 'Thanks! A premium support specialist will reply within 2 minutes. (Simulated demo response — no message was sent.)',
  })
}
