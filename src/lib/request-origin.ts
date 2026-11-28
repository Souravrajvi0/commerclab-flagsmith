import type { NextRequest } from 'next/server'

/** Origin as seen by the browser when behind nginx on the public IP. */
export function publicOrigin(req: NextRequest): string {
  const proto = req.headers.get('x-forwarded-proto')?.split(',')[0]?.trim() || 'http'
  const host =
    req.headers.get('x-forwarded-host')?.split(',')[0]?.trim() ||
    req.headers.get('host')?.split(',')[0]?.trim()
  if (host) return `${proto}://${host}`
  return req.nextUrl.origin
}